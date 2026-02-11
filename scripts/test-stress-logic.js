
const Decimal = require('decimal.js');

const SCENARIOS = {
    '2008': {
        'STOCK': -0.50,
        'CRYPTO': -0.70,
        'FIAT': -0.05
    },
    'COVID': {
        'STOCK': -0.34,
        'CRYPTO': -0.50,
        'FIAT': 0.0
    },
    'INFLATION': {
        'STOCK': -0.15,
        'CRYPTO': -0.30,
        'FIAT': -0.20
    },
    'AI_BOOM': {
        'STOCK': 0.30,
        'CRYPTO': 0.50,
        'FIAT': -0.05
    }
}

function applyStressScenario(positions, scenario) {
    let totalBefore = new Decimal(0)
    let totalAfter = new Decimal(0)

    const stressedPositions = positions.map(pos => {
        const type = pos.type || 'STOCK'

        // FAIL HERE IF type is 'Stock' or 'crypto' etc.
        const impact = SCENARIOS[scenario][type] || 0

        const currentValue = new Decimal(pos.currentValue || 0)
        const stressedValue = currentValue.times(1 + impact)

        totalBefore = totalBefore.plus(currentValue)
        totalAfter = totalAfter.plus(stressedValue)

        return {
            ...pos,
            currentValue: stressedValue.toNumber(),
            impactApplied: impact // Check what impact was applied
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

// MOCK DATA
const positions = [
    { symbol: 'AAPL', type: 'Stock', currentValue: 1000 }, // Case mismatch
    { symbol: 'BTC', type: 'CRYPTO', currentValue: 1000 }, // Correct
    { symbol: 'USD', type: 'fiat', currentValue: 1000 },   // Case mismatch
    { symbol: 'GLD', type: 'COMMODITY', currentValue: 1000 } // Unknown type
];

const scenario = '2008';
console.log(`Running Scenario: ${scenario}`);
const result = applyStressScenario(positions, scenario);

console.log('Results:', JSON.stringify(result, null, 2));

if (result.netWorthDetails.change === 0) {
    console.log('FAIL: No change detected (logic broken for mixed case types)');
} else {
    console.log('SUCCESS: Change detected');
}
