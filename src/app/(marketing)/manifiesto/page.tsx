'use client'

import { m } from 'framer-motion'
import { transitions } from '@/lib/motion'
import { ArrowRight } from 'lucide-react'
import AuthButton from '@/components/auth-button'

const display = 'font-[family-name:var(--font-manifesto)]'

const principles = [
    {
        title: 'Invertir es decidir, no apostar.',
        description: 'Cada operación tiene que nacer de una tesis escrita antes de ejecutarse. Si no podés explicar por qué comprás, todavía no es una decisión: es una corazonada.',
    },
    {
        title: 'La transparencia mata al autoengaño.',
        description: 'El Radar de Salud Patrimonial evalúa tu portafolio en liquidez, diversificación, riesgo, crecimiento y rentabilidad. Los números no tienen ego: si hay concentración excesiva, aparece.',
    },
    {
        title: 'Primero sobrevivir, después prosperar.',
        description: 'Un portafolio sin liquidez de emergencia y sin límites de exposición no está diversificado: está esperando una mala semana. Medir el riesgo antes que el retorno es el orden correcto.',
    },
    {
        title: 'Tus datos son tuyos.',
        description: 'No conectamos tus cuentas bancarias, no rastreamos tus movimientos y no vendemos tu información. Cargás lo que invertís o lo importás desde tu broker por CSV. Nosotros solo ponemos el precio de mercado.',
    },
    {
        title: 'La disciplina vence al talento.',
        description: 'No hace falta ser un genio del análisis técnico. Sin reglas que frenen los impulsos, terminás comprando caro y vendiendo barato, como casi todos.',
    },
    {
        title: 'Medir para mejorar.',
        description: 'Si no medís tu rentabilidad real, tu diversificación efectiva y tu exposición al riesgo, navegás a ciegas. Sharpe, alpha, beta y drawdown convierten la intuición en números que podés revisar.',
    },
]

const foundationalReads = [
    {
        href: '/blog/por-que-inversores-pierden-sin-gobernanza',
        category: 'Estrategia',
        title: 'Por qué el 90% de los inversores pierde sin Gobernanza de Capital',
    },
    {
        href: '/blog/como-calcular-maximum-drawdown',
        category: 'Métricas de riesgo',
        title: 'Qué es el Maximum Drawdown y cómo calcularlo para tu portafolio',
    },
    {
        href: '/blog/sharpe-ratio-que-es-como-calcularlo',
        category: 'Métricas de riesgo',
        title: 'Sharpe Ratio: qué es, cómo calcularlo y para qué sirve',
    },
]

export default function ManifestoPage() {
    return (
        <div className="min-h-screen px-4 pt-32 pb-28 text-zinc-100 md:px-6">
            <main className="mx-auto max-w-5xl">
                <header>
                    <h1 className={`${display} max-w-4xl text-5xl leading-[1.02] tracking-[-0.02em] text-white sm:text-6xl md:text-7xl`}>
                        Invertir es decidir, <span className="italic text-emerald-400">no apostar.</span>
                    </h1>
                    <p className="mt-8 max-w-xl text-lg leading-relaxed text-zinc-300 md:text-xl">
                        PRAGMA es un sistema de gobernanza de capital. Antes de cada operación escribís la tesis. Después, el sistema te muestra si tu razonamiento se sostuvo o si fue un impulso con buena prosa.
                    </p>
                    <div className="mt-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8">
                        <AuthButton
                            text="Empezar gratis con Google"
                            className="min-h-12 rounded-full bg-emerald-400 px-8 py-3 font-semibold tracking-wide text-zinc-950 transition-colors hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 disabled:cursor-not-allowed disabled:opacity-60"
                        />
                        <a
                            href="/pricing"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-400 underline decoration-zinc-700 underline-offset-4 transition-colors hover:text-white hover:decoration-zinc-400"
                        >
                            Ver planes y funcionalidades
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </a>
                    </div>
                    <p className="mt-14 font-mono text-xs uppercase tracking-[0.14em] text-zinc-500">
                        CEDEARs · Bonos soberanos · USD/ARS · Cripto · Liquidez
                    </p>
                </header>

                <section aria-labelledby="principios" className="mt-28">
                    <h2 id="principios" className={`${display} text-3xl text-white md:text-4xl`}>
                        Seis principios de trabajo
                    </h2>
                    <ul className="mt-12">
                        {principles.map((principle) => (
                            <li
                                key={principle.title}
                                className="grid gap-4 border-t border-white/10 py-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-12"
                            >
                                <h3 className={`${display} text-2xl leading-snug text-white md:text-3xl`}>
                                    {principle.title}
                                </h3>
                                <p className="text-base leading-relaxed text-zinc-400 md:text-lg">
                                    {principle.description}
                                </p>
                            </li>
                        ))}
                    </ul>
                </section>

                <section aria-labelledby="fundamentos" className="mt-28">
                    <m.div
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true, amount: 0.5 }}
                        transition={transitions.base}
                        style={{ originX: 0 }}
                        className="mb-10 h-px bg-emerald-400/60"
                    />
                    <h2 id="fundamentos" className={`${display} text-3xl text-white md:text-4xl`}>
                        Los números detrás de cada principio
                    </h2>
                    <p className="mt-4 max-w-xl text-zinc-400">
                        Estos artículos explican las métricas que usamos para medir lo que decimos.
                    </p>
                    <ul className="mt-12">
                        {foundationalReads.map((post) => (
                            <li key={post.href} className="border-t border-white/10 last:border-b">
                                <a
                                    href={post.href}
                                    className="group flex flex-col gap-2 py-6 transition-colors hover:text-emerald-300 md:flex-row md:items-baseline md:gap-8"
                                >
                                    <span className="shrink-0 font-mono text-xs uppercase tracking-[0.14em] text-zinc-500 md:w-44">
                                        {post.category}
                                    </span>
                                    <span className={`${display} flex-1 text-xl leading-snug text-zinc-100 group-hover:text-emerald-300 md:text-2xl`}>
                                        {post.title}
                                    </span>
                                    <ArrowRight
                                        aria-hidden="true"
                                        className="hidden h-5 w-5 shrink-0 self-center text-zinc-600 transition-transform group-hover:translate-x-1 group-hover:text-emerald-400 md:block"
                                    />
                                </a>
                            </li>
                        ))}
                    </ul>
                </section>

                <section aria-labelledby="registro" className="mt-28 border-t border-white/10 pt-20">
                    <h2 id="registro" className={`${display} max-w-3xl text-4xl leading-[1.05] text-white md:text-6xl`}>
                        Escribí tu primera tesis.
                    </h2>
                    <p className="mt-6 max-w-xl text-lg leading-relaxed text-zinc-400">
                        Registrate con Google y cargá tu cartera. Desde ahí, cada decisión lleva su razón escrita.
                    </p>
                    <div className="mt-10">
                        <AuthButton
                            text="Empezar gratis con Google"
                            className="min-h-12 rounded-full bg-emerald-400 px-8 py-3 font-semibold tracking-wide text-zinc-950 transition-colors hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 disabled:cursor-not-allowed disabled:opacity-60"
                        />
                    </div>
                </section>
            </main>
        </div>
    )
}
