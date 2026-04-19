'use client'

import AuthButton from '@/components/auth-button'
import dynamic from 'next/dynamic'
import { Brain, Zap, Globe, Lock, Activity, Shield, Layers } from 'lucide-react'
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
const HeroDashboardMock = dynamic(() => import('@/components/landing/hero-dashboard-mock').then(mod => mod.HeroDashboardMock), {
    ssr: false,
    loading: () => <div className="w-full h-[600px] bg-neutral-900/50 rounded-xl animate-pulse flex items-center justify-center text-zinc-500 text-sm font-mono tracking-widest uppercase">Initializing System...</div>
})

export default function LandingPage({ pricing }: { pricing?: Pick<PricingSectionProps, 'priceMonthlyUsd' | 'priceQuarterlyUsd' | 'quarterlyDiscountPct'> }) {
    return (
        <main className="min-h-screen bg-[#050505] text-white selection:bg-emerald-500/30 selection:text-emerald-200 overflow-clip">

            {/* Ambient Background */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[120px] rounded-full mix-blend-screen"></div>
                <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-emerald-600/10 blur-[120px] rounded-full mix-blend-screen"></div>
                <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-20 brightness-100 contrast-150"></div>
            </div>

            {/* Navbar handled by Layout */}

            {/* Hero Section (WebGL Shaders + Dashboard Mock) */}
            <ShaderShowcase />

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

            {/* How It Works - Step-by-Step */}
            <motion.section
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-10%" }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="py-24 px-6 border-y border-white/5 bg-black"
            >
                <div className="max-w-5xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-black tracking-tight mb-4">En 3 pasos tenés tu portafolio funcionando.</h2>
                        <p className="text-zinc-400">Sin integraciones complejas. Mantén el control total de tus datos.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Step 1 */}
                        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-8 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 font-mono text-zinc-800 font-bold text-5xl tracking-tighter opacity-50 group-hover:opacity-100 transition-opacity">01</div>
                            <div className="w-12 h-12 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-center justify-center mb-6">
                                <Layers className="w-6 h-6 text-blue-400" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-3">Registrá tus activos</h3>
                            <p className="text-zinc-400 text-sm leading-relaxed">
                                Ingresá qué cantidad tenés de AAPL, BTC, AL30 o dólares. No te pedimos conectar tu broker ni exchange. Solo decinos qué tenés, PRAGMA hace el resto.
                            </p>
                        </div>

                        {/* Step 2 */}
                        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-8 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 font-mono text-zinc-800 font-bold text-5xl tracking-tighter opacity-50 group-hover:opacity-100 transition-opacity">02</div>
                            <div className="w-12 h-12 bg-orange-500/10 border border-orange-500/20 rounded-xl flex items-center justify-center mb-6">
                                <Brain className="w-6 h-6 text-orange-400" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-3">Establecé tus tesis</h3>
                            <p className="text-zinc-400 text-sm leading-relaxed">
                                Por cada activo, obligate a definir: ¿por qué lo compraste?, ¿cuál es el precio de salida (Take Profit)? y ¿dónde cortás pérdida (Stop Loss)?
                            </p>
                        </div>

                        {/* Step 3 */}
                        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-8 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 font-mono text-zinc-800 font-bold text-5xl tracking-tighter opacity-50 group-hover:opacity-100 transition-opacity">03</div>
                            <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-center mb-6">
                                <Activity className="w-6 h-6 text-emerald-400" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-3">Monitoreo automático</h3>
                            <p className="text-zinc-400 text-sm leading-relaxed">
                                Nosotros cruzamos tus cantidades con precios en vivo. Vas a ver tu patrimonio real fluctuar en dólares MEP, CCL o Pesos, y tu bitácora auditará tu disciplina.
                            </p>
                        </div>
                    </div>
                </div>
            </motion.section>

            {/* Pricing Section — precios inyectados desde el server component padre */}
            <PricingSection {...pricing} />

            {/* Resources / Blog Section */}
            <motion.section
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-10%" }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="py-20 border-t border-white/5 mt-4"
            >
                <div className="max-w-5xl mx-auto px-6">
                    <div className="flex items-center justify-between mb-10">
                        <h2 className="text-2xl md:text-3xl font-black tracking-tight">Recursos para inversores</h2>
                        <Link href="/blog" className="text-sm text-zinc-400 hover:text-white transition-colors">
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
                            <Link key={post.href} href={post.href} className="group block border border-zinc-800 rounded-xl bg-zinc-950/50 p-5 hover:border-zinc-600 hover:bg-zinc-900/40 transition-all duration-300">
                                <span className={`text-xs font-semibold uppercase tracking-wider ${post.color} mb-3 block`}>{post.category}</span>
                                <h3 className="text-sm font-semibold text-zinc-200 group-hover:text-white leading-snug transition-colors">{post.title}</h3>
                            </Link>
                        ))}
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <Link href="/comparativas/alternativa-a-delta-app" className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors border border-zinc-800 hover:border-zinc-600 rounded-full px-4 py-1.5">
                            PRAGMA vs Delta App →
                        </Link>
                        <Link href="/comparativas/por-que-excel-no-alcanza" className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors border border-zinc-800 hover:border-zinc-600 rounded-full px-4 py-1.5">
                            Por qué Excel no alcanza →
                        </Link>
                        <Link href="/herramientas/calculadora-riesgo-portafolio" className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors border border-zinc-800 hover:border-zinc-600 rounded-full px-4 py-1.5">
                            Calculadora de riesgo gratis →
                        </Link>
                        <Link href="/blog/dolar-mep-vs-ccl-diferencias" className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors border border-zinc-800 hover:border-zinc-600 rounded-full px-4 py-1.5">
                            Dólar MEP vs CCL →
                        </Link>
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
