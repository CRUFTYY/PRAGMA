import { Metadata } from 'next'
import { Newsreader } from 'next/font/google'

const manifesto = Newsreader({
    subsets: ['latin'],
    style: ['normal', 'italic'],
    display: 'swap',
    variable: '--font-manifesto',
})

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

const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://pragma.investments' },
        { '@type': 'ListItem', position: 2, name: 'El Manifiesto', item: 'https://pragma.investments/manifiesto' },
    ],
}

export default function ManifiestoLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
            <div className={manifesto.variable}>{children}</div>
        </>
    )
}
