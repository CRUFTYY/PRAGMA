import Decimal from 'decimal.js';

// Configuration for high precision
// Casting to any to avoid TS issues with definitions
(Decimal as any).set({ precision: 28, rounding: Decimal.ROUND_HALF_UP });

const D = Decimal;

export type Transaction = {
    id: string;
    portfolio_id: string;
    asset_symbol: string;
    type: 'BUY' | 'SELL' | 'DIVIDEND' | 'DEPOSIT' | 'WITHDRAWAL';
    transaction_type: string; // Prisma/Supabase compatibility
    quantity: number;
    price_per_unit: number;
    currency: string;
    executed_at: string;
}

// Serialized types for Client Component transport
export type SerializedAssetPosition = {
    symbol: string;
    quantity: number;
    averageCost: number;
    totalCost: number;
    currentValue?: number;
    unrealizedPL?: number;
    unrealizedPLPercent?: number;
}

export type AssetPosition = {
    symbol: string;
    quantity: any;
    averageCost: any;
    totalCost: any;
    currentValue?: any;
    unrealizedPL?: any;
    unrealizedPLPercent?: any;
}

export function serializePositions(positions: AssetPosition[]): SerializedAssetPosition[] {
    return positions.map(p => ({
        symbol: p.symbol,
        quantity: p.quantity.toNumber(),
        averageCost: p.averageCost.toNumber(),
        totalCost: p.totalCost.toNumber(),
        currentValue: p.currentValue ? p.currentValue.toNumber() : 0,
        unrealizedPL: p.unrealizedPL ? p.unrealizedPL.toNumber() : 0,
        unrealizedPLPercent: p.unrealizedPLPercent ? p.unrealizedPLPercent.toNumber() : 0
    }));
}

// Simulated exchange rates to USD
const EXCHANGE_RATES: Record<string, number> = {
    'USD': 1.0,
    'EUR': 1.08,
    'ARS': 0.001
}

export function normalizeToUSD(amount: number | any, fromCurrency: string): any {
    const rate = EXCHANGE_RATES[fromCurrency.toUpperCase()] || 1.0;
    return new D(amount).times(rate);
}

export type EnrichedTransaction = Transaction & { symbol: string };

export function processPortfolio(transactions: EnrichedTransaction[]): AssetPosition[] {
    const sortedTx = [...transactions].sort((a, b) =>
        new Date(a.executed_at).getTime() - new Date(b.executed_at).getTime()
    );

    const map = new Map<string, { qty: any, totalCost: any }>();

    for (const tx of sortedTx) {
        const symbol = tx.asset_symbol || (tx as any).symbol; // Fallback for safety
        if (!map.has(symbol)) {
            map.set(symbol, { qty: new D(0), totalCost: new D(0) });
        }

        const position = map.get(symbol)!;
        const txQty = new D(tx.quantity);

        // Normalize price to USD for consistent cost basis
        const txPriceInUSD = normalizeToUSD(tx.price_per_unit || 0, tx.currency || 'USD');

        // Handle both 'BUY' type and 'transaction_type' column from DB
        const type = tx.transaction_type || tx.type;

        if (type === 'BUY') {
            const cost = txQty.times(txPriceInUSD);
            position.qty = position.qty.plus(txQty);
            position.totalCost = position.totalCost.plus(cost);
        } else if (type === 'SELL') {
            if (!position.qty.isZero()) {
                const avgCost = position.totalCost.div(position.qty);
                const costRemoved = avgCost.times(txQty);
                position.totalCost = position.totalCost.minus(costRemoved);
            }
            position.qty = position.qty.minus(txQty);
        }
    }

    const results: AssetPosition[] = [];
    map.forEach((pos, symbol) => {
        if (!pos.qty.isZero()) {
            results.push({
                symbol,
                quantity: pos.qty,
                totalCost: pos.totalCost,
                averageCost: pos.totalCost.div(pos.qty)
            });
        }
    });

    return results;
}

export const formatCurrency = (amount: any | number, currency = 'USD') => {
    const num = typeof amount === 'number' ? amount : amount.toNumber();
    const Val = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
    return Val.format(num);
}
