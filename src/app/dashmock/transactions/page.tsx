import { TransactionsList } from '@/components/dashboard/transactions-list'
import { getMockTransactions } from '../_data'

const DEMO_PORTFOLIO = { id: 'demo', name: 'Portafolio Principal' }

export default function MockHistoryPage() {
    const transactions = getMockTransactions()
        .sort((a, b) => b.executed_at.localeCompare(a.executed_at))
        .map(tx => ({ ...tx, portfolio_id: DEMO_PORTFOLIO.id, portfolios: { name: DEMO_PORTFOLIO.name } }))

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white">Historial de Transacciones</h1>
                <p className="text-zinc-500 mt-1">Registro completo de movimientos de capital.</p>
            </div>
            <TransactionsList transactions={transactions} portfolios={[DEMO_PORTFOLIO]} />
        </div>
    )
}
