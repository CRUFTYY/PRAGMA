import { Metadata } from 'next'
import Link from 'next/link'
import { Calculator, GitCompare, TrendingUp, RefreshCw } from 'lucide-react'

export const metadata: Metadata = {
    title: 'Herramientas Financieras Gratuitas — Calculadoras de Riesgo | PRAGMA.investments',
    description: 'Calculadoras de riesgo, simuladores de portafolio y herramientas de análisis cuantitativo gratuitas. Auditá tus decisiones financieras sin necesidad de crear una cuenta.',
    alternates: {
        canonical: '/herramientas',
    },
    keywords: [
        'calculadora de riesgo de inversión gratis', 'simulador de portafolio gratis',
        'herramientas financieras gratuitas argentina', 'análisis cuantitativo inversiones',
        'calculadora maximum drawdown', 'herramientas tracker portafolio',
    ],
    openGraph: {
        title: 'Herramientas Financieras Gratuitas — PRAGMA.investments',
        description: 'Calculadoras de riesgo y simuladores de portafolio gratuitos. Sin registro.',
        url: '/herramientas',
    },
}

const herramientas = [
    {
        title: 'Calculadora de Riesgo de Portafolio',
        slug: 'calculadora-riesgo-portafolio',
        description: 'Medí la volatilidad sistémica y el Maximum Drawdown potencial de tus inversiones actuales antes de que el mercado colapse.',
        icon: <Calculator className="w-6 h-6" />,
    },
    {
        title: 'Calculadora de Arbitraje CEDEARs',
        slug: 'calculadora-arbitraje-cedears',
        description: 'Compará el precio ARS de un CEDEAR con su precio teórico calculado desde el subyacente en USD y el CCL. Detectá primas y descuentos de forma instantánea.',
        icon: <GitCompare className="w-6 h-6" />,
    },
    {
        title: 'Calculadora de Tipo de Cambio Implícito',
        slug: 'calculadora-tipo-cambio-implicito',
        description: 'Calculá el CCL implícito de cualquier activo con cotización dual (bonos, CEDEARs, cripto) y comparalo contra el MEP, CCL, Blue y Oficial.',
        icon: <TrendingUp className="w-6 h-6" />,
    },
    {
        title: 'Calculadora de Rebalanceo de Portafolio',
        slug: 'calculadora-rebalanceo-portafolio',
        description: 'Ingresá los valores actuales y tu allocación objetivo. Obtené los montos exactos de compra y venta para volver al equilibrio de tu estrategia.',
        icon: <RefreshCw className="w-6 h-6" />,
    },
]

const toolsListSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Herramientas Financieras Gratuitas — PRAGMA.investments',
    url: 'https://pragma.investments/herramientas',
    description: 'Calculadoras de riesgo y simuladores de portafolio gratuitos para inversores.',
    hasPart: [
        {
            '@type': 'WebApplication',
            name: 'Calculadora de Riesgo de Portafolio',
            url: 'https://pragma.investments/herramientas/calculadora-riesgo-portafolio',
            applicationCategory: 'FinanceApplication',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        },
        {
            '@type': 'WebApplication',
            name: 'Calculadora de Arbitraje CEDEARs',
            url: 'https://pragma.investments/herramientas/calculadora-arbitraje-cedears',
            applicationCategory: 'FinanceApplication',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        },
        {
            '@type': 'WebApplication',
            name: 'Calculadora de Tipo de Cambio Implícito',
            url: 'https://pragma.investments/herramientas/calculadora-tipo-cambio-implicito',
            applicationCategory: 'FinanceApplication',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        },
        {
            '@type': 'WebApplication',
            name: 'Calculadora de Rebalanceo de Portafolio',
            url: 'https://pragma.investments/herramientas/calculadora-rebalanceo-portafolio',
            applicationCategory: 'FinanceApplication',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        },
    ],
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
        <div className="min-h-screen bg-black text-white pt-24 pb-16 px-6 relative selection:bg-orange-500/30">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(toolsListSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
            <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-orange-900/10 blur-[150px] rounded-full pointer-events-none" />

            <div className="max-w-4xl mx-auto relative z-10">
                <div className="text-center mb-16">
                    <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4">Herramientas Abiertas</h1>
                    <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
                        Utiliza nuestros motores de cálculo de forma gratuita. Audita tus decisiones financieras sin necesidad de crear una cuenta.
                    </p>
                </div>

                <p className="text-center text-zinc-500 text-sm mb-10 -mt-8">
                    ¿Querés entender la teoría antes de usar la calculadora? Leé{' '}
                    <a href="/blog/como-calcular-maximum-drawdown" className="text-orange-400 hover:text-orange-300 underline underline-offset-2">
                        qué es el Maximum Drawdown y cómo calcularlo
                    </a>.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {herramientas.map((tool) => (
                        <Link href={`/herramientas/${tool.slug}`} key={tool.slug} className="block group">
                            <article className="h-full border border-zinc-800 rounded-2xl bg-zinc-950/50 p-6 hover:bg-zinc-900/50 hover:border-orange-500/30 transition-all duration-300 flex flex-col">
                                <div className="w-12 h-12 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-500 mb-6 group-hover:scale-110 transition-transform">
                                    {tool.icon}
                                </div>
                                <h2 className="text-xl font-bold text-zinc-100 group-hover:text-white mb-3">{tool.title}</h2>
                                <p className="text-zinc-400 text-sm leading-relaxed flex-1">
                                    {tool.description}
                                </p>
                                <div className="mt-6 flex items-center text-sm font-medium text-orange-400 group-hover:text-orange-300">
                                    Abrir herramienta <span className="ml-2 transition-transform group-hover:translate-x-1">→</span>
                                </div>
                            </article>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    )
}
