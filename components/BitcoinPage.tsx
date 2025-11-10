import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bitcoin, ArrowUpRight, ArrowDownRight, Activity, Clock, DollarSign, BarChart3, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

// Simple Sparkline Component using SVG
const Sparkline = ({ data, color = "#10b981" }: { data: number[], color?: string }) => {
    const width = 200;
    const height = 60;
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min;

    // Ensure we don't divide by zero if all data points are the same
    const safeRange = range === 0 ? 1 : range;

    const points = data.map((d, i) => {
        const x = (i / (data.length - 1)) * width;
        // Add some padding (5%) to top and bottom so standard deviation doesn't hit the absolute edge
        const y = height - ((d - min) / safeRange) * (height * 0.8) - (height * 0.1); 
        return `${x},${y}`;
    }).join(' ');

    return (
        <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="overflow-visible">
             <defs>
                <linearGradient id={`gradient-${color}`} x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity="0.2" />
                    <stop offset="100%" stopColor={color} stopOpacity="0" />
                </linearGradient>
            </defs>
            <motion.path
                d={`M0,${height} L${points.split(' ')[0]} L${points} L${width},${height} Z`}
                fill={`url(#gradient-${color})`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
            />
            <motion.polyline
                fill="none"
                stroke={color}
                strokeWidth="2"
                points={points}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.5, ease: "easeInOut" }}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
};

