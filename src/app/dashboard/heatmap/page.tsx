import { createClient } from '@/lib/supabase-server'
import { processPortfolio } from '@/lib/finance'
import { fetchExchangeRates, DEFAULT_RATES } from '@/lib/exchange'
import { getBulkPrices } from '@/lib/prices'
import { HeatmapView } from '@/components/dashboard/heatmap-view'
import { EmptyState } from '@/components/shared/empty-state'
import { LayoutGrid } from 'lucide-react'
import { DashboardSectionTabs } from '@/components/dashboard/dashboard-section-tabs'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export default async function HeatmapPage() {
    const supabase = await createClient()
    const cookieStore = await cookies()
    const activePortfolioId = cookieStore.get('pragma_portfolio_id')?.value

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/auth')

    // Fetch transactions
    let query = supabase.from('transactions').select('*')
    if (activePortfolioId) {
        query = query.eq('portfolio_id', activePortfolioId)
    }
    const { data: transactions } = await query

    // Fetch rates
    const initialRates = await fetchExchangeRates().catch(() => DEFAULT_RATES)

    // Process portfolio to get positions and current value
    const positions = processPortfolio(transactions || [], initialRates)
    const symbols = positions.map(p => p.symbol)
    
    // Fetch prices
    const prices = await getBulkPrices(symbols).catch(() => ({} as Record<string, number>))

    // For shorts with leverage, value = margin + pnl (mirrors usePortfolioMetrics logic)
    function positionValue(pos: any, price: number) {
        const qty = pos.quantity.toNumber()
        const tc = pos.totalCost.toNumber()
        const isShort = pos.isShort || qty < 0
        const leverage = pos.leverage || 1
        const absTC = Math.abs(tc)
        if (isShort && leverage > 1) {
            const absNocional = Math.abs(qty) * price
            const margin = absTC / leverage
            const pnl = absTC - absNocional
            return { value: Math.max(margin + pnl, 0), cost: margin, pnl }
        }
        const notional = qty * price
        const pnl = notional - tc
        if (!isShort && leverage > 1) {
            // Long apalancado: equity = margen ± PnL
            const margin = absTC / leverage
            return { value: Math.max(margin + pnl, 0), cost: margin, pnl }
        }
        return { value: notional, cost: tc, pnl }
    }

    // Map to HeatmapAsset structure
    // CASH quantity IS the USD value (price = 1), other assets use market price
    const totalNetWorth = positions.reduce((acc, pos) => {
        if (pos.symbol === 'CASH') return acc + pos.quantity.toNumber()
        const price = prices[pos.symbol] || pos.averageCost?.toNumber?.() || 0
        return acc + positionValue(pos, price).value
    }, 0)

    const heatmapAssets = positions
        .filter(pos => pos.symbol !== 'CASH' && pos.symbol !== '_HIST_PROFIT_')
        .map(pos => {
            const currentPrice = prices[pos.symbol] || pos.averageCost?.toNumber?.() || 0
            const { value, cost, pnl } = positionValue(pos, currentPrice)
            const weight = totalNetWorth > 0 ? (value / totalNetWorth) * 100 : 0
            const plPercent = cost > 0 ? (pnl / cost) * 100 : 0

            return {
                symbol: pos.symbol,
                quantity: Math.abs(pos.quantity.toNumber()),
                value,
                weight,
                pl: pnl,
                plPercent,
                type: pos.type || 'STOCK'
            }
        })
        .sort((a, b) => b.value - a.value)

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
                        Mapa de Calor
                    </h1>
                    <p className="text-sm text-[var(--pv2-muted)] mt-0.5">
                        Concentración proporcional y rendimiento de tus posiciones abiertas.
                    </p>
                </div>
                <DashboardSectionTabs group="cartera" />
            </div>

            {heatmapAssets.length === 0 ? (
                <EmptyState
                    icon={LayoutGrid}
                    title="Sin Activos"
                    description="No hay posiciones activas en este portafolio para generar el mapa de calor."
                    actionLabel="Ir a Posiciones"
                    actionHref="/dashboard/positions"
                    className="mt-4"
                />
            ) : (
                <HeatmapView assets={heatmapAssets} />
            )}
        </div>
    )
}
