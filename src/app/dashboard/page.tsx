import { createClient } from '@/lib/supabase-server'
import { processPortfolio, serializePositions } from '@/lib/finance'
import { fetchExchangeRates, DEFAULT_RATES } from '@/lib/exchange'
import { DashboardLiveView } from '@/components/dashboard/dashboard-live-view'
import { SimulationProvider } from '@/context/simulation-context'
import { SimulatorPanel } from '@/components/dashboard/simulator-panel'

import { cookies } from 'next/headers'

export default async function DashboardPage() {
    const supabase = await createClient()
    const cookieStore = await cookies()
    const portfolioId = cookieStore.get('pragma_portfolio_id')?.value
    const activeAssetClass = cookieStore.get('pragma_asset_class')?.value
    const hiddenClassesRaw = cookieStore.get('pragma_hidden_classes')?.value
    const hiddenClasses = hiddenClassesRaw ? hiddenClassesRaw.split(',').filter(Boolean) : []

    const isValidUUID = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
    const validPortfolioId = portfolioId && isValidUUID(portfolioId) ? portfolioId : undefined

    // Paralelizar transacciones + portfolio name — fetchExchangeRates ya tiene cache
    // globalThis y es instantáneo; si es cache miss usa DEFAULT_RATES para no bloquear.
    let query = supabase.from('transactions').select('*')
    if (validPortfolioId) query = query.eq('portfolio_id', validPortfolioId)

    const [txResult, portResult, ratesResult] = await Promise.allSettled([
        query,
        validPortfolioId
            ? supabase.from('portfolios').select('name').eq('id', validPortfolioId).single()
            : Promise.resolve(null),
        fetchExchangeRates(),
    ])

    const transactions = txResult.status === 'fulfilled' ? txResult.value.data ?? [] : []
    const portfolioName = portResult.status === 'fulfilled' && portResult.value?.data
        ? (portResult.value as any).data.name
        : 'Global'
    const initialRates = ratesResult.status === 'fulfilled' ? ratesResult.value : { ...DEFAULT_RATES }

    // Initial Server-Side Calculation
    const positions = processPortfolio(transactions || [], initialRates)
    let serializedPositions = serializePositions(positions)
    let filteredTransactions = transactions || []

    // Support both legacy single-class filter AND new hidden-classes exclusion
    if (hiddenClasses.length > 0) {
        serializedPositions = serializedPositions.filter(p => !hiddenClasses.includes(p.type))
        filteredTransactions = filteredTransactions.filter(tx => !hiddenClasses.includes(tx.asset_type))
    } else if (activeAssetClass) {
        // Legacy fallback
        serializedPositions = serializedPositions.filter(p => p.type === activeAssetClass)
        filteredTransactions = filteredTransactions.filter(tx => tx.asset_type === activeAssetClass)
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
