'use client'

import AuthButton from '@/components/auth-button'
import dynamic from 'next/dynamic'
import { Brain, Zap, Globe, Lock, Activity, ArrowRight, Shield, Layers } from 'lucide-react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
const HeroDashboardMock = dynamic(() => import('@/components/landing/hero-dashboard-mock').then(mod => mod.HeroDashboardMock), {
    ssr: false,
    loading: () => <div className="w-full h-[600px] bg-neutral-900/50 rounded-xl animate-pulse" />
})

export default function LandingPage() {
    return (
        <main className="min-h-screen bg-[#050505] text-white selection:bg-emerald-500/30 selection:text-emerald-200 overflow-x-hidden">

            {/* Ambient Background */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[120px] rounded-full mix-blend-screen"></div>
                <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-emerald-600/10 blur-[120px] rounded-full mix-blend-screen"></div>
                <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-20 brightness-100 contrast-150"></div>
            </div>

            {/* Navbar */}
            <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-[#050505]/80 backdrop-blur-xl">
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Image src="/logo.svg" alt="Pragma Logo" width={32} height={32} className="w-8 h-8" />
                        <span className="font-bold tracking-tight text-sm text-zinc-300">PRAGMA</span>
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

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="flex flex-col items-center"
                    >
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/5 text-xs font-medium text-emerald-400 mb-8">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                            </span>
                            v2.0 Public Beta
                        </div>

                        <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter mb-8 leading-[1.1]">
                            Todos tus brokers <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-br from-blue-400 via-emerald-400 to-emerald-600">
                                En un solo lugar.
                            </span>
                        </h1>

                        <div className="mb-10 max-w-2xl">
                            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">Tu Patrimonio, En Tiempo Real.</h2>
                            <p className="text-zinc-400 text-lg md:text-xl leading-relaxed">
                                Gobernanza de capital en tiempo real. Auditoría continua de precios, riesgo y rendimiento. Sin opacidad.
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4 mb-20 justify-center">
                            <AuthButton />
                        </div>
                    </motion.div>

                    {/* Hero Visual - Stacked Below */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, rotateX: 20 }}
                        animate={{ opacity: 1, scale: 1, rotateX: 0 }}
                        transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
                        style={{ perspective: '1200px', transformStyle: 'preserve-3d' }}
                        className="w-full relative will-change-transform"
                    >
                        {/* Glow Effect */}
                        <div className="absolute -inset-4 bg-gradient-to-r from-blue-600 via-emerald-600 to-blue-600 rounded-xl blur-[100px] opacity-15"></div>
                        <HeroDashboardMock />
                    </motion.div>
                </div>
            </section>

            {/* Real-Time Valuation Engine */}
            <section id="valuation-engine" className="relative z-10 py-32 px-6 max-w-5xl mx-auto">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-black tracking-tight mb-4">Motor de Valuación en Tiempo Real.</h2>
                    <p className="text-zinc-400">Tus activos, valorizados al segundo. Sin conectar tus cuentas bancarias.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                    {/* Visual: Status Board - Minimalist Technical Look with Emerald Glow */}
                    <div className="bg-black/40 border border-white/5 rounded-xl p-6 relative overflow-hidden backdrop-blur-md group/board hover:border-emerald-500/20 transition-colors duration-500">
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
                                <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-bold tracking-wider">
                                    <span>15MIN DELAY</span>
                                </div>
                            </div>
                            {/* Local Storage */}
                            <div className="flex items-center justify-between p-3 rounded hover:bg-white/5 transition-colors group mt-4 border-t border-white/5 pt-4 cursor-default">
                                <div className="flex items-center gap-3 text-zinc-400 group-hover:text-emerald-200 transition-colors">
                                    <Shield className="w-4 h-4 group-hover:text-emerald-400 transition-colors" />
                                    <span>Bóveda Local</span>
                                </div>
                                <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-bold tracking-wider group-hover:text-emerald-500/80 transition-colors">
                                    <Lock className="w-3 h-3" />
                                    <span>ENCRYPTED</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Text Context - Minimalist (No Icons) */}
                    <div className="space-y-10">
                        <div className="space-y-3">
                            <h3 className="text-lg font-bold text-white tracking-tight">
                                Precios de Mercado
                            </h3>
                            <p className="text-zinc-300 text-sm leading-relaxed max-w-sm">
                                Pragma inyecta precios de mercado en tiempo real a tus tenencias estáticas. Vos controlas la cantidad, nosotros ponemos el valor.
                            </p>
                        </div>
                        <div className="space-y-3">
                            <h3 className="text-lg font-bold text-white tracking-tight">
                                Privacidad Real
                            </h3>
                            <p className="text-zinc-300 text-sm leading-relaxed max-w-sm">
                                Al no conectar tus cuentas bancarias, el riesgo de hackeo es cero. Tus datos de patrimonio se guardan solo en tu cuenta.
                            </p>
                        </div>
                        <div className="space-y-3">
                            <h3 className="text-lg font-bold text-white tracking-tight">
                                Unificación Total
                            </h3>
                            <p className="text-zinc-300 text-sm leading-relaxed max-w-sm">
                                Estandarizá todo tu patrimonio (Cripto, Inmuebles, Cash, Acciones) bajo una sola unidad de cuenta.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer CTA */}
            < section className="py-20 border-t border-white/5 mt-20" >
                <div className="max-w-4xl mx-auto text-center px-6">
                    <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-8">
                        Recuperá el control.
                    </h2>
                    <div className="flex flex-col items-center gap-6">
                        <AuthButton />

                        <p className="text-xs text-zinc-500 font-mono">
                            © 2026 Pragma. Todos los derechos reservados.
                        </p>
                    </div>
                </div>
            </section >
        </main >
    )
}
