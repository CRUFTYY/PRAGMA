import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Simulador de Escenarios Macroeconómicos | Stress Testing de Portafolio | PRAGMA.investments',
    description: 'Simulá el impacto de crashs de mercado, hiperinflación, devaluación del peso y cisnes negros en tu portafolio. Stress testing macroeconómico para inversores argentinos.',
    alternates: {
        canonical: '/simulador',
    },
    keywords: [
        'simulador de portafolio', 'stress testing', 'stress test inversiones',
        'simulador de escenarios macroeconómicos', 'crash de mercado simulador',
        'cisne negro inversiones', 'hiperinflación argentina portafolio',
        'simulador dólar ccl', 'riesgo sistémico portafolio',
    ],
    openGraph: {
        title: 'Simulador de Escenarios Macro — PRAGMA.investments',
        description: 'Simulá crash de mercado, hiperinflación y devaluación en tu portafolio. Conocé tu exposición real antes de que sea tarde.',
        url: '/simulador',
    },
}

const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Simulador de Escenarios Macroeconómicos — PRAGMA.investments',
    url: 'https://pragma.investments/simulador',
    applicationCategory: 'FinanceApplication',
    description: 'Simulá el impacto de crashs de mercado, hiperinflación y devaluaciones en tu portafolio. Stress testing macroeconómico para inversores argentinos.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    inLanguage: 'es-AR',
}

const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://pragma.investments' },
        { '@type': 'ListItem', position: 2, name: 'Simulador de Escenarios', item: 'https://pragma.investments/simulador' },
    ],
}

export default function SimuladorLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
            {children}
        </>
    )
}
