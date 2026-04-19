import { Metadata } from 'next'
import BitacoraClient from './client'

export const metadata: Metadata = {
    title: 'Bitácora de Inversiones y Tesis | PRAGMA.investments',
    description: 'Documentá cada decisión de inversión, definí tu price target y stop loss, y auditá tus aciertos y errores. Fundamental para una gobernanza de capital sistémica.',
    alternates: {
        canonical: '/bitacora',
    },
    keywords: [
        'bitácora de inversiones', 'tesis de inversión', 'diario de trading',
        'gobernanza de capital', 'tracker portafolio', 'registro inversiones argentina',
    ],
    openGraph: {
        title: 'Bitácora de Inversiones y Tesis — PRAGMA',
        description: 'No apuestes. Documentá tus tesis de inversión y auditá tu disciplina con la Bitácora de PRAGMA.',
        url: '/bitacora',
    },
}

export default function BitacoraPage() {
    return <BitacoraClient />
}
