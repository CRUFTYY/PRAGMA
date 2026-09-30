'use client'

import { motion } from 'framer-motion'
import { Shield, Brain, Eye, Target, Compass, Scale } from 'lucide-react'
import AuthButton from '@/components/auth-button'

const principles = [
    {
        icon: Brain,
        title: 'Invertir es decidir, no apostar.',
        description: 'Cada operación debe nacer de una tesis fundamentada. Si no podés explicar por qué comprás, no deberías comprar. PRAGMA te obliga a escribir tu razonamiento antes de actuar.',
        color: 'text-emerald-400',
        bg: 'bg-emerald-500/10',
        border: 'border-emerald-500/20',
    },
    {
        icon: Eye,
        title: 'La transparencia mata al autoengaño.',
        description: 'Los números no mienten, pero el ego sí. Nuestro Radar de Salud Patrimonial te muestra la verdad de tu portafolio sin piedad: concentración excesiva, falta de diversificación, riesgo descontrolado.',
        color: 'text-blue-400',
        bg: 'bg-blue-500/10',
        border: 'border-blue-500/20',
    },
    {
        icon: Shield,
        title: 'Primero sobrevivir, después prosperar.',
        description: 'El control de riesgo no es opcional. Un portafolio sin liquidez de emergencia, sin diversificación y sin límites de exposición es una bomba de tiempo. PRAGMA penaliza la imprudencia.',
        color: 'text-red-400',
        bg: 'bg-red-500/10',
        border: 'border-red-500/20',
    },
    {
        icon: Target,
        title: 'Tus datos son tuyos. Punto.',
        description: 'No conectamos tus cuentas bancarias. No vendemos tu información. No usamos publicidad de terceros ni rastreadores de retargeting, y la analítica solo se activa si la aceptás. Vos controlás lo que ingresás. Nosotros solo ponemos el precio de mercado.',
        color: 'text-purple-400',
        bg: 'bg-purple-500/10',
        border: 'border-purple-500/20',
    },
    {
        icon: Compass,
        title: 'La disciplina vence al talento.',
        description: 'No importa si sos un genio del análisis técnico. Sin un sistema de gobernanza que regule tus impulsos, vas a terminar comprando caro y vendiendo barato como todos los demás.',
        color: 'text-orange-400',
        bg: 'bg-orange-500/10',
        border: 'border-orange-500/20',
    },
    {
        icon: Scale,
        title: 'Medir para mejorar.',
        description: 'Si no medís tu rentabilidad real, tu diversificación efectiva y tu exposición al riesgo con honestidad matemática, estás navegando a ciegas. PRAGMA convierte la intuición en datos.',
        color: 'text-cyan-400',
        bg: 'bg-cyan-500/10',
        border: 'border-cyan-500/20',
    },
]

const foundationalReads = [
    {
        href: '/blog/por-que-inversores-pierden-sin-gobernanza',
        category: 'Estrategia',
        title: 'Por qué la disciplina importa más que la información al invertir',
        accent: 'text-emerald-400',
        hoverBorder: 'hover:border-emerald-500/30',
    },
    {
        href: '/blog/como-calcular-maximum-drawdown',
        category: 'Métricas de Riesgo',
        title: 'Qué es el Maximum Drawdown y cómo calcularlo para tu portafolio',
        accent: 'text-orange-400',
        hoverBorder: 'hover:border-orange-500/30',
    },
    {
        href: '/blog/sharpe-ratio-que-es-como-calcularlo',
        category: 'Métricas de Riesgo',
        title: 'Sharpe Ratio: Qué Es, Cómo Calcularlo y Para Qué Sirve',
        accent: 'text-blue-400',
        hoverBorder: 'hover:border-blue-500/30',
    },
]

const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    visible: (i: number) => ({
        opacity: 1,
        y: 0,
        transition: { delay: i * 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] as const },
    }),
}

