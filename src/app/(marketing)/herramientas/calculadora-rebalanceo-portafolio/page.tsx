import { Metadata } from 'next'
import { RebalancingCalculatorClient } from '@/components/landing/rebalancing-calculator-client'
import Link from 'next/link'

export const metadata: Metadata = {
    title: 'Calculadora de Rebalanceo de Portafolio — Qué Comprar y Vender | PRAGMA.investments',
    description: 'Calculadora gratuita de rebalanceo de portafolio. Ingresá los valores actuales y tu allocación objetivo y obtené exactamente cuánto comprar o vender de cada activo. Sin registro.',
    alternates: {
        canonical: '/herramientas/calculadora-rebalanceo-portafolio',
    },
    keywords: [
        'calculadora rebalanceo portafolio', 'rebalancear cartera de inversión', 'qué comprar para rebalancear',
        'herramienta rebalanceo gratis', 'asset allocation calculadora', 'cómo rebalancear portafolio argentina',
        'rebalanceo 60 40 calculadora', 'calculadora porcentaje activos portafolio',
    ],
    openGraph: {
        title: 'Calculadora de Rebalanceo de Portafolio — PRAGMA.investments',
        description: 'Calculá exactamente cuánto comprar y vender para volver a tu allocación objetivo. Gratis, sin registro.',
        url: '/herramientas/calculadora-rebalanceo-portafolio',
    },
}

const toolSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Calculadora de Rebalanceo de Portafolio',
    url: 'https://pragma.investments/herramientas/calculadora-rebalanceo-portafolio',
    description: 'Calculadora gratuita que indica exactamente cuánto comprar y vender de cada clase de activo para volver a la allocación objetivo de tu portafolio.',
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web Browser',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    featureList: [
        'Cálculo de rebalanceo por clase de activo',
        'Montos estimados de compra y venta',
        'Análisis de desviación vs objetivo',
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
        { '@type': 'ListItem', position: 3, name: 'Calculadora Rebalanceo', item: 'https://pragma.investments/herramientas/calculadora-rebalanceo-portafolio' },
    ],
}

export default function RebalancingPage() {
    return (
        <div className="min-h-screen text-white pt-24 pb-16 px-6 relative">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(toolSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
            <div className="absolute top-0 right-1/3 w-[600px] h-[600px] bg-violet-900/10 blur-[150px] rounded-full pointer-events-none" />

            <article className="max-w-4xl mx-auto relative z-10">
                <header className="mb-10 text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-xs font-medium text-violet-400 mb-8">
                        Herramientas Abiertas
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-6 leading-[1.1]">
                        Calculadora de Rebalanceo de Portafolio
                    </h1>
                    <p className="text-xl text-zinc-400 leading-relaxed font-light max-w-2xl mx-auto">
                        Ingresá el valor actual de cada clase de activo y tu allocación objetivo.
                        La calculadora te dice exactamente cuánto comprar y vender para volver al equilibrio.
                    </p>
                </header>

                <RebalancingCalculatorClient />

                <div className="prose prose-invert prose-violet max-w-none text-zinc-300 leading-relaxed mt-20">
                    <h2>Por qué rebalancear tu portafolio es una disciplina, no una opción</h2>
                    <p>
                        El rebalanceo es el acto de devolver tu portafolio a su <strong>allocación objetivo</strong> después de que los movimientos del mercado la desviaron.
                        Si comenzaste con 40% en acciones y el mercado subió, ahora podés tener 55%. Rebalancear significa vender parte de lo que subió y comprar lo que bajó,
                        forzando el &ldquo;comprar barato, vender caro&rdquo; de forma sistemática sin necesidad de adivinar el mercado.
                    </p>
                    <p>
                        Según estudios de finanzas conductuales, los inversores que <strong>no rebalancean</strong> terminan con portafolios que asumen mucho más riesgo del que toleran,
                        porque los activos más volátiles (cripto, acciones de crecimiento) crecen desproporcionadamente en mercados alcistas y colapsan drásticamente en los bajistas.
                        Aprendé más sobre la construcción de portafolios en nuestra <Link href="/blog/como-armar-portafolio-desde-cero-argentina" className="text-violet-400 hover:text-violet-300 underline underline-offset-2">guía completa de armado de portafolio</Link>.
                    </p>
                    <h2>¿Con qué frecuencia rebalancear?</h2>
                    <p>
                        Para la mayoría de los inversores individuales, una revisión <strong>trimestral</strong> es suficiente. Rebalancear con demasiada frecuencia genera costos de transacción y puede interferir con tesis de largo plazo.
                        Una regla práctica: rebalanceá cuando algún activo se desvíe más de un <strong>5% de su allocación objetivo</strong>.
                        Medir el <Link href="/blog/como-calcular-maximum-drawdown" className="text-violet-400 hover:text-violet-300 underline underline-offset-2">Maximum Drawdown</Link> antes y después del rebalanceo te dice si realmente estás reduciendo el riesgo sistémico de tu cartera.
                    </p>

                    <div className="bg-zinc-900/50 p-6 rounded-xl border border-white/5 mt-8 text-center not-prose">
                        <h3 className="text-lg font-bold text-white mb-2">¿Querés rebalancear con datos reales y en tiempo real?</h3>
                        <p className="text-zinc-400 text-sm mb-4 max-w-md mx-auto">PRAGMA.investments muestra automáticamente la desviación de cada posición vs tu allocación objetivo y calcula el rebalanceo necesario con precios de mercado actualizados.</p>
                        <a href="/pricing" className="inline-flex items-center gap-2 text-sm font-semibold text-violet-400 hover:text-violet-300 transition-colors underline underline-offset-2">
                            Ver planes disponibles →
                        </a>
                    </div>
                </div>
            </article>
        </div>
    )
}

