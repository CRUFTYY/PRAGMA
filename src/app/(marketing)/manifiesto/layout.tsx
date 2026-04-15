import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'El Manifiesto PRAGMA — Por qué la Gobernanza de Capital Importa',
    description: 'Los principios fundamentales de PRAGMA.investments: invertir es decidir, no apostar. Cada operación debe nacer de una tesis. La transparencia mata al autoengaño.',
    alternates: {
        canonical: '/manifiesto',
    },
    openGraph: {
        title: 'El Manifiesto PRAGMA — Por qué la Gobernanza de Capital Importa',
        description: 'Los principios fundamentales de PRAGMA.investments sobre inversión racional, gobernanza de capital y auditoría patrimonial.',
        url: '/manifiesto',
    },
}

const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'El Manifiesto PRAGMA — Por qué la Gobernanza de Capital Importa',
    url: 'https://pragma.investments/manifiesto',
    description: 'Los principios fundamentales de PRAGMA.investments: invertir es decidir, no apostar. Cada operación debe nacer de una tesis verificable.',
    inLanguage: 'es-AR',
    publisher: {
        '@type': 'Organization',
        name: 'PRAGMA.investments',
        url: 'https://pragma.investments',
    },
}

export default function ManifiestoLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
            {children}
        </>
    )
}
