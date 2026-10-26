import { PositionCard } from '@/components/dashboard/positions/position-card'
import { HistoryList } from '@/components/dashboard/positions/history-list'
import { getValuedMockPositions, getMockTransactions } from '../_data'

export default function MockPositionsPage() {
    const positions = getValuedMockPositions().filter(p => p.type !== 'FIAT')
    const transactions = getMockTransactions()

    return (
        <div className="space-y-10">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Tus Posiciones</h1>
                <p className="text-zinc-400">Precio promedio, resultado y peso de cada activo en tu portafolio.</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {positions.map(position => (
                    <PositionCard key={position.symbol} position={position} portfolioId="demo" userName="investor" />
                ))}
            </div>

            <section className="space-y-4">
                <h2 className="text-xl font-bold text-white">Historial reciente</h2>
                <HistoryList transactions={transactions as any} />
            </section>
        </div>
    )
}
