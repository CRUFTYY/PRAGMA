import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Valuación de Activos en Tiempo Real — Precios MEP, CCL, Blue | PRAGMA.investments',
    description: 'Consultá la valuación de tus activos con tipos de cambio argentinos en tiempo real: Dólar Blue, MEP, CCL, Cripto y Oficial. Motor de precios integrado para inversores locales.',
    alternates: {
        canonical: '/valuacion',
    },
    keywords: [
        'valuación de activos argentina', 'dólar mep tiempo real', 'dólar ccl precio',
        'dólar blue hoy', 'valuación portafolio pesos', 'tipo de cambio inversor argentina',
        'precio cedear hoy', 'convertir portafolio a dólares',
    ],
    openGraph: {
        title: 'Valuación de Activos con Tipos de Cambio Argentinos — PRAGMA.investments',
        description: 'Dólar Blue, MEP, CCL y Cripto en tiempo real para valuar tu portafolio correctamente.',
        url: '/valuacion',
    },
}

const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Valuación de Activos en Tiempo Real — PRAGMA.investments',
    url: 'https://pragma.investments/valuacion',
    applicationCategory: 'FinanceApplication',
    description: 'Valuá tu portafolio con tipos de cambio argentinos en tiempo real: Dólar Blue, MEP, CCL, Cripto y Oficial.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    inLanguage: 'es-AR',
}

const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://pragma.investments' },
        { '@type': 'ListItem', position: 2, name: 'Valuación de Activos', item: 'https://pragma.investments/valuacion' },
    ],
}

export default function ValuacionLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
            {children}
        </>
    )
}
