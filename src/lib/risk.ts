
import Decimal from 'decimal.js'

export function calculateReturns(prices: number[]): number[] {
    const returns: number[] = []
    for (let i = 1; i < prices.length; i++) {
        const ret = (prices[i] - prices[i - 1]) / prices[i - 1]
        returns.push(ret)
    }
    return returns
}

export function calculateVolatility(returns: number[]): number {
    if (returns.length === 0) return 0

    // Standard Deviation
    const mean = returns.reduce((a, b) => a + b, 0) / returns.length
    const variance = returns.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / returns.length

    // Annualize (assuming daily returns)
    return Math.sqrt(variance) * Math.sqrt(252) * 100
}

export function calculateSharpeRatio(returns: number[], riskFreeRate = 0.04): number {
    if (returns.length === 0) return 0

    const annualizedVol = calculateVolatility(returns) / 100
    if (annualizedVol === 0) return 0

    // Annualized Return
    const totalReturn = returns.reduce((a, b) => (1 + a) * (1 + b) - 1, 0)
    // Simple approximation for daily -> annual
    const meanDaily = returns.reduce((a, b) => a + b, 0) / returns.length
    const annualizedReturn = Math.pow(1 + meanDaily, 252) - 1

    return (annualizedReturn - riskFreeRate) / annualizedVol
}

export function calculateMaxDrawdown(prices: number[]): number {
    if (prices.length === 0) return 0

    let peak = prices[0]
    let maxDrawdown = 0

    for (const price of prices) {
        if (price > peak) {
            peak = price
        }
        const drawdown = (peak - price) / peak
        if (drawdown > maxDrawdown) {
            maxDrawdown = drawdown
        }
    }

    return maxDrawdown * 100
}
