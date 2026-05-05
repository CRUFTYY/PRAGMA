import { Metadata } from 'next'
import { ImplicitExchangeClient } from '@/components/landing/implicit-exchange-client'
import Link from 'next/link'

export const metadata: Metadata = {
    title: 'Calculadora de Tipo de Cambio ImplÃ­cito â€” DÃ³lar MEP y CCL | PRAGMA.investments',
    description: 'CalculÃ¡ el tipo de cambio implÃ­cito de cualquier activo con dual listing (CEDEARs, bonos, cripto). Comparalo contra el dÃ³lar MEP, CCL, Blue y Oficial. Gratis, sin registro.',
    alternates: {
        canonical: '/herramientas/calculadora-tipo-cambio-implicito',
    },
    keywords: [
        'calculadora tipo de cambio implÃ­cito', 'dÃ³lar implÃ­cito cedear', 'ccl implÃ­cito bono',
        'mep implÃ­cito argentina', 'comparar tipos de cambio argentina', 'herramienta dÃ³lar mep ccl',
        'calcular ccl implÃ­cito gratis', 'tipo de cambio dÃ³lar blue mep ccl',
    ],
    openGraph: {
        title: 'Calculadora de Tipo de Cambio ImplÃ­cito â€” PRAGMA.investments',
        description: 'CalculÃ¡ el CCL implÃ­cito de cualquier activo con precios en ARS y USD. Gratis, sin registro.',
        url: '/herramientas/calculadora-tipo-cambio-implicito',
    },
}

const toolSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Calculadora de Tipo de Cambio ImplÃ­cito',
    url: 'https://pragma.investments/herramientas/calculadora-tipo-cambio-implicito',
    description: 'Calculadora gratuita del tipo de cambio implÃ­cito de cualquier activo con cotizaciÃ³n dual (ARS y USD). Compara contra dÃ³lar MEP, CCL, Blue y Oficial.',
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web Browser',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    featureList: [
        'CÃ¡lculo de tipo de cambio implÃ­cito',
        'ComparaciÃ³n vs MEP, CCL, Blue y Oficial',
        'DetecciÃ³n de brechas de arbitraje',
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
        { '@type': 'ListItem', position: 3, name: 'Calculadora Tipo de Cambio ImplÃ­cito', item: 'https://pragma.investments/herramientas/calculadora-tipo-cambio-implicito' },
    ],
}

export default function ImplicitExchangePage() {
    return (
        <div className="min-h-screen text-white pt-24 pb-16 px-6 relative">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(toolSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
            <div className="absolute top-0 left-1/3 w-[600px] h-[600px] bg-emerald-900/10 blur-[150px] rounded-full pointer-events-none" />

            <article className="max-w-4xl mx-auto relative z-10">
                <header className="mb-10 text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-400 mb-8">
                        Herramientas Abiertas
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-6 leading-[1.1]">
                        Calculadora de Tipo de Cambio ImplÃ­cito
                    </h1>
                    <p className="text-xl text-zinc-400 leading-relaxed font-light max-w-2xl mx-auto">
                        IngresÃ¡ el precio de cualquier activo en ARS y en USD y calculÃ¡ el tipo de cambio que estÃ¡s pagando implÃ­citamente.
                        ComparÃ¡ contra el MEP, CCL, Blue y Oficial.
                    </p>
                </header>

                <ImplicitExchangeClient />

                <div className="prose prose-invert prose-emerald max-w-none text-zinc-300 leading-relaxed mt-20">
                    <h2>Â¿QuÃ© es el tipo de cambio implÃ­cito y para quÃ© sirve?</h2>
                    <p>
                        El <strong>tipo de cambio implÃ­cito</strong> es el CCL o MEP que surge de comparar el precio en pesos de un activo
                        con su precio en dÃ³lares en el mercado internacional. Si un bono cotiza a $300.000 ARS y a $220 USD,
                        el tipo de cambio implÃ­cito es $300.000 / $220 = <strong>$1.363 ARS por dÃ³lar</strong>.
                    </p>
                    <p>
                        Esta calculadora sirve para: <strong>CEDEARs</strong> (comparar precio BYMA vs NYSE), <strong>bonos soberanos</strong> (tramo ARS vs tramo USD del <Link href="/blog/bonos-soberanos-argentinos-al30-gd30" className="text-emerald-400 hover:text-emerald-300 no-underline">AL30 o GD30</Link>),
                        o cualquier activo con cotizaciÃ³n dual. Si el implÃ­cito es mayor al <Link href="/blog/dolar-mep-vs-ccl-diferencias" className="text-emerald-400 hover:text-emerald-300 no-underline">CCL de referencia</Link>, el activo cotiza caro en pesos.
                    </p>

                    <div className="bg-zinc-900/50 p-6 rounded-xl border border-white/5 mt-8 text-center not-prose">
                        <h3 className="text-lg font-bold text-white mb-2">Â¿QuerÃ©s ver todos tus CCLs implÃ­citos en un dashboard?</h3>
                        <p className="text-zinc-400 text-sm mb-4 max-w-md mx-auto">PRAGMA.investments calcula automÃ¡ticamente el CCL implÃ­cito de cada posiciÃ³n de tu portafolio y lo muestra junto al MEP y Blue en tiempo real.</p>
                        <a href="/pricing" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition-colors no-underline">
                            Ver planes disponibles â†’
                        </a>
                    </div>
                </div>
            </article>
        </div>
    )
}

