export type MarketAsset = {
    symbol: string;
    name: string;
    type: 'STOCK' | 'CRYPTO' | 'BOND';
    exchange?: string;
}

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
