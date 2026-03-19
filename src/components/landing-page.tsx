'use client'

import AuthButton from '@/components/auth-button'
import dynamic from 'next/dynamic'
import { Brain, Zap, Globe, Lock, Activity, Shield, Layers } from 'lucide-react'
import { motion } from 'framer-motion'
import Link from 'next/link'

const StaticThesisMock = dynamic(() => import('@/components/landing/static-thesis-mock').then(mod => mod.StaticThesisMock), {
    ssr: false,
    loading: () => <div className="w-full h-[320px] bg-neutral-900/50 rounded-xl animate-pulse" />
})
const StaticSimulatorMock = dynamic(() => import('@/components/landing/static-simulator-mock').then(mod => mod.StaticSimulatorMock), {
    ssr: false,
    loading: () => <div className="w-full h-[320px] bg-neutral-900/50 rounded-xl animate-pulse" />
})
const HeroDashboardMock = dynamic(() => import('@/components/landing/hero-dashboard-mock').then(mod => mod.HeroDashboardMock), {
    ssr: false,
    loading: () => <div className="w-full h-[600px] bg-neutral-900/50 rounded-xl animate-pulse flex items-center justify-center text-zinc-500 text-sm font-mono tracking-widest uppercase">Initializing System...</div>
})

export default function LandingPage() {
    return (
        <main className="min-h-screen bg-[#050505] text-white selection:bg-emerald-500/30 selection:text-emerald-200 overflow-clip">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "SoftwareApplication",
                        "name": "PRAGMA.investments",
                        "applicationCategory": "BusinessApplication",
                        "operatingSystem": "Web",
                        "offers": {
                            "@type": "Offer",
                            "price": "0",
                            "priceCurrency": "USD"
                        }
                    })
                }}
            />

            {/* Ambient Background */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[120px] rounded-full mix-blend-screen"></div>
                <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-emerald-600/10 blur-[120px] rounded-full mix-blend-screen"></div>
                <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-20 brightness-100 contrast-150"></div>
            </div>

            {/* Navbar */}
            <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-[#050505]/80">
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <img src="/logo.svg" alt="PRAGMA.investments Logo" width={32} height={32} className="w-8 h-8 pointer-events-none select-none" suppressHydrationWarning draggable={false} onContextMenu={(e) => e.preventDefault()} />
                        <span className="font-bold tracking-tight text-sm text-zinc-300 flex items-baseline gap-0.5">
                            PRAGMA.investments<span className="text-[17px] lowercase opacity-60 font-medium">.investments</span>
                        </span>
                    </div>
                    <div className="flex items-center gap-6">
                        <AuthButton className="text-sm text-zinc-400 hover:text-white transition-colors" text="Log in" />
                        <AuthButton />
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative pt-32 pb-20 px-6 overflow-hidden">
                <div className="max-w-5xl mx-auto flex flex-col items-center text-center z-10 relative">

                    <div className="flex flex-col items-center">
                        <motion.div
                            initial={{ y: 30, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
                            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/5 text-xs font-medium text-emerald-400 mb-8"
                        >
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                            </span>
                            v3.0
                        </motion.div>

                        <motion.h1
                            initial={{ y: 30, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
                            className="text-5xl md:text-7xl lg:text-8xl font-black tracking-[-0.03em] mb-8 leading-[1.1]"
                        >
                            <span className="sr-only">Software de Gobernanza de Capital y Finanzas Personales. </span>
                            Todos tus brokers <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-br from-blue-400 via-emerald-400 to-emerald-600">
                                En un solo lugar.
                            </span>
                        </motion.h1>

                        <motion.div
                            initial={{ y: 30, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
                            className="mb-10 max-w-2xl"
                        >
                            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">Tracker de Portafolio Crypto y Acciones en Tiempo Real.</h2>
                            <p className="text-zinc-400 text-lg md:text-xl leading-relaxed">
                                Gobernanza de capital en tiempo real. Auditoría continua de precios, riesgo y rendimiento. Sin opacidad.
                            </p>
                        </motion.div>

                        <motion.div
                            initial={{ y: 30, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.4 }}
                            className="flex flex-col sm:flex-row gap-4 mb-20 justify-center"
                        >
                            <AuthButton />
                        </motion.div>
                    </div>

                    {/* Hero Visual - Stacked Below */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, rotateX: 20 }}
                        animate={{ opacity: 1, scale: 1, rotateX: 0 }}
                        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.6 }}
                        style={{ perspective: '1200px', transformStyle: 'preserve-3d' }}
                        className="w-full relative will-change-transform"
                    >
                        {/* Glow Effect */}
                        <div className="absolute -inset-4 bg-gradient-to-r from-blue-600 via-emerald-600 to-blue-600 rounded-xl blur-[100px] opacity-15"></div>
                        <HeroDashboardMock />
                    </motion.div>
                </div>
            </section>

            {/* The Problem / Hook */}
            <motion.section
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, margin: "-20%" }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="py-20 px-6 border-y border-white/5 bg-white/[0.02]"
            >
                <div className="max-w-4xl mx-auto text-center space-y-6">
                    <h2 className="text-2xl md:text-3xl font-bold text-zinc-300">
                        El mercado es irracional. <span className="text-white">Tu estrategia no debería serlo.</span>
                    </h2>
                    <p className="text-lg text-zinc-400 leading-relaxed max-w-2xl mx-auto">
                        La mayoría de los inversores pierden dinero no por falta de información, sino por falta de disciplina.
                        Sin un sistema de gobernanza, cada decisión es una reacción emocional.
                    </p>
                </div>
            </motion.section>

            {/* Real-Time Valuation Engine */}
            <motion.section
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, margin: "-20%" }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                id="valuation-engine"
                className="relative z-10 py-32 px-6 max-w-5xl mx-auto"
            >
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-black tracking-tight mb-4">Motor de Valuación Patrimonial en Tiempo Real.</h2>
                    <p className="text-zinc-400">Tus activos, valorizados al segundo. Sin conectar tus cuentas bancarias.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                    {/* Visual: Status Board */}
                    <motion.div
                        initial={{ scale: 0.95, opacity: 0 }}
                        whileInView={{ scale: 1, opacity: 1 }}
                        viewport={{ once: false, margin: "-15%" }}
                        transition={{ duration: 0.6, ease: "backOut" }}
                        className="bg-black/40 border border-[var(--widget-border)] rounded-xl p-6 relative overflow-hidden group/board hover:border-[var(--widget-border-hover)] transition-all duration-500"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-transparent opacity-50 group-hover/board:opacity-100 transition-opacity duration-500"></div>
                        <div className="relative space-y-2 font-mono text-sm">
                            {/* Crypto Feed */}
                            <div className="flex items-center justify-between p-3 rounded hover:bg-white/5 transition-colors group cursor-default">
                                <div className="flex items-center gap-3 text-zinc-400 group-hover:text-emerald-200 transition-colors">
                                    <Globe className="w-4 h-4 group-hover:text-emerald-400 transition-colors" />
                                    <span>Mercado Cripto Global</span>
                                </div>
                                <div className="flex items-center gap-2 text-[10px] text-emerald-500">
                                    <div className="relative flex h-1.5 w-1.5">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                                    </div>
                                    <span className="font-bold tracking-wider">LIVE</span>
                                </div>
                            </div>
                            {/* FX Feed */}
                            <div className="flex items-center justify-between p-3 rounded hover:bg-white/5 transition-colors group cursor-default">
                                <div className="flex items-center gap-3 text-zinc-400 group-hover:text-emerald-200 transition-colors">
                                    <Activity className="w-4 h-4 group-hover:text-emerald-400 transition-colors" />
                                    <span>Dólar Blue / MEP / CCL</span>
                                </div>
                                <div className="flex items-center gap-2 text-[10px] text-emerald-500">
                                    <div className="relative flex h-1.5 w-1.5">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                                    </div>
                                    <span className="font-bold tracking-wider">LIVE</span>
                                </div>
                            </div>
                            {/* Stocks Feed */}
                            <div className="flex items-center justify-between p-3 rounded hover:bg-white/5 transition-colors group cursor-default">
                                <div className="flex items-center gap-3 text-zinc-400 group-hover:text-emerald-200 transition-colors">
                                    <Layers className="w-4 h-4 group-hover:text-emerald-400 transition-colors" />
                                    <span>Acciones & Bonos</span>
                                </div>
                                <div className="flex items-center gap-2 text-[10px] text-zinc-400 font-bold tracking-wider">
                                    <span>15MIN DELAY</span>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Text Context - Valuation */}
                    <div className="space-y-6">
                        <div className="inline-flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                            <Zap className="w-4 h-4" />
                            <span>Valuación en Tiempo Real</span>
                        </div>
                        <h3 className="text-3xl font-bold text-white tracking-tight">
                            Tu patrimonio,<br />
                            <span className="text-zinc-400">al segundo.</span>
                        </h3>
                        <p className="text-zinc-400 leading-relaxed">
                            Pragma inyecta precios de mercado en vivo a tus tenencias estáticas. <br /><br />
                            Ya no hace falta entrar a 5 apps distintas para saber cuánto tenés. Unificamos Cripto, Acciones, Inmuebles y Efectivo bajo una sola unidad de cuenta.
                        </p>
                    </div>
                </div>
            </motion.section>

            {/* Feature: Thesis Journal */}
            <motion.section
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, margin: "-20%" }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                id="thesis-journal"
                className="py-32 px-6 bg-white/[0.02] border-t border-white/5"
            >
                <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
                    {/* Text Context - Order 2 on Mobile */}
                    <div className="space-y-6 order-2 md:order-1">
                        <div className="inline-flex items-center gap-2 text-orange-400 text-xs font-bold uppercase tracking-wider">
                            <Brain className="w-4 h-4" />
                            <span>Auditoría Lógica</span>
                        </div>
                        <h3 className="text-3xl font-bold text-white tracking-tight">
                            ¿Inversor o Apostador? Simulador Analítico.
                        </h3>
                        <p className="text-zinc-400 leading-relaxed">
                            Cada operación en Pragma exige una justificación. <br /><br />
                            La <strong>Bitácora de Tesis</strong> te obliga a escribir *por qué* estás comprando o vendiendo. Audita tus decisiones pasadas y separá la suerte de la habilidad.
                        </p>
                    </div>

                    {/* Visual: Thesis Card - Order 1 on Mobile */}
                    <motion.div
                        initial={{ scale: 0.95, opacity: 0 }}
                        whileInView={{ scale: 1, opacity: 1 }}
                        viewport={{ once: false, margin: "-15%" }}
                        transition={{ duration: 0.6, ease: "backOut" }}
                        className="order-1 md:order-2"
                    >
                        <div className="relative">
                            <div className="absolute -inset-1 bg-gradient-to-br from-orange-600 to-transparent opacity-20 blur-xl rounded-full"></div>
                            <StaticThesisMock />
                        </div>
                    </motion.div>
                </div>
            </motion.section>

            {/* Feature: Simulator */}
            <motion.section
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, margin: "-20%" }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                id="simulator"
                className="py-32 px-6 max-w-5xl mx-auto"
            >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
                    {/* Visual: Simulator Card */}
                    <motion.div
                        initial={{ scale: 0.95, opacity: 0 }}
                        whileInView={{ scale: 1, opacity: 1 }}
                        viewport={{ once: false, margin: "-15%" }}
                        transition={{ duration: 0.6, ease: "backOut" }}
                    >
                        <div className="relative">
                            <div className="absolute -inset-1 bg-gradient-to-br from-red-600 to-transparent opacity-20 blur-xl rounded-full"></div>
                            <StaticSimulatorMock />
                        </div>
                    </motion.div>

                    {/* Text Context */}
                    <div className="space-y-6">
                        <div className="inline-flex items-center gap-2 text-red-500 text-xs font-bold uppercase tracking-wider">
                            <Shield className="w-4 h-4" />
                            <span>Stress Testing</span>
                        </div>
                        <h3 className="text-3xl font-bold text-white tracking-tight">
                            Simulá el caos<br />
                            <span className="text-zinc-400">antes de que llegue.</span>
                        </h3>
                        <p className="text-zinc-400 leading-relaxed">
                            ¿Qué pasa si Bitcoin cae un 50%? ¿Si el dólar se devalúa? <br /><br />
                            El <strong>Simulador de Escenarios</strong> te permite proyectar el impacto de eventos macroeconómicos en tu patrimonio hoy. Preparate para lo peor, optimizá para lo mejor.
                        </p>
                    </div>
                </div>
            </motion.section>

            {/* Privacy / Trust */}
            <motion.section
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, margin: "-20%" }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="py-24 px-6 border-y border-white/5 bg-[#080808]"
            >
                <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-12">
                    <div className="flex-1 space-y-6 text-center md:text-left">
                        <div className="inline-flex items-center justify-center md:justify-start gap-2 text-zinc-400 font-mono text-xs uppercase tracking-widest">
                            <Lock className="w-4 h-4" />
                            <span>Privacidad Radical</span>
                        </div>
                        <h3 className="text-3xl font-bold text-white">Trust, but verify.</h3>
                        <p className="text-zinc-400 leading-relaxed">
                            Pragma funciona <strong>sin conectar tus cuentas bancarias</strong>.
                            Vos controlas los datos de entrada (cantidad de activos). Nosotros solo ponemos el precio.
                        </p>
                        <div className="grid grid-cols-2 gap-4 pt-4">
                            <motion.div
                                initial={{ scale: 0.95, opacity: 0 }}
                                whileInView={{ scale: 1, opacity: 1 }}
                                viewport={{ once: false, margin: "-15%" }}
                                transition={{ duration: 0.6, ease: "backOut" }}
                                className="bg-white/5 p-4 rounded-lg border border-white/5 text-center"
                            >
                                <div className="text-emerald-500 font-bold mb-1">Local Vault</div>
                                <div className="text-xs text-zinc-400">Tus datos, en tu cuenta.</div>
                            </motion.div>
                            <motion.div
                                initial={{ scale: 0.95, opacity: 0 }}
                                whileInView={{ scale: 1, opacity: 1 }}
                                viewport={{ once: false, margin: "-15%" }}
                                transition={{ duration: 0.6, ease: "backOut", delay: 0.1 }}
                                className="bg-white/5 p-4 rounded-lg border border-white/5 text-center"
                            >
                                <div className="text-emerald-500 font-bold mb-1">Zero-Access</div>
                                <div className="text-xs text-zinc-400">No tocamos tus fondos.</div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </motion.section>

            {/* Footer CTA */}
            <motion.section
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, margin: "-20%" }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="py-20 border-t border-white/5 mt-20"
            >
                <div className="max-w-4xl mx-auto text-center px-6">
                    <h2 className="text-4xl md:text-5xl font-black tracking-[-0.03em] mb-8">
                        Recuperá el control.
                    </h2>
                    <div className="flex flex-col items-center gap-6">
                        <AuthButton />

                        <p className="text-[10px] text-zinc-500 max-w-[280px] leading-relaxed">
                            Al registrarte, aceptás nuestros <Link href="/terms" className="text-zinc-400 hover:text-white underline underline-offset-4 decoration-zinc-800">Términos</Link> y la <Link href="/privacy" className="text-zinc-400 hover:text-white underline underline-offset-4 decoration-zinc-800">Política de Privacidad</Link>.
                        </p>

                        <p className="text-xs text-zinc-400 font-mono">
                            © 2026 PRAGMA.investments. Todos los derechos reservados.
                        </p>
                    </div>
                </div>
            </motion.section>
        </main>
    )
}
