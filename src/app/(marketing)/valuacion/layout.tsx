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

export default function ValuacionLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>
}
