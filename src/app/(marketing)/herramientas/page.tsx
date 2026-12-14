import { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

export const metadata: Metadata = {
    title: 'Herramientas Financieras Gratuitas — Calculadoras de Riesgo | PRAGMA.investments',
    description: 'Calculadoras de riesgo, simuladores de portafolio y herramientas de análisis cuantitativo gratuitas. Auditá tus decisiones financieras sin necesidad de crear una cuenta.',
    alternates: {
        canonical: '/herramientas',
    },
    keywords: [
        'calculadora de riesgo de inversión gratis',
        'simulador de portafolio gratis',
        'herramientas financieras gratuitas argentina',
        'análisis cuantitativo inversiones',
        'calculadora maximum drawdown',
        'herramientas tracker portafolio',
    ],
    openGraph: {
        title: 'Herramientas Financieras Gratuitas — PRAGMA.investments',
        description: 'Calculadoras de riesgo y simuladores de portafolio gratuitos. Sin registro.',
        url: '/herramientas',
    },
}

const HERRAMIENTAS = [
    {
        slug: 'calculadora-riesgo-portafolio',
        category: 'Riesgo sistémico',
        title: 'Calculadora de Riesgo de Portafolio',
        description:
            'Medí la volatilidad anualizada, concentración por clase y el Maximum Drawdown potencial de tu cartera antes de que el mercado corrija.',
        outputLabel: 'Volatilidad · Drawdown · Concentración',
    },
    {
        slug: 'calculadora-arbitraje-cedears',
        category: 'Mercado argentino',
        title: 'Calculadora de Arbitraje CEDEARs',
        description:
            'Compará el precio en pesos de cualquier CEDEAR contra su valor teórico derivado del subyacente en Wall Street y el CCL vigente.',
        outputLabel: 'CCL implícito · Prima / Descuento',
    },
    {
        slug: 'calculadora-tipo-cambio-implicito',
        category: 'Dólar y brechas',
        title: 'Calculadora de Tipo de Cambio Implícito',
        description:
            'Obtené el dólar implícito de bonos, CEDEARs o activos con cotización dual y contrastalo contra MEP, CCL, Blue y Oficial.',
        outputLabel: 'TC implícito · Brecha vs. MEP / CCL',
    },
    {
        slug: 'calculadora-rebalanceo-portafolio',
        category: 'Asignación de capital',
        title: 'Calculadora de Rebalanceo de Portafolio',
        description:
            'Ingresá tus tenencias actuales y los pesos objetivo de tu estrategia para obtener los montos exactos de compra y venta.',
        outputLabel: 'Órdenes exactas · Desvío por activo',
    },
] as const

const toolsListSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Herramientas Financieras Gratuitas — PRAGMA.investments',
    url: 'https://pragma.investments/herramientas',
    description: 'Calculadoras de riesgo y simuladores de portafolio gratuitos para inversores.',
    hasPart: HERRAMIENTAS.map((t) => ({
        '@type': 'WebApplication',
        name: t.title,
        url: `https://pragma.investments/herramientas/${t.slug}`,
        applicationCategory: 'FinanceApplication',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    })),
}

const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://pragma.investments' },
        { '@type': 'ListItem', position: 2, name: 'Herramientas', item: 'https://pragma.investments/herramientas' },
    ],
}

export default function HerramientasIndex() {
    return (
        <div className="min-h-screen bg-[var(--pv2-bg)] text-[var(--pv2-ink)] pt-28 pb-24 px-5 sm:px-8">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(toolsListSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

            <div className="max-w-5xl mx-auto space-y-14">
                {/* Masthead editorial */}
                <header className="border-b border-[var(--pv2-line)] pb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                    <div className="max-w-2xl space-y-4">
                        <h1 className="pv2-editorial text-4xl sm:text-5xl text-[var(--pv2-ink-strong)] tracking-[-0.025em] leading-[1.06]">
                            Herramientas cuantitativas abiertas
                        </h1>
                        <p className="text-base text-[var(--pv2-muted)] leading-relaxed">
                            Motores de cálculo deterministas con precisión decimal para auditar arbitrajes, brechas cambiarias, riesgo y rebalanceo sin crear cuenta.
                        </p>
                    </div>
                    <div className="text-xs text-[var(--pv2-muted)] lg:text-right shrink-0 space-y-1">
                        <p className="pv2-mono text-[var(--pv2-champagne)]">4 calculadoras · Sin registro</p>
                        <p>
                            Guía recomendada:{' '}
                            <Link
                                href="/blog/como-calcular-maximum-drawdown"
                                className="text-[var(--pv2-ink-strong)] hover:text-[var(--pv2-accent)] underline underline-offset-4 transition-colors"
                            >
                                cómo calcular el Maximum Drawdown
                            </Link>
                        </p>
                    </div>
                </header>

                {/* Grilla arquitectónica 2×2 */}
                <section aria-label="Listado de calculadoras" className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {HERRAMIENTAS.map((tool) => (
                        <Link
                            href={`/herramientas/${tool.slug}`}
                            key={tool.slug}
                            className="pv2-dash-panel group p-6 sm:p-7 flex flex-col justify-between gap-8 hover:border-white/[0.18] transition-colors"
                        >
                            <div className="space-y-4">
                                <div className="flex items-center justify-between gap-3">
                                    <span className="pv2-mono text-[11px] uppercase tracking-[0.12em] text-[var(--pv2-champagne)]">
                                        {tool.category}
                                    </span>
                                    <ArrowUpRight
                                        className="w-4 h-4 text-[var(--pv2-faint)] group-hover:text-[var(--pv2-ink-strong)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                                        aria-hidden="true"
                                    />
                                </div>

                                <h2 className="pv2-editorial text-2xl text-[var(--pv2-ink-strong)] leading-snug">
                                    {tool.title}
                                </h2>

                                <p className="text-sm text-[var(--pv2-muted)] leading-relaxed">
                                    {tool.description}
                                </p>
                            </div>

                            <div className="pt-4 border-t border-[var(--pv2-line)] flex items-center justify-between gap-3 text-xs">
                                <span className="pv2-mono text-[11px] text-[var(--pv2-faint)] truncate">
                                    {tool.outputLabel}
                                </span>
                                <span className="font-medium text-[var(--pv2-accent)] shrink-0">
                                    Abrir
                                </span>
                            </div>
                        </Link>
                    ))}
                </section>

                {/* Cierre hacia demo / plataforma completa */}
                <aside className="pv2-dash-stage p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <div className="space-y-1.5 max-w-xl">
                        <h2 className="pv2-heading text-lg text-[var(--pv2-ink-strong)]">
                            ¿Preferís auditar tu cartera completa en un solo panel?
                        </h2>
                        <p className="text-sm text-[var(--pv2-muted)]">
                            Consolidá CEDEARs, bonos soberanos, cripto y liquidez con precios en vivo y bitácora de tesis obligatoria.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                        <Link href="/dashmock" className="pv2-btn-secondary px-4 py-2.5 rounded-xl text-xs font-semibold">
                            Probar demo
                        </Link>
                        <Link href="/auth" className="pv2-btn-white px-4 py-2.5 rounded-xl text-xs font-semibold">
                            Crear cuenta gratis
                        </Link>
                    </div>
                </aside>
            </div>
        </div>
    )
}
