'use client'

import { motion } from 'framer-motion'
import { Shield, TrendingDown, Flame, Snowflake, BarChart3, AlertTriangle } from 'lucide-react'
import AuthButton from '@/components/auth-button'

const scenarios = [
    {
        icon: TrendingDown,
        title: 'Crash de Mercado',
        detail: 'Bitcoin cae -50%, S&P 500 cae -30%',
        impact: '-38.2%',
        impactColor: 'text-red-400',
        description: '¿Sobrevivís a un lunes negro? Simulá el impacto de una caída generalizada en todos tus activos.',
    },
    {
        icon: Flame,
        title: 'Hiperinflación',
        detail: 'El peso pierde 80% de su valor en 6 meses',
        impact: '+12.4%',
        impactColor: 'text-emerald-400',
        description: 'Si dolarizaste bien tu cartera, una devaluación puede hasta beneficiarte. ¿Lo hiciste?',
    },
    {
        icon: Snowflake,
        title: 'Cripto Winter',
        detail: 'Cripto colapsa -70%, el resto se mantiene',
        impact: '-15.8%',
        impactColor: 'text-orange-400',
        description: 'Si estás sobreexpuesto a cripto, un invierno te puede liquidar. Medí tu concentración real.',
    },
]

const features = [
    {
        icon: BarChart3,
        title: 'Variables Personalizables',
        description: 'Ajustá cada variable del escenario: porcentaje de caída por tipo de activo, tipo de cambio esperado, horizonte temporal.',
    },
    {
        icon: Shield,
        title: 'Diagnóstico de Resistencia',
        description: 'Medí la tolerancia de tu portafolio a escenarios extremos. ¿Tu liquidez aguanta 6 meses sin ingresos?',
    },
    {
        icon: AlertTriangle,
        title: 'Alertas Preventivas',
        description: 'Si la simulación detecta que podrías perder más del 40% de tu patrimonio en un evento, te lo advierte con rojo.',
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

export default function SimuladorPage() {
    return (
        <div className="min-h-screen bg-black text-white pt-32 pb-24 px-6 relative selection:bg-red-500/30 overflow-hidden">
            {/* Background */}
            <div className="absolute top-[-10%] right-[-5%] w-[700px] h-[700px] bg-red-900/8 blur-[200px] rounded-full pointer-events-none" />
            <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-orange-900/6 blur-[150px] rounded-full pointer-events-none" />

            <div className="max-w-5xl mx-auto relative z-10">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    className="text-center mb-20"
                >
                    <div className="inline-flex items-center gap-2 text-red-500 text-xs font-bold uppercase tracking-[0.2em] mb-6">
                        <Shield className="w-4 h-4" />
                        <span>Simulador de Escenarios</span>
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black tracking-[-0.03em] mb-6">
                        Simulá el caos<br />
                        <span className="text-zinc-400">antes de que llegue.</span>
                    </h1>
                    <p className="text-zinc-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
                        ¿Qué pasa si Bitcoin cae un 50%? ¿Si el dólar se devalúa?
                        Proyectá el impacto de eventos macroeconómicos en tu patrimonio antes de que ocurran.
                    </p>
                </motion.div>

                {/* Scenarios (Interactive Cards) */}
                <div className="space-y-4 mb-24">
                    <h2 className="text-xl font-bold text-white mb-6">Escenarios Prediseñados</h2>
                    {scenarios.map((scenario, index) => {
                        const Icon = scenario.icon
                        return (
                            <motion.div
                                key={index}
                                custom={index}
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, margin: "-50px" }}
                                variants={fadeUp}
                                className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 md:p-8 hover:border-white/10 transition-all duration-300 group"
                            >
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                    <div className="flex items-start gap-4 flex-1">
                                        <div className="p-3 bg-white/5 rounded-xl group-hover:bg-white/10 transition-colors">
                                            <Icon className="w-6 h-6 text-zinc-400 group-hover:text-white transition-colors" />
                                        </div>
                                        <div className="space-y-2 flex-1">
                                            <div className="flex items-center gap-3">
                                                <h3 className="text-lg font-bold text-white">{scenario.title}</h3>
                                                <span className="text-xs text-zinc-500 font-mono">{scenario.detail}</span>
                                            </div>
                                            <p className="text-zinc-400 text-sm">{scenario.description}</p>
                                        </div>
                                    </div>
                                    <div className="text-right md:text-center shrink-0">
                                        <div className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Impacto</div>
                                        <div className={`text-3xl font-black font-mono ${scenario.impactColor}`}>
                                            {scenario.impact}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )
                    })}
                </div>

                {/* Features Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
                    {features.map((feature, index) => {
                        const Icon = feature.icon
                        return (
                            <motion.div
                                key={index}
                                custom={index}
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, margin: "-50px" }}
                                variants={fadeUp}
                                className="bg-white/[0.02] border border-white/5 rounded-2xl p-8 hover:border-red-500/20 hover:bg-red-500/[0.02] transition-all duration-300"
                            >
                                <Icon className="w-8 h-8 text-red-400 mb-4" />
                                <h3 className="text-lg font-bold text-white mb-3">{feature.title}</h3>
                                <p className="text-zinc-400 text-sm leading-relaxed">{feature.description}</p>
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
                        Preparate para lo peor, <span className="text-red-400">optimizá para lo mejor</span>.
                    </h2>
                    <p className="text-zinc-400 max-w-lg mx-auto">
                        No esperés a que el mercado te enseñe con golpes. Simulá hoy y ajustá tu cartera antes de que sea tarde.
                    </p>
                    <div className="flex justify-center">
                        <AuthButton text="Comenzar Gratis" />
                    </div>
                </motion.div>
            </div>
        </div>
    )
}
