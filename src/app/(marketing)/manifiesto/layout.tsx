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

export default function ManifiestoLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>
}
