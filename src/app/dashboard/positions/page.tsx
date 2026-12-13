import { createClient } from '@/lib/supabase-server'
import { processAllPositions, serializePositions, EnrichedTransaction } from '@/lib/finance'
import { fetchExchangeRates } from '@/lib/exchange'
import { getBulkPrices } from '@/lib/prices'
import { cookies } from 'next/headers'
import { PositionCard } from '@/components/dashboard/positions/position-card'
import { PortfolioFilter } from '@/components/dashboard/positions/portfolio-filter'
import { HistoryList } from '@/components/dashboard/positions/history-list'
import { HistoricalPositionsList } from '@/components/dashboard/positions/historical-positions-list'
import { DashboardSectionTabs } from '@/components/dashboard/dashboard-section-tabs'

export default async function PositionsPage() {
    const supabase = await createClient()
    const cookieStore = await cookies()
    const portfolioId = cookieStore.get('pragma_portfolio_id')?.value
    const activeAssetClass = cookieStore.get('pragma_asset_class')?.value
    const hiddenClassesRaw = cookieStore.get('pragma_hidden_classes')?.value
    const hiddenClasses = hiddenClassesRaw ? hiddenClassesRaw.split(',').filter(Boolean) : []

    const isValidUUID = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
    const validPortfolioId = portfolioId && isValidUUID(portfolioId) ? portfolioId : undefined

    // Note: To get all portfolios, we need the user's ID
    const { data: userData } = await supabase.auth.getUser()
    const userId = userData.user?.id

    let portfoliosQuery = supabase.from('portfolios').select('id, name')
    if (userId) portfoliosQuery = portfoliosQuery.eq('user_id', userId)
    const { data: allPortfolios } = await portfoliosQuery
    const firstPortfolioId = allPortfolios && allPortfolios.length > 0 ? allPortfolios[0].id : undefined
    const workingPortfolioId = validPortfolioId || firstPortfolioId || 'global'

    // Fetch user profile for userName (used in share cards)
    let userName = 'Usuario'
    if (userId) {
        const { data: profile } = await supabase
            .from('profiles')
            .select('full_name, username')
            .eq('id', userId)
            .single()
        if (profile) {
            userName = profile.username || profile.full_name || 'Usuario'
        }
    }

    let query = supabase
        .from('transactions')
        .select('*')
        .order('executed_at', { ascending: true })

    if (validPortfolioId) {
        query = query.eq('portfolio_id', validPortfolioId)
    }

    const { data: transactions } = await query

    const rates = await fetchExchangeRates()
    let rawPositions = processAllPositions((transactions as EnrichedTransaction[]) || [], rates).filter(p => p.type !== 'FIAT')
    let filteredTransactions = transactions || []

    if (hiddenClasses.length > 0) {
        rawPositions = rawPositions.filter(p => !hiddenClasses.includes(p.type))
        filteredTransactions = filteredTransactions.filter(tx => !hiddenClasses.includes(tx.asset_type))
    } else if (activeAssetClass) {
        rawPositions = rawPositions.filter(p => p.type === activeAssetClass)
        filteredTransactions = filteredTransactions.filter(tx => tx.asset_type === activeAssetClass)
    }
    
    const activeSymbols = rawPositions.filter(p => !p.quantity.isZero()).map(p => p.symbol)
    const marketPrices = await getBulkPrices(activeSymbols)
    
    const enrichedPositions = rawPositions.map(pos => {
        if (!pos.quantity.isZero()) {
            const qtyNum = pos.quantity.toNumber();
            const isShort = !!(pos as any).isShort;
            const leverage = (pos as any).leverage || 1;
            const price = marketPrices[pos.symbol] || Math.abs(pos.averageCost.toNumber());
            const absTotalCost = Math.abs(pos.totalCost.toNumber());
            const margin = leverage > 1 ? absTotalCost / leverage : absTotalCost;

            let pl: number;
            let displayValue: number;

            if (isShort) {
                // Profit when price falls: openNocional > currentNocional
                const openNocional = absTotalCost;
                const currentNocional = Math.abs(qtyNum) * price;
                pl = openNocional - currentNocional;
                displayValue = leverage > 1
                    ? Math.max(margin + pl, 0)  // equity (margen ± PnL) para leveraged
                    : currentNocional;           // costo de recompra para non-leveraged
            } else {
                pl = qtyNum * price - pos.totalCost.toNumber();
                displayValue = leverage > 1
                    ? Math.max(margin + pl, 0)  // equity (margen ± PnL) para leveraged long
                    : qtyNum * price;
            }

            const unPlPct = margin === 0 ? 0 : (pl / margin) * 100;
            const nocional = qtyNum * price;

            return {
                ...pos,
                currentValue: { toNumber: () => displayValue },
                currentPrice: { toNumber: () => price },
                nocionalValue: { toNumber: () => nocional },
                unrealizedPL: { toNumber: () => pl },
                unrealizedPLPercent: { toNumber: () => unPlPct }
            }
        }
        return pos
    })

    const serializedPositions = serializePositions(enrichedPositions)

    // quantity puede ser negativo en shorts — filtrar por != 0
    const activePositions = serializedPositions.filter(p => p.quantity !== 0).sort((a,b) => Math.abs(b.totalCost) - Math.abs(a.totalCost))
    const historicalPositions = serializedPositions.filter(p => p.quantity === 0).sort((a,b) => b.realizedPL! - a.realizedPL!)

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
                        Cartera y Posiciones
                    </h1>
                    <p className="text-sm text-[var(--pv2-muted)] mt-0.5">
                        Tus inversiones en curso e historial consolidado de operaciones.
                    </p>
                </div>
                <DashboardSectionTabs group="cartera" />
            </div>

            {/* INLINE PORTFOLIO SELECTOR */}
            <PortfolioFilter allPortfolios={allPortfolios} validPortfolioId={validPortfolioId} />

            <div>
                {activePositions.length === 0 ? (
                    <div className="p-8 border border-white/5 border-dashed rounded-2xl text-center">
                        <p className="text-zinc-500 text-sm">No tienes posiciones activas.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {activePositions.map(pos => (
                            <PositionCard 
                                key={`active-${pos.symbol}`} 
                                position={pos} 
                                portfolioId={workingPortfolioId} 
                                isHistorical={false} 
                                history={(transactions || []).filter((t: any) => (t.asset_symbol || t.symbol) === pos.symbol)}
                                userName={userName}
                            />
                        ))}
                    </div>
                )}
            </div>

            <HistoricalPositionsList positions={historicalPositions} userName={userName} />

            {/* Global History Feed */}
            <HistoryList transactions={filteredTransactions as EnrichedTransaction[]} />
        </div>
    )
}
