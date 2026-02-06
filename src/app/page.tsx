'use client'

import AuthButton from '@/components/auth-button'
import { Shield, Brain, TrendingUp, Zap, Globe, Lock, ChevronRight, Activity, PieChart, Radar } from 'lucide-react'
import { motion } from 'framer-motion'
import Link from 'next/link'

export default function Home() {
    const fadeIn = {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.8 }
    }

    const staggeredContainer = {
        animate: {
            transition: {
                staggerChildren: 0.1
            }
        }
    }

    return (
        <main className="min-h-screen bg-black text-white selection:bg-blue-500 selection:text-white overflow-x-hidden">
            {/* Background Texture & Gradients */}
            <div className="fixed inset-0 z-0 pointer-events-none opacity-40">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 blur-[120px] rounded-full"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-zinc-600/10 blur-[120px] rounded-full"></div>
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150"></div>
            </div>

            {/* Top Navigation */}
            <nav className="relative z-50 flex items-center justify-between p-6 max-w-7xl mx-auto backdrop-blur-md bg-black/10 border-b border-white/5">
                <div className="flex flex-col">
                    <span className="text-xl font-black tracking-tighter italic">PRAGMA</span>
                    <span className="text-[8px] uppercase tracking-[0.3em] text-zinc-500 font-bold">Capital Governance</span>
                </div>
                <div className="flex items-center gap-6">
                    <span className="text-[10px] text-zinc-600 uppercase tracking-widest font-mono hidden md:block">System Status: Operational</span>
                    <AuthButton />
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative z-10 flex flex-col items-center justify-center text-center px-6 pt-32 pb-20 max-w-5xl mx-auto">
                <motion.div
                    {...fadeIn}
                    className="inline-flex items-center gap-2 px-4 py-1.5 mb-8 text-[10px] font-bold tracking-[0.2em] uppercase border border-white/10 rounded-full bg-white/[0.02] text-zinc-400 backdrop-blur-sm"
                >
                    <span className="flex h-2 w-2 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                    </span>
                    Central Command Terminal v2.0
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="text-6xl md:text-8xl font-black tracking-tighter leading-tight md:leading-[1.1] pb-4 mb-4 bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-white/30"
                >
                    Todos tus brokers.<br />
                    Un solo lugar.
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1, delay: 0.3 }}
                    className="text-lg md:text-xl text-zinc-400 max-w-2xl leading-relaxed mb-12 font-medium"
                >
                    Binance, IBKR, Metamask, Bancos. Tus activos están fragmentados, tu estrategia no debería estarlo. PRAGMA unifica tu capital en una sola capa de inteligencia soberana.
                </motion.p>

                <motion.div
                    {...fadeIn}
                    transition={{ delay: 0.6 }}
                    className="flex flex-col sm:flex-row items-center gap-6"
                >
                    <Link href="/dashboard" className="group relative px-10 py-4 bg-white text-black rounded-full font-black text-sm uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-[0_0_40px_rgba(255,255,255,0.15)] flex items-center gap-3">
                        Unificar mi Capital
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                </motion.div>
            </section>

            {/* Fragmentation Visual Section */}
            <section className="relative z-10 px-6 max-w-7xl mx-auto mb-40 overflow-hidden">
                <div className="grid lg:grid-cols-2 gap-20 items-center">
                    <motion.div
                        initial={{ opacity: 0, x: -40 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-4xl md:text-5xl font-black tracking-tighter italic mb-6">El costo del silencio entre tus apps.</h2>
                        <p className="text-zinc-400 text-lg leading-relaxed mb-8">
                            Cada broker es una isla de datos. Sin un centro de comando, estás operando a ciegas. PRAGMA actúa como el tejido conector, dándote una visión consolidada y en tiempo real de tu riqueza real.
                        </p>
                        <div className="space-y-4">
                            {[
                                { t: 'Centralización de Portafolios', d: 'Une Binance, ByBit e IBKR en un solo flujo.' },
                                { t: 'Valuación Global Automática', d: 'Todo convertido a USD Blue o tu moneda base.' },
                                { t: 'Auditoría de Tesis Unificada', d: 'Mide tu ROI total, no por fragmentos.' }
                            ].map((item, i) => (
                                <div key={i} className="flex gap-4 items-start">
                                    <div className="mt-1 w-5 h-5 rounded-full border border-blue-500/30 flex items-center justify-center text-[10px] text-blue-400 font-bold shrink-0">
                                        {i + 1}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-white text-sm">{item.t}</h4>
                                        <p className="text-xs text-zinc-500">{item.d}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    <div className="relative">
                        {/* Interactive "Merge" visual */}
                        <div className="grid grid-cols-2 gap-4">
                            {[
                                { name: 'Binance', type: 'Crypto' },
                                { name: 'Interactive', type: 'Stocks' },
                                { name: 'Metamask', type: 'DeFi' },
                                { name: 'Bancos', type: 'Fiat' }
                            ].map((p, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    whileInView={{ opacity: 1, scale: 1 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.1 }}
                                    className="p-6 rounded-2xl border border-white/5 bg-white/[0.02] flex flex-col items-center justify-center text-center group hover:bg-white/5 transition-colors"
                                >
                                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center mb-3 text-zinc-500 group-hover:text-blue-400 transition-colors">
                                        <Zap className="w-5 h-5" />
                                    </div>
                                    <div className="text-xs font-black uppercase tracking-widest">{p.name}</div>
                                    <div className="text-[8px] text-zinc-600 font-bold uppercase mt-1">{p.type}</div>
                                </motion.div>
                            ))}
                        </div>
                        {/* Central PRAGMA Logo with Glow */}
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.5 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                className="w-24 h-24 rounded-full bg-blue-600 blur-[60px] opacity-30"
                            ></motion.div>
                            <motion.div
                                initial={{ opacity: 0, scale: 0.5 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                className="relative z-10 w-20 h-20 rounded-full bg-black border border-white/20 flex items-center justify-center shadow-2xl"
                            >
                                <span className="text-2xl font-black italic tracking-tighter">PRAGMA</span>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Live Intel Preview (Abstract) */}
            <section className="relative z-10 px-6 max-w-6xl mx-auto mb-40">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-5xl font-black tracking-tighter mb-4 italic">De la fragmentación a la Inteligencia.</h2>
                    <p className="text-zinc-500 text-sm md:text-base uppercase tracking-widest font-bold">Tu terminal de activos consolidada</p>
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="relative p-1 rounded-3xl bg-gradient-to-b from-white/10 to-transparent border border-white/10"
                >
                    <div className="bg-zinc-950 rounded-[calc(1.5rem-1px)] overflow-hidden">
                        <div className="flex items-center gap-2 p-4 border-b border-white/5 bg-white/[0.02]">
                            <div className="flex gap-1.5">
                                <div className="w-2 h-2 rounded-full bg-red-500/50"></div>
                                <div className="w-2 h-2 rounded-full bg-yellow-500/50"></div>
                                <div className="w-2 h-2 rounded-full bg-green-500/50"></div>
                            </div>
                            <div className="text-[10px] font-mono text-zinc-600 ml-4 uppercase tracking-widest">pragma-core // active-sync: 4_sources</div>
                        </div>
                        <div className="grid md:grid-cols-2 p-1">
                            <div className="p-8 border-r border-white/5">
                                <h4 className="text-xs uppercase tracking-widest font-bold text-zinc-500 mb-6 flex items-center gap-2">
                                    <Activity className="w-3 h-3 text-blue-400" />
                                    Consolidado Multi-Fuente
                                </h4>
                                <div className="space-y-4">
                                    {[
                                        { l: 'Billetera Cripto', v: '0.42 BTC', s: 'Metamask/Manual' },
                                        { l: 'Acciones USD', v: 'AAPL/NVDA', s: 'IBKR/ByBit' },
                                        { l: 'Liquidez ARS', v: 'ARS/MEP', s: 'Local Bank' },
                                    ].map((i, idx) => (
                                        <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/5">
                                            <div className="flex flex-col">
                                                <span className="text-xs font-medium text-zinc-400">{i.l}</span>
                                                <span className="text-[8px] text-zinc-600 uppercase font-bold">{i.s}</span>
                                            </div>
                                            <span className="font-mono text-xs font-bold text-white tracking-widest">{idx === 0 ? i.v : i.v}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="p-8 flex flex-col items-center justify-center bg-blue-500/[0.01]">
                                <div className="w-32 h-32 rounded-full border-2 border-dashed border-blue-500/10 flex items-center justify-center relative">
                                    <motion.div
                                        animate={{ rotate: 360 }}
                                        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                                        className="absolute inset-0 border-t-2 border-blue-500/40 rounded-full"
                                    ></motion.div>
                                    <div className="w-24 h-24 rounded-full border border-blue-500/20 bg-blue-500/5 animate-pulse flex items-center justify-center">
                                        <Radar className="w-8 h-8 text-blue-400/50" />
                                    </div>
                                </div>
                                <div className="mt-8 text-center">
                                    <span className="text-xl font-bold italic">Radar de Coherencia</span>
                                    <p className="text-[10px] text-zinc-600 mt-2 uppercase tracking-widest">Centralización de Riesgo Unificado</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </section>

            {/* Core Features */}
            <section className="relative z-10 px-6 max-w-7xl mx-auto mb-40 grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    {
                        icon: Globe,
                        title: 'Multi-Moneda Dinámica',
                        desc: 'Valuación automática de activos locales e internacionales usando tipos de cambio reales (Blue, MEP, CCL).',
                        color: 'text-blue-400'
                    },
                    {
                        icon: Activity,
                        title: 'Radar Estratégico',
                        desc: 'Visualiza la coherencia entre tu exposición real y tu perfil de riesgo deseado en una sola dimensión.',
                        color: 'text-purple-400'
                    },
                    {
                        icon: Brain,
                        title: 'Registro Narrativo',
                        desc: 'No solo registras números; registras tu lógica. Combate los sesgos cognitivos documentando tu tesis.',
                        color: 'text-emerald-400'
                    },
                    {
                        icon: Lock,
                        title: 'Soberanía de Datos',
                        desc: 'Control total. Tus activos centralizados visualmente, pero nunca en custodia de terceros.',
                        color: 'text-orange-400'
                    }
                ].map((feat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.1 }}
                        className="p-8 rounded-3xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/10 transition-all group"
                    >
                        <feat.icon className={`w-8 h-8 mb-6 ${feat.color} group-hover:scale-110 transition-transform`} />
                        <h3 className="text-lg font-bold mb-3 tracking-tight italic">{feat.title}</h3>
                        <p className="text-sm text-zinc-500 leading-relaxed font-medium">{feat.desc}</p>
                    </motion.div>
                ))}
            </section>

            {/* Final CTA */}
            <section className="relative z-10 px-6 py-40 text-center border-t border-white/5 bg-gradient-to-b from-transparent to-blue-500/5">
                <h2 className="text-4xl md:text-6xl font-black mb-12 tracking-tighter">Entra en control.</h2>
                <AuthButton />
                <div className="mt-12 text-[10px] uppercase tracking-[0.4em] text-zinc-600 font-bold">
                    PRAGMA CAPITAL GOVERNANCE SYSTEM // © 2026
                </div>
            </section>
        </main>
    )
}
