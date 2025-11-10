'use client';
import React, { useState, useEffect, useRef } from "react";
import { ArrowRight, Link, Zap, ExternalLink, CheckCircle2, CircleDotDashed, Clock } from "lucide-react";

export interface TimelineItem {
  id: string; // Changed to string to match Agent ID
  title: string;
  date: string;
  content: string;
  category: string;
  icon: React.ElementType;
  relatedIds: string[];
  status: "completed" | "in-progress" | "pending" | "failed";
  energy: number;
  currentAction?: string;
}

interface RadialOrbitalTimelineProps {
  timelineData: TimelineItem[];
  onItemClick?: (item: TimelineItem) => void;
}

export function RadialOrbitalTimeline({
  timelineData,
  onItemClick
}: RadialOrbitalTimelineProps) {
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});
  const [rotationAngle, setRotationAngle] = useState<number>(0);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [pulseEffect, setPulseEffect] = useState<Record<string, boolean>>({});
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const orbitRef = useRef<HTMLDivElement>(null);

  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Only reset if clicking the background, not the nodes themselves
    if (e.target === containerRef.current || e.target === orbitRef.current) {
      setExpandedItems({});
      setActiveNodeId(null);
      setPulseEffect({});
      setAutoRotate(true);
    }
  };

  const toggleItem = (id: string) => {
    setExpandedItems((prev) => {
      const newState = { ...prev };
      Object.keys(newState).forEach((key) => {
        if (key !== id) {
          newState[key] = false;
        }
      });

      newState[id] = !prev[id];

      if (!prev[id]) {
        setActiveNodeId(id);
        setAutoRotate(false);
        // Optional: Center view logic could go here if needed
      } else {
        setActiveNodeId(null);
        setAutoRotate(true);
      }

      return newState;
    });
  };

  useEffect(() => {
    let rotationTimer: any;
    if (autoRotate) {
      rotationTimer = setInterval(() => {
        setRotationAngle((prev) => (prev + 0.2) % 360);
      }, 50);
    }
    return () => clearInterval(rotationTimer);
  }, [autoRotate]);

  const calculateNodePosition = (index: number, total: number) => {
    const angle = ((index / total) * 360 + rotationAngle) % 360;
    const radius = 180; // Slightly reduced radius to fit better
    const radian = (angle * Math.PI) / 180;
    const x = radius * Math.cos(radian);
    const y = radius * Math.sin(radian);
    const zIndex = Math.round(100 + 50 * Math.cos(radian));
    const opacity = Math.max(0.5, Math.min(1, 0.5 + 0.5 * ((1 + Math.sin(radian)) / 2)));

    return { x, y, zIndex, opacity };
  };

  const getStatusStyles = (status: TimelineItem["status"]) => {
    switch (status) {
      case "completed":
        return "bg-emerald-500/20 text-emerald-400 border-emerald-500/50";
      case "in-progress":
        return "bg-blue-500/20 text-blue-400 border-blue-500/50";
      case "failed":
         return "bg-red-500/20 text-red-400 border-red-500/50";
      default:
        return "bg-white/10 text-white/60 border-white/20";
    }
  };

  return (
    <div
      className="w-full h-full min-h-[500px] flex items-center justify-center overflow-hidden relative"
      ref={containerRef}
      onClick={handleContainerClick}
    >
      <div 
        className="absolute w-full h-full flex items-center justify-center"
        ref={orbitRef}
        style={{ perspective: "1000px" }}
      >
        {/* Central Core */}
        <div className="absolute w-20 h-20 rounded-full bg-emerald-500/20 animate-pulse flex items-center justify-center z-10 backdrop-blur-md border border-emerald-500/30">
          <div className="absolute w-24 h-24 rounded-full border border-emerald-400/20 animate-ping opacity-30"></div>
           <Zap className="w-8 h-8 text-emerald-400" />
        </div>

        {/* Orbital Rings */}
        <div className="absolute w-[360px] h-[360px] rounded-full border border-white/5 animate-[spin_60s_linear_infinite]"></div>
        <div className="absolute w-[360px] h-[360px] rounded-full border border-white/10 border-dashed animate-[spin_40s_linear_infinite_reverse] opacity-30"></div>

        {timelineData.map((item, index) => {
          const position = calculateNodePosition(index, timelineData.length);
          const isExpanded = expandedItems[item.id];
          const Icon = item.icon;

          return (
            <div
              key={item.id}
              className="absolute transition-all duration-500 cursor-pointer will-change-transform"
              style={{
                transform: `translate(${position.x}px, ${position.y}px)`,
                zIndex: isExpanded ? 50 : position.zIndex,
                opacity: isExpanded ? 1 : position.opacity,
              }}
              onClick={(e) => {
                e.stopPropagation();
                toggleItem(item.id);
              }}
            >
              {/* Pulse Effect for active/working nodes */}
              {item.status === 'in-progress' && (
                  <div className="absolute -inset-4 rounded-full bg-blue-500/20 animate-pulse z-0"></div>
              )}

              {/* Node Circle */}
              <div className={`
                  relative w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300
                  ${isExpanded ? "bg-white text-black scale-125 shadow-[0_0_30px_rgba(255,255,255,0.3)]" : "bg-[#0A0A0A] border border-white/20 text-white/80 hover:border-white/50 hover:text-white"}
                  ${item.status === 'in-progress' && !isExpanded ? "border-blue-500 text-blue-400" : ""}
                  ${item.status === 'completed' && !isExpanded ? "border-emerald-500 text-emerald-400" : ""}
              `}>
                <Icon size={20} />
              </div>

              {/* Node Label */}
              <div className={`
                  absolute top-14 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs font-medium tracking-wider transition-all duration-300
                  ${isExpanded ? "text-white scale-110 font-bold" : "text-white/50"}
                `}>
                  {item.title}
              </div>

              {/* Expanded Card */}
              {isExpanded && (
                <div className="absolute top-24 left-1/2 -translate-x-1/2 w-72 bg-[#0A0A0A]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-[60] flex flex-col animate-in fade-in zoom-in-95 duration-200">
                   {/* Connecting Line */}
                   <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-px h-4 bg-gradient-to-b from-white to-white/10"></div>
                   
                   {/* Card Header */}
                   <div className="p-4 border-b border-white/10 bg-white/5">
                      <div className="flex justify-between items-center mb-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getStatusStyles(item.status)}`}>
                           {item.status === 'in-progress' ? 'Trabalhando' : item.status === 'completed' ? 'Concluído' : 'Aguardando'}
                        </span>
                        <span className="text-[10px] font-mono text-white/40 flex items-center gap-1">
                           <Clock className="w-3 h-3" /> {item.date}
                        </span>
                      </div>
                      <h3 className="font-bold text-white text-sm">{item.title}</h3>
                   </div>

                   {/* Card Content */}
                   <div className="p-4 space-y-4">
                      <div>
                          <p className="text-xs text-white/70 line-clamp-3 leading-relaxed">
                              {item.status === 'in-progress' ? item.currentAction : item.content}
                          </p>
                      </div>

                      {/* Energy Level */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-[10px] uppercase tracking-wider text-white/50">
                          <span className="flex items-center gap-1"><Zap className="w-3 h-3" /> Nível de Energia</span>
                          <span>{item.energy}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                           <div 
                             className={`h-full transition-all duration-1000 ${item.status === 'in-progress' ? 'bg-gradient-to-r from-blue-500 to-violet-500' : 'bg-emerald-500'}`}
                             style={{ width: `${item.energy}%` }}
                           />
                        </div>
                      </div>

                      {/* Action Button */}
                      {item.status === 'completed' && onItemClick && (
                          <button 
                            onClick={(e) => {
                                e.stopPropagation();
                                onItemClick(item);
                            }}
                            className="w-full py-2 mt-2 bg-white/10 hover:bg-white/20 border border-white/10 rounded-lg text-xs font-medium text-white flex items-center justify-center gap-2 transition-colors"
                          >
                              Ver Detalhes Completos
                              <ExternalLink className="w-3 h-3" />
                          </button>
                      )}
                   </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
