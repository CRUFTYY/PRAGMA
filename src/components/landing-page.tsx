'use client'

import AuthButton from '@/components/auth-button'
import dynamic from 'next/dynamic'
import { Globe, Activity, Layers } from 'lucide-react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import ShaderShowcase from '@/components/ui/hero'
import PricingSection, { type PricingSectionProps } from '@/components/ui/pricing-section'

const StaticThesisMock = dynamic(() => import('@/components/landing/static-thesis-mock').then(mod => mod.StaticThesisMock), {
    ssr: false,
    loading: () => <div className="w-full h-[320px] bg-neutral-900/50 rounded-xl animate-pulse" />
})
const StaticSimulatorMock = dynamic(() => import('@/components/landing/static-simulator-mock').then(mod => mod.StaticSimulatorMock), {
    ssr: false,
    loading: () => <div className="w-full h-[320px] bg-neutral-900/50 rounded-xl animate-pulse" />
})

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const

// Product visuals settle into place once; copy is visible immediately.
const visualReveal = {
    initial: { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-10%' },
    transition: { duration: 0.7, ease: EASE_OUT_EXPO },
}

/** Soft colour pool behind a product visual — a gradient, not a blur filter. */
function Glow({ color }: { color: string }) {
    return (
        <div
            aria-hidden="true"
            data-ambient
            className="absolute -inset-10 pointer-events-none"
            style={{ background: `radial-gradient(ellipse 55% 50% at 50% 50%, ${color}, transparent 70%)` }}
        />
    )
}

function LiveFeedRow({ icon: Icon, label, status }: { icon: React.ElementType; label: string; status: 'live' | 'delayed' }) {
    return (
        <div className="flex items-center justify-between p-3 rounded hover:bg-white/5 transition-colors group">
            <div className="flex items-center gap-3 text-zinc-300 group-hover:text-emerald-200 transition-colors">
                <Icon className="w-4 h-4 group-hover:text-emerald-400 transition-colors" aria-hidden="true" />
                <span>{label}</span>
            </div>
            {status === 'live' ? (
                <div className="flex items-center gap-2 text-micro text-emerald-400">
                    <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                    </span>
                    <span className="font-bold tracking-wider">EN VIVO</span>
                </div>
            ) : (
                <span className="text-micro text-zinc-400 font-bold tracking-wider">15 MIN DE DEMORA</span>
            )}
        </div>
    )
}

export default function LandingPage({ pricing }: { pricing?: Pick<PricingSectionProps, 'priceMonthlyUsd' | 'priceQuarterlyUsd' | 'quarterlyDiscountPct'> }) {
    return (
        <div className="min-h-screen bg-app text-white overflow-clip">

            {/* Ambient background: painted once, no blur filters or blend modes */}
            <div
                aria-hidden="true"
                className="fixed inset-0 z-0 pointer-events-none"
                style={{
                    background:
                        'radial-gradient(ellipse 45% 40% at 10% 0%, rgba(37, 99, 235, 0.07), transparent 70%),' +
                        'radial-gradient(ellipse 45% 40% at 95% 100%, rgba(5, 150, 105, 0.08), transparent 70%)',
                }}
            >
                <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-[0.12]"></div>
            </div>

            <ShaderShowcase />

            {/* The Problem / Hook */}
            <section className="relative z-10 py-20 px-6 border-y border-white/5 bg-white/[0.02]">
                <div className="max-w-4xl mx-auto text-center space-y-6">
                    <h2 className="text-2xl md:text-3xl font-bold text-zinc-300 text-balance">
                        El mercado es irracional. <span className="text-white">Tu estrategia no debería serlo.</span>
                    </h2>
                    <p className="text-lg text-zinc-400 leading-relaxed max-w-2xl mx-auto">
                        La mayoría de los inversores pierden dinero no por falta de información, sino por falta de disciplina.
                        Sin un sistema de gobernanza, cada decisión es una reacción emocional.
                    </p>
                </div>
            </section>

            {/* Real-Time Valuation Engine */}
            <section id="valuation-engine" className="relative z-10 py-32 px-6 max-w-5xl mx-auto">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-black tracking-tight mb-4 text-balance">Motor de Valuación Patrimonial en Tiempo Real.</h2>
                    <p className="text-zinc-400">Tus activos, valorizados al segundo. Sin conectar tus cuentas bancarias.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                    <motion.div
                        {...visualReveal}
                        className="bg-black/40 border border-[var(--widget-border)] rounded-xl p-6 relative overflow-hidden hover:border-[var(--widget-border-hover)] transition-colors duration-300"
                    >
                        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-transparent"></div>
                        <div className="relative space-y-2 font-mono text-sm">
                            <LiveFeedRow icon={Globe} label="Mercado Cripto Global" status="live" />
                            <LiveFeedRow icon={Activity} label="Dólar Blue / MEP / CCL" status="live" />
                            <LiveFeedRow icon={Layers} label="Acciones & Bonos" status="delayed" />
                        </div>
                    </motion.div>

                    <div className="space-y-6">
                        <h3 className="text-3xl font-bold text-white tracking-tight">
                            Tu patrimonio,<br />
                            <span className="text-emerald-400">al segundo.</span>
                        </h3>
                        <p className="text-zinc-400 leading-relaxed max-w-prose">
                            Pragma inyecta precios de mercado en vivo a tus tenencias estáticas.
                        </p>
                        <p className="text-zinc-400 leading-relaxed max-w-prose">
                            Ya no hace falta entrar a 5 apps distintas para saber cuánto tenés. Unificamos Cripto, Acciones, Inmuebles y Efectivo bajo una sola unidad de cuenta.
                        </p>
                    </div>
                </div>
            </section>

            {/* Feature: Thesis Journal */}
            <section id="thesis-journal" className="relative z-10 py-32 px-6 bg-white/[0.02] border-t border-white/5">
                <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
                    <div className="space-y-6 order-2 md:order-1">
                        <h2 className="text-3xl font-bold text-white tracking-tight text-balance">
                            ¿Inversor o apostador? <span className="text-[var(--color-analytical)]">Auditá tu lógica.</span>
                        </h2>
                        <p className="text-zinc-400 leading-relaxed max-w-prose">
                            Cada operación en Pragma exige una justificación.
                        </p>
                        <p className="text-zinc-400 leading-relaxed max-w-prose">
                            La <strong className="text-zinc-200">Bitácora de Tesis</strong> te obliga a escribir <em>por qué</em> estás comprando o vendiendo. Audita tus decisiones pasadas y separá la suerte de la habilidad.
                        </p>
                    </div>

                    <motion.div {...visualReveal} className="order-1 md:order-2 relative">
                        <Glow color="rgba(234, 88, 12, 0.18)" />
                        <div className="relative">
                            <StaticThesisMock />
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Feature: Simulator */}
            <section id="simulator" className="relative z-10 py-32 px-6 max-w-5xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
                    <motion.div {...visualReveal} className="relative">
                        <Glow color="rgba(220, 38, 38, 0.16)" />
                        <div className="relative">
                            <StaticSimulatorMock />
                        </div>
                    </motion.div>

                    <div className="space-y-6">
                        <h2 className="text-3xl font-bold text-white tracking-tight">
                            Simulá el caos<br />
                            <span className="text-[var(--color-danger)]">antes de que llegue.</span>
                        </h2>
                        <p className="text-zinc-400 leading-relaxed max-w-prose">
                            ¿Qué pasa si Bitcoin cae un 50%? ¿Si el dólar se devalúa?
                        </p>
                        <p className="text-zinc-400 leading-relaxed max-w-prose">
                            El <strong className="text-zinc-200">Simulador de Escenarios</strong> te permite proyectar el impacto de eventos macroeconómicos en tu patrimonio hoy. Preparate para lo peor, optimizá para lo mejor.
                        </p>
                    </div>
                </div>
            </section>

            {/* Privacy / Trust */}
            <section className="relative z-10 py-24 px-6 border-y border-white/5 bg-surface">
                <div className="max-w-2xl mx-auto space-y-6 text-center">
                    <h2 className="text-3xl font-bold text-white">Confiá, pero verificá.</h2>
                    <p className="text-zinc-400 leading-relaxed">
                        Pragma funciona <strong className="text-zinc-200">sin conectar tus cuentas bancarias</strong>.
                        Vos controlás los datos de entrada (cantidad de activos). Nosotros solo ponemos el precio.
                    </p>
                    <dl className="grid grid-cols-2 gap-4 pt-4">
                        <div className="bg-white/5 p-4 rounded-lg border border-white/5 text-center">
                            <dt className="text-emerald-400 font-bold mb-1">Bóveda propia</dt>
                            <dd className="text-xs text-zinc-400">Tus datos, en tu cuenta.</dd>
                        </div>
                        <div className="bg-white/5 p-4 rounded-lg border border-white/5 text-center">
                            <dt className="text-emerald-400 font-bold mb-1">Acceso cero</dt>
                            <dd className="text-xs text-zinc-400">No tocamos tus fondos.</dd>
                        </div>
                    </dl>
                </div>
            </section>

            {/* Pricing Section — precios inyectados desde el server component padre */}
            <PricingSection {...pricing} />

            {/* Resources / Blog Section */}
            <section className="relative z-10 py-20 border-t border-white/5 mt-4">
                <div className="max-w-5xl mx-auto px-6">
                    <div className="flex items-center justify-between gap-4 mb-10">
                        <h2 className="text-2xl md:text-3xl font-black tracking-tight">Recursos para inversores</h2>
                        <Link href="/blog" className="text-sm text-zinc-400 hover:text-white transition-colors shrink-0 py-2">
                            Ver todo el blog →
                        </Link>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
                        {[
                            {
                                href: '/blog/por-que-inversores-pierden-sin-gobernanza',
                                category: 'Estrategia',
                                title: 'Por qué el 90% de los inversores pierde sin Gobernanza de Capital',
                                color: 'text-emerald-400',
                            },
                            {
                                href: '/blog/como-calcular-maximum-drawdown',
                                category: 'Métricas de Riesgo',
                                title: 'Qué es el Maximum Drawdown y cómo calcularlo para tu portafolio',
                                color: 'text-orange-400',
                            },
                            {
                                href: '/blog/cedears-guia-completa-2026',
                                category: 'Mercado Argentino',
                                title: 'CEDEARs: Qué Son, Cómo Funcionan y Cómo Invertir (Guía 2026)',
                                color: 'text-blue-400',
                            },
                        ].map((post) => (
                            <Link key={post.href} href={post.href} className="group block border border-zinc-800 rounded-xl bg-zinc-950/50 p-5 hover:border-zinc-600 hover:bg-zinc-900/40 transition-colors duration-200">
                                <span className={`text-xs font-semibold ${post.color} mb-3 block`}>{post.category}</span>
                                <h3 className="text-base font-semibold text-zinc-200 group-hover:text-white leading-snug transition-colors">{post.title}</h3>
                            </Link>
                        ))}
                    </div>
                    <div className="flex flex-wrap gap-3">
                        {[
                            { href: '/comparativas/alternativa-a-delta-app', label: 'PRAGMA vs Delta App' },
                            { href: '/comparativas/por-que-excel-no-alcanza', label: 'Por qué Excel no alcanza' },
                            { href: '/herramientas/calculadora-riesgo-portafolio', label: 'Calculadora de riesgo gratis' },
                            { href: '/blog/dolar-mep-vs-ccl-diferencias', label: 'Dólar MEP vs CCL' },
                        ].map((l) => (
                            <Link key={l.href} href={l.href} className="inline-flex items-center min-h-11 text-sm text-zinc-400 hover:text-zinc-200 transition-colors border border-zinc-800 hover:border-zinc-600 rounded-full px-4">
                                {l.label} →
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* Footer CTA */}
            <section className="relative z-10 py-20 border-t border-white/5 mt-20">
                <div className="max-w-4xl mx-auto text-center px-6">
                    <h2 className="text-4xl md:text-5xl font-black tracking-[-0.03em] mb-8">
                        Recuperá el control.
                    </h2>
                    <div className="flex flex-col items-center gap-6">
                        <AuthButton />

                        <p className="text-xs text-zinc-400 max-w-[300px] leading-relaxed">
                            Al crear tu cuenta te pediremos aceptar los <Link href="/legal/terminos" className="text-zinc-300 hover:text-white underline underline-offset-4 decoration-zinc-600">Términos</Link> y la <Link href="/legal/privacidad" className="text-zinc-300 hover:text-white underline underline-offset-4 decoration-zinc-600">Política de Privacidad</Link>.
                        </p>
                    </div>
                </div>
            </section>
        </div>
    )
}