export function BitcoinPage() {
    // Initial realistic data
    const [price, setPrice] = useState(67450.25);
    const [priceChange24h, setPriceChange24h] = useState(2.45);
    const [lastUpdate, setLastUpdate] = useState(new Date());
    
    // Generate some fake history for the sparkline
    const [history, setHistory] = useState(() => {
        const base = 67000;
        return Array.from({ length: 50 }, (_, i) => base + Math.sin(i * 0.5) * 500 + Math.random() * 200);
    });

    // "Real-time" simulation effect
    useEffect(() => {
        const interval = setInterval(() => {
            const change = (Math.random() - 0.48) * 150; // Slightly biased upwards
            setPrice(prev => Math.max(60000, prev + change));
            setHistory(prev => [...prev.slice(1), prev[prev.length - 1] + change]);
            
            // Occasionally update the 24h change slightly
            if (Math.random() > 0.8) {
                setPriceChange24h(prev => prev + (Math.random() - 0.5) * 0.1);
            }
            setLastUpdate(new Date());
        }, 2000); // Update every 2 seconds

        return () => clearInterval(interval);
    }, []);

    const isPositive = priceChange24h >= 0;
    const formattedPrice = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price);

    return (
        <div className="min-h-full w-full p-6 md:p-10 text-white flex flex-col">
            {/* Header / Title Area - Forced Green Icon as requested */}
            <div className="flex items-center gap-4 mb-8">
                <div className="w-14 h-14 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/20">
                    <Bitcoin className="w-8 h-8 text-white" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Bitcoin <span className="text-emerald-500 font-normal ml-2">BTC</span></h1>
                    <div className="flex items-center gap-2 text-sm text-neutral-400">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Atualizado em tempo real: {lastUpdate.toLocaleTimeString()}</span>
                    </div>
                </div>
            </div>

            {/* Main Price Display */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
                <motion.div 
                    className="lg:col-span-2 bg-neutral-900/50 border border-white/10 rounded-3xl p-8 backdrop-blur-xl relative overflow-hidden"
                    layout
                >
                    <div className="absolute top-0 right-0 p-6 opacity-5">
                        <Bitcoin className="w-48 h-48 text-emerald-500" />
                    </div>
                    
                    <h2 className="text-neutral-400 font-medium mb-2">Preço Atual (USD)</h2>
                    <div className="flex items-baseline gap-4 flex-wrap">
                         <motion.span 
                            key={Math.floor(price)}
                            initial={{ opacity: 0.8, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-6xl md:text-7xl font-bold tracking-tighter font-mono"
                        >
                            {formattedPrice}
                        </motion.span>
                        <span className={cn(
                            "flex items-center px-3 py-1 rounded-full text-lg font-medium",
                            isPositive ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"
                        )}>
                            {isPositive ? <ArrowUpRight className="w-5 h-5 mr-1" /> : <ArrowDownRight className="w-5 h-5 mr-1" />}
                            {Math.abs(priceChange24h).toFixed(2)}% (24h)
                        </span>
                    </div>

                    <div className="mt-12 h-40 w-full">
                         <Sparkline data={history} color={isPositive ? "#10b981" : "#ef4444"} />
                    </div>
                </motion.div>

                {/* Stats Grid - Forced Green Icons */}
                <div className="grid grid-cols-1 gap-6">
                     <StatsCard 
                        icon={<Activity className="w-5 h-5 text-emerald-400" />}
                        label="Cap. de Mercado"
                        value="$1.32T"
                        subtext="+1.2% vs ontem"
                     />
                     <StatsCard 
                        icon={<BarChart3 className="w-5 h-5 text-emerald-400" />}
                        label="Volume (24h)"
                        value="$42.8B"
                        subtext="Muito Alto"
                     />
                     <StatsCard 
                        icon={<DollarSign className="w-5 h-5 text-emerald-400" />}
                        label="Máxima 24h"
                        value="$68,102.00"
                        subtext="Mínima: $66,890.00"
                     />
                </div>
            </div>

            {/* Additional Info Area */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-neutral-900/30 border border-white/5 rounded-2xl p-6 backdrop-blur-md">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-emerald-400" />
                        Análise da IA
                    </h3>
                    <p className="text-neutral-300 leading-relaxed">
                        O Bitcoin está demonstrando forte resiliência acima do suporte de $67k. 
                        Indicadores técnicos sugerem uma tendência de alta contínua no curto prazo, 
                        impulsionada pelo aumento do volume institucional. O RSI está neutro, indicando 
                        espaço para crescimento antes de atingir condições de sobrecompra.
                    </p>
                    <div className="mt-4 flex gap-2">
                        <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-xs rounded-full font-medium border border-emerald-500/20">Viés Altista</span>
                        <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-xs rounded-full font-medium border border-emerald-500/20">Alta Volatilidade</span>
                    </div>
                </div>
                 <div className="bg-neutral-900/30 border border-white/5 rounded-2xl p-6 backdrop-blur-md flex flex-col justify-between">
                    <div>
                        <h3 className="text-lg font-semibold mb-4">Dominância de Mercado</h3>
                        <div className="flex items-end gap-2 mb-2">
                            <span className="text-4xl font-bold">54.8%</span>
                            <span className="text-emerald-400 text-sm mb-1 flex items-center"><ArrowUpRight className="w-3 h-3" /> 0.4%</span>
                        </div>
                        <div className="w-full h-3 bg-neutral-800 rounded-full overflow-hidden">
                            <motion.div 
                                className="h-full bg-emerald-500" 
                                initial={{ width: 0 }} 
                                animate={{ width: "54.8%" }} 
                                transition={{ duration: 1, delay: 0.5 }}
                            />
                        </div>
                    </div>
                    <p className="text-neutral-500 text-sm mt-4">
                        A dominância do Bitcoin mede sua capitalização de mercado em relação ao mercado total de criptomoedas.
                    </p>
                </div>
            </div>
        </div>
    );
}

function StatsCard({ icon, label, value, subtext }: { icon: React.ReactNode, label: string, value: string, subtext: string }) {
    return (
        <div className="bg-neutral-900/50 border border-white/10 rounded-2xl p-5 flex items-center gap-4 backdrop-blur-md">
            <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/10">
                {icon}
            </div>
            <div>
                <div className="text-neutral-400 text-sm font-medium">{label}</div>
                <div className="text-2xl font-bold tracking-tight">{value}</div>
                <div className="text-neutral-500 text-xs">{subtext}</div>
            </div>
        </div>
    )
}