/**
 * Yields the future value of a series of monthly payments given an annual interest rate and duration.
 * 
 * Formula: FV = P * [((1 + r)^n - 1) / r]
 * where:
 * P = periodic payment
 * r = rate per period (monthly)
 * n = number of periods (months)
 */
export type Frequency = 'monthly' | 'yearly' | 'weekly';

export interface Leak {
  id: string;
  name: string;
  amount: number;
  frequency: Frequency;
}

export const ANNUAL_MARKET_RATE = 0.08; // 8% average return

export function calculateFutureValue(amount: number, frequency: Frequency, years: number, annualRate: number = ANNUAL_MARKET_RATE): number {
  let monthlyAmount = amount;
  
  if (frequency === 'yearly') {
    monthlyAmount = amount / 12;
  } else if (frequency === 'weekly') {
    monthlyAmount = amount * 4.33; // Average weeks per month
  }

  const monthlyRate = annualRate / 12;
  const totalMonths = years * 12;

  if (monthlyRate === 0) return monthlyAmount * totalMonths;

  // FV of annuity formula
  const futureValue = monthlyAmount * ((Math.pow(1 + monthlyRate, totalMonths) - 1) / monthlyRate);
  
  return futureValue;
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}
