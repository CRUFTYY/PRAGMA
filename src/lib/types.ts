export type MarketAsset = {
    symbol: string;
    name: string;
    type: 'STOCK' | 'CRYPTO' | 'BOND';
    exchange?: string;
}

export interface BondMetadata {
    symbol: string;
    name: string;
    currency: 'ARS' | 'USD';
    law: 'ARG' | 'NY';
    maturityDate: string;
    couponsPerYear: number;
    nextPaymentDate: string;
    residualValue: number; // Percentage (0-1)
    currentCoupon: number; // e.g. 0.0075 for 0.75%
    amortizationSchedule: Array<{ date: string; amount: number }>;
    couponSchedule: Array<{ date: string; rate: number }>;
}
