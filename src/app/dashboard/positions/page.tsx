import Decimal from 'decimal.js'
import Link from 'next/link'
import { createClient } from '@/lib/supabase-server'
import { processAllPositions, serializePositions, EnrichedTransaction, formatCurrency } from '@/lib/finance'
import { fetchExchangeRates } from '@/lib/exchange'
import { getBulkPrices } from '@/lib/prices'
import { cookies } from 'next/headers'
import { PositionCard } from '@/components/dashboard/positions/position-card'
import { PortfolioFilter } from '@/components/dashboard/positions/portfolio-filter'
import { HistoryList } from '@/components/dashboard/positions/history-list'
import { HistoricalPositionsList } from '@/components/dashboard/positions/historical-positions-list'
import { DashboardSectionTabs } from '@/components/dashboard/dashboard-section-tabs'
import { fmtSignedPct } from '@/lib/dashboard-presenter'

export default async function PositionsPage() {
    const supabase = await createClient()
    const cookieStore = await cookies()
    const portfolioId = cookieStore.get('pragma_portfolio_id')?.value
    const activeAssetClass = cookieStore.get('pragma_asset_class')?.value
    const hiddenClassesRaw = cookieStore.get('pragma_hidden_classes')?.value
    const hiddenClasses = hiddenClassesRaw ? hiddenClassesRaw.split(',').filter(Boolean) : []

    const isValidUUID = (id: string) =>
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
    const validPortfolioId = portfolioId && isValidUUID(portfolioId) ? portfolioId : undefined

    const { data: userData } = await supabase.auth.getUser()
    const userId = userData.user?.id

    let portfoliosQuery = supabase.from('portfolios').select('id, name')
    if (userId) portfoliosQuery = portfoliosQuery.eq('user_id', userId)
    const { data: allPortfolios } = await portfoliosQuery
    const firstPortfolioId = allPortfolios && allPortfolios.length > 0 ? allPortfolios[0].id : undefined
    const workingPortfolioId = validPortfolioId || firstPortfolioId || 'global'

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
    let rawPositions = processAllPositions((transactions as EnrichedTransaction[]) || [], rates).filter(
        (p) => p.type !== 'FIAT',
    )
    let filteredTransactions = transactions || []

    if (hiddenClasses.length > 0) {
        rawPositions = rawPositions.filter((p) => !hiddenClasses.includes(p.type))
        filteredTransactions = filteredTransactions.filter((tx) => !hiddenClasses.includes(tx.asset_type))
    } else if (activeAssetClass) {
        rawPositions = rawPositions.filter((p) => p.type === activeAssetClass)
        filteredTransactions = filteredTransactions.filter((tx) => tx.asset_type === activeAssetClass)
    }

    const activeSymbols = rawPositions.filter((p) => !p.quantity.isZero()).map((p) => p.symbol)
    const marketPrices = await getBulkPrices(activeSymbols)

    const enrichedPositions = rawPositions.map((pos) => {
        if (!pos.quantity.isZero()) {
            const qtyNum = pos.quantity.toNumber()
            const posAny = pos as unknown as { isShort?: boolean; leverage?: number }
            const isShort = Boolean(posAny.isShort)
            const leverage = posAny.leverage || 1
            const price = marketPrices[pos.symbol] || Math.abs(pos.averageCost.toNumber())
            const absTotalCost = Math.abs(pos.totalCost.toNumber())
            const margin = leverage > 1 ? absTotalCost / leverage : absTotalCost

            let pl: number
            let displayValue: number

            if (isShort) {
                const openNocional = absTotalCost
                const currentNocional = Math.abs(qtyNum) * price
                pl = openNocional - currentNocional
                displayValue = leverage > 1 ? Math.max(margin + pl, 0) : currentNocional
            } else {
                pl = qtyNum * price - pos.totalCost.toNumber()
                displayValue = leverage > 1 ? Math.max(margin + pl, 0) : qtyNum * price
            }

            const unPlPct = margin === 0 ? 0 : (pl / margin) * 100
            const nocional = qtyNum * price

            return {
                ...pos,
                currentValue: { toNumber: () => displayValue },
                currentPrice: { toNumber: () => price },
                nocionalValue: { toNumber: () => nocional },
                unrealizedPL: { toNumber: () => pl },
                unrealizedPLPercent: { toNumber: () => unPlPct },
            }
        }
        return pos
    })

    const serializedPositions = serializePositions(enrichedPositions)
    const activePositions = serializedPositions
        .filter((p) => p.quantity !== 0)
        .sort((a, b) => Math.abs(b.currentValue || b.totalCost) - Math.abs(a.currentValue || a.totalCost))
    const historicalPositions = serializedPositions
        .filter((p) => p.quantity === 0)
        .sort((a, b) => (b.realizedPL || 0) - (a.realizedPL || 0))

    // Resumen consolidado en Decimal.js
    let totalInvested = new Decimal(0)
    let totalValued = new Decimal(0)
    let totalFloatingPl = new Decimal(0)

    for (const pos of activePositions) {
        const lev = pos.leverage && pos.leverage > 1 ? pos.leverage : 1
        const cost = new Decimal(Math.abs(pos.totalCost || 0)).div(lev)
        totalInvested = totalInvested.plus(cost)
        totalValued = totalValued.plus(pos.currentValue || 0)
        totalFloatingPl = totalFloatingPl.plus(pos.unrealizedPL || 0)
    }

    const totalFloatingPlNum = totalFloatingPl.toNumber()
    const totalRoiPct = totalInvested.gt(0) ? totalFloatingPl.div(totalInvested).times(100).toNumber() : 0
    const isPortfolioPositive = totalFloatingPlNum >= 0

    return (
        <div className="space-y-6">
            {/* Encabezado + Tabs de Cartera y Bonos */}
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
                        Cartera y Posiciones
                    </h1>
                    <p className="text-sm text-[var(--pv2-muted)] mt-0.5">
                        Tenencias activas, órdenes TP/SL, historial cerrado y últimas operaciones.
                    </p>
                </div>
                <DashboardSectionTabs group="cartera" />
            </div>

            {/* Filtro de portafolio + Resumen de 4 KPIs */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <PortfolioFilter allPortfolios={allPortfolios} validPortfolioId={validPortfolioId} />
                <Link
                    href="/dashboard/transactions/add"
                    className="pv2-btn-white px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center"
                >
                    Nueva operación
                </Link>
            </div>

            {activePositions.length > 0 && (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    <div className="pv2-dash-panel p-4 space-y-1">
                        <p className="text-xs text-[var(--pv2-muted)]">Posiciones activas</p>
                        <p className="pv2-mono text-xl font-semibold text-[var(--pv2-ink-strong)]">
                            {activePositions.length}
                        </p>
                    </div>
                    <div className="pv2-dash-panel p-4 space-y-1">
                        <p className="text-xs text-[var(--pv2-muted)]">Capital invertido</p>
                        <p className="pv2-sensitive pv2-mono text-xl font-semibold text-[var(--pv2-ink-strong)] tabular-nums">
                            {formatCurrency(totalInvested.toNumber())}
                        </p>
                    </div>
                    <div className="pv2-dash-panel p-4 space-y-1">
                        <p className="text-xs text-[var(--pv2-muted)]">Valuación actual</p>
                        <p className="pv2-sensitive pv2-mono text-xl font-semibold text-[var(--pv2-ink-strong)] tabular-nums">
                            {formatCurrency(totalValued.toNumber())}
                        </p>
                    </div>
                    <div className="pv2-dash-panel p-4 space-y-1">
                        <p className="text-xs text-[var(--pv2-muted)]">Resultado flotante</p>
                        <div className="flex items-baseline gap-2 flex-wrap">
                            <p
                                className={`pv2-sensitive pv2-mono text-xl font-semibold tabular-nums ${
                                    isPortfolioPositive ? 'text-[var(--pv2-positive)]' : 'text-[var(--pv2-negative)]'
                                }`}
                            >
                                {isPortfolioPositive ? '+' : ''}
                                {formatCurrency(totalFloatingPlNum)}
                            </p>
                            <span
                                className={`pv2-mono text-xs font-semibold ${
                                    isPortfolioPositive ? 'text-[var(--pv2-positive)]' : 'text-[var(--pv2-negative)]'
                                }`}
                            >
                                ({fmtSignedPct(totalRoiPct)})
                            </span>
                        </div>
                    </div>
                </div>
            )}

            {/* Grilla de Posiciones Activas */}
            {activePositions.length === 0 ? (
                <div className="pv2-dash-panel p-8 sm:p-10 text-center space-y-3">
                    <p className="text-sm font-semibold text-[var(--pv2-ink-strong)]">
                        Todavía no tenés posiciones abiertas en esta vista
                    </p>
                    <p className="text-xs text-[var(--pv2-muted)] max-w-md mx-auto">
                        Registrá una compra de CEDEARs, acciones, bonos soberanos o cripto (Binance, Bybit, etc.) para ver su valuación, precio de entrada y alertas TP/SL.
                    </p>
                    <div className="pt-1 flex justify-center gap-2.5">
                        <Link
                            href="/dashboard/transactions/add"
                            className="pv2-btn-white px-4 py-2 rounded-xl text-xs font-semibold"
                        >
                            Registrar primera operación
                        </Link>
                        <Link
                            href="/dashboard/transactions"
                            className="pv2-btn-secondary px-4 py-2 rounded-xl text-xs font-medium"
                        >
                            Ver historial
                        </Link>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                    {activePositions.map((pos) => (
                        <PositionCard
                            key={`active-${pos.symbol}`}
                            position={pos}
                            portfolioId={workingPortfolioId}
                            isHistorical={false}
                            history={(transactions || []).filter(
                                (t: { asset_symbol?: string; symbol?: string }) =>
                                    (t.asset_symbol || t.symbol) === pos.symbol,
                            )}
                            userName={userName}
                        />
                    ))}
                </div>
            )}

            <HistoricalPositionsList positions={historicalPositions} userName={userName} />

            <HistoryList transactions={filteredTransactions as EnrichedTransaction[]} />
        </div>
    )
}
