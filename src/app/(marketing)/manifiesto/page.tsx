'use client'

import { m } from 'framer-motion'
import { transitions } from '@/lib/motion'
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'
import AuthButton from '@/components/auth-button'

const display = 'font-[family-name:var(--font-manifesto)]'

const ctaClass = 'min-h-12 rounded-full bg-emerald-400 px-8 py-3 font-semibold tracking-wide text-zinc-950 transition-colors hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 disabled:cursor-not-allowed disabled:opacity-60'

const pillars = [
    {
        name: 'Visibilidad',
        line: 'Tu patrimonio completo, en tiempo real.',
        items: [
            'Net worth consolidado',
            'USD/ARS con Blue, MEP, CCL y oficial',
            'CEDEARs y bonos soberanos a precio de mercado',
            'Mapa de calor de tu exposición',
        ],
    },
    {
        name: 'Análisis',
        line: 'Medí cada decisión, no solo el resultado.',
        items: [
            'Sharpe, alpha, beta y volatilidad',
            'Bitácora de tesis por operación',
            'Leak Finder: fugas de riqueza y su costo',
            'Calendario de dividendos',
        ],
    },
    {
        name: 'Ejecución',
        line: 'Probá antes de arriesgar.',
        items: [
            'Simulador de escenarios macro',
            'Importación CSV de brokers y exchanges',
            'Alertas de precio por email',
            'Reportes en PDF',
        ],
    },
]

const steps = [
    {
        title: 'Escribís la tesis.',
        description: 'Antes de operar, dejás escrito por qué.',
    },
    {
        title: 'Cargás la operación.',
        description: 'Compra, venta o dividendo, en pesos o en dólares.',
    },
    {
        title: 'Auditás la decisión.',
        description: 'Después, el sistema te muestra si fue inversión o sesgo.',
    },
]

const radarDimensions = ['Liquidez', 'Diversificación', 'Riesgo', 'Crecimiento', 'Rentabilidad']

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
                        <AuthButton text="Empezar gratis con Google" className={ctaClass} />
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

                <figure className="mx-auto mt-20 max-w-[880px]">
                    <Image
                        src="/manifiesto/producto-cartera.webp"
                        alt="Panel de PRAGMA con el patrimonio neto, la distribución de capital y el radar de coherencia de un portafolio de ejemplo"
                        width={1600}
                        height={1000}
                        sizes="(min-width: 1024px) 880px, calc(100vw - 32px)"
                        unoptimized
                        className="h-auto w-full rounded-2xl border border-white/10"
                    />
                    <figcaption className="mt-4 font-mono text-xs uppercase tracking-[0.14em] text-zinc-500">
                        Vista de ejemplo con datos ficticios
                    </figcaption>
                </figure>

                <section aria-labelledby="plataforma" className="mt-28">
                    <h2 id="plataforma" className={`${display} max-w-3xl text-4xl leading-[1.05] text-white md:text-6xl`}>
                        Todo tu dinero, en un solo lugar.
                    </h2>
                    <ul className="mt-14 grid gap-12 md:grid-cols-3 md:gap-10">
                        {pillars.map((pillar) => (
                            <li key={pillar.name} className="border-t border-white/10 pt-8">
                                <h3 className={`${display} text-3xl text-white`}>{pillar.name}</h3>
                                <p className="mt-3 text-base text-emerald-300">{pillar.line}</p>
                                <ul className="mt-8 space-y-4">
                                    {pillar.items.map((item) => (
                                        <li key={item} className="flex gap-3 text-base leading-snug text-zinc-300">
                                            <span aria-hidden="true" className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-emerald-400" />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </li>
                        ))}
                    </ul>
                </section>

                <section aria-labelledby="radar" className="mt-28">
                    <m.div
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true, amount: 0.5 }}
                        transition={transitions.base}
                        style={{ originX: 0 }}
                        className="mb-10 h-px bg-emerald-400/60"
                    />
                    <h2 id="radar" className={`${display} max-w-3xl text-4xl text-white md:text-5xl`}>
                        Tu portafolio, revisado en cinco frentes.
                    </h2>
                    <p className="mt-4 max-w-xl text-zinc-400">
                        El Radar de Salud Patrimonial muestra dónde está frágil tu cartera, antes de que el mercado te lo cobre.
                    </p>
                    <ul className="mt-12 grid grid-cols-2 gap-x-6 border-t border-white/10 md:grid-cols-5 md:gap-x-8">
                        {radarDimensions.map((dimension) => (
                            <li
                                key={dimension}
                                className={`${display} border-b border-white/10 py-6 text-2xl text-zinc-100 md:border-b-0 md:py-10 md:text-2xl`}
                            >
                                {dimension}
                            </li>
                        ))}
                    </ul>
                </section>

                <section aria-labelledby="flujo" className="mt-28">
                    <h2 id="flujo" className={`${display} text-4xl text-white md:text-5xl`}>
                        Así funciona una decisión.
                    </h2>
                    <ol className="mt-14 grid gap-10 md:grid-cols-3">
                        {steps.map((step, index) => (
                            <li key={step.title} className="space-y-3">
                                <span className="font-mono text-xs tracking-[0.14em] text-emerald-400">
                                    {String(index + 1).padStart(2, '0')}
                                </span>
                                <h3 className={`${display} text-2xl text-white`}>{step.title}</h3>
                                <p className="text-base leading-relaxed text-zinc-400">{step.description}</p>
                            </li>
                        ))}
                    </ol>
                </section>

                <section aria-labelledby="fundamentos" className="mt-28">
                    <h2 id="fundamentos" className={`${display} text-3xl text-white md:text-4xl`}>
                        Las métricas, explicadas
                    </h2>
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
                        <AuthButton text="Empezar gratis con Google" className={ctaClass} />
                    </div>
                </section>
            </main>
        </div>
    )
}
