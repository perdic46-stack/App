
import { useEffect, useRef, useCallback, useState } from "react";
import { cn } from "@/lib/utils";
import {
    SendIcon,
    LoaderIcon,
    User,
    Download,
    Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import * as React from "react"
import { GoogleGenAI, Modality } from "@google/genai";
import Plan, { Task } from "./Plan";

interface ImageMessage {
    id: string;
    role: 'user' | 'model';
    content?: string;
    imageUrl?: string;
    isLoading?: boolean;
    error?: boolean;
    processingTasks?: Task[]; // Add specific tasks for this message if needed, though we use global state for the active one
}

interface ImageCard {
    id: string
    src: string
    alt: string
    rotation: number
}

const dummyImages: ImageCard[] = [
    { id: "1", src: "https://picsum.photos/seed/ai1/300/400", alt: "Arte IA 1", rotation: 0 },
    { id: "2", src: "https://picsum.photos/seed/ai2/300/400", alt: "Arte IA 2", rotation: 15 },
    { id: "3", src: "https://picsum.photos/seed/ai3/300/400", alt: "Arte IA 3", rotation: -15 },
    { id: "4", src: "https://picsum.photos/seed/ai4/300/400", alt: "Arte IA 4", rotation: 30 },
    { id: "5", src: "https://picsum.photos/seed/ai5/300/400", alt: "Arte IA 5", rotation: -30 },
    { id: "6", src: "https://picsum.photos/seed/ai6/300/400", alt: "Arte IA 6", rotation: 45 },
];

export function ImageGenChat() {
    const [value, setValue] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const [messages, setMessages] = useState<ImageMessage[]>([]);
    const [processingTasks, setProcessingTasks] = useState<Task[]>([]);
    const chatContainerRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // States for Floating Cards
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const [rotatingCards, setRotatingCards] = useState<number[]>([]);

    // Continuous rotation animation for cards
    useEffect(() => {
        if (messages.length > 0) return;
        const interval = setInterval(() => {
            setRotatingCards((prev) => prev.map((_, i) => (prev[i] + 0.2) % 360))
        }, 30);
        return () => clearInterval(interval);
    }, [messages.length]);

    // Initialize rotating cards
    useEffect(() => {
        setRotatingCards(dummyImages.map((_, i) => i * (360 / dummyImages.length)));
    }, []);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setMousePosition({
            x: (e.clientX - rect.left) / rect.width,
            y: (e.clientY - rect.top) / rect.height,
        });
    }

    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTo({
                top: chatContainerRef.current.scrollHeight,
                behavior: 'smooth'
            });
        }
    }, [messages, processingTasks]);

    const adjustHeight = useCallback(() => {
        const textarea = textareaRef.current;
        if (!textarea) return;
        textarea.style.height = '60px';
        const newHeight = Math.max(60, Math.min(textarea.scrollHeight, 200));
        textarea.style.height = `${newHeight}px`;
    }, []);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            if (value.trim()) handleSendMessage();
        }
    };

    const handleSendMessage = async () => {
        const prompt = value.trim();
        if (!prompt || isTyping) return;

        const userMsgId = Date.now().toString();
        const modelMsgId = (Date.now() + 1).toString();

        setMessages(prev => [
            ...prev,
            { id: userMsgId, role: 'user', content: prompt },
            { id: modelMsgId, role: 'model', isLoading: true }
        ]);
        
        setValue("");
        adjustHeight();
        setIsTyping(true);

        // Set initial realistic image generation tasks
        setProcessingTasks([
            { id: '1', title: 'Interpretando descrição', status: 'in-progress' },
            { id: '2', title: 'Otimizando prompt para Nanobanana', status: 'pending' },
            { id: '3', title: 'Renderizando arte final', status: 'pending' }
        ]);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            
            // Simulate Task 1 Completion
            await new Promise(r => setTimeout(r, 1000));
            setProcessingTasks(prev => prev.map(t => t.id === '1' ? { ...t, status: 'completed' } : t.id === '2' ? { ...t, status: 'in-progress' } : t));

            // Simulate Task 2 Completion
            await new Promise(r => setTimeout(r, 800));
            setProcessingTasks(prev => prev.map(t => t.id === '2' ? { ...t, status: 'completed' } : t.id === '3' ? { ...t, status: 'in-progress' } : t));

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image',
                contents: { parts: [{ text: prompt }] },
                config: { responseModalities: [Modality.IMAGE] },
            });

             // Final Task Completion
            setProcessingTasks(prev => prev.map(t => t.id === '3' ? { ...t, status: 'completed' } : t));
            await new Promise(r => setTimeout(r, 500)); // Give user time to see "Completed"

            let imageUrl = null;
            if (response.candidates?.[0]?.content?.parts) {
                for (const part of response.candidates[0].content.parts) {
                    if (part.inlineData && part.inlineData.mimeType.startsWith('image/')) {
                        imageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
                        break;
                    }
                }
            }

            if (imageUrl) {
                 setMessages(prev => prev.map(msg => 
                    msg.id === modelMsgId 
                        ? { ...msg, isLoading: false, imageUrl: imageUrl! } 
                        : msg
                ));
            } else {
                 throw new Error("Nenhuma imagem gerada na resposta.");
            }

        } catch (error) {
            console.error("Erro na geração de imagem:", error);
            setProcessingTasks(prev => prev.map(t => t.status === 'in-progress' ? { ...t, status: 'failed' } : t));
            setMessages(prev => prev.map(msg => 
                msg.id === modelMsgId 
                    ? { ...msg, isLoading: false, error: true, content: "Desculpe, não consegui gerar a imagem. Tente novamente com um prompt diferente." } 
                    : msg
            ));
        } finally {
            setIsTyping(false);
            setProcessingTasks([]); // Clear tasks after done
        }
    };

    return (
        <div className="flex flex-col h-full w-full relative bg-black overflow-hidden" onMouseMove={messages.length === 0 ? handleMouseMove : undefined}>
            {/* Background Gradients */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-0 right-0 w-[50vw] h-[50vh] bg-emerald-600/5 rounded-full blur-[128px] animate-pulse" />
                <div className="absolute bottom-0 left-0 w-[50vw] h-[50vh] bg-teal-600/5 rounded-full blur-[128px] animate-pulse delay-1000" />
            </div>

            {/* Header (Fixed) */}
            <div className="absolute top-6 left-0 right-0 flex items-center justify-center z-20 pointer-events-none">
                <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-black/40 border border-white/10 backdrop-blur-xl shadow-2xl">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    <span className="text-sm font-medium text-white/90">Nanobanana Image Gen</span>
                </div>
            </div>

            {/* Main Content Area (Scrollable) */}
            <div 
                ref={chatContainerRef} 
                className="flex-1 overflow-y-auto custom-scrollbar relative z-10 flex flex-col"
            >
                {messages.length === 0 ? (
                    // Empty State - Perfectly Centered
                    <div className="flex-1 w-full h-full flex flex-col items-center justify-center min-h-[600px]">
                        <div className="relative w-full max-w-6xl h-[500px] flex items-center justify-center">
                            <div className="absolute inset-0 flex items-center justify-center" style={{ perspective: "1200px" }}>
                                {dummyImages.map((image, index) => {
                                const angle = (rotatingCards[index] || 0) * (Math.PI / 180)
                                const radius = 320 // Slightly reduced radius
                                const x = Math.cos(angle) * radius
                                const z = Math.sin(angle) * radius * 0.8

                                const perspectiveX = (mousePosition.y - 0.5) * -15
                                const perspectiveY = (mousePosition.x - 0.5) * 15

                                const opacity = (Math.sin(angle) + 1) / 2 * 0.6 + 0.4;
                                const scale = (Math.sin(angle) + 1) / 2 * 0.4 + 0.6;

                                return (
                                    <div
                                    key={image.id}
                                    className="absolute w-32 h-44 transition-all duration-75 ease-linear will-change-transform"
                                    style={{
                                        transform: `
                                        translate3d(${x}px, 0, ${z}px)
                                        rotateX(${perspectiveX}deg)
                                        rotateY(${perspectiveY + (rotatingCards[index] || 0) * -1}deg)
                                        scale(${scale})
                                        `,
                                        zIndex: Math.round(scale * 100),
                                        opacity: opacity
                                    }}
                                    >
                                    <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-2xl border border-white/10 bg-neutral-900">
                                        <img src={image.src} alt={image.alt} className="object-cover w-full h-full opacity-80" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                                    </div>
                                    </div>
                                )
                                })}
                            </div>
                        </div>
                    </div>
                ) : (
                    // Active Chat - Centered Container
                    <div className="w-full max-w-4xl mx-auto px-4 md:px-0 pt-32 pb-40 space-y-12 flex-1">
                        {messages.map((msg) => (
                            <motion.div 
                                key={msg.id} 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={cn("flex gap-4 w-full", msg.role === 'user' ? "justify-end" : "justify-start")}
                            >
                                {msg.role === 'model' && (
                                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center flex-shrink-0 shadow-lg mt-1">
                                        <Sparkles className="w-4 h-4 text-white" />
                                    </div>
                                )}
                                
                                {msg.role === 'user' ? (
                                    <div className="px-6 py-4 rounded-[2rem] bg-neutral-900 text-white/95 rounded-br-md max-w-[80%] border border-white/10 text-lg leading-relaxed break-words">
                                        {msg.content}
                                    </div>
                                ) : (
                                    <div className="flex flex-col gap-4 w-full max-w-2xl">
                                        {msg.isLoading ? (
                                            // Show Plan Component instead of simple loader
                                             <AnimatePresence mode="wait">
                                                {processingTasks.length > 0 && (
                                                     <motion.div
                                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                                        exit={{ opacity: 0, scale: 0.95 }}
                                                        className="w-full"
                                                     >
                                                        <Plan tasks={processingTasks} />
                                                     </motion.div>
                                                )}
                                             </AnimatePresence>
                                        ) : msg.error ? (
                                             <div className="p-5 rounded-[2rem] bg-red-500/10 border border-red-500/20 text-red-200">
                                                {msg.content}
                                            </div>
                                        ) : msg.imageUrl ? (
                                            <div className="relative group rounded-3xl overflow-hidden border border-white/10 bg-black/50 shadow-2xl transition-transform hover:scale-[1.01] duration-300">
                                                <img 
                                                    src={msg.imageUrl} 
                                                    alt="Generated by AI" 
                                                    className="w-full h-auto object-cover" 
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-end justify-between p-6">
                                                    <div className="flex items-center gap-2">
                                                        <Sparkles className="w-4 h-4 text-emerald-400" />
                                                        <span className="text-white/90 font-medium">Gerado por IA</span>
                                                    </div>
                                                    <a 
                                                        href={msg.imageUrl} 
                                                        download={`bvbv-ia-${msg.id}.png`}
                                                        className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-full backdrop-blur-md transition-colors flex items-center gap-2 border border-white/10 font-medium"
                                                    >
                                                        <Download className="w-4 h-4" />
                                                        Baixar
                                                    </a>
                                                </div>
                                            </div>
                                        ) : null}
                                    </div>
                                )}

                                {msg.role === 'user' && (
                                    <div className="w-9 h-9 rounded-full bg-neutral-800 flex items-center justify-center flex-shrink-0 border border-white/10 mt-1">
                                        <User className="w-4 h-4 text-white/70" />
                                    </div>
                                )}
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>

            {/* Input Area (Fixed Bottom Centered) */}
            <div className="absolute bottom-0 left-0 right-0 p-6 pb-8 z-30 flex justify-center bg-gradient-to-t from-black via-black/90 to-transparent pt-20 pointer-events-none">
                <div className="w-full max-w-3xl relative backdrop-blur-2xl bg-[#0A0A0A] border border-white/10 shadow-[0_0_50px_-12px_rgba(0,0,0,1)] rounded-[2rem] p-2 pl-6 flex items-end gap-3 transition-all duration-300 focus-within:border-emerald-500/30 focus-within:shadow-emerald-500/5 pointer-events-auto">
                     <textarea
                        ref={textareaRef}
                        value={value}
                        onChange={(e) => {
                            setValue(e.target.value);
                            adjustHeight();
                        }}
                        onKeyDown={handleKeyDown}
                        placeholder="Imagine algo incrível..."
                        className="w-full py-4 bg-transparent border-none text-white/90 focus:outline-none placeholder:text-white/30 placeholder:font-light resize-none min-h-[60px] max-h-[200px] text-lg custom-scrollbar"
                    />
                    <motion.button
                        type="button"
                        onClick={handleSendMessage}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        disabled={isTyping || !value.trim()}
                        className={cn(
                            "rounded-full w-12 h-12 mb-1.5 transition-all flex items-center justify-center flex-shrink-0",
                            value.trim() && !isTyping 
                                ? "bg-emerald-500 hover:bg-emerald-400 text-black shadow-lg shadow-emerald-500/20" 
                                : "bg-white/5 text-white/20"
                        )}
                    >
                        {isTyping ? <LoaderIcon className="w-5 h-5 animate-spin" /> : <SendIcon className="w-5 h-5" />}
                    </motion.button>
                </div>
            </div>
        </div>
    );
}
