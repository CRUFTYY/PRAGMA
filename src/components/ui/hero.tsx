"use client"
import { useEffect, useRef, useState } from "react"
import { MeshGradient, PulsingBorder } from "@paper-design/shaders-react"
import { motion } from "framer-motion"
import AuthButton from '@/components/auth-button'
import dynamic from 'next/dynamic'

const HeroDashboardMock = dynamic(() => import('@/components/landing/hero-dashboard-mock').then(mod => mod.HeroDashboardMock), {
    ssr: false,
    loading: () => <div className="w-full h-[600px] bg-neutral-900/50 rounded-xl animate-pulse flex items-center justify-center text-zinc-500 text-sm font-mono tracking-widest uppercase">Initializing System...</div>
})

export default function ShaderShowcase() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isActive, setIsActive] = useState(false)

  useEffect(() => {
    const handleMouseEnter = () => setIsActive(true)
    const handleMouseLeave = () => setIsActive(false)

    const container = containerRef.current
    if (container) {
      container.addEventListener("mouseenter", handleMouseEnter)
      container.addEventListener("mouseleave", handleMouseLeave)
    }

    return () => {
      if (container) {
        container.removeEventListener("mouseenter", handleMouseEnter)
        container.removeEventListener("mouseleave", handleMouseLeave)
      }
    }
  }, [])

  return (
    <div ref={containerRef} className="min-h-screen bg-black relative overflow-hidden flex flex-col justify-center">
      <svg className="absolute inset-0 w-0 h-0">
        <defs>
          <filter id="glass-effect" x="-50%" y="-50%" width="200%" height="200%">
            <feTurbulence baseFrequency="0.005" numOctaves="1" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="0.3" />
            <feColorMatrix
              type="matrix"
              values="1 0 0 0 0.02
                      0 1 0 0 0.02
                      0 0 1 0 0.05
                      0 0 0 0.9 0"
              result="tint"
            />
          </filter>
          <filter id="gooey-filter" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9"
              result="gooey"
            />
            <feComposite in="SourceGraphic" in2="gooey" operator="atop" />
          </filter>
          <linearGradient id="text-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="30%" stopColor="#34d399" /> 
            <stop offset="70%" stopColor="#059669" />
            <stop offset="100%" stopColor="#ffffff" />
          </linearGradient>
          <filter id="text-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      </svg>

      {/* Pragma Colors: Emeralds, Teals, Black */}
      <MeshGradient
        className="absolute inset-0 w-full h-full"
        colors={["#000000", "#059669", "#10b981", "#022c22", "#0f766e"]}
        speed={0.3}
        {...({ backgroundColor: "#000000" } as any)}
      />
      <MeshGradient
        className="absolute inset-0 w-full h-full opacity-60"
        colors={["#000000", "#ffffff", "#059669", "#34d399"]}
        speed={0.2}
        {...({ wireframe: "true", backgroundColor: "transparent" } as any)}
      />

      <main className="relative z-20 w-full max-w-7xl mx-auto px-6 py-20 flex flex-col lg:flex-row items-center justify-between gap-12 mt-16">
        <div className="text-left max-w-2xl">
          <motion.div
            className="inline-flex items-center px-4 py-2 rounded-full bg-white/5 backdrop-blur-sm mb-6 relative border border-white/10"
            style={{
              filter: "url(#glass-effect)",
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="absolute top-0 left-1 right-1 h-px bg-gradient-to-r from-transparent via-emerald-400/30 to-transparent rounded-full" />
            <span className="text-emerald-400 font-bold text-xs uppercase tracking-widest relative z-10">
              <span className="relative inline-flex h-2 w-2 mr-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              Pragma v3.0 Live
            </span>
          </motion.div>

          <motion.h1
            className="text-6xl md:text-7xl lg:text-8xl font-black text-white mb-6 leading-[1.1] tracking-[-0.03em]"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <span className="block font-black text-white drop-shadow-2xl">Todos tus brokers</span>
            <motion.span
              className="block font-black text-white/90 text-5xl md:text-6xl lg:text-7xl mb-2 tracking-tight"
              style={{
                background: "linear-gradient(135deg, #ffffff 0%, #34d399 30%, #059669 70%, #ffffff 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                filter: "url(#text-glow)",
              }}
              animate={{
                backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
              }}
              transition={{
                duration: 8,
                repeat: Number.POSITIVE_INFINITY,
                ease: "linear",
              }}
            >
              En un solo lugar
            </motion.span>
          </motion.h1>

          <motion.p
            className="text-lg md:text-xl font-light text-zinc-300 mb-8 leading-relaxed max-w-xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
          >
            Gobernanza de capital en tiempo real. Auditoría continua de precios, riesgo y rendimiento. Sin opacidad.
          </motion.p>

          <motion.div
            className="flex items-center gap-4 flex-wrap"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.0 }}
          >
            <AuthButton />
          </motion.div>
        </div>

        {/* Dashboard Mock on the right/bottom */}
        <motion.div
             initial={{ opacity: 0, scale: 0.95, rotateY: -10 }}
             animate={{ opacity: 1, scale: 1, rotateY: 0 }}
             transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.6 }}
             style={{ perspective: '1200px', transformStyle: 'preserve-3d' }}
             className="w-full lg:w-1/2 relative will-change-transform z-10"
        >
             <div className="absolute -inset-4 bg-gradient-to-r from-emerald-600 via-emerald-400 to-emerald-600 rounded-xl blur-[100px] opacity-20"></div>
             <HeroDashboardMock />
        </motion.div>
      </main>

      <div className="absolute bottom-8 right-8 z-30 opacity-70">
        <div className="relative w-20 h-20 flex items-center justify-center">
          {/* Pulsing Border with Pragma Greens and Silvers */}
          <PulsingBorder
            colors={["#059669", "#10b981", "#34d399", "#a7f3d0", "#ffffff", "#022c22"]}
            colorBack="#00000000"
            speed={1.5}
            {...({ 
              roundness: 1, 
              thickness: 0.1, 
              softness: 0.2, 
              intensity: 5, 
              spotsPerColor: 5, 
              spotSize: 0.1, 
              pulse: 0.1, 
              smoke: 0.5, 
              smokeSize: 4, 
              scale: 0.65, 
              rotation: 0, 
              frame: 9161408 
            } as any)}
            style={{
              width: "60px",
              height: "60px",
              borderRadius: "50%",
            }}
          />

          {/* Rotating Text */}
          <motion.svg
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 100 100"
            animate={{ rotate: 360 }}
            transition={{
              duration: 20,
              repeat: Number.POSITIVE_INFINITY,
              ease: "linear",
            }}
            style={{ transform: "scale(1.6)" }}
          >
            <defs>
              <path id="circle" d="M 50, 50 m -38, 0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0" />
            </defs>
            <text className="text-[11px] font-bold uppercase tracking-widest fill-emerald-400/80">
              <textPath href="#circle" startOffset="0%">
                PRAGMA • AI SYSTEM • GOVERNANCE • PRAGMA •
              </textPath>
            </text>
          </motion.svg>
        </div>
      </div>
    </div>
  )
}
