
import React, { useState, useEffect } from "react"
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"

interface ImageCard {
  id: string
  src: string
  alt: string
  rotation: number
}

interface ImageCarouselHeroProps {
  onBackClick: () => void;
  onStartCreatingClick: () => void;
}

const dummyImages: ImageCard[] = [
    { id: "1", src: "https://picsum.photos/seed/ai1/300/400", alt: "Arte IA 1", rotation: 0 },
    { id: "2", src: "https://picsum.photos/seed/ai2/300/400", alt: "Arte IA 2", rotation: 15 },
    { id: "3", src: "https://picsum.photos/seed/ai3/300/400", alt: "Arte IA 3", rotation: -15 },
    { id: "4", src: "https://picsum.photos/seed/ai4/300/400", alt: "Arte IA 4", rotation: 30 },
    { id: "5", src: "https://picsum.photos/seed/ai5/300/400", alt: "Arte IA 5", rotation: -30 },
    { id: "6", src: "https://picsum.photos/seed/ai6/300/400", alt: "Arte IA 6", rotation: 45 },
];

export function ImageCarouselHero({ onBackClick, onStartCreatingClick }: ImageCarouselHeroProps) {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [, setIsHovering] = useState(false)
  const [rotatingCards, setRotatingCards] = useState<number[]>([])

  const title = "Imagine qualquer coisa."
  const description = "Crie imagens impressionantes e realistas a partir de descrições de texto simples. Liberte sua criatividade com nosso modelo de IA avançado."
  const ctaText = "Começar a Criar"
  const features = [
    {
      title: "Hiper Realista",
      description: "Fotos que parecem feitas profissionalmente",
    },
    {
      title: "Ultra Rápido",
      description: "Transforme ideias em imagens em segundos.",
    },
    {
      title: "Estilos Infinitos",
      description: "Anime, 3D, Fotorrealismo e mais.",
    },
  ]

  // Continuous rotation animation
  useEffect(() => {
    const interval = setInterval(() => {
      setRotatingCards((prev) => prev.map((_, i) => (prev[i] + 0.2) % 360))
    }, 30)

    return () => clearInterval(interval)
  }, [])

  // Initialize rotating cards
  useEffect(() => {
    setRotatingCards(dummyImages.map((_, i) => i * (360 / dummyImages.length)))
  }, [])

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    setMousePosition({
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    })
  }

  return (
    <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative w-full h-full min-h-screen overflow-y-auto overflow-x-hidden bg-black text-white custom-scrollbar"
    >
      {/* Back button */}
      <button 
        onClick={onBackClick}
        className="absolute top-6 left-6 z-50 flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-950/50 hover:bg-emerald-900/50 transition-colors backdrop-blur-md border border-emerald-500/20 text-sm text-emerald-400"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar ao Chat
      </button>

      {/* Animated background gradient */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none fixed">
        <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-emerald-600/10 rounded-full blur-[128px] animate-pulse" />
        <div className="absolute bottom-0 left-0 w-[40rem] h-[40rem] bg-teal-600/10 rounded-full blur-[128px] animate-pulse delay-1000" />
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 sm:px-6 lg:px-8 py-20">
        {/* Carousel Container */}
        <div
          className="relative w-full max-w-4xl h-[350px] sm:h-[450px] mb-16"
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
        >
          {/* Rotating Image Cards */}
          <div className="absolute inset-0 flex items-center justify-center" style={{ perspective: "1000px" }}>
            {dummyImages.map((image, index) => {
              const angle = (rotatingCards[index] || 0) * (Math.PI / 180)
              const radius = 240 // Reduced radius to keep them tighter with smaller size
              const x = Math.cos(angle) * radius
              const z = Math.sin(angle) * radius * 0.8 // Add depth

              // 3D perspective effect based on mouse position
              const perspectiveX = (mousePosition.y - 0.5) * -15
              const perspectiveY = (mousePosition.x - 0.5) * 15

              // Calculate opacity based on Z position (items further back are more transparent)
              const opacity = (Math.sin(angle) + 1) / 2 * 0.6 + 0.4;
              const scale = (Math.sin(angle) + 1) / 2 * 0.4 + 0.6; // Items in back are smaller

              return (
                <div
                  key={image.id}
                  className="absolute w-36 h-48 transition-all duration-75 ease-linear will-change-transform"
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
                  <div
                    className={cn(
                      "relative w-full h-full rounded-xl overflow-hidden shadow-2xl border-2 border-white/10",
                      "cursor-pointer group bg-neutral-900",
                    )}
                  >
                    <img
                      src={image.src}
                      alt={image.alt}
                      className="object-cover w-full h-full"
                    />
                    {/* Shine effect */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Content Section */}
        <div className="relative z-20 text-center max-w-2xl mx-auto mb-16">
          <motion.div
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ delay: 0.2 }}
             className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-sm text-emerald-400 mb-6"
          >
             <Sparkles className="w-4 h-4" />
             <span>Geração de Imagem IA v2.0</span>
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-5xl sm:text-7xl font-bold text-white mb-6 tracking-tight"
          >
            {title}
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-lg sm:text-xl text-neutral-400 mb-10 text-balance leading-relaxed"
          >
            {description}
          </motion.p>

          {/* CTA Button */}
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onStartCreatingClick}
            className={cn(
              "inline-flex items-center gap-2 px-8 py-4 rounded-full",
              "bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-lg",
              "hover:shadow-lg hover:shadow-emerald-500/25 transition-all duration-300",
              "group",
            )}
          >
            {ctaText}
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </motion.button>
        </div>

        {/* Features Section */}
        <div className="relative z-20 w-full max-w-5xl grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 + index * 0.1 }}
              className={cn(
                "text-center p-8 rounded-3xl",
                "bg-white/[0.03] backdrop-blur-md border border-white/[0.05]",
                "hover:bg-white/[0.05] hover:border-white/[0.1] transition-all duration-300",
                "group",
              )}
            >
              <h3 className="text-xl font-semibold text-white mb-3 group-hover:text-emerald-300 transition-colors">
                {feature.title}
              </h3>
              <p className="text-base text-neutral-500">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
