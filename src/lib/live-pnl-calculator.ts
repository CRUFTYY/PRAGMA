import Decimal from 'decimal.js'

/** A single holding: symbol + qty + cost basis (in USD) */
export interface LiveHolding {
    symbol: string
    quantity: number
    /** Weighted average cost in USD */
    averageCostUSD: number
    type?: string
}

/** Computed live P&L result for a single position */
export interface LivePositionPnL {
    symbol: string
    quantity: number
    averageCostUSD: number
    currentPriceUSD: number
    currentValueUSD: number
    unrealizedPL: number
    unrealizedPLPct: number
    isPositive: boolean
}

/** Aggregated portfolio live P&L */
export interface LivePortfolioPnL {
    totalValueUSD: number
    totalCostUSD: number
    unrealizedPL: number
    unrealizedPLPct: number
    positions: LivePositionPnL[]
    computedAt: number
}

/**
 * LivePnLCalculator
 *
 * Utility class for computing mark-to-market (M2M) P&L in real time.
 * Throttled to a configurable interval (default 1s) to prevent UI jank
 * from high-frequency price tick updates.
 *
 * All monetary arithmetic uses decimal.js to maintain financial precision.
 */
export class LivePnLCalculator {
    private lastComputedAt = 0
    private lastResult: LivePortfolioPnL | null = null
    private readonly throttleMs: number

    constructor(throttleMs = 1000) {
        this.throttleMs = throttleMs
    }

    /**
     * Compute live portfolio P&L from holdings + current prices.
     *
     * @param holdings     - Active positions with qty + average cost
     * @param livePrices   - Record<symbol, currentPriceUSD>
     * @param forceCompute - Skip throttle check (useful on mount)
     */
    compute(
        holdings: LiveHolding[],
        livePrices: Record<string, number>,
        forceCompute = false
    ): LivePortfolioPnL | null {
        const now = Date.now()

        // Throttle: return cached result if called too frequently
        if (!forceCompute && this.lastResult && now - this.lastComputedAt < this.throttleMs) {
            return this.lastResult
        }

        if (!holdings || holdings.length === 0) return null

        let totalValueUSD = new Decimal(0)
        let totalCostUSD = new Decimal(0)
        const positions: LivePositionPnL[] = []

        for (const holding of holdings) {
            if (!holding.symbol || holding.quantity === 0) continue

            // Stablecoins / cash: price is always $1
            const STABLECOINS = ['USD', 'USDT', 'USDC', 'DAI', 'BUSD', 'UST', 'CASH']
            const isStable = STABLECOINS.includes(holding.symbol.toUpperCase()) || holding.type === 'FIAT'
            const currentPriceUSD = isStable ? 1 : (livePrices[holding.symbol] ?? holding.averageCostUSD)

            if (currentPriceUSD < 0) continue

            const qty = new Decimal(holding.quantity)
            const avgCost = new Decimal(holding.averageCostUSD)
            const price = new Decimal(currentPriceUSD)

            const currentValue = qty.times(price)
            const costBasis = qty.times(avgCost)
            const pnl = currentValue.minus(costBasis)
            const pnlPct = costBasis.isZero() ? new Decimal(0) : pnl.div(costBasis.abs()).times(100)

            totalValueUSD = totalValueUSD.plus(currentValue)
            totalCostUSD = totalCostUSD.plus(costBasis)

            positions.push({
                symbol: holding.symbol,
                quantity: holding.quantity,
                averageCostUSD: avgCost.toNumber(),
                currentPriceUSD: price.toNumber(),
                currentValueUSD: currentValue.toNumber(),
                unrealizedPL: pnl.toNumber(),
                unrealizedPLPct: pnlPct.toNumber(),
                isPositive: pnl.gte(0),
            })
        }

        const globalPnL = totalValueUSD.minus(totalCostUSD)
        const globalPnLPct = totalCostUSD.isZero()
            ? new Decimal(0)
            : globalPnL.div(totalCostUSD.abs()).times(100)

        const result: LivePortfolioPnL = {
            totalValueUSD: totalValueUSD.toNumber(),
            totalCostUSD: totalCostUSD.toNumber(),
            unrealizedPL: globalPnL.toNumber(),
            unrealizedPLPct: globalPnLPct.toNumber(),
            positions: positions.sort((a, b) => b.currentValueUSD - a.currentValueUSD),
            computedAt: now,
        }

        this.lastResult = result
        this.lastComputedAt = now
        return result
    }

    /** Clear cached result (call on unmount or portfolio change) */
    reset() {
        this.lastResult = null
        this.lastComputedAt = 0
    }
}

/** Singleton-style factory — one instance per hook consumer */
let _calculator: LivePnLCalculator | null = null

export function getLivePnLCalculator(throttleMs = 1000): LivePnLCalculator {
    if (!_calculator) {
        _calculator = new LivePnLCalculator(throttleMs)
    }
    return _calculator
}
