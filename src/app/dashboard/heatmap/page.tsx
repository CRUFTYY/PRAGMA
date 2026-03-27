import { createClient } from '@/lib/supabase-server'
import { processPortfolio } from '@/lib/finance'
import { fetchExchangeRates, DEFAULT_RATES } from '@/lib/exchange'
import { getBulkPrices } from '@/lib/prices'
import { HeatmapView } from '@/components/dashboard/heatmap-view'
import { cookies } from 'next/headers'

export default async function HeatmapPage() {
    const supabase = await createClient()
    const cookieStore = await cookies()
    const activePortfolioId = cookieStore.get('pragma_portfolio_id')?.value

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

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

    // Map to HeatmapAsset structure
    // CASH quantity IS the USD value (price = 1), other assets use market price
    const totalNetWorth = positions.reduce((acc, pos) => {
        const isCash = pos.symbol === 'CASH'
        const p = isCash ? 1 : (prices[pos.symbol] || pos.averageCost?.toNumber?.() || 0)
        return acc + (pos.quantity.toNumber() * p)
    }, 0)

    const heatmapAssets = positions
        .filter(pos => pos.symbol !== 'CASH')
        .map(pos => {
            const currentPrice = prices[pos.symbol] || pos.averageCost?.toNumber?.() || 0
            const qty = pos.quantity.toNumber()
            const cost = pos.totalCost.toNumber()
            const currentValue = qty * currentPrice
            const weight = totalNetWorth > 0 ? (currentValue / totalNetWorth) * 100 : 0
            const pl = currentValue - cost
            const plPercent = cost > 0 ? (pl / cost) * 100 : 0

            return {
                symbol: pos.symbol,
                quantity: qty,
                value: currentValue,
                weight,
                pl,
                plPercent,
                type: pos.type || 'STOCK'
            }
        })
        .sort((a, b) => b.value - a.value)

    return (
        <div className="max-w-[1400px] mx-auto p-4 md:p-8">
            <HeatmapView assets={heatmapAssets} />
        </div>
    )
}
