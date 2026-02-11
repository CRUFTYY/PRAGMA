
import { applyStressScenario } from '../src/lib/simulation-engine';
import { SerializedAssetPosition } from '../src/lib/finance'; // Import type if needed, but we can mock it

// MOCK DATA with mixed case
const positions: any[] = [
    { symbol: 'AAPL', type: 'Stock', currentValue: 1000, quantity: 1, averageCost: 100, totalCost: 100 },
    { symbol: 'BTC', type: 'crypto', currentValue: 1000, quantity: 1, averageCost: 100, totalCost: 100 },
    { symbol: 'USD', type: 'Cash', currentValue: 1000, quantity: 1, averageCost: 100, totalCost: 100 }
];

const scenario = '2008';
try {
    const result = applyStressScenario(positions, scenario);
    // 2008: Stock -50%, Crypto -70%, Fiat -0.05%
    // Expected: 1000*0.5 + 1000*0.3 + 1000*0.95 = 500 + 300 + 950 = 1750
    // Previous Total: 3000
    // Change: -1250 (-41.6%)

    console.log('Before:', result.netWorthDetails.before);
    console.log('After:', result.netWorthDetails.after);
    console.log('Change:', result.netWorthDetails.change);

    if (result.netWorthDetails.change < -1000) {
        console.log('VERIFICATION_SUCCESS');
    } else {
        console.log('VERIFICATION_FAILED');
    }
} catch (e) {
    console.error(e);
}
