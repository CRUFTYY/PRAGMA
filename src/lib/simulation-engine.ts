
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
    // const n = 12 // Compounds per year (unused in simplified loop)
    const data: WealthProjectionPoint[] = []

    let currentTotal = initial
    let totalPrincipal = initial
    const startYear = new Date().getFullYear();

    for (let i = 0; i <= years; i++) {
        if (i === 0) {
            data.push({ year: startYear, principal: initial, interest: 0, total: initial })
            continue
        }

        // Calculate for this year (12 months)
        // Optimized: Removed inner loop if we just want annual points, but to be accurate to monthly compounding we keep it.
        // However, we can use the formula for future value of a series if performance is critical, 
        // but for < 50 years logic loop is fine. 
        // We WILL remove the rounding inside the loop if there was any (there wasn't), 
        // but we ensure we only round when pushing to data.

        for (let m = 0; m < 12; m++) {
            currentTotal = (currentTotal + monthly) * (1 + r)
            totalPrincipal += monthly
        }

        data.push({
            year: startYear + i,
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

    // Optimization: Create a map for faster lookups instead of repeated string comparisons
    const typeMap = new Map<string, string>([
        ['ACCIONES', 'STOCK'], ['EQUITY', 'STOCK'], ['ETF', 'STOCK'], ['CEDEAR', 'STOCK'],
        ['BITCOIN', 'CRYPTO'], ['ETHEREUM', 'CRYPTO'], ['STABLECOIN', 'CRYPTO'], ['ALTCOIN', 'CRYPTO'],
        ['CASH', 'FIAT'], ['MONEDA', 'FIAT'], ['DINERO', 'FIAT']
    ]);

    const stressedPositions = positions.map(pos => {
        const type = (pos.type || 'STOCK').toUpperCase()

        // Use map lookup or default to type if not found in map (but still needs to be one of the main keys)
        // If it's already STOCK, CRYPTO, FIAT it won't be in the map but that's fine.
        const mappedType = typeMap.get(type) || type;

        // Determine impact
        // SCENARIOS is typed as Record<StressScenario, Record<string, number>>
        // We cast mappedType to string index access. 
        // In a real app we'd have stricter typing here.
        const impact = SCENARIOS[scenario][mappedType] || 0

        const currentValue = new Decimal(pos.currentValue || 0)
        const stressedValue = currentValue.times(1 + impact)

        totalBefore = totalBefore.plus(currentValue)
        totalAfter = totalAfter.plus(stressedValue)

        return {
            ...pos,
            currentValue: stressedValue.toNumber(), // Update value for UI display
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
