import { AnalyticsHeader } from '@/components/dashboard/analytics/analytics-header'
import { MainChartCard } from '@/components/dashboard/analytics/main-chart-card'
import { PositionNavigator } from '@/components/dashboard/analytics/position-navigator'
import { UnifiedStatsGrid } from '@/components/dashboard/analytics/unified-stats-grid'
import { OperationToolbar } from '@/components/dashboard/analytics/operation-toolbar'
import { TransactionHistory } from '@/components/dashboard/analytics/transaction-history'
import { getMockTransactions, MOCK_PRICES } from '../_data'
import { getMockValuedPositions, getMockChartSeries } from '../_mock-views'

export default async function MockAnalyticsPage(props: { searchParams: Promise<{ symbol?: string }> }) {
    const { symbol: querySymbol } = await props.searchParams
    const positions = getMockValuedPositions().filter(p => p.type !== 'FIAT')
    const symbol = querySymbol && positions.some(p => p.symbol === querySymbol) ? querySymbol : 'BTC'
    const current = positions.find(p => p.symbol === symbol) ?? positions[0]

    const livePrice = MOCK_PRICES[symbol] ?? current.currentPrice
    const series = getMockChartSeries(symbol, livePrice)
    const transactions = getMockTransactions()
        .filter(tx => tx.asset_symbol === symbol)
        .map(tx => ({ ...tx, symbol: tx.asset_symbol }))

    return (
        <div className="space-y-8">
            <AnalyticsHeader symbol={symbol} meta={series.meta} assetType={current.type} />

            <div className="grid gap-8 xl:grid-cols-[280px_1fr]">
                <PositionNavigator positions={positions} currentSymbol={symbol} />

                <div className="space-y-8 min-w-0">
                    <MainChartCard symbol={symbol} initialData={series} averageCost={current.averageCost} />
                    <UnifiedStatsGrid position={current} livePrice={livePrice} meta={series.meta} />
                    <OperationToolbar symbol={symbol} position={current} portfolioId="demo" />
                    <TransactionHistory transactions={transactions as any} />
                </div>
            </div>
        </div>
    )
}
