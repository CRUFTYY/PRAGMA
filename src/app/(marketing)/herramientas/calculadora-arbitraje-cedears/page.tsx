import { Metadata } from 'next'
import { CedearArbitrageClient } from '@/components/landing/cedear-arbitrage-client'
import Link from 'next/link'

export const metadata: Metadata = {
    title: 'Calculadora de Arbitraje CEDEARs — Precio Teórico y CCL Implícito | PRAGMA.investments',
    description: 'Calculadora gratuita de arbitraje de CEDEARs. Compará el precio ARS de tu CEDEAR con su precio teórico basado en el subyacente en USD y el CCL. Detectá primas y descuentos sin registro.',
    alternates: {
        canonical: '/herramientas/calculadora-arbitraje-cedears',
    },
    keywords: [
        'calculadora arbitraje cedear', 'precio teórico cedear', 'ccl implícito cedear',
        'cedear precio justo', 'arbitraje cedear argentina', 'brecha cedear vs ccl',
        'calculadora cedear gratis', 'tipo de cambio implícito cedear',
    ],
    openGraph: {
        title: 'Calculadora de Arbitraje CEDEARs — PRAGMA.investments',
        description: 'Detectá si tu CEDEAR cotiza con prima o descuento vs su precio teórico. Gratis, sin registro.',
        url: '/herramientas/calculadora-arbitraje-cedears',
    },
}

const toolSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Calculadora de Arbitraje de CEDEARs',
    url: 'https://pragma.investments/herramientas/calculadora-arbitraje-cedears',
    description: 'Calculadora gratuita que compara el precio ARS de un CEDEAR con su precio teórico calculado en base al subyacente en USD y el CCL de referencia.',
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web Browser',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    featureList: [
        'Cálculo de precio teórico del CEDEAR',
        'Detección de prima o descuento vs CCL',
        'CCL implícito del CEDEAR',
        'Sin registro requerido',
    ],
    inLanguage: 'es-AR',
    isAccessibleForFree: true,
    publisher: { '@type': 'Organization', name: 'PRAGMA.investments', url: 'https://pragma.investments' },
}

const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://pragma.investments' },
        { '@type': 'ListItem', position: 2, name: 'Herramientas', item: 'https://pragma.investments/herramientas' },
        { '@type': 'ListItem', position: 3, name: 'Calculadora Arbitraje CEDEARs', item: 'https://pragma.investments/herramientas/calculadora-arbitraje-cedears' },
    ],
}

export default function CedearArbitragePage() {
    return (
        <div className="min-h-screen text-white pt-24 pb-16 px-6 relative">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(toolSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
            <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-blue-900/10 blur-[150px] rounded-full pointer-events-none" />

            <article className="max-w-4xl mx-auto relative z-10">
                <header className="mb-10 text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-medium text-blue-400 mb-8">
                        Herramientas Abiertas
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-6 leading-[1.1]">
                        Calculadora de Arbitraje de CEDEARs
                    </h1>
                    <p className="text-xl text-zinc-400 leading-relaxed font-light max-w-2xl mx-auto">
                        Calculá si el CEDEAR que querés comprar cotiza con prima o descuento respecto a su precio teórico,
                        y qué tipo de cambio implícito estás pagando realmente.
                    </p>
                </header>

                <CedearArbitrageClient />

                <div className="prose prose-invert prose-blue max-w-none text-zinc-300 leading-relaxed mt-20">
                    <h2>¿Qué es el precio teórico de un CEDEAR y por qué importa?</h2>
                    <p>
                        El <strong>precio teórico de un CEDEAR</strong> es el valor en pesos que debería tener según el precio del activo subyacente en USD y el tipo de cambio de referencia (generalmente el <Link href="/blog/dolar-mep-vs-ccl-diferencias" className="text-blue-400 hover:text-blue-300 underline underline-offset-2">Dólar CCL</Link>).
                        La fórmula básica es: <em>Precio ARS ≈ (Precio subyacente USD / Ratio de conversión) × CCL</em>.
                    </p>
                    <p>
                        Si el CEDEAR cotiza <strong>por encima de su precio teórico</strong>, estás pagando una prima: implica que el CCL implícito del CEDEAR es más caro que el mercado.
                        Si cotiza <strong>por debajo</strong>, hay un descuento que puede reflejar menor liquidez o una oportunidad de entrada. Entendé mejor la mecánica en nuestra guía sobre <Link href="/blog/cedears-guia-completa-2026" className="text-blue-400 hover:text-blue-300 underline underline-offset-2">CEDEARs: qué son y cómo funcionan</Link>.
                    </p>

                    <div className="bg-zinc-900/50 p-6 rounded-xl border border-white/5 mt-8 text-center not-prose">
                        <h3 className="text-lg font-bold text-white mb-2">¿Querés seguir tus CEDEARs en tiempo real?</h3>
                        <p className="text-zinc-400 text-sm mb-4 max-w-md mx-auto">PRAGMA.investments valúa tus CEDEARs junto con el resto de tu portafolio en MEP, CCL y Blue simultáneamente.</p>
                        <a href="/pricing" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-400 hover:text-blue-300 transition-colors underline underline-offset-2">
                            Ver planes disponibles →
                        </a>
                    </div>
                </div>
            </article>
        </div>
    )
}

