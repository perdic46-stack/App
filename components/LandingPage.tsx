
import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, BrainCircuit, ShieldCheck, MessageSquare, ImageIcon, Bitcoin, Users, BarChart3 } from 'lucide-react';
import { DottedSurface } from './ui/DottedSurface';

interface LandingPageProps {
    onGetStarted: () => void;
}

export function LandingPage({ onGetStarted }: LandingPageProps) {
    return (
        <div className="relative min-h-screen w-full flex flex-col overflow-y-auto bg-[#050505] text-white custom-scrollbar">
            <DottedSurface className="opacity-40 fixed inset-0" />
            
            {/* Navbar */}
            <header className="w-full py-6 px-6 md:px-12 flex justify-between items-center relative z-20 sticky top-0 backdrop-blur-xl bg-[#050505]/50 border-b border-white/5">
                <div className="flex items-center gap-2">
                    <div className="w-9 h-9 bg-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                        <BrainCircuit className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xl font-bold tracking-tight">BVBV IA</span>
                </div>
                <button 
                    onClick={onGetStarted}
                    className="px-6 py-2.5 text-sm font-medium bg-white/5 hover:bg-white/10 border border-white/10 rounded-full transition-all"
                >
                    Entrar
                </button>
            </header>

            {/* Hero Section */}
            <main className="flex-1 flex flex-col items-center pt-20 md:pt-32 px-6 text-center relative z-10 pb-20">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-sm text-emerald-400 mb-8 backdrop-blur-md font-medium"
                >
                    <Sparkles className="w-4 h-4" />
                    <span>A Plataforma de IA Definitiva</span>
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="text-5xl md:text-8xl font-bold tracking-tighter mb-8 bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-white/40 max-w-5xl leading-[1.1]"
                >
                    Superinteligência para todas as suas tarefas.
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.4 }}
                    className="text-xl text-neutral-400 max-w-2xl mb-12 leading-relaxed"
                >
                    Do chat avançado à análise de mercado cripto, da geração de imagens à sua própria equipe de agentes autônomos. Tudo em um só lugar.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.6 }}
                    className="flex flex-col sm:flex-row gap-5"
                >
                    <button
                        onClick={onGetStarted}
                        className="px-10 py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full font-semibold text-lg flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 transition-all hover:scale-105 active:scale-95"
                    >
                        Acessar Plataforma
                        <ArrowRight className="w-5 h-5" />
                    </button>
                </motion.div>

                {/* Features Grid */}
                <motion.div 
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.8 }}
                    className="mt-32 w-full max-w-6xl"
                >
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-5xl font-bold mb-6">Todas as ferramentas que você precisa</h2>
                        <p className="text-neutral-400 text-lg max-w-2xl mx-auto">Nossa suíte integrada elimina a necessidade de múltiplas assinaturas.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
                        <FeatureCard 
                            icon={<MessageSquare className="w-6 h-6 text-emerald-400" />}
                            title="Chat Inteligente"
                            description="Converse com modelos avançados que entendem contexto, pesquisam na web e processam arquivos complexos."
                            delay={0.1}
                        />
                        <FeatureCard 
                            icon={<ImageIcon className="w-6 h-6 text-purple-400" />}
                            title="Geração de Imagens"
                            description="Crie visuais hiper-realistas ou artísticos instantaneamente com nosso motor Nanobanana."
                            delay={0.2}
                        />
                         <FeatureCard 
                            icon={<Bitcoin className="w-6 h-6 text-amber-400" />}
                            title="Análise Cripto"
                            description="Acompanhe o mercado em tempo real com insights preditivos gerados por IA."
                            delay={0.3}
                        />
                         <FeatureCard 
                            icon={<Users className="w-6 h-6 text-blue-400" />}
                            title="Equipe Autônoma"
                            description="Contrate agentes de IA especializados que trabalham juntos para completar projetos complexos."
                            delay={0.4}
                        />
                         <FeatureCard 
                            icon={<BarChart3 className="w-6 h-6 text-rose-400" />}
                            title="Data Analytics"
                            description="Transforme dados desestruturados em relatórios visuais e insights acionáveis em segundos."
                            delay={0.5}
                        />
                        <FeatureCard 
                            icon={<ShieldCheck className="w-6 h-6 text-teal-400" />}
                            title="Segurança Enterprise"
                            description="Seus dados são protegidos com criptografia de ponta a ponta e nunca usados para treinamento."
                            delay={0.6}
                        />
                    </div>
                </motion.div>
            </main>

            {/* Footer */}
            <footer className="w-full py-8 px-6 flex flex-col md:flex-row justify-between items-center gap-4 text-neutral-500 text-sm relative z-20 border-t border-white/5 bg-[#050505]/80 backdrop-blur-md">
                <div className="flex items-center gap-2">
                    <BrainCircuit className="w-5 h-5 text-neutral-600" />
                    <span className="font-semibold text-neutral-400">BVBV IA</span>
                </div>
                <div>
                    © {new Date().getFullYear()} BVBV IA. Todos os direitos reservados.
                </div>
            </footer>
        </div>
    );
}

function FeatureCard({ icon, title, description, delay }: { icon: React.ReactNode, title: string, description: string, delay: number }) {
    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: delay, duration: 0.5 }}
            whileHover={{ y: -5, backgroundColor: 'rgba(255,255,255,0.03)' }}
            className="p-8 rounded-3xl bg-[#0A0A0A] border border-white/10 backdrop-blur-sm transition-all hover:border-white/20 group"
        >
            <div className="mb-5 p-4 bg-white/5 rounded-2xl w-fit group-hover:scale-110 transition-transform">{icon}</div>
            <h3 className="text-xl font-bold mb-3 text-white">{title}</h3>
            <p className="text-neutral-400 leading-relaxed">{description}</p>
        </motion.div>
    )
}
