import { createClient } from '@/lib/supabase-server'
import { getStockMetrics } from '@/lib/market'
import { getEstimatedNextPayment } from '@/lib/dividend-calendar'
import { DividendCard } from '@/components/dashboard/dividend-card'
import { ArbitrageCalculator } from '@/components/dashboard/arbitrage-calculator'
import { GapHistoryChart } from '@/components/dashboard/gap-history-chart'
import { InflationVsDollarChart } from '@/components/dashboard/inflation-vs-dollar-chart'

export default async function AnalysisPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return <div className="text-zinc-500">Inicia sesión para ver análisis.</div>
    }

    // 1. Fetch Transactions (STOCK only for dividends)
    const { data: transactions } = await supabase
        .from('transactions')
        .select('asset_symbol, quantity, transaction_type, asset_type')
        .eq('user_id', user.id)
        .eq('asset_type', 'STOCK')

    // 2. Aggregate Holdings
    const holdings: Record<string, number> = {}
    if (transactions) {
        transactions.forEach(tx => {
            let q = tx.quantity
            // Basic PnL logic: Buy adds, Sell removes
            if (tx.transaction_type === 'SELL' || tx.transaction_type === 'WITHDRAWAL') q = -q
            holdings[tx.asset_symbol] = (holdings[tx.asset_symbol] || 0) + q
        })
    }

    // 3. Filter positive holdings & prepare for fetch
    const activePositions = Object.entries(holdings)
        .filter(([_, qty]) => qty > 0.01) // Avoid dust display
        .map(([symbol, quantity]) => ({ symbol, quantity }))

    // 4. Fetch Dividend Metrics in Parallel
    const dividendAssets = await Promise.all(
        activePositions.map(async (pos) => {
            const metrics = await getStockMetrics(pos.symbol)
            const nextPayment = getEstimatedNextPayment(pos.symbol)
            return {
                symbol: pos.symbol,
                quantity: pos.quantity,
                dividendPerShare: metrics.dividendPerShareAnnual || 0,
                nextPaymentDate: nextPayment
            }
        })
    )

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)] flex items-center gap-3">
                    Deep Argentina
                    <span className="px-2 py-0.5 rounded-md text-[11px] bg-[var(--pv2-accent-soft)] text-[var(--pv2-accent)] border border-[var(--pv2-accent-border)] pv2-mono uppercase tracking-widest">PRO</span>
                </h1>
                <p className="text-[var(--pv2-muted)] mt-0.5 text-sm">
                    Herramientas avanzadas de arbitraje CEDEAR, brecha cambiaria y cobertura inflacionaria.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                {/* Main Analysis Column */}
                <div className="lg:col-span-2 xl:col-span-3 space-y-8">
                    <div id="tour-deep-gap"><GapHistoryChart /></div>
                    <div id="tour-deep-inflation"><InflationVsDollarChart /></div>
                </div>

                {/* Sidebar Column */}
                <div className="xl:col-span-2 space-y-8">
                    <div id="tour-deep-arbitrage"><ArbitrageCalculator /></div>
                    <div id="tour-deep-dividends"><DividendCard assets={dividendAssets} /></div>
                </div>
            </div>
        </div>
    )
}
