import React from 'react';
import { motion } from 'framer-motion';
import { UserCog, User, Mail, Shield, CreditCard } from 'lucide-react';
import { DottedSurface } from './ui/DottedSurface';

export function ProfilePage() {
    return (
        <div className="h-full w-full p-6 md:p-10 text-white flex flex-col overflow-hidden relative">
            <DottedSurface className="opacity-30" />
            
            <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-4 mb-8 flex-shrink-0 relative z-10"
            >
                <div className="w-14 h-14 bg-neutral-800 rounded-2xl flex items-center justify-center">
                    <UserCog className="w-7 h-7 text-emerald-500" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Perfil do Usuário</h1>
                    <p className="text-neutral-400 mt-1">Gerencie suas informações pessoais</p>
                </div>
            </motion.div>

            <div className="flex-1 overflow-y-auto relative z-10 max-w-3xl">
                <div className="bg-neutral-900/50 border border-white/10 rounded-3xl p-8 backdrop-blur-xl space-y-8">
                    
                    {/* User Header */}
                    <div className="flex items-center gap-6 pb-8 border-b border-white/10">
                         <img
                            src="https://picsum.photos/id/64/100/100"
                            className="w-24 h-24 rounded-full border-4 border-neutral-800"
                            alt="Avatar"
                          />
                          <div>
                              <h2 className="text-2xl font-bold">Usuário Demo</h2>
                              <p className="text-neutral-400">usuario@exemplo.com</p>
                              <span className="inline-block mt-2 px-3 py-1 bg-emerald-500/20 text-emerald-400 text-xs rounded-full font-medium border border-emerald-500/20">
                                  Plano Pro
                              </span>
                          </div>
                    </div>

                    {/* Details Section */}
                    <div className="space-y-6">
                        <ProfileItem icon={<User />} label="Nome Completo" value="Usuário Demo" />
                        <ProfileItem icon={<Mail />} label="Email" value="usuario@exemplo.com" />
                        <ProfileItem icon={<Shield />} label="Segurança" value="2FA Ativado" />
                        <ProfileItem icon={<CreditCard />} label="Assinatura" value="Válida até Dez 2025" />
                    </div>

                     <div className="pt-6">
                        <button className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-medium transition-colors">
                            Editar Perfil
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
}

function ProfileItem({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
    return (
        <div className="flex items-center gap-4 p-4 bg-white/5 rounded-xl border border-white/5">
            <div className="text-neutral-400">{icon}</div>
            <div>
                <div className="text-sm text-neutral-500">{label}</div>
                <div className="text-white font-medium">{value}</div>
            </div>
        </div>
    )
}