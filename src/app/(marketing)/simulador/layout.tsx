import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Simulador de Escenarios Macroeconómicos | Stress Testing de Portafolio | PRAGMA.investments',
    description: 'Simulá el impacto de crashs de mercado, hiperinflación, devaluación del peso y cisnes negros en tu portafolio. Stress testing macroeconómico para inversores argentinos.',
    alternates: {
        canonical: '/simulador',
    },
    keywords: [
        'simulador de portafolio', 'stress testing', 'stress test inversiones',
        'simulador de escenarios macroeconómicos', 'crash de mercado simulador',
        'cisne negro inversiones', 'hiperinflación argentina portafolio',
        'simulador dólar ccl', 'riesgo sistémico portafolio',
    ],
    openGraph: {
        title: 'Simulador de Escenarios Macro — PRAGMA.investments',
        description: 'Simulá crash de mercado, hiperinflación y devaluación en tu portafolio. Conocé tu exposición real antes de que sea tarde.',
        url: '/simulador',
    },
}

export default function SimuladorLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>
}
