import { Metadata } from 'next'
import { RiskCalculatorClient } from '@/components/landing/risk-calculator-client'

export const metadata: Metadata = {
    title: 'Calculadora de Riesgo de Portafolio Gratis â€” Maximum Drawdown | PRAGMA.investments',
    description: 'Calculadora de riesgo de portafolio gratuita. MedÃ­ el Maximum Drawdown potencial de tus inversiones en cripto, acciones y CEDEARs ante un colapso de mercado. Sin registro requerido.',
    alternates: {
        canonical: '/herramientas/calculadora-riesgo-portafolio',
    },
    keywords: [
        'calculadora de riesgo de portafolio', 'calculadora maximum drawdown gratis',
        'evaluaciÃ³n de riesgo financiero', 'simulador de drawdown', 'maximum drawdown calculator',
        'riesgo portafolio cripto', 'calculadora volatilidad inversiones', 'cisne negro portafolio',
        'riesgo sistÃ©mico calculadora', 'herramientas financieras gratis argentina',
    ],
    openGraph: {
        title: 'Calculadora de Riesgo de Portafolio Gratis â€” Maximum Drawdown',
        description: 'MedÃ­ cuÃ¡nto podÃ©s perder en un colapso de mercado. Calculadora gratuita de Maximum Drawdown para inversores.',
        url: '/herramientas/calculadora-riesgo-portafolio',
    },
}

const toolSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Calculadora de Riesgo de Portafolio â€” Maximum Drawdown',
    url: 'https://pragma.investments/herramientas/calculadora-riesgo-portafolio',
    description: 'Calculadora gratuita para medir el Maximum Drawdown potencial de tu portafolio de inversiones ante escenarios de colapso de mercado.',
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web Browser',
    offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
    },
    featureList: [
        'CÃ¡lculo de Maximum Drawdown',
        'SimulaciÃ³n de colapso de mercado',
        'AnÃ¡lisis de exposiciÃ³n por activo',
        'Sin registro requerido',
    ],
    inLanguage: 'es-AR',
    isAccessibleForFree: true,
    publisher: {
        '@type': 'Organization',
        name: 'PRAGMA.investments',
        url: 'https://pragma.investments',
    },
}

const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://pragma.investments' },
        { '@type': 'ListItem', position: 2, name: 'Herramientas', item: 'https://pragma.investments/herramientas' },
        { '@type': 'ListItem', position: 3, name: 'Calculadora de Riesgo de Portafolio', item: 'https://pragma.investments/herramientas/calculadora-riesgo-portafolio' },
    ],
}

export default function RiskCalculatorPage() {
    return (
        <div className="min-h-screen text-white pt-24 pb-16 px-6 relative">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(toolSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
            <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-red-900/10 blur-[150px] rounded-full pointer-events-none" />

            <article className="max-w-4xl mx-auto relative z-10">
                <header className="mb-16 text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-xs font-medium text-orange-400 mb-8">
                        Herramientas Abiertas
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-6 leading-[1.1]">
                        Mide el riesgo sistÃ©mico antes de que sea tarde
                    </h1>
                    <p className="text-xl text-zinc-400 leading-relaxed font-light max-w-2xl mx-auto">
                        Introduce tu distribuciÃ³n de activos actual (Asset Allocation) y descubre cuÃ¡nto podrÃ­as llegar a perder en un escenario de pÃ¡nico extremo ("Black Swan" o Cisne Negro).
                    </p>
                </header>

                <RiskCalculatorClient />

                <div className="prose prose-invert prose-orange max-w-none text-zinc-300 leading-relaxed mt-20">
                    <h2>Por quÃ© necesitÃ¡s medir el <a href="/blog/como-calcular-maximum-drawdown" className="text-orange-400 hover:text-orange-300 no-underline">Maximum Drawdown</a></h2>
                    <p>
                        El <a href="/blog/como-calcular-maximum-drawdown" className="text-orange-400 hover:text-orange-300 no-underline">Drawdown MÃ¡ximo</a> no es otra cosa que la caÃ­da desde el punto mÃ¡s alto de tus inversiones hasta el mÃ¡s bajo. Si tu portafolio pasÃ³ de valer USD 10.000 a valer USD 5.000, <strong>tu drawdown fue del 50%.</strong>
                    </p>
                    <p>
                        La mayorÃ­a de inversores novatos arma su cartera optimizando ganancias ("Upside Potential"), pero nunca midiendo el riesgo. Una caÃ­da del 50% requiere ganar luego un 100% de rentabilidad <em>solo para volver a empatar</em> (Breakeven).
                    </p>
                    <p>
                        Utilizando nuestra <strong>Calculadora de Riesgo de Portafolio</strong> de manera gratuita, puedes obtener una visiÃ³n general rÃ¡pida de la volatilidad potencial de tu "Asset Allocation".
                    </p>

                    <div className="bg-zinc-900/50 p-6 rounded-xl border border-white/5 mt-8 text-center">
                        <h3 className="mt-0 pt-0">Â¿QuerÃ©s medir el riesgo en tiempo real sobre tus activos reales de Argentina y el mundo?</h3>
                        <p className="mb-4 text-zinc-400">CreÃ¡ una cuenta gratuita en PRAGMA.investments y usÃ¡ nuestro Simulador de Escenarios (Stress Testing) profesional con tu portafolio real.</p>
                        <a
                            href="/pricing"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-orange-400 hover:text-orange-300 transition-colors no-underline"
                        >
                            Ver planes disponibles <span>â†’</span>
                        </a>
                    </div>
                </div>
            </article>
        </div>
    )
}

