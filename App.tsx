
import React, { useState } from 'react';
import { Sidebar, SidebarBody, SidebarLink } from '@/components/ui/sidebar';
import { AnimatedAIChat } from '@/components/AnimatedAIChat';
import { ImageGenChat } from '@/components/ImageGenChat';
import { ImageCarouselHero } from '@/components/ImageCarouselHero';
import { BitcoinPage } from '@/components/BitcoinPage';
import { CryptoMarketPage } from '@/components/CryptoMarketPage';
import { TeamPage } from '@/components/TeamPage';
import { AnalyticsPage } from '@/components/AnalyticsPage';
import { LandingPage } from '@/components/LandingPage';
import { AuthPage } from '@/components/AuthPage';
import { 
    MessageSquare, 
    ImageIcon, 
    BrainCircuit, 
    Bitcoin, 
    BarChart3, 
    Users, 
    LineChart, 
    UserCog
} from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export type View = 'chat' | 'image' | 'bitcoin' | 'market' | 'team' | 'analytics';
type AuthStep = 'landing' | 'auth' | 'app';

export default function App() {
    const [authStep, setAuthStep] = useState<AuthStep>('landing');
    const [open, setOpen] = useState(false);
    const [currentView, setCurrentView] = useState<View>('chat');
    const [showImageChat, setShowImageChat] = useState(false);

    const handleImageSectionClick = () => {
        setCurrentView('image');
        setShowImageChat(false); // Reset to carousel when navigating via sidebar
    };

    if (authStep === 'landing') {
        return <LandingPage onGetStarted={() => setAuthStep('auth')} />;
    }

    if (authStep === 'auth') {
        return <AuthPage onLogin={() => setAuthStep('app')} onBack={() => setAuthStep('landing')} />;
    }

    const links = [
        {
            label: "Chat IA",
            href: "#",
            icon: <MessageSquare className="text-neutral-200 h-5 w-5 flex-shrink-0" />,
            onClick: () => setCurrentView('chat')
        },
        {
            label: "Gerar Imagens",
            href: "#",
            icon: <ImageIcon className="text-neutral-200 h-5 w-5 flex-shrink-0" />,
            onClick: handleImageSectionClick
        },
        {
            label: "Bitcoin",
            href: "#",
            icon: <Bitcoin className="text-neutral-200 h-5 w-5 flex-shrink-0" />,
            onClick: () => setCurrentView('bitcoin')
        },
        {
            label: "Mercado Cripto",
            href: "#",
            icon: <LineChart className="text-neutral-200 h-5 w-5 flex-shrink-0" />,
            onClick: () => setCurrentView('market')
        },
        {
            label: "Equipe IA",
            href: "#",
            icon: <Users className="text-neutral-200 h-5 w-5 flex-shrink-0" />,
            onClick: () => setCurrentView('team')
        },
        {
            label: "Analytics",
            href: "#",
            icon: <BarChart3 className="text-neutral-200 h-5 w-5 flex-shrink-0" />,
            onClick: () => setCurrentView('analytics')
        },
    ];

    const renderView = () => {
        switch (currentView) {
            case 'chat': return <AnimatedAIChat onNavigate={setCurrentView} />;
            case 'image': 
                return showImageChat 
                    ? <ImageGenChat /> 
                    : <ImageCarouselHero onBackClick={() => setCurrentView('chat')} onStartCreatingClick={() => setShowImageChat(true)} />;
            case 'bitcoin': return <BitcoinPage />;
            case 'market': return <CryptoMarketPage />;
            case 'team': return <TeamPage />;
            case 'analytics': return <AnalyticsPage />;
            default: return <AnimatedAIChat onNavigate={setCurrentView} />;
        }
    };

    return (
        <div className={cn(
            "rounded-md flex flex-col md:flex-row bg-black w-full flex-1 max-w-full mx-auto overflow-hidden",
            "h-screen"
        )}>
            <Sidebar open={open} setOpen={setOpen}>
                <SidebarBody className="justify-between gap-10 bg-black border-r border-neutral-900/50">
                    <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar">
                        <Logo open={open} />
                        <div className="mt-8 flex flex-col gap-2">
                            {links.map((link, idx) => (
                                <div key={idx} className={cn("rounded-lg transition-colors", 
                                    (currentView === 'chat' && link.label === "Chat IA") ||
                                    (currentView === 'image' && link.label === "Gerar Imagens") ||
                                    (currentView === 'bitcoin' && link.label === "Bitcoin") ||
                                    (currentView === 'market' && link.label === "Mercado Cripto") ||
                                    (currentView === 'team' && link.label === "Equipe IA") ||
                                    (currentView === 'analytics' && link.label === "Analytics")
                                    ? "bg-white/10" : "hover:bg-white/5"
                                )}>
                                     <SidebarLink link={link} />
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="flex items-center gap-2 p-2">
                         <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center">
                            <UserCog className="h-4 w-4 text-white" />
                         </div>
                         {open && (
                             <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="text-sm text-white/70 whitespace-nowrap"
                             >
                                 Usuário Pro
                             </motion.div>
                         )}
                    </div>
                </SidebarBody>
            </Sidebar>
            <main className="flex-1 flex overflow-hidden relative bg-black">
                {renderView()}
            </main>
        </div>
    );
}

export const Logo = ({ open }: { open: boolean }) => {
    return (
        <div className="font-normal flex space-x-2 items-center text-sm text-white py-1 relative z-20 pl-1">
            <div className="h-8 w-8 bg-emerald-600 rounded-lg flex-shrink-0 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <BrainCircuit className="h-5 w-5 text-white" />
            </div>
            <motion.span
                animate={{ opacity: open ? 1 : 0, display: open ? 'block' : 'none' }}
                transition={{ duration: 0.2 }}
                className="font-bold text-white whitespace-pre text-lg"
            >
                BVBV IA
            </motion.span>
        </div>
    );
};
