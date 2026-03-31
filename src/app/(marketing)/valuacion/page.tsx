'use client'

import { motion } from 'framer-motion'
import { Zap, Globe, Activity, Layers, TrendingUp, DollarSign, BarChart3 } from 'lucide-react'
import AuthButton from '@/components/auth-button'

const feeds = [
    {
        icon: Globe,
        name: 'Mercado Cripto Global',
        detail: 'Bitcoin, Ethereum, Solana y +5000 tokens',
        status: 'LIVE',
        statusColor: 'text-emerald-500',
        ping: true,
    },
    {
        icon: Activity,
        name: 'Dólar Blue / MEP / CCL',
        detail: 'Tipos de cambio argentinos en tiempo real',
        status: 'LIVE',
        statusColor: 'text-emerald-500',
        ping: true,
    },
    {
        icon: Layers,
        name: 'Acciones & Bonos',
        detail: 'NYSE, NASDAQ, CEDEARs, merval',
        status: '15MIN DELAY',
        statusColor: 'text-zinc-400',
        ping: false,
    },
    {
        icon: DollarSign,
        name: 'Divisas Internacionales',
        detail: 'EUR/USD, GBP/USD, y más pares FX',
        status: 'LIVE',
        statusColor: 'text-emerald-500',
        ping: true,
    },
]

const capabilities = [
    {
        icon: BarChart3,
        title: 'Valuación Multi-Activo',
        description: 'Cripto, acciones, bonos, inmuebles y efectivo unificados bajo una sola vista patrimonial.',
    },
    {
        icon: TrendingUp,
        title: 'Precios Inyectados',
        description: 'Pragma obtiene los precios de mercado y los inyecta automáticamente a tus tenencias estáticas. Sin APIs manuales.',
    },
    {
        icon: DollarSign,
        title: 'Conversión ARS Inteligente',
        description: 'Visualizá tu patrimonio en pesos argentinos al tipo de cambio MEP real, actualizado cada 30 minutos.',
    },
]

const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    visible: (i: number) => ({
        opacity: 1,
        y: 0,
        transition: { delay: i * 0.12, duration: 0.6, ease: [0.16, 1, 0.3, 1] as const },
    }),
}

export default function ValuacionPage() {
    return (
        <div className="min-h-screen bg-black text-white pt-32 pb-24 px-6 relative selection:bg-emerald-500/30 overflow-hidden">
            {/* Background */}
            <div className="absolute top-0 right-0 w-[700px] h-[700px] bg-emerald-900/8 blur-[200px] rounded-full pointer-events-none" />
            <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-blue-900/6 blur-[150px] rounded-full pointer-events-none" />

            <div className="max-w-5xl mx-auto relative z-10">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    className="text-center mb-20"
                >
                    <div className="inline-flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-[0.2em] mb-6">
                        <Zap className="w-4 h-4" />
                        <span>Motor de Valuación</span>
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black tracking-[-0.03em] mb-6">
                        Tu patrimonio,<br />
                        <span className="text-zinc-400">al segundo.</span>
                    </h1>
                    <p className="text-zinc-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
                        Ya no hace falta entrar a 5 apps distintas para saber cuánto tenés.
                        Unificamos Cripto, Acciones, Inmuebles y Efectivo bajo una sola unidad de cuenta.
                    </p>
                </motion.div>

                {/* Live Feeds Panel */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2, duration: 0.6, ease: 'backOut' }}
                    className="bg-black/40 border border-white/5 rounded-2xl p-8 relative overflow-hidden mb-20 group hover:border-white/10 transition-all duration-500"
                >
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-500" />
                    <h2 className="text-xl font-bold text-white mb-6 relative">Fuentes de Datos en Vivo</h2>
                    <div className="relative space-y-1">
                        {feeds.map((feed, index) => {
                            const Icon = feed.icon
                            return (
                                <motion.div
                                    key={index}
                                    custom={index}
                                    initial="hidden"
                                    animate="visible"
                                    variants={fadeUp}
                                    className="flex items-center justify-between p-4 rounded-xl hover:bg-white/5 transition-colors cursor-default"
                                >
                                    <div className="flex items-center gap-4">
                                        <Icon className="w-5 h-5 text-zinc-500" />
                                        <div>
                                            <span className="text-white font-medium text-sm">{feed.name}</span>
                                            <p className="text-zinc-500 text-xs mt-0.5">{feed.detail}</p>
                                        </div>
                                    </div>
                                    <div className={`flex items-center gap-2 text-[10px] ${feed.statusColor} font-bold tracking-wider`}>
                                        {feed.ping && (
                                            <div className="relative flex h-1.5 w-1.5">
                                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                                                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
                                            </div>
                                        )}
                                        <span>{feed.status}</span>
                                    </div>
                                </motion.div>
                            )
                        })}
                    </div>
                </motion.div>

                {/* Capabilities */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
                    {capabilities.map((cap, index) => {
                        const Icon = cap.icon
                        return (
                            <motion.div
                                key={index}
                                custom={index}
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, margin: "-50px" }}
                                variants={fadeUp}
                                className="bg-white/[0.02] border border-white/5 rounded-2xl p-8 hover:border-emerald-500/20 hover:bg-emerald-500/[0.03] transition-all duration-300"
                            >
                                <Icon className="w-8 h-8 text-emerald-400 mb-4" />
                                <h3 className="text-lg font-bold text-white mb-3">{cap.title}</h3>
                                <p className="text-zinc-400 text-sm leading-relaxed">{cap.description}</p>
                            </motion.div>
                        )
                    })}
                </div>

                {/* CTA */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                    className="text-center space-y-8"
                >
                    <div className="border-t border-white/5 pt-12" />
                    <h2 className="text-2xl md:text-3xl font-bold text-white">
                        Dejá de adivinar cuánto tenés.
                    </h2>
                    <p className="text-zinc-400 max-w-lg mx-auto">
                        Conectá todos tus activos en un solo panel y mirá tu patrimonio valorizado al segundo.
                    </p>
                    <div className="flex justify-center">
                        <AuthButton text="Comenzar Gratis" />
                    </div>
                </motion.div>
            </div>
        </div>
    )
}
