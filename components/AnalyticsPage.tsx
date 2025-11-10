import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart3, PieChart, LineChart, Sparkles, ArrowRight, Copy, Download, X, BrainCircuit, TrendingUp, Lightbulb, RotateCcw } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { cn } from '@/lib/utils';
import { DottedSurface } from './ui/DottedSurface';
import { HoloCard } from './ui/HoloCard';

// Interfaces para os dados estruturados da IA
interface ChartDataItem {
    label: string;
    value: number;
}

interface AnalysisResult {
    chart_data: ChartDataItem[];
    chart_type: 'bar' | 'line' | 'pie';
    summary: {
        total_revenue: string;
        key_insight: string;
    };
    improvements: string[];
    full_report: string;
}

export function AnalyticsPage() {
    const [prompt, setPrompt] = useState("");
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [result, setResult] = useState<AnalysisResult | null>(null);
    const [showModal, setShowModal] = useState(false);

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const handleAnalyze = async () => {
        if (!prompt.trim()) return;
        setIsAnalyzing(true);
        setResult(null);

        try {
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                config: {
                    responseMimeType: "application/json",
                    systemInstruction: `Você é um analista de dados especialista. Sua tarefa é ler o texto desestruturado do usuário sobre vendas ou performance e converter em dados estruturados para análise.
                    Retorne um JSON com:
                    - 'chart_data': Array de objetos { label: string, value: number } para criar um gráfico. Escolha as categorias mais relevantes do texto (ex: por modelo, por dia, por tipo).
                    - 'chart_type': Sugira o melhor tipo: 'bar' (comparação), 'line' (tendência temporal), ou 'pie' (distribuição).
                    - 'summary': Objeto com 'total_revenue' (string formatada, ex: "R$ 1.200,00") e 'key_insight' (uma frase curta sobre o principal achado).
                    - 'improvements': Array de 3 a 5 strings com sugestões táticas e acionáveis para melhorar os resultados baseados nos dados.
                    - 'full_report': Um relatório textual completo em Markdown detalhando a análise, tendências observadas e explicando as sugestões. Seja profissional e detalhista.`
                },
                contents: [{ role: 'user', parts: [{ text: `Analise estes dados: "${prompt}"` }] }]
            });

            const data = JSON.parse(response.text) as AnalysisResult;
            setResult(data);

        } catch (error) {
            console.error("Erro na análise:", error);
            // Fallback básico em caso de erro de parsing
            setResult({
                 chart_data: [], chart_type: 'bar',
                 summary: { total_revenue: '-', key_insight: 'Não foi possível estruturar os dados. Tente ser mais específico.' },
                 improvements: ['Tente detalhar mais os valores e categorias.'],
                 full_report: 'Erro ao gerar relatório.'
            });
        } finally {
            setIsAnalyzing(false);
        }
    };

    const resetAnalysis = () => {
        setResult(null);
        setPrompt("");
    };

    return (
        <div className="h-full w-full p-6 md:p-10 text-white flex flex-col overflow-hidden relative">
            <DottedSurface className="opacity-30" />

             {/* Header */}
             <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between mb-8 flex-shrink-0 relative z-10"
            >
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-emerald-600 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                        <BarChart3 className="w-7 h-7 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                            Análise Inteligente <BrainCircuit className="w-5 h-5 text-emerald-400" />
                        </h1>
                        <p className="text-neutral-400 mt-1">Transforme dados brutos em insights visuais.</p>
                    </div>
                </div>
                {result && (
                    <motion.button
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        onClick={resetAnalysis}
                        className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl flex items-center gap-2 text-sm transition-colors"
                    >
                        <RotateCcw className="w-4 h-4" />
                        Nova Análise
                    </motion.button>
                )}
            </motion.div>

            <div className="flex-1 flex flex-col overflow-hidden relative z-10">
                {!result ? (
                    // Initial Input State (Centered, identical to Team Page style)
                    <div className="flex-1 flex flex-col items-center justify-center max-w-3xl mx-auto w-full relative z-10">
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="w-full bg-neutral-900/60 border border-white/10 rounded-3xl p-8 backdrop-blur-xl shadow-2xl"
                        >
                            <h2 className="text-2xl font-medium mb-6 text-center">Quais dados você quer analisar hoje?</h2>
                            <textarea
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                placeholder="Ex: Ontem vendi 3 camisetas modelo X por R$50 cada, e 2 calças modelo Y por R$100 cada. Tive um custo total de R$150."
                                className="w-full min-h-[150px] bg-black/40 border border-white/10 rounded-xl p-4 text-white placeholder:text-neutral-500 focus:outline-none focus:border-emerald-500/50 transition-colors resize-none mb-6"
                            />
                            <motion.button
                                onClick={handleAnalyze}
                                disabled={isAnalyzing || !prompt.trim()}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                className={cn(
                                    "w-full py-4 rounded-xl font-medium text-lg flex items-center justify-center gap-2 transition-all relative overflow-hidden",
                                    prompt.trim() 
                                        ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-500/25" 
                                        : "bg-neutral-800 text-neutral-500 cursor-not-allowed"
                                )}
                            >
                                {isAnalyzing ? (
                                    <Sparkles className="w-5 h-5 animate-spin" />
                                ) : (
                                    <>
                                        <TrendingUp className="w-5 h-5" />
                                        Analisar Dados
                                    </>
                                )}
                                {isAnalyzing && (
                                    <motion.div 
                                        className="absolute inset-0 bg-white/20"
                                        initial={{ x: '-100%' }}
                                        animate={{ x: '100%' }}
                                        transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                                    />
                                )}
                            </motion.button>
                        </motion.div>
                    </div>
                ) : (
                    // Results Section (Full Screen)
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex-1 flex flex-col gap-6 overflow-y-auto p-2"
                    >
                        {/* Top Row: Chart & Key Metrics */}
                        <div className="flex flex-col lg:flex-row gap-6 flex-shrink-0 lg:h-[450px]">
                            {/* Animated Chart with Holo Effect */}
                            <HoloCard className="flex-1 p-8 flex flex-col shadow-2xl">
                                <h3 className="text-xl font-medium mb-6 flex items-center gap-2 text-neutral-300">
                                    {result.chart_type === 'bar' && <BarChart3 className="w-6 h-6 text-emerald-400" />}
                                    {result.chart_type === 'line' && <LineChart className="w-6 h-6 text-emerald-400" />}
                                    {result.chart_type === 'pie' && <PieChart className="w-6 h-6 text-emerald-400" />}
                                    Visualização de Performance
                                </h3>
                                <div className="flex-1 w-full flex items-end justify-around gap-4 px-4 pb-4 min-h-[250px]">
                                    <AnimatedBarChart data={result.chart_data} />
                                </div>
                            </HoloCard>

                            {/* Summary Card */}
                            <div className="lg:w-80 bg-gradient-to-br from-emerald-600/20 to-teal-600/20 border border-emerald-500/30 rounded-3xl p-8 flex flex-col justify-center shadow-2xl backdrop-blur-xl">
                                <h4 className="text-emerald-300 text-sm font-medium uppercase tracking-wider mb-3">Resultado Total</h4>
                                <div className="text-5xl font-bold text-white mb-8">{result.summary.total_revenue}</div>
                                <div className="bg-emerald-500/20 rounded-2xl p-5 border border-emerald-500/20 relative z-20">
                                    <Sparkles className="w-6 h-6 text-emerald-400 mb-3" />
                                    <p className="text-base text-emerald-100 leading-relaxed font-medium">
                                        "{result.summary.key_insight}"
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Bottom Row: Improvements */}
                        <div className="flex-1 p-8 flex flex-col lg:flex-row gap-8 shadow-2xl bg-neutral-900/60 border border-white/10 rounded-3xl backdrop-blur-xl">
                            <div className="flex-1">
                                <h3 className="text-xl font-medium mb-6 flex items-center gap-3 text-amber-400">
                                    <Lightbulb className="w-6 h-6" />
                                    Sugestões de Melhoria
                                </h3>
                                <ul className="space-y-4">
                                    {result.improvements.map((imp, idx) => (
                                        <motion.li 
                                            key={idx}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: idx * 0.1 + 0.3 }}
                                            className="flex items-start gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 relative z-20"
                                        >
                                            <div className="w-7 h-7 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                                                <span className="text-amber-400 text-sm font-bold">{idx + 1}</span>
                                            </div>
                                            <p className="text-neutral-300 text-base leading-relaxed">{imp}</p>
                                        </motion.li>
                                    ))}
                                </ul>
                            </div>
                            <div className="flex lg:flex-col items-end justify-end lg:justify-start gap-4 relative z-20 lg:w-64">
                                <motion.button
                                    onClick={() => setShowModal(true)}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="w-full px-6 py-4 bg-white text-black rounded-xl font-medium flex items-center justify-center gap-2 shadow-lg shadow-white/10"
                                >
                                    Ver Relatório Completo
                                    <ArrowRight className="w-5 h-5" />
                                </motion.button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </div>

            {/* Full Report Modal */}
            <AnimatePresence>
                {showModal && result && (
                    <ReportModal 
                        content={result.full_report} 
                        onClose={() => setShowModal(false)} 
                    />
                )}
            </AnimatePresence>
        </div>
    );
}

