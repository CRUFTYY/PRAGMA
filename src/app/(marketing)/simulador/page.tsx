import { Metadata } from 'next'
import SimuladorClient from './client'

export const metadata: Metadata = {
    title: 'Simulador de Escenarios Financieros y Stress Test | PRAGMA.investments',
    description: 'Testeá la resiliencia de tu portafolio antes de que el mercado colapse. Simulá devaluaciones, subidón del CCL, caída de Bitcoin o un mercado bajista global.',
    alternates: {
        canonical: '/simulador',
    },
    keywords: [
        'simulador portafolio', 'stress test inversiones', 'simulador de inversiones argentina',
        'calcular riesgo portafolio', 'simulación mercado bajista', 'dolar mep simulador',
    ],
    openGraph: {
        title: 'Simulador de Riesgo y Escenarios — PRAGMA',
        description: 'No te enteres del riesgo cuando el mercado cae. Simulá estresores sistémicos en tu portafolio de antemano.',
        url: '/simulador',
    },
}

export default function SimuladorPage() {
    return <SimuladorClient />
}
