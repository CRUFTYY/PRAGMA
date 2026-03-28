import { createClient } from '@/lib/supabase-server'
import { processPortfolio, serializePositions } from '@/lib/finance'
import { fetchExchangeRates } from '@/lib/exchange'
import { DashboardLiveView } from '@/components/dashboard/dashboard-live-view'
import { SimulationProvider } from '@/context/simulation-context'
import { SimulatorPanel } from '@/components/dashboard/simulator-panel'

import { cookies } from 'next/headers'

export default async function DashboardPage() {
    const supabase = await createClient()
    const cookieStore = await cookies()
    const portfolioId = cookieStore.get('pragma_portfolio_id')?.value
    const activeAssetClass = cookieStore.get('pragma_asset_class')?.value

    // Build query with optional filter
    let query = supabase.from('transactions').select('*')

    const isValidUUID = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
    const validPortfolioId = portfolioId && isValidUUID(portfolioId) ? portfolioId : undefined

    if (validPortfolioId) {
        query = query.eq('portfolio_id', validPortfolioId)
    }

    const { data: transactions } = await query

    // Fetch portfolio name if filtered
    let portfolioName = 'Global'
    if (validPortfolioId) {
        const { data: port } = await supabase.from('portfolios').select('name').eq('id', validPortfolioId).single()
        if (port) portfolioName = port.name
    }

    // Fetch dynamic exchange rates
    const initialRates = await fetchExchangeRates()

    // Initial Server-Side Calculation
    const positions = processPortfolio(transactions || [], initialRates)
    let serializedPositions = serializePositions(positions)
    let filteredTransactions = transactions || []

    if (activeAssetClass) {
        // Always include FIAT (Cash) so liquidity is visible even when filtering
        serializedPositions = serializedPositions.filter(p => p.type === activeAssetClass || p.type === 'FIAT' || p.symbol === 'CASH')
        filteredTransactions = filteredTransactions.filter(tx => tx.asset_type === activeAssetClass || tx.asset_type === 'FIAT' || tx.asset_symbol === 'CASH')
    }

    return (
        <SimulationProvider>
            <div className="relative" suppressHydrationWarning>
                <DashboardLiveView
                    initialPositions={serializedPositions}
                    transactions={filteredTransactions}
                    portfolioName={portfolioName}
                />
                <SimulatorPanel initialPositions={serializedPositions} />
            </div>
        </SimulationProvider>
    )
}
