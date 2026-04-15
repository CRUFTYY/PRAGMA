import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Contacto — PRAGMA.investments',
    description: 'Ponete en contacto con el equipo de PRAGMA.investments. Consultas sobre planes PRO, soporte técnico, integraciones y propuestas de colaboración.',
    alternates: {
        canonical: '/contact',
    },
    openGraph: {
        title: 'Contacto — PRAGMA.investments',
        description: 'Contactanos para consultas sobre gobernanza de capital, planes PRO o soporte técnico.',
        url: '/contact',
    },
}

export default function ContactLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>
}
