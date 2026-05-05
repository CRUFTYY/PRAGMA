import { Metadata } from 'next'
import { CedearArbitrageClient } from '@/components/landing/cedear-arbitrage-client'
import Link from 'next/link'

export const metadata: Metadata = {
    title: 'Calculadora de Arbitraje CEDEARs â€” Precio TeÃ³rico y CCL ImplÃ­cito | PRAGMA.investments',
    description: 'Calculadora gratuita de arbitraje de CEDEARs. ComparÃ¡ el precio ARS de tu CEDEAR con su precio teÃ³rico basado en el subyacente en USD y el CCL. DetectÃ¡ primas y descuentos sin registro.',
    alternates: {
        canonical: '/herramientas/calculadora-arbitraje-cedears',
    },
    keywords: [
        'calculadora arbitraje cedear', 'precio teÃ³rico cedear', 'ccl implÃ­cito cedear',
        'cedear precio justo', 'arbitraje cedear argentina', 'brecha cedear vs ccl',
        'calculadora cedear gratis', 'tipo de cambio implÃ­cito cedear',
    ],
    openGraph: {
        title: 'Calculadora de Arbitraje CEDEARs â€” PRAGMA.investments',
        description: 'DetectÃ¡ si tu CEDEAR cotiza con prima o descuento vs su precio teÃ³rico. Gratis, sin registro.',
        url: '/herramientas/calculadora-arbitraje-cedears',
    },
}

const toolSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Calculadora de Arbitraje de CEDEARs',
    url: 'https://pragma.investments/herramientas/calculadora-arbitraje-cedears',
    description: 'Calculadora gratuita que compara el precio ARS de un CEDEAR con su precio teÃ³rico calculado en base al subyacente en USD y el CCL de referencia.',
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web Browser',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    featureList: [
        'CÃ¡lculo de precio teÃ³rico del CEDEAR',
        'DetecciÃ³n de prima o descuento vs CCL',
        'CCL implÃ­cito del CEDEAR',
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
                        CalculÃ¡ si el CEDEAR que querÃ©s comprar cotiza con prima o descuento respecto a su precio teÃ³rico,
                        y quÃ© tipo de cambio implÃ­cito estÃ¡s pagando realmente.
                    </p>
                </header>

                <CedearArbitrageClient />

                <div className="prose prose-invert prose-blue max-w-none text-zinc-300 leading-relaxed mt-20">
                    <h2>Â¿QuÃ© es el precio teÃ³rico de un CEDEAR y por quÃ© importa?</h2>
                    <p>
                        El <strong>precio teÃ³rico de un CEDEAR</strong> es el valor en pesos que deberÃ­a tener segÃºn el precio del activo subyacente en USD y el tipo de cambio de referencia (generalmente el <Link href="/blog/dolar-mep-vs-ccl-diferencias" className="text-blue-400 hover:text-blue-300 no-underline">DÃ³lar CCL</Link>).
                        La fÃ³rmula bÃ¡sica es: <em>Precio ARS â‰ˆ (Precio subyacente USD / Ratio de conversiÃ³n) Ã— CCL</em>.
                    </p>
                    <p>
                        Si el CEDEAR cotiza <strong>por encima de su precio teÃ³rico</strong>, estÃ¡s pagando una prima: implica que el CCL implÃ­cito del CEDEAR es mÃ¡s caro que el mercado.
                        Si cotiza <strong>por debajo</strong>, hay un descuento que puede reflejar menor liquidez o una oportunidad de entrada. EntendÃ© mejor la mecÃ¡nica en nuestra guÃ­a sobre <Link href="/blog/cedears-guia-completa-2026" className="text-blue-400 hover:text-blue-300 no-underline">CEDEARs: quÃ© son y cÃ³mo funcionan</Link>.
                    </p>

                    <div className="bg-zinc-900/50 p-6 rounded-xl border border-white/5 mt-8 text-center not-prose">
                        <h3 className="text-lg font-bold text-white mb-2">Â¿QuerÃ©s seguir tus CEDEARs en tiempo real?</h3>
                        <p className="text-zinc-400 text-sm mb-4 max-w-md mx-auto">PRAGMA.investments valÃºa tus CEDEARs junto con el resto de tu portafolio en MEP, CCL y Blue simultÃ¡neamente.</p>
                        <a href="/pricing" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-400 hover:text-blue-300 transition-colors no-underline">
                            Ver planes disponibles â†’
                        </a>
                    </div>
                </div>
            </article>
        </div>
    )
}