export default function ManifestoPage() {
    return (
        <div className="min-h-screen text-white pt-32 pb-24 px-6 relative overflow-hidden">
            {/* Background ambience */}
            <div className="absolute top-0 left-1/4 w-[800px] h-[800px] bg-emerald-900/8 blur-[200px] rounded-full pointer-events-none" />
            <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-blue-900/8 blur-[180px] rounded-full pointer-events-none" />

            <div className="max-w-4xl mx-auto relative z-10">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    className="text-center mb-20"
                >
                    <div className="inline-flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-[0.2em] mb-6">
                        <Compass className="w-4 h-4" />
                        <span>Nuestras Creencias</span>
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black tracking-[-0.03em] mb-6">
                        Manifiesto
                    </h1>
                    <p className="text-zinc-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
                        PRAGMA no es una app de finanzas más. Es un sistema de gobernanza de capital
                        construido sobre principios inquebrantables.
                    </p>
                </motion.div>

                {/* Epigraph */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3, duration: 1 }}
                    className="border-l-2 border-emerald-500/40 pl-6 mb-20 max-w-2xl mx-auto"
                >
                    <p className="text-xl md:text-2xl text-zinc-300 italic leading-relaxed">
                        &ldquo;El mercado es irracional. Tu estrategia no debería serlo.&rdquo;
                    </p>
                    <p className="text-sm text-zinc-400 mt-3 font-mono">— Principio fundador de PRAGMA</p>
                </motion.div>

                {/* Principles Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-20">
                    {principles.map((principle, index) => {
                        const Icon = principle.icon
                        return (
                            <motion.div
                                key={index}
                                custom={index}
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, margin: "-50px" }}
                                variants={fadeUp}
                                className={`${principle.bg} border ${principle.border} rounded-2xl p-8 group hover:scale-[1.02] transition-transform duration-300`}
                            >
                                <div className="flex items-start gap-4">
                                    <div className={`${principle.color} mt-1`}>
                                        <Icon className="w-6 h-6" />
                                    </div>
                                    <div className="space-y-3">
                                        <h3 className="text-lg font-bold text-white">{principle.title}</h3>
                                        <p className="text-zinc-400 leading-relaxed text-sm">{principle.description}</p>
                                    </div>
                                </div>
                            </motion.div>
                        )
                    })}
                </div>

                {/* Foundational Reads */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    className="mb-20"
                >
                    <div className="border-t border-white/5 pt-16 mb-10">
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-400 mb-3">Profundizá los Fundamentos</p>
                        <h2 className="text-2xl md:text-3xl font-bold text-white">
                            La teoría detrás de los principios
                        </h2>
                        <p className="text-zinc-400 mt-3 text-sm max-w-xl">
                            Cada principio del manifiesto tiene un correlato cuantitativo. Estos artículos explican las métricas y la lógica que los sustentan.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {foundationalReads.map((post, index) => (
                            <motion.a
                                key={post.href}
                                href={post.href}
                                custom={index}
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, margin: "-30px" }}
                                variants={fadeUp}
                                className={`group block border border-zinc-800 rounded-xl bg-zinc-950/50 p-5 transition-all duration-300 ${post.hoverBorder} hover:bg-zinc-900/40`}
                            >
                                <span className={`text-xs font-semibold uppercase tracking-wider ${post.accent} mb-3 block`}>
                                    {post.category}
                                </span>
                                <h3 className="text-sm font-semibold text-zinc-200 group-hover:text-white leading-snug transition-colors">
                                    {post.title}
                                </h3>
                                <span className={`mt-4 inline-flex items-center gap-1 text-xs font-medium ${post.accent} opacity-0 group-hover:opacity-100 transition-opacity`}>
                                    Leer artículo <span className="group-hover:translate-x-0.5 transition-transform inline-block">→</span>
                                </span>
                            </motion.a>
                        ))}
                    </div>
                </motion.div>

                {/* Closing CTA */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                    className="text-center space-y-8"
                >
                    <div className="border-t border-white/5 pt-12" />
                    <h2 className="text-2xl md:text-3xl font-bold text-white">
                        ¿Listo para invertir con <span className="text-emerald-400">disciplina</span>?
                    </h2>
                    <p className="text-zinc-400 max-w-lg mx-auto">
                        Dejá de improvisar. Empezá a construir un patrimonio con lógica, estructura y datos reales.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <AuthButton text="Comenzar Gratis" />
                        <a
                            href="/pricing"
                            className="text-sm font-semibold text-zinc-400 hover:text-white transition-colors underline underline-offset-4 decoration-zinc-700 hover:decoration-zinc-400"
                        >
                            Ver planes y funcionalidades →
                        </a>
                    </div>
                </motion.div>
            </div>
        </div>
    )
}