function AnimatedBarChart({ data }: { data: ChartDataItem[] }) {
    if (!data || data.length === 0) {
        return <div className="h-full w-full flex items-center justify-center text-neutral-500 text-sm">Sem dados para exibir</div>;
    }
    const maxValue = Math.max(...data.map(d => d.value)) || 1; // Avoid division by zero
    
    return (
        <>
            {data.map((item, index) => (
                <div key={index} className="flex flex-col items-center justify-end h-full flex-1 gap-3 group relative z-20">
                    <div className="relative w-full max-w-[80px] flex items-end h-full">
                         <motion.div
                            initial={{ height: "0%" }}
                            animate={{ height: `${(item.value / maxValue) * 100}%` }}
                            transition={{ duration: 1, delay: index * 0.1, type: "spring" }}
                            className="w-full bg-gradient-to-t from-emerald-500 to-teal-400 rounded-t-xl opacity-90 group-hover:opacity-100 transition-opacity relative"
                        >
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.8 + index * 0.1 }}
                                className="absolute -top-10 left-1/2 -translate-x-1/2 bg-white/10 px-3 py-1.5 rounded-lg text-sm font-medium text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-white/20 backdrop-blur-md"
                            >
                                {item.value}
                            </motion.div>
                        </motion.div>
                    </div>
                    <span className="text-sm text-neutral-400 truncate max-w-[100px] text-center font-medium" title={item.label}>
                        {item.label}
                    </span>
                </div>
            ))}
        </>
    );
}

