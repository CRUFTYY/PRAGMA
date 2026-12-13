import { renderDashMockRoute } from './_render-dashmock'

export const metadata = {
    title: 'Demo interactiva — Dashboard Patrimonial',
    description:
        'Explorá la demo interactiva de PRAGMA con cartera mixta en USD y dólares en vivo, bonos soberanos, bitácora de tesis y simulador macro sin registro.',
}

interface DashmockPageProps {
    searchParams?: Promise<{ data?: string }>
}

export default async function DashmockPage({ searchParams }: DashmockPageProps) {
    return renderDashMockRoute({ initialRoute: 'resumen', searchParams })
}
