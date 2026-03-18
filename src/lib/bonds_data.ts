import { BondMetadata } from './types';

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
        currentCoupon: 0.0075,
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
        currentCoupon: 0.0075,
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
        currentCoupon: 0.01,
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
        currentCoupon: 0.03625,
        amortizationSchedule: [],
        couponSchedule: []
    }
];
