
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Sparkles, CheckCircle2, CircleDotDashed, BrainCircuit, PenTool, Search, Video, Code, Megaphone, X, Copy, Download } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { cn } from '@/lib/utils';
import { DottedSurface } from './ui/DottedSurface';
import { RadialOrbitalTimeline, TimelineItem } from './ui/RadialOrbitalTimeline';

interface Agent {
    id: string;
    role: string;
    avatar_icon: 'brain' | 'pen' | 'search' | 'video' | 'code' | 'marketing' | 'default';
    task: string;
    status: 'idle' | 'working' | 'completed' | 'failed';
    output: string;
    currentAction?: string;
}

// Mapeamento de ícones para strings
const iconMap = {
    brain: BrainCircuit,
    pen: PenTool,
    search: Search,
    video: Video,
    code: Code,
    marketing: Megaphone,
    default: Users
};

export function TeamPage() {
    const [prompt, setPrompt] = useState("");
    const [isPlanning, setIsPlanning] = useState(false);
    const [agents, setAgents] = useState<Agent[]>([]);
    const [hasStarted, setHasStarted] = useState(false);
    const [isAllDone, setIsAllDone] = useState(false);
    
    // Modal States
    const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
    const [showFinalModal, setShowFinalModal] = useState(false);

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const handleStartTeam = async () => {
        if (!prompt.trim()) return;
        setHasStarted(true);
        setIsPlanning(true);
        setAgents([]);
        setIsAllDone(false);

        try {
            // 1. Planejamento
            const planResponse = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                config: {
                    responseMimeType: "application/json",
                    systemInstruction: `Você é um gerente de projetos de IA. Quebre a solicitação do usuário em 3 a 5 papéis especializados de IA.
                    Retorne um JSON array onde cada objeto tem: 'role' (título), 'task' (descrição), 'avatar_icon' ('brain'|'pen'|'search'|'video'|'code'|'marketing'|'default').`
                },
                contents: [{ role: 'user', parts: [{ text: `Projeto: "${prompt}"` }] }]
            });

            const plannedAgents = JSON.parse(planResponse.text) as Omit<Agent, 'id' | 'status' | 'output'>[];
            const initialAgents: Agent[] = plannedAgents.map((a, i) => ({
                ...a,
                id: i.toString(),
                status: 'idle',
                output: '',
                currentAction: 'Aguardando início...'
            }));

            setAgents(initialAgents);
            setIsPlanning(false);

            // 2. Execução Paralela
            await runAgentsParallel(initialAgents);

        } catch (error) {
            console.error("Erro no planejamento:", error);
            setIsPlanning(false);
             // Fallback
             const fallbackAgent: Agent = {
                id: '1', role: 'Assistente IA', task: 'Executar solicitação.',
                status: 'idle', output: '', avatar_icon: 'brain', currentAction: 'Aguardando...'
             };
             setAgents([fallbackAgent]);
             runAgentsParallel([fallbackAgent]);
        }
    };

    const runAgentsParallel = async (currentAgents: Agent[]) => {
        setAgents(prev => prev.map(a => ({ ...a, status: 'working', currentAction: 'Iniciando processos...' })));

        const agentPromises = currentAgents.map(async (agent) => {
            try {
                await new Promise(r => setTimeout(r, 1500 + Math.random() * 2500)); // Delay simulado para ver a animação
                setAgents(prev => prev.map(a => a.id === agent.id ? { ...a, currentAction: 'Gerando conteúdo...' } : a));

                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash',
                    config: {
                        systemInstruction: `Você é um ${agent.role}. Complete sua tarefa: "${agent.task}". Projeto: "${prompt}".`
                    },
                    contents: [{ role: 'user', parts: [{ text: "Execute agora." }] }]
                });

                setAgents(prev => prev.map(a => a.id === agent.id ? { 
                    ...a, 
                    status: 'completed', 
                    output: response.text,
                    currentAction: 'Finalizado.'
                } : a));

            } catch (error) {
                setAgents(prev => prev.map(a => a.id === agent.id ? { ...a, status: 'failed', currentAction: 'Falha.' } : a));
            }
        });

        await Promise.all(agentPromises);
        setIsAllDone(true);
    };

    const getFinalConsolidatedOutput = () => {
        return agents.map(a => `## ${a.role.toUpperCase()}\n\n${a.output}`).join('\n\n---\n\n');
    };

    // Converter Agentes para TimelineItems para a nova animação
    const timelineData: TimelineItem[] = agents.map(agent => ({
        id: agent.id,
        title: agent.role,
        date: 'Hoje',
        content: agent.task, // Mostra a tarefa como conteúdo principal no card
        category: 'AI',
        icon: iconMap[agent.avatar_icon] || Users,
        relatedIds: [],
        status: agent.status,
        energy: agent.status === 'working' ? Math.floor(Math.random() * 30) + 70 : agent.status === 'completed' ? 100 : 20,
        currentAction: agent.currentAction
    }));

    const handleTimelineItemClick = (item: TimelineItem) => {
        const agent = agents.find(a => a.id === item.id);
        if (agent && agent.status === 'completed') {
            setSelectedAgent(agent);
        }
    };

    const handleCopy = (text: string) => navigator.clipboard.writeText(text);
    const handleDownload = (text: string, filename: string) => {
        const element = document.createElement("a");
        const file = new Blob([text], { type: 'text/plain' });
        element.href = URL.createObjectURL(file);
        element.download = filename;
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
    };

    return (
        <div className="h-full w-full p-6 md:p-10 text-white flex flex-col overflow-hidden relative">
            <DottedSurface className="opacity-30" />
            
            {/* Header */}
            <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-4 mb-8 flex-shrink-0 relative z-10"
            >
                <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                    <Users className="w-7 h-7 text-white" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                        Equipe de IA <Sparkles className="w-5 h-5 text-emerald-400" />
                    </h1>
                    <p className="text-neutral-400 mt-1">Sua força de trabalho digital sob demanda.</p>
                </div>
            </motion.div>

            {!hasStarted ? (
                // Estado Inicial: Input
                <div className="flex-1 flex flex-col items-center justify-center max-w-3xl mx-auto w-full relative z-10">
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="w-full bg-neutral-900/60 border border-white/10 rounded-3xl p-8 backdrop-blur-xl shadow-2xl"
                    >
                        <h2 className="text-2xl font-medium mb-6 text-center">Qual é o seu próximo grande projeto?</h2>
                        <textarea
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="Ex: Preciso de uma campanha completa para lançar um novo tênis de corrida sustentável."
                            className="w-full min-h-[150px] bg-black/40 border border-white/10 rounded-xl p-4 text-white placeholder:text-neutral-500 focus:outline-none focus:border-emerald-500/50 transition-colors resize-none mb-6"
                        />
                        <motion.button
                            onClick={handleStartTeam}
                            disabled={!prompt.trim()}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className={cn(
                                "w-full py-4 rounded-xl font-medium text-lg flex items-center justify-center gap-2 transition-all",
                                prompt.trim() 
                                    ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-500/25" 
                                    : "bg-neutral-800 text-neutral-500 cursor-not-allowed"
                            )}
                        >
                            <Users className="w-5 h-5" />
                            Montar Minha Equipe
                        </motion.button>
                    </motion.div>
                </div>
            ) : (
                // Estado Rodando: Nova Animação Orbital
                <div className="flex-1 flex flex-col overflow-hidden relative z-10">
                    {/* Barra de Status */}
                    <div className="flex items-center justify-between mb-4 flex-shrink-0 z-20 relative">
                        <div className="flex items-center gap-3 bg-black/60 py-2 px-4 rounded-full backdrop-blur-md border border-white/10">
                            {isPlanning ? (
                                <>
                                    <CircleDotDashed className="w-5 h-5 text-blue-400 animate-spin" />
                                    <span className="text-blue-200 animate-pulse">Contratando especialistas...</span>
                                </>
                            ) : !isAllDone ? (
                                <>
                                    <CircleDotDashed className="w-5 h-5 text-amber-400 animate-spin" />
                                    <span className="text-amber-200">Equipe trabalhando...</span>
                                </>
                            ) : (
                                <>
                                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                                    <span className="text-emerald-200 font-medium">Projeto concluído!</span>
                                </>
                            )}
                        </div>
                        
                        {isAllDone && (
                            <motion.button
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                onClick={() => setShowFinalModal(true)}
                                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full font-medium shadow-lg shadow-emerald-500/20 flex items-center gap-2 transition-all"
                            >
                                <Sparkles className="w-4 h-4" />
                                Ver Resultado Final
                            </motion.button>
                        )}
                    </div>

                    {/* Nova Animação Orbital substituindo o Grid */}
                    <div className="flex-1 relative min-h-0">
                         <RadialOrbitalTimeline 
                            timelineData={timelineData} 
                            onItemClick={handleTimelineItemClick}
                         />
                    </div>
                </div>
            )}

            {/* Modals Originais (Preservados) */}
            <AnimatePresence>
                {selectedAgent && (
                    <ResultModal 
                        title={selectedAgent.role} 
                        content={selectedAgent.output} 
                        onClose={() => setSelectedAgent(null)}
                        onCopy={() => handleCopy(selectedAgent.output)}
                        onDownload={() => handleDownload(selectedAgent.output, `${selectedAgent.role.replace(/\s+/g, '_').toLowerCase()}.txt`)}
                    />
                )}
                {showFinalModal && (
                    <ResultModal 
                        title="Resultado Final Consolidado" 
                        content={getFinalConsolidatedOutput()} 
                        onClose={() => setShowFinalModal(false)}
                        isFinal
                        onCopy={() => handleCopy(getFinalConsolidatedOutput())}
                        onDownload={() => handleDownload(getFinalConsolidatedOutput(), "projeto_completo.txt")}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}

interface ResultModalProps {
    title: string;
    content: string;
    onClose: () => void;
    isFinal?: boolean;
    onCopy: () => void;
    onDownload: () => void;
}

function ResultModal({ title, content, onClose, isFinal, onCopy, onDownload }: ResultModalProps) {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4 md:p-8"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.95, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className={cn(
                    "bg-[#0A0A0A] border border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col w-full",
                    isFinal ? "max-w-5xl h-[90vh]" : "max-w-3xl h-[80vh]"
                )}
            >
                <div className={cn(
                    "px-6 py-4 flex items-center justify-between border-b border-white/10",
                    isFinal ? "bg-emerald-950/40" : "bg-neutral-900/80"
                )}>
                    <h3 className="text-xl font-bold flex items-center gap-2 text-white">
                        {isFinal && <Sparkles className="w-5 h-5 text-emerald-400" />}
                        {title}
                    </h3>
                    <div className="flex items-center gap-2">
                        <button onClick={onCopy} className="p-2 hover:bg-white/10 rounded-lg text-neutral-400 hover:text-white transition-colors" title="Copiar">
                            <Copy className="w-5 h-5" />
                        </button>
                        <button onClick={onDownload} className="p-2 hover:bg-white/10 rounded-lg text-neutral-400 hover:text-white transition-colors" title="Baixar">
                            <Download className="w-5 h-5" />
                        </button>
                        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg text-neutral-400 hover:text-white transition-colors ml-2">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-8 bg-black/40 custom-scrollbar">
                    <div className="prose prose-invert max-w-none whitespace-pre-wrap leading-relaxed text-neutral-300 text-base">
                        {content}
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
}
