
'use client';
import React, { useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface HoloCardProps extends React.HTMLAttributes<HTMLDivElement> {
    children?: React.ReactNode;
    className?: string;
}

export function HoloCard({ children, className, ...props }: HoloCardProps) {
    const cardRef = useRef<HTMLDivElement>(null);
    const [transformStyle, setTransformStyle] = useState<React.CSSProperties>({});
    const [glowStyle, setGlowStyle] = useState<React.CSSProperties>({ opacity: 0 });

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!cardRef.current) return;
        const card = cardRef.current;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        // Suavizando a rotação (dividindo por valores maiores para menos intensidade)
        const rotateX = (y - centerY) / 25;
        const rotateY = (centerX - x) / 25;

        setTransformStyle({
            transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`,
            transition: 'transform 0.1s ease-out'
        });

        setGlowStyle({
            background: `radial-gradient(circle at ${x}px ${y}px, rgba(16, 185, 129, 0.25), transparent 70%)`, // Emerald-500 com transparência
            opacity: 1,
            transition: 'opacity 0.2s ease-in'
        });
    };

    const handleMouseLeave = () => {
        setTransformStyle({
            transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
            transition: 'transform 0.5s ease-out'
        });
        setGlowStyle(prev => ({
            ...prev,
            opacity: 0,
            transition: 'opacity 0.5s ease-out'
        }));
    };

    return (
        <div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className={cn(
                "relative overflow-hidden rounded-3xl bg-neutral-900/70 border border-white/10 backdrop-blur-xl will-change-transform",
                className
            )}
            style={{
                transformStyle: 'preserve-3d',
                ...transformStyle
            }}
            {...props}
        >
            {/* Camada de Brilho Holográfico */}
            <div
                className="pointer-events-none absolute inset-0 z-0 mix-blend-soft-light"
                style={glowStyle}
            />
            
            {/* Borda brilhante sutil que segue o mouse (opcional, mas adiciona profundidade) */}
             <div
                className="pointer-events-none absolute inset-0 z-0"
                style={{
                    ...glowStyle,
                    background: glowStyle.background?.toString().replace('rgba(16, 185, 129, 0.25)', 'rgba(255, 255, 255, 0.05)')
                }}
            />

            {/* Conteúdo */}
            <div className="relative z-10 h-full w-full">
                {children}
            </div>
        </div>
    );
}
