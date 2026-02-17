
import { applyStressScenario, calculateCompoundInterest } from '../src/lib/simulation-engine';
import { searchAssets } from '../src/lib/market';

// --- STRESS SCENARIO TEST ---
console.log('--- Testing applyStressScenario ---');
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
    // 1000 -> 500
    // 1000 -> 300
    // 1000 -> 950
    // Total = 1750. Previous = 3000. Change = -1250.

    console.log('Before:', result.netWorthDetails.before);
    console.log('After:', result.netWorthDetails.after);
    console.log('Change:', result.netWorthDetails.change);

    const expectedChange = -1250;
    // Allow small floating point error
    if (Math.abs(result.netWorthDetails.change - expectedChange) < 1) {
        console.log('Stress Scenario: PASS');
    } else {
        console.log('Stress Scenario: FAIL');
    }
} catch (e) {
    console.error(e);
}

// --- COMPOUND INTEREST TEST ---
console.log('\n--- Testing calculateCompoundInterest ---');
const initial = 10000;
const monthly = 500;
const rate = 10; // 10%
const years = 1;

const projection = calculateCompoundInterest(initial, monthly, rate, years);
console.log('Points:', projection.length);
console.log('Last Point:', projection[projection.length - 1]);

if (projection.length === years + 1 && projection[projection.length - 1].total > initial) {
    console.log('Compound Interest: PASS');
} else {
    console.log('Compound Interest: FAIL');
}

// --- MARKET API LOGIC TEST ---
console.log('\n--- Testing Market API Logic (Mock) ---');
searchAssets('BTC', 'CRYPTO')
    .then(assets => {
        console.log(`SearchAssets returned ${assets.length} results (or empty array as expected without key)`);
        console.log('Market API Logic: PASS (No Crash)');
    })
    .catch(err => {
        console.error('Market API Logic: FAIL', err);
    });
