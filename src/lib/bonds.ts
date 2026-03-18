import { BondMetadata } from './types';
import { ARGENTINE_SOVEREIGN_BONDS } from './bonds_data';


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
