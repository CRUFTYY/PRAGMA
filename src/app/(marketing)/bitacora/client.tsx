'use client'

import { motion } from 'framer-motion'
import { BookOpen, PenTool, CheckCircle, AlertTriangle, TrendingUp, Clock } from 'lucide-react'
import AuthButton from '@/components/auth-button'

const journalFeatures = [
    {
        icon: PenTool,
        title: 'Tesis Obligatoria',
        description: 'Cada compra o venta exige una justificaciÃ³n escrita. Horizonte temporal, nivel de convicciÃ³n, estrategia y notas. Si no podÃ©s argumentarlo, no deberÃ­as ejecutarlo.',
        color: 'text-orange-400',
        bg: 'bg-orange-500/10',
        border: 'border-orange-500/20',
    },
    {
        icon: TrendingUp,
        title: 'Price Target & Stop Loss',
        description: 'DefinÃ­ de antemano a quÃ© precio vendÃ©s con ganancia y a cuÃ¡l cortÃ¡s la pÃ©rdida. Sin estos lÃ­mites, estÃ¡s apostando, no invirtiendo.',
        color: 'text-emerald-400',
        bg: 'bg-emerald-500/10',
        border: 'border-emerald-500/20',
    },
    {
        icon: Clock,
        title: 'Horizonte Temporal',
        description: 'Cada operaciÃ³n se clasifica por plazo: Scalping, Swing Trade, PosiciÃ³n o Hold a largo plazo. AsÃ­ podÃ©s auditar si estÃ¡s respetando tu propia estrategia.',
        color: 'text-blue-400',
        bg: 'bg-blue-500/10',
        border: 'border-blue-500/20',
    },
    {
        icon: CheckCircle,
        title: 'AuditorÃ­a de Decisiones',
        description: 'MirÃ¡ tu historial de tesis en retrospectiva. Â¿CuÃ¡ntas veces tenÃ­as razÃ³n? Â¿CuÃ¡ntas veces dejaste que el miedo o la codicia decidieran por vos?',
        color: 'text-purple-400',
        bg: 'bg-purple-500/10',
        border: 'border-purple-500/20',
    },
]

const process = [
    { step: '01', title: 'RegistrÃ¡s una operaciÃ³n', description: 'ComprÃ¡s BTC, vendÃ©s AAPL, lo que sea.' },
    { step: '02', title: 'EscribÃ­s tu tesis', description: 'Â¿Por quÃ©? Â¿CuÃ¡l es tu estrategia? Â¿QuÃ© horizonte?' },
    { step: '03', title: 'DefinÃ­s tus lÃ­mites', description: 'Price target y stop loss. Sin excepciones.' },
    { step: '04', title: 'El tiempo te juzga', description: 'PRAGMA guarda todo. DespuÃ©s podÃ©s auditar si fuiste disciplinado o impulsivo.' },
]

const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    visible: (i: number) => ({
        opacity: 1,
        y: 0,
        transition: { delay: i * 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] as const },
    }),
}

export default function BitacoraPage() {
    return (
        <div className="min-h-screen text-white pt-32 pb-24 px-6 relative overflow-hidden">
            {/* Background */}
            <div className="absolute top-0 left-1/3 w-[700px] h-[700px] bg-orange-900/8 blur-[200px] rounded-full pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-purple-900/6 blur-[150px] rounded-full pointer-events-none" />

            <div className="max-w-5xl mx-auto relative z-10">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    className="text-center mb-20"
                >
                    <div className="inline-flex items-center gap-2 text-orange-400 text-xs font-bold uppercase tracking-[0.2em] mb-6">
                        <BookOpen className="w-4 h-4" />
                        <span>BitÃ¡cora de InversiÃ³n</span>
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black tracking-[-0.03em] mb-6">
                        Â¿Inversor o Apostador?
                    </h1>
                    <p className="text-zinc-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
                        La mayorÃ­a de los inversores pierden dinero no por falta de informaciÃ³n,
                        sino por falta de disciplina. La BitÃ¡cora de Tesis te obliga a pensar antes de actuar.
                    </p>
                </motion.div>

                {/* Features Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-24">
                    {journalFeatures.map((feature, index) => {
                        const Icon = feature.icon
                        return (
                            <motion.div
                                key={index}
                                custom={index}
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, margin: "-50px" }}
                                variants={fadeUp}
                                className={`${feature.bg} border ${feature.border} rounded-2xl p-8 hover:scale-[1.02] transition-transform duration-300`}
                            >
                                <div className="flex items-start gap-4">
                                    <Icon className={`w-6 h-6 ${feature.color} mt-1 shrink-0`} />
                                    <div className="space-y-3">
                                        <h3 className="text-lg font-bold text-white">{feature.title}</h3>
                                        <p className="text-zinc-400 leading-relaxed text-sm">{feature.description}</p>
                                    </div>
                                </div>
                            </motion.div>
                        )
                    })}
                </div>

                {/* Process Flow */}
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                    className="mb-24"
                >
                    <h2 className="text-2xl font-bold text-center mb-12">CÃ³mo Funciona</h2>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        {process.map((item, index) => (
                            <motion.div
                                key={index}
                                custom={index}
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true }}
                                variants={fadeUp}
                                className="relative text-center space-y-4"
                            >
                                <div className="text-5xl font-black text-white/5">{item.step}</div>
                                <h3 className="text-sm font-bold text-white">{item.title}</h3>
                                <p className="text-xs text-zinc-500 leading-relaxed">{item.description}</p>
                                {index < process.length - 1 && (
                                    <div className="hidden md:block absolute top-8 -right-3 w-6 h-px bg-white/10" />
                                )}
                            </motion.div>
                        ))}
                    </div>
                </motion.div>

                {/* Warning Block */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="bg-orange-500/5 border border-orange-500/20 rounded-2xl p-8 mb-20 flex items-start gap-4"
                >
                    <AlertTriangle className="w-6 h-6 text-orange-400 shrink-0 mt-1" />
                    <div>
                        <h3 className="text-lg font-bold text-orange-300 mb-2">Advertencia</h3>
                        <p className="text-zinc-400 text-sm leading-relaxed">
                            La BitÃ¡cora no es opcional. Si operÃ¡s sin tesis, estÃ¡s jugando a la ruleta con tu patrimonio.
                            PRAGMA estÃ¡ diseÃ±ado para inversores que quieren separar la suerte de la habilidad.
                        </p>
                    </div>
                </motion.div>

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
                        EmpezÃ¡ a documentar tus <span className="text-orange-400">decisiones</span>.
                    </h2>
                    <p className="text-zinc-400 max-w-lg mx-auto">
                        ConvertÃ­ cada operaciÃ³n en una lecciÃ³n. Tu yo del futuro te lo va a agradecer.
                    </p>
                    <div className="flex justify-center">
                        <AuthButton text="Comenzar Gratis" />
                    </div>
                </motion.div>
            </div>
        </div>
    )
}

