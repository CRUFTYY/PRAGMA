"use client"
import { useEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import AuthButton from '@/components/auth-button'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import dynamic from 'next/dynamic'
import { usePerfLite } from '@/hooks/use-perf-lite'

// WebGL shader only loads on capable devices (see usePerfLite). SSR disabled to
// avoid Lighthouse/Vercel render timeouts.
const MeshGradient = dynamic(() => import("@paper-design/shaders-react").then(m => m.MeshGradient), {
    ssr: false,
})

const HeroDashboardMock = dynamic(() => import('@/components/landing/hero-dashboard-mock').then(mod => mod.HeroDashboardMock), {
    ssr: false,
    loading: () => (
        <div className="w-full h-[600px] bg-neutral-900/50 rounded-xl flex items-center justify-center text-zinc-500 text-sm" role="status">
            Cargando vista previa…
        </div>
    )
})

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const

export default function ShaderShowcase() {
    const sectionRef = useRef<HTMLElement>(null)
    const perfLite = usePerfLite()
    const reducedMotion = useReducedMotion()
    const [inView, setInView] = useState(true)

    // Stop the shader's render loop while the hero is off-screen.
    useEffect(() => {
        const el = sectionRef.current
        if (!el || typeof IntersectionObserver === 'undefined') return
        const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: '100px' })
        io.observe(el)
        return () => io.disconnect()
    }, [])

    const showShader = !perfLite
    const shaderSpeed = reducedMotion || !inView ? 0 : 0.12

    const rise = (delay: number) => ({
        initial: { y: 24, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        transition: { duration: 0.7, ease: EASE_OUT_EXPO, delay },
    })

    return (
        <section ref={sectionRef} aria-labelledby="hero-title" className="min-h-[100svh] bg-black relative overflow-hidden flex flex-col justify-center">
            {/* Static mesh — always painted first; it is the full design on devices without a GPU */}
            <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                    background:
                        'radial-gradient(ellipse 70% 55% at 20% 15%, rgba(2, 44, 34, 0.9), transparent 70%),' +
                        'radial-gradient(ellipse 60% 50% at 85% 70%, rgba(5, 150, 105, 0.22), transparent 70%),' +
                        'radial-gradient(ellipse 80% 60% at 50% 110%, rgba(2, 44, 34, 0.7), transparent 70%),' +
                        '#030303',
                }}
            />

            {showShader && (
                <MeshGradient
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full"
                    colors={["#000000", "#050505", "#022c22", "#059669", "#000000"]}
                    speed={shaderSpeed}
                />
            )}

            <div className="relative z-20 w-full max-w-5xl mx-auto px-6 pt-32 pb-20 flex flex-col items-center text-center">
                <div className="flex flex-col items-center max-w-3xl">
                    <motion.h1
                        id="hero-title"
                        className="text-5xl md:text-7xl lg:text-8xl font-black tracking-[-0.03em] mb-8 leading-[1.05] text-white text-balance"
                        {...rise(0.05)}
                    >
                        Todos tus brokers <br />
                        <span className="text-emerald-400">En un solo lugar.</span>
                    </motion.h1>

                    <motion.div className="mb-10 max-w-2xl" {...rise(0.15)}>
                        <h2 className="text-2xl md:text-3xl font-bold text-white mb-4 text-balance">Tracker de Portafolio Crypto y Acciones en Tiempo Real.</h2>
                        <p className="text-lg md:text-xl text-zinc-300 leading-relaxed">
                            Gobernanza de capital en tiempo real. Auditoría continua de precios, riesgo y rendimiento. Sin opacidad.
                        </p>
                    </motion.div>

                    <motion.div className="flex flex-col sm:flex-row gap-4 mb-20 justify-center items-center" {...rise(0.25)}>
                        <AuthButton />
                        {/* Probar sin registrarse: dashboard de demostración con datos de ejemplo */}
                        <Link
                            href="/dashmock"
                            className="min-h-12 px-[var(--space-8)] inline-flex items-center gap-2 text-white font-semibold rounded-full border border-white/20 hover:bg-white/10 hover:border-white/30 transition duration-[var(--transition-base)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black tracking-wide"
                        >
                            Ver demo
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </Link>
                    </motion.div>
                </div>

                {/* Product preview */}
                <motion.div
                    initial={{ opacity: 0, y: 32 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.9, ease: EASE_OUT_EXPO, delay: 0.35 }}
                    className="w-full relative z-10"
                >
                    {/* Glow as a cheap radial gradient (was a 100px blur filter) */}
                    <div
                        aria-hidden="true"
                        data-ambient
                        className="absolute -inset-16 pointer-events-none"
                        style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(16, 185, 129, 0.16), transparent 70%)' }}
                    />
                    <HeroDashboardMock />
                </motion.div>
            </div>
        </section>
    )
}
