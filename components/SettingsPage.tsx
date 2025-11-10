import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, Bell, Lock, Globe } from 'lucide-react';
import { DottedSurface } from './ui/DottedSurface';

export function SettingsPage() {
    return (
        <div className="h-full w-full p-6 md:p-10 text-white flex flex-col overflow-hidden relative">
            <DottedSurface className="opacity-30" />
            
            <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-4 mb-8 flex-shrink-0 relative z-10"
            >
                <div className="w-14 h-14 bg-neutral-800 rounded-2xl flex items-center justify-center">
                    <Settings className="w-7 h-7 text-emerald-500" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Configurações</h1>
                    <p className="text-neutral-400 mt-1">Preferências do aplicativo</p>
                </div>
            </motion.div>

            <div className="flex-1 overflow-y-auto relative z-10 max-w-3xl">
                <div className="space-y-6">
                    
                    <SettingsSection title="Geral" icon={<Globe />}>
                        <ToggleItem label="Modo Escuro" description="Usar tema escuro em todo o app" defaultChecked={true} />
                        <ToggleItem label="Idioma" description="Português (Brasil)" defaultChecked={true} disabled />
                    </SettingsSection>

                    <SettingsSection title="Notificações" icon={<Bell />}>
                         <ToggleItem label="Alertas de Cripto" description="Receber notificações de grandes variações" defaultChecked={true} />
                         <ToggleItem label="Novidades da IA" description="Notificar sobre novas funcionalidades" defaultChecked={false} />
                    </SettingsSection>

                     <SettingsSection title="Privacidade & Dados" icon={<Lock />}>
                         <ToggleItem label="Histórico de Chat" description="Salvar histórico de conversas" defaultChecked={true} />
                         <div className="flex items-center justify-between p-4">
                            <div>
                                <div className="font-medium text-white">Limpar Dados</div>
                                <div className="text-sm text-neutral-500">Apagar todo o cache local</div>
                            </div>
                            <button className="px-4 py-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg text-sm font-medium transition-colors border border-red-500/20">
                                Limpar
                            </button>
                        </div>
                    </SettingsSection>

                </div>
            </div>
        </div>
    );
}

function SettingsSection({ title, icon, children }: React.PropsWithChildren<{ title: string, icon: React.ReactNode }>) {
    return (
        <div className="bg-neutral-900/50 border border-white/10 rounded-3xl overflow-hidden backdrop-blur-xl">
            <div className="px-6 py-4 bg-white/5 border-b border-white/5 flex items-center gap-3">
                <span className="text-emerald-500">{icon}</span>
                <h3 className="font-medium text-white">{title}</h3>
            </div>
            <div className="p-2">
                {children}
            </div>
        </div>
    )
}

function ToggleItem({ label, description, defaultChecked, disabled }: { label: string, description: string, defaultChecked?: boolean, disabled?: boolean }) {
    const [checked, setChecked] = useState(defaultChecked || false);

    return (
        <div className="flex items-center justify-between p-4 hover:bg-white/[0.02] rounded-xl transition-colors">
            <div>
                <div className={`font-medium ${disabled ? 'text-neutral-500' : 'text-white'}`}>{label}</div>
                <div className="text-sm text-neutral-500">{description}</div>
            </div>
            <button 
                onClick={() => !disabled && setChecked(!checked)}
                className={`w-12 h-6 rounded-full p-1 transition-colors ${checked ? 'bg-emerald-600' : 'bg-neutral-700'} ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
                <div className={`w-4 h-4 bg-white rounded-full transition-transform ${checked ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
        </div>
    )
}
