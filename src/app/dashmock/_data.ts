import type { SerializedAssetPosition } from '@/lib/finance'

/** Portafolio de ejemplo del dashboard demo. Mismos datos en todas las vistas de /dashmock. */
export const MOCK_POSITIONS = [
    { symbol: 'BTC', type: 'CRYPTO', quantity: 2.5, averageCost: 45000 },
    { symbol: 'ETH', type: 'CRYPTO', quantity: 15.0, averageCost: 2200 },
    { symbol: 'SOL', type: 'CRYPTO', quantity: 150.0, averageCost: 65 },
    { symbol: 'NVDA', type: 'STOCK', quantity: 450, averageCost: 85.00 },
    { symbol: 'SPY', type: 'STOCK', quantity: 120, averageCost: 480.00 },
    { symbol: 'MSFT', type: 'STOCK', quantity: 80, averageCost: 310.00 },
    { symbol: 'AAPL', type: 'STOCK', quantity: 150, averageCost: 165.00 },
    { symbol: 'Liquidez', type: 'FIAT', quantity: 45000, averageCost: 1 },
]

/** Precios de referencia para vistas estáticas (las vistas en vivo usan PriceProvider). */
export const MOCK_PRICES: Record<string, number> = {
    BTC: 95000, ETH: 3500, SOL: 180, NVDA: 140, SPY: 560, MSFT: 420, AAPL: 225, Liquidez: 1,
}

const DAY_MS = 24 * 60 * 60 * 1000
const daysAgo = (days: number) => new Date(Date.now() - days * DAY_MS).toISOString()

export function getMockTransactions() {
    return [
        { id: '1', asset_symbol: 'BTC', asset_type: 'CRYPTO', transaction_type: 'BUY', quantity: 2.5, price_per_unit: 45000, currency: 'USD', executed_at: daysAgo(30) },
        { id: '2', asset_symbol: 'NVDA', asset_type: 'STOCK', transaction_type: 'BUY', quantity: 450, price_per_unit: 85, currency: 'USD', executed_at: daysAgo(60) },
        { id: '3', asset_symbol: 'SPY', asset_type: 'STOCK', transaction_type: 'BUY', quantity: 120, price_per_unit: 480, currency: 'USD', executed_at: daysAgo(90) },
        { id: '4', asset_symbol: 'ETH', asset_type: 'CRYPTO', transaction_type: 'BUY', quantity: 15, price_per_unit: 2200, currency: 'USD', executed_at: daysAgo(45) },
        { id: '5', asset_symbol: 'SOL', asset_type: 'CRYPTO', transaction_type: 'BUY', quantity: 150, price_per_unit: 65, currency: 'USD', executed_at: daysAgo(15) },
        { id: '6', asset_symbol: 'MSFT', asset_type: 'STOCK', transaction_type: 'BUY', quantity: 80, price_per_unit: 310, currency: 'USD', executed_at: daysAgo(120) },
        { id: '7', asset_symbol: 'AAPL', asset_type: 'STOCK', transaction_type: 'BUY', quantity: 150, price_per_unit: 165, currency: 'USD', executed_at: daysAgo(20) },
    ]
}

/** Posiciones valuadas a MOCK_PRICES, con el formato que usan las vistas del dashboard. */
export function getValuedMockPositions(): SerializedAssetPosition[] {
    return MOCK_POSITIONS.map(p => {
        const currentPrice = MOCK_PRICES[p.symbol] ?? p.averageCost
        const totalCost = p.quantity * p.averageCost
        const currentValue = p.quantity * currentPrice
        const unrealizedPL = currentValue - totalCost
        return {
            ...p,
            totalCost,
            currentPrice,
            currentValue,
            unrealizedPL,
            unrealizedPLPercent: totalCost > 0 ? (unrealizedPL / totalCost) * 100 : 0,
        }
    })
}
