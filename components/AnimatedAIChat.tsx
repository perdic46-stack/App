
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, Copy, Download, X, Paperclip, Globe, Search, LineChart, Bitcoin as BitcoinIcon, Sparkles, Users, BarChart3 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { cn } from "@/lib/utils";
import { View } from '../App';
import Plan, { Task } from './Plan';

interface Message {
    id: string;
    role: 'user' | 'model';
    content: string;
}

interface AnimatedAIChatProps {
    onNavigate: (view: View) => void;
}

export function AnimatedAIChat({ onNavigate }: AnimatedAIChatProps) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
    const [isSearchEnabled, setIsSearchEnabled] = useState(false);
    const [processingTasks, setProcessingTasks] = useState<Task[]>([]);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, processingTasks]); // Scroll when tasks update too

    const adjustHeight = () => {
        const textarea = textareaRef.current;
        if (!textarea) return;
        textarea.style.height = 'auto';
        textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
    };

    const handleSendMessage = async (text: string) => {
        if (!text.trim() || isLoading) return;

        const userMessage: Message = { id: Date.now().toString(), role: 'user', content: text };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        if (textareaRef.current) textareaRef.current.style.height = 'auto';
        setIsLoading(true);

        // Initialize thinking tasks based on input type (basic simulation of "real" AI steps)
        const initialTasks: Task[] = [
            { 
                id: '1', 
                title: 'Analisando Intenção', 
                status: 'in-progress',
                description: 'Processando linguagem natural para identificar objetivo.',
                subtasks: [
                     { id: '1.1', title: 'Tokenização do prompt', status: 'in-progress' },
                     { id: '1.2', title: 'Identificação de entidades', status: 'pending' }
                ]
            },
            { 
                id: '2', 
                title: isSearchEnabled ? 'Pesquisando na Web' : 'Recuperando Conhecimento', 
                status: 'pending',
                description: isSearchEnabled ? 'Buscando fontes externas relevantes.' : 'Acessando base de conhecimento interna.'
            },
            { 
                id: '3', 
                title: 'Gerando Resposta', 
                status: 'pending',
                description: 'Formulando resposta final coerente.'
            }
        ];
        setProcessingTasks(initialTasks);

        // Simulate progress through tasks
        const t1 = setTimeout(() => {
            setProcessingTasks(prev => [
                { ...prev[0], status: 'completed', subtasks: prev[0].subtasks?.map(s => ({...s, status: 'completed'})) },
                { ...prev[1], status: 'in-progress' },
                prev[2]
            ]);
        }, 1500);

        const t2 = setTimeout(() => {
             setProcessingTasks(prev => [
                prev[0],
                { ...prev[1], status: 'completed' },
                { ...prev[2], status: 'in-progress' }
            ]);
        }, 3000);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            
            let systemInstruction = "Você é o BVBV IA, um assistente central avançado. Seja conciso, útil e direto.";
            if (isSearchEnabled) {
                systemInstruction += " Você está no modo de PESQUISA AVANÇADA. Forneça respostas detalhadas, abrangentes e, se possível, cite fontes ou considere múltiplos pontos de vista sobre o tópico.";
            }

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: { role: 'user', parts: [{ text: text }] },
                config: { systemInstruction: systemInstruction }
            });

            // Complete all tasks before showing message
            clearTimeout(t1);
            clearTimeout(t2);
            setProcessingTasks(prev => prev.map(t => ({ 
                ...t, 
                status: 'completed' as const,
                subtasks: t.subtasks?.map(s => ({...s, status: 'completed' as const}))
            })));
            
            await new Promise(resolve => setTimeout(resolve, 800)); // Show all green briefly

            const botMessage: Message = { 
                id: (Date.now() + 1).toString(), 
                role: 'model', 
                content: response.text 
            };
            setMessages(prev => [...prev, botMessage]);
        } catch (error) {
            console.error("Error sending message:", error);
            setProcessingTasks(prev => prev.map(t => t.status === 'in-progress' ? { ...t, status: 'failed' as const } : t));
            await new Promise(resolve => setTimeout(resolve, 1500)); // Show fail briefly
            
            const errorMessage: Message = { 
                id: (Date.now() + 1).toString(), 
                role: 'model', 
                content: "Erro ao processar solicitação. Tente novamente." 
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
            setProcessingTasks([]);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage(input);
        }
    };

    const handleFileClick = () => fileInputRef.current?.click();
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            alert(`Arquivo "${e.target.files[0].name}" selecionado (simulação).`);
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
        <div className="flex flex-col h-full w-full bg-black relative overflow-hidden">
            {/* Chat History Area */}
            <div className={cn(
                "flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar transition-all duration-500",
                messages.length === 0 && processingTasks.length === 0 ? "opacity-0 pointer-events-none" : "opacity-100"
            )}>
                <div className="max-w-3xl mx-auto space-y-6 pb-32">
                    {messages.map((msg) => (
                        <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={cn(
                                "flex gap-4 w-full group",
                                msg.role === 'user' ? "justify-end" : "justify-start"
                            )}
                        >
                            {msg.role === 'model' && (
                                <div className="h-8 px-3 rounded-full bg-neutral-800 flex items-center justify-center flex-shrink-0 mt-1 gap-2 border border-white/5">
                                    <Bot className="w-4 h-4 text-emerald-500" />
                                    <span className="text-xs font-medium text-neutral-300">BVBV IA</span>
                                </div>
                            )}
                            <div 
                                className={cn(
                                    "px-5 py-3.5 rounded-2xl max-w-[85%] md:max-w-[75%] text-base leading-relaxed cursor-pointer transition-all",
                                    msg.role === 'user' 
                                        ? "bg-neutral-900 text-white border border-white/10" 
                                        : "bg-transparent text-neutral-200 hover:bg-white/5"
                                )}
                                onClick={() => msg.role === 'model' && setSelectedMessage(msg)}
                            >
                                <div className="whitespace-pre-wrap">{msg.content}</div>
                            </div>
                        </motion.div>
                    ))}

                    {/* Processing Plan Display */}
                    <AnimatePresence>
                        {processingTasks.length > 0 && (
                            <motion.div
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                                className="flex justify-start w-full"
                            >
                                <div className="flex gap-4 w-full max-w-3xl">
                                     <div className="h-8 px-3 rounded-full bg-neutral-800 flex items-center justify-center flex-shrink-0 mt-1 gap-2 border border-white/5">
                                        <Bot className="w-4 h-4 text-emerald-500" />
                                        <span className="text-xs font-medium text-neutral-300">BVBV IA</span>
                                    </div>
                                    <Plan tasks={processingTasks} />
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                    <div ref={messagesEndRef} />
                </div>
            </div>

            {/* Empty State - Centered Logo */}
            {messages.length === 0 && processingTasks.length === 0 && (
                <div className="absolute inset-0 flex flex-col items-center justify-center z-10 pb-32 pointer-events-none">
                    <h1 className="text-6xl md:text-8xl font-bold text-white tracking-tighter">
                        BVBV IA
                    </h1>
                </div>
            )}

            {/* Input Area */}
             <div className={cn(
                "w-full px-4 z-20 transition-all duration-500 ease-out flex flex-col items-center",
                messages.length === 0 && processingTasks.length === 0 ? "absolute bottom-[25vh] left-0 right-0" : "fixed bottom-0 left-0 right-0 md:relative md:bottom-auto bg-gradient-to-t from-black via-black pt-6 pb-6"
            )}>
                <div className={cn("w-full max-w-3xl", (messages.length > 0 || processingTasks.length > 0) && "md:mb-0")}>
                    <div className="bg-[#0A0A0A] border border-white/10 rounded-3xl p-3 shadow-2xl relative overflow-hidden group focus-within:border-white/20 transition-all">
                        <textarea
                            ref={textareaRef}
                            value={input}
                             onChange={(e) => {
                                setInput(e.target.value);
                                adjustHeight();
                            }}
                            onKeyDown={handleKeyDown}
                            placeholder="qualquer coisa..."
                            rows={1}
                            className="w-full bg-transparent border-none text-white placeholder:text-neutral-600 focus:outline-none resize-none min-h-[24px] max-h-[200px] text-base px-2 py-1 mb-3 custom-scrollbar"
                        />

                        {/* Toolbar */}
                        <div className="flex items-center justify-between px-1">
                            <div className="flex items-center gap-1.5">
                                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                                <button onClick={handleFileClick} className="p-2 text-neutral-500 hover:text-white transition-colors rounded-lg hover:bg-white/5" title="Anexar arquivo">
                                    <Paperclip className="w-4 h-4" />
                                </button>
                                <button className="p-2 text-neutral-500 hover:text-white transition-colors rounded-lg hover:bg-white/5" title="Pesquisar na Web">
                                    <Globe className="w-4 h-4" />
                                </button>
                                <button 
                                    onClick={() => setIsSearchEnabled(!isSearchEnabled)}
                                    className={cn(
                                        "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ml-2 transition-all duration-300 border",
                                        isSearchEnabled ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" : "bg-neutral-900/50 text-neutral-500 border-white/5"
                                    )}
                                >
                                    <Search className="w-3.5 h-3.5" />
                                    <span>Pesquisa Avançada</span>
                                </button>
                                <button onClick={() => onNavigate('market')} className="p-2 text-neutral-500 hover:text-white transition-colors rounded-lg hover:bg-white/5 ml-2" title="Mercado"><LineChart className="w-4 h-4" /></button>
                                <button onClick={() => onNavigate('bitcoin')} className="p-2 text-neutral-500 hover:text-white transition-colors rounded-lg hover:bg-white/5" title="Bitcoin"><BitcoinIcon className="w-4 h-4" /></button>
                                <button onClick={() => onNavigate('image')} className="p-2 text-neutral-500 hover:text-white transition-colors rounded-lg hover:bg-white/5" title="Gerar Imagem"><Sparkles className="w-4 h-4" /></button>
                            </div>
                            <button onClick={() => handleSendMessage(input)} disabled={!input.trim() || isLoading} className={cn("p-2 rounded-lg transition-all", input.trim() ? "text-white hover:bg-white/10" : "text-neutral-700")}>
                                <Send className="w-4 h-4" />
                            </button>
                        </div>
                     </div>

                     <AnimatePresence>
                        {messages.length === 0 && processingTasks.length === 0 && (
                             <motion.div 
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 10 }}
                                className="flex items-center justify-center gap-3 mt-6"
                             >
                                 <button onClick={() => onNavigate('team')} className="flex items-center gap-2 px-4 py-2 bg-[#0A0A0A] border border-white/10 rounded-full text-neutral-400 text-sm hover:text-white hover:border-emerald-500/30 transition-all group">
                                     <Users className="w-4 h-4 group-hover:text-emerald-400 transition-colors" />
                                     <span>Equipe de IA</span>
                                 </button>
                                 <button onClick={() => onNavigate('analytics')} className="flex items-center gap-2 px-4 py-2 bg-[#0A0A0A] border border-white/10 rounded-full text-neutral-400 text-sm hover:text-white hover:border-emerald-500/30 transition-all group">
                                     <BarChart3 className="w-4 h-4 group-hover:text-emerald-400 transition-colors" />
                                     <span>Análise</span>
                                 </button>
                             </motion.div>
                         )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Message Modal */}
            <AnimatePresence>
                {selectedMessage && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
                        onClick={() => setSelectedMessage(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.95, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.95, y: 20 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-[#0A0A0A] border border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col w-full max-w-2xl max-h-[80vh]"
                        >
                            <div className="px-6 py-4 bg-neutral-900/80 border-b border-white/10 flex items-center justify-between">
                                <h3 className="text-lg font-medium text-white flex items-center gap-2">
                                    <Bot className="w-5 h-5 text-emerald-500" /> 
                                    BVBV IA
                                </h3>
                                <div className="flex items-center gap-1">
                                    <button onClick={() => handleCopy(selectedMessage.content)} className="p-2 hover:bg-white/10 rounded-lg text-neutral-400 hover:text-white transition-colors"><Copy className="w-4 h-4" /></button>
                                    <button onClick={() => handleDownload(selectedMessage.content, `resposta-ia-${selectedMessage.id}.txt`)} className="p-2 hover:bg-white/10 rounded-lg text-neutral-400 hover:text-white transition-colors"><Download className="w-4 h-4" /></button>
                                    <button onClick={() => setSelectedMessage(null)} className="p-2 hover:bg-white/10 rounded-lg text-neutral-400 hover:text-white transition-colors ml-2"><X className="w-5 h-5" /></button>
                                </div>
                            </div>
                            <div className="flex-1 overflow-y-auto p-6 bg-black/50 custom-scrollbar">
                                <div className="whitespace-pre-wrap text-neutral-300 leading-relaxed">{selectedMessage.content}</div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
