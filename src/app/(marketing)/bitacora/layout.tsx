import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Bitácora de Tesis — Auditá Cada Decisión de Inversión | PRAGMA.investments',
    description: 'La Bitácora de Tesis de PRAGMA.investments te obliga a justificar cada operación. Definí price targets, stop-loss y nivel de convicción antes de ejecutar cualquier trade.',
    alternates: {
        canonical: '/bitacora',
    },
    keywords: [
        'bitácora de tesis de inversión', 'auditoría de inversiones', 'journal de trading',
        'price target', 'stop loss', 'gestión de riesgo', 'gobernanza de capital',
    ],
    openGraph: {
        title: 'Bitácora de Tesis — PRAGMA.investments',
        description: 'Justificá cada operación con una tesis escrita antes de ejecutar. Price target, stop-loss y nivel de convicción integrados.',
        url: '/bitacora',
    },
}

const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Bitácora de Tesis de Inversión — PRAGMA.investments',
    url: 'https://pragma.investments/bitacora',
    applicationCategory: 'FinanceApplication',
    description: 'Auditá cada decisión de inversión con una tesis escrita antes de ejecutar. Price target, stop-loss y nivel de convicción integrados.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    inLanguage: 'es-AR',
}

const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://pragma.investments' },
        { '@type': 'ListItem', position: 2, name: 'Bitácora de Tesis', item: 'https://pragma.investments/bitacora' },
    ],
}

export default function BitacoraLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
            {children}
        </>
    )
}
