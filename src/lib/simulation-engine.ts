
import { SerializedAssetPosition } from './finance'
import Decimal from 'decimal.js'

export interface WealthProjectionPoint {
    year: number
    principal: number
    interest: number
    total: number
}

/**
 * Calculates compound interest with monthly contributions.
 * @param initial Initial lump sum
 * @param monthly Monthly contribution
 * @param rate Annual interest rate (e.g. 10 for 10%)
 * @param years Number of years to project
 */
export function calculateCompoundInterest(
    initial: number,
    monthly: number,
    rate: number,
    years: number
): WealthProjectionPoint[] {
    const r = rate / 100 / 12 // Monthly rate
    const n = 12 // Compounds per year
    const data: WealthProjectionPoint[] = []

    let currentTotal = initial
    let totalPrincipal = initial

    for (let i = 0; i <= years; i++) {
        if (i === 0) {
            data.push({ year: new Date().getFullYear(), principal: initial, interest: 0, total: initial })
            continue
        }

        // Calculate for this year (12 months)
        for (let m = 0; m < 12; m++) {
            currentTotal = (currentTotal + monthly) * (1 + r)
            totalPrincipal += monthly
        }

        data.push({
            year: new Date().getFullYear() + i,
            principal: Math.round(totalPrincipal),
            interest: Math.round(currentTotal - totalPrincipal),
            total: Math.round(currentTotal)
        })
    }

    return data
}

export type StressScenario = '2008' | 'COVID' | 'INFLATION' | 'AI_BOOM'

const SCENARIOS: Record<StressScenario, Record<string, number>> = {
    '2008': {
        'STOCK': -0.50, // S&P dropped ~50%
        'CRYPTO': -0.70, // Assuming high correlation + volatility
        'FIAT': -0.05 // Currency devaluation? Or reliable? Let's say slight loss.
    },
    'COVID': {
        'STOCK': -0.34, // S&P dropped ~34% in March 2020
        'CRYPTO': -0.50, // BTC dropped ~50%
        'FIAT': 0.0 // Cash was king
    },
    'INFLATION': {
        'STOCK': -0.15, // Tech growth hurts in high inflation?
        'CRYPTO': -0.30, // Risk-off
        'FIAT': -0.20 // Purchasing power loss (simulated as value drop)
    },
    'AI_BOOM': {
        'STOCK': 0.30, // Tech stocks rally
        'CRYPTO': 0.50, // Risk-on
        'FIAT': -0.05 // Inflationary pressure?
    }
}

export function applyStressScenario(
    positions: SerializedAssetPosition[],
    scenario: StressScenario
): { positions: SerializedAssetPosition[], netWorthDetails: { before: number, after: number, change: number, changePercent: number } } {

    let totalBefore = new Decimal(0)
    let totalAfter = new Decimal(0)

    const stressedPositions = positions.map(pos => {
        let type = (pos.type || 'STOCK').toUpperCase()

        // Map common aliases to supported types
        if (type === 'ACCIONES' || type === 'EQUITY' || type === 'ETF' || type === 'CEDEAR') type = 'STOCK'
        if (type === 'BITCOIN' || type === 'ETHEREUM' || type === 'STABLECOIN' || type === 'ALTCOIN') type = 'CRYPTO'
        if (type === 'CASH' || type === 'MONEDA' || type === 'DINERO') type = 'FIAT'

        const impact = SCENARIOS[scenario][type] || 0 // Default no impact if unknown type

        // If it's a specific known stablecoin like USDT/USDC, treat as FIAT?
        // For now, rely on pos.type.

        const currentValue = new Decimal(pos.currentValue || 0)
        const stressedValue = currentValue.times(1 + impact)

        totalBefore = totalBefore.plus(currentValue)
        totalAfter = totalAfter.plus(stressedValue)

        return {
            ...pos,
            currentValue: stressedValue.toNumber(), // Update value for UI display
            // We might want to add a field 'originalValue' if we want to show diff per asset
        }
    })

    const change = totalAfter.minus(totalBefore)
    const changePercent = totalBefore.isZero() ? 0 : change.div(totalBefore).times(100).toNumber()

    return {
        positions: stressedPositions,
        netWorthDetails: {
            before: totalBefore.toNumber(),
            after: totalAfter.toNumber(),
            change: change.toNumber(),
            changePercent
        }
    }
}
