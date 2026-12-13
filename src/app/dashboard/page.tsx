import { createClient } from '@/lib/supabase-server'
import { processPortfolio, serializePositions } from '@/lib/finance'
import { fetchExchangeRates, DEFAULT_RATES } from '@/lib/exchange'
import { DashboardLiveView } from '@/components/dashboard/dashboard-live-view'
import { SimulationProvider } from '@/context/simulation-context'
import { SimulatorPanel } from '@/components/dashboard/simulator-panel'
import { EmptyPortfolioState } from '@/components/dashboard/empty-portfolio-state'
import { checkIsPro } from '@/lib/pricing'

import { cookies } from 'next/headers'

export default async function DashboardPage() {
    const supabase = await createClient()
    const cookieStore = await cookies()
    const portfolioId = cookieStore.get('pragma_portfolio_id')?.value
    const activeAssetClass = cookieStore.get('pragma_asset_class')?.value
    const hiddenClassesRaw = cookieStore.get('pragma_hidden_classes')?.value
    const hiddenClasses = hiddenClassesRaw ? hiddenClassesRaw.split(',').filter(Boolean) : []

    const { data: { user } } = await supabase.auth.getUser()

    const isValidUUID = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
    const validPortfolioId = portfolioId && isValidUUID(portfolioId) ? portfolioId : undefined

    // Check if user has any portfolios + PRO status in parallel
    const [portfolioCheck, isPro] = await Promise.all([
        supabase.from('portfolios').select('id').eq('user_id', user?.id || ''),
        checkIsPro(user?.id || ''),
    ])
    const { data: allPortfolios } = portfolioCheck
    const hasPortfolios = allPortfolios && allPortfolios.length > 0

    // If no portfolios, show empty state
    if (!hasPortfolios) {
        return <EmptyPortfolioState />
    }

    // Paralelizar transacciones + portfolio name + últimas tesis + tasas de cambio.
    let query = supabase.from('transactions').select('*')
    if (validPortfolioId) query = query.eq('portfolio_id', validPortfolioId)

    let thesesQuery = supabase
        .from('investment_theses')
        .select('id, strategy, horizon, conviction, thesis_notes, created_at, transactions!inner(asset_symbol, asset_type, portfolio_id)')
        .order('created_at', { ascending: false })
        .limit(6)
    if (validPortfolioId) {
        thesesQuery = thesesQuery.eq('transactions.portfolio_id', validPortfolioId)
    }

    const [txResult, portResult, ratesResult, thesesResult] = await Promise.allSettled([
        query,
        validPortfolioId
            ? supabase.from('portfolios').select('name').eq('id', validPortfolioId).single()
            : Promise.resolve(null),
        fetchExchangeRates(),
        thesesQuery,
    ])

    const transactions = txResult.status === 'fulfilled' ? txResult.value.data ?? [] : []
    const portfolioName = portResult.status === 'fulfilled' && portResult.value?.data
        ? (portResult.value as any).data.name
        : 'Global'
    const initialRates = ratesResult.status === 'fulfilled' ? ratesResult.value : { ...DEFAULT_RATES }
    const rawTheses = thesesResult.status === 'fulfilled' ? thesesResult.value.data ?? [] : []
    const recentTheses = rawTheses.map((row: any) => {
        const tx = Array.isArray(row.transactions) ? row.transactions[0] : row.transactions
        return {
            id: String(row.id),
            symbol: String(tx?.asset_symbol || 'ACTIVO'),
            assetType: String(tx?.asset_type || 'STOCK'),
            strategy: String(row.strategy || 'Estrategia'),
            horizon: String(row.horizon || 'Mediano plazo'),
            conviction: Number(row.conviction || 3),
            notes: String(row.thesis_notes || ''),
            createdAt: String(row.created_at || ''),
        }
    })

    // Initial Server-Side Calculation
    const positions = processPortfolio(transactions || [], initialRates)
    let serializedPositions = serializePositions(positions)

    // Filter POSITIONS for display (initial render + simulator) — never filter transactions.
    // Filtering transactions inflates CASH because the purchases that spent that cash disappear.
    if (hiddenClasses.length > 0) {
        serializedPositions = serializedPositions.filter(p => !hiddenClasses.includes(p.type))
    } else if (activeAssetClass) {
        // Legacy fallback
        serializedPositions = serializedPositions.filter(p => p.type === activeAssetClass)
    }

    return (
        <SimulationProvider>
            <div className="relative" suppressHydrationWarning>
                <DashboardLiveView
                    initialPositions={serializedPositions}
                    transactions={transactions || []}
                    hiddenClasses={hiddenClasses}
                    portfolioName={portfolioName}
                    portfolioId={validPortfolioId}
                    isPro={isPro}
                    recentTheses={recentTheses}
                />
                <SimulatorPanel initialPositions={serializedPositions} />
            </div>
        </SimulationProvider>
    )
}
