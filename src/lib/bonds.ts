import { MarketAsset } from './market';

export interface BondMetadata {
    symbol: string;
    name: string;
    currency: 'USD' | 'ARS';
    law: 'ARG' | 'NY';
    maturityDate: string;
    couponsPerYear: number;
    nextPaymentDate: string;
    residualValue: number; // Percentage (0-1)
    amortizationSchedule: { date: string, amount: number }[];
    couponSchedule: { date: string, rate: number }[];
}

export const ARGENTINE_SOVEREIGN_BONDS: BondMetadata[] = [
    {
        symbol: 'AL30',
        name: 'Bonar 2030 (Ley Arg)',
        currency: 'USD',
        law: 'ARG',
        maturityDate: '2030-07-09',
        couponsPerYear: 2,
        nextPaymentDate: '2026-07-09',
        residualValue: 0.84, // Amortized 4% in Jul24, Jan25, Jul25, Jan26
        amortizationSchedule: [
            { date: '2026-07-09', amount: 0.08 },
            { date: '2027-01-09', amount: 0.08 },
            { date: '2027-07-09', amount: 0.08 },
            { date: '2028-01-09', amount: 0.11 },
            { date: '2028-07-09', amount: 0.11 },
            { date: '2029-01-09', amount: 0.11 },
            { date: '2029-07-09', amount: 0.11 },
            { date: '2030-01-09', amount: 0.13 },
            { date: '2030-07-09', amount: 0.13 },
        ],
        couponSchedule: [
            { date: '2026-07-09', rate: 0.0075 },
        ]
    },
    {
        symbol: 'GD30',
        name: 'Global 2030 (Ley NY)',
        currency: 'USD',
        law: 'NY',
        maturityDate: '2030-07-09',
        couponsPerYear: 2,
        nextPaymentDate: '2026-07-09',
        residualValue: 0.84,
        amortizationSchedule: [
            { date: '2026-07-09', amount: 0.08 },
            { date: '2027-01-09', amount: 0.08 },
            { date: '2027-07-09', amount: 0.08 },
            { date: '2028-01-09', amount: 0.11 },
            { date: '2028-07-09', amount: 0.11 },
            { date: '2029-01-09', amount: 0.11 },
            { date: '2029-07-09', amount: 0.11 },
            { date: '2030-01-09', amount: 0.13 },
            { date: '2030-07-09', amount: 0.13 },
        ],
        couponSchedule: [
            { date: '2026-07-09', rate: 0.0075 },
        ]
    },
     {
        symbol: 'AL29',
        name: 'Bonar 2029 (Ley Arg)',
        currency: 'USD',
        law: 'ARG',
        maturityDate: '2029-07-09',
        couponsPerYear: 2,
        nextPaymentDate: '2026-07-09',
        residualValue: 0.80,
        amortizationSchedule: [],
        couponSchedule: []
    },
    {
        symbol: 'GD35',
        name: 'Global 2035 (Ley NY)',
        currency: 'USD',
        law: 'NY',
        maturityDate: '2035-07-09',
        couponsPerYear: 2,
        nextPaymentDate: '2026-07-09',
        residualValue: 1.0,
        amortizationSchedule: [],
        couponSchedule: []
    }
];

// Helper to calculate Parity
export function calculateParity(currentPrice: number, residualValue: number): number {
    if (residualValue === 0) return 0;
    return (currentPrice / (residualValue * 100)) * 100;
}

// Simplified TIR calculation (Yield to Maturity) 
// In a real scenario, this uses Newton-Raphson to solve for IRR.
export function estimateTIR(price: number, metadata: BondMetadata): number {
    // For MVP, we'll use a simplified yield estimate if full NPV solving isn't available
    // (Annual Coupon / Price) + ((Face Value - Price) / Years to Maturity) / ((Face Value + Price) / 2)
    const yearsToMaturity = (new Date(metadata.maturityDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24 * 365.25);
    if (yearsToMaturity <= 0) return 0;
    
    const faceValue = metadata.residualValue * 100;
    const annualCoupon = 0.75; // Simplified fixed coupon for estimation
    
    const numerator = annualCoupon + (faceValue - price) / yearsToMaturity;
    const denominator = (faceValue + price) / 2;
    
    return (numerator / denominator) * 100;
}

export function getBondBySymbol(symbol: string): BondMetadata | undefined {
    // Check base symbols (AL30, GD30)
    const baseSymbol = symbol.toUpperCase().replace('.BA', '').replace('D.BA', '').replace('C.BA', '').replace('D', '');
    return ARGENTINE_SOVEREIGN_BONDS.find(b => b.symbol === baseSymbol);
}