function ReportModal({ content, onClose }: { content: string, onClose: () => void }) {
    const handleCopy = () => navigator.clipboard.writeText(content);
    const handleDownload = () => {
        const blob = new Blob([content], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "relatorio_analise.md";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 md:p-8"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.95, y: 30 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 30 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-[#0A0A0B] border border-white/10 rounded-2xl w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden"
            >
                <div className="px-8 py-5 bg-neutral-900/50 border-b border-white/10 flex items-center justify-between">
                    <h3 className="text-2xl font-bold text-white flex items-center gap-3">
                        <BrainCircuit className="w-6 h-6 text-emerald-400" />
                        Relatório Detalhado
                    </h3>
                    <div className="flex items-center gap-2">
                         <button onClick={handleCopy} className="p-2.5 hover:bg-white/10 rounded-xl text-neutral-400 hover:text-white transition-colors" title="Copiar">
                            <Copy className="w-5 h-5" />
                        </button>
                        <button onClick={handleDownload} className="p-2.5 hover:bg-white/10 rounded-xl text-neutral-400 hover:text-white transition-colors" title="Baixar">
                            <Download className="w-5 h-5" />
                        </button>
                        <button onClick={onClose} className="p-2.5 hover:bg-white/10 rounded-xl text-neutral-400 hover:text-white transition-colors ml-2">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>
                <div className="flex-1 p-8 overflow-y-auto custom-scrollbar bg-black/20">
                     <div className="prose prose-invert prose-lg max-w-none whitespace-pre-wrap leading-relaxed text-neutral-300">
                        {content}
                    </div>
                </div>
            </motion.div>
        </motion.div>
    )
}
