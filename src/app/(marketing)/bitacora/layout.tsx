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

export default function BitacoraLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>
}
