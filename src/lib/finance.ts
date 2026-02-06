import Decimal from 'decimal.js';

// Configuration for high precision
// Casting to any to avoid TS issues with definitions
(Decimal as any).set({ precision: 28, rounding: Decimal.ROUND_HALF_UP });

const D = Decimal;

export type Transaction = {
    id: string;
    portfolio_id: string;
    asset_symbol: string;
    asset_type?: string;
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
    type: string;
    quantity: number;
    averageCost: number;
    totalCost: number;
    currentValue?: number;
    unrealizedPL?: number;
    unrealizedPLPercent?: number;
}

export type AssetPosition = {
    symbol: string;
    type: string;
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
        type: p.type,
        quantity: p.quantity.toNumber(),
        averageCost: p.averageCost.toNumber(),
        totalCost: p.totalCost.toNumber(),
        currentValue: p.currentValue ? p.currentValue.toNumber() : 0,
        unrealizedPL: p.unrealizedPL ? p.unrealizedPL.toNumber() : 0,
        unrealizedPLPercent: p.unrealizedPLPercent ? p.unrealizedPLPercent.toNumber() : 0
    }));
}

export function normalizeToUSD(amount: number | any, fromCurrency: string, rates: Record<string, number>): any {
    const rate = rates[fromCurrency.toUpperCase()] || 1.0;
    return new D(amount).times(rate);
}

export type EnrichedTransaction = Transaction & { symbol?: string };

export function processPortfolio(transactions: EnrichedTransaction[], rates: Record<string, number>): AssetPosition[] {
    const sortedTx = [...transactions].sort((a, b) =>
        new Date(a.executed_at).getTime() - new Date(b.executed_at).getTime()
    );

    const map = new Map<string, { qty: any, totalCost: any, type: string }>();

    for (const tx of sortedTx) {
        const symbol = tx.asset_symbol || (tx as any).symbol;
        if (!map.has(symbol)) {
            map.set(symbol, { qty: new D(0), totalCost: new D(0), type: tx.asset_type || 'STOCK' });
        }

        const position = map.get(symbol)!;
        const txQty = new D(tx.quantity);

        // Update type if needed
        position.type = tx.asset_type || position.type;

        // Use dynamic rates
        const txPriceInUSD = normalizeToUSD(tx.price_per_unit || 0, tx.currency || 'USD', rates);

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
                type: pos.type,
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
