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
    realizedPL?: number;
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
    realizedPL?: any;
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
        unrealizedPLPercent: p.unrealizedPLPercent ? p.unrealizedPLPercent.toNumber() : 0,
        realizedPL: p.realizedPL ? p.realizedPL.toNumber() : 0
    }));
}

// ... imports
import { fetchBenchmarkHistory } from './benchmark'

export async function getPortfolioHistory(positions: SerializedAssetPosition[]) {
    // 1. Get history for each asset (top 5 by value to save API/Complexity)
    const topAssets = [...positions].sort((a, b) => b.totalCost - a.totalCost).slice(0, 5)

    // Fetch histories in parallel
    const histories = await Promise.all(
        topAssets.map(p => fetchBenchmarkHistory(p.symbol))
    )

    // Also fetch SPY and BTC for comparison
    const [spy, btc] = await Promise.all([
        fetchBenchmarkHistory('SPY'),
        fetchBenchmarkHistory('BINANCE:BTCUSDT')
    ])

    return {
        portfolio: histories,
        benchmarks: { spy, btc }
    }
}

export function normalizeToUSD(amount: number | any, fromCurrency: string, rates: Record<string, number>): any {
    if (!rates) {
        console.error('Rates is undefined in normalizeToUSD')
        return new D(amount);
    }
    const rate = rates[fromCurrency.toUpperCase()] || 1.0;
    return new D(amount || 0).times(rate);
}

export type EnrichedTransaction = Transaction & { symbol?: string };

export function processPortfolio(transactions: EnrichedTransaction[], rates: Record<string, number>): AssetPosition[] {
    const sortedTx = [...transactions].sort((a, b) =>
        new Date(a.executed_at).getTime() - new Date(b.executed_at).getTime()
    );

    const map = new Map<string, { qty: any, totalCost: any, type: string }>();

    // Initialize CASH position
    map.set('CASH', { qty: new D(0), totalCost: new D(0), type: 'FIAT' });

    for (const tx of sortedTx) {
        const symbol = (tx.asset_symbol || (tx as any).symbol || '').toUpperCase();
        if (!symbol) continue;

        if (!map.has(symbol)) {
            // Treat stablecoins as FIAT for liquidity tracking
            const isStable = ['USDT', 'USDC', 'DAI', 'BUSD', 'UST'].includes(symbol);
            map.set(symbol, { 
                qty: new D(0), 
                totalCost: new D(0), 
                type: isStable ? 'FIAT' : (tx.asset_type?.toUpperCase() || 'STOCK') 
            });
        }

        const position = map.get(symbol)!;
        const cashPosition = map.get('CASH')!; // Always exists
        const txQty = new D(tx.quantity);

        // Update type if needed (normalize to upper)
        const currentTxType = tx.asset_type?.toUpperCase() || position.type;
        position.type = currentTxType;

        // Use dynamic rates
        const txPriceInUSD = normalizeToUSD(tx.price_per_unit || 0, tx.currency || 'USD', rates);

        // Normalize Transaction Value to USD for Cash movements
        // If I buy AAPL for 100 USD, I spent 100 USD.
        // If I buy AAPL for 1000 ARS, I spent (1000/Rate) USD.
        // The `txPriceInUSD` is unit price. Total value = qty * price.
        const txValueUSD = txQty.times(txPriceInUSD);

        const type = tx.transaction_type || tx.type;

        if (type === 'BUY') {
            const cost = txValueUSD;
            position.qty = position.qty.plus(txQty);
            position.totalCost = position.totalCost.plus(cost);

            // Deduct from CASH
            cashPosition.qty = cashPosition.qty.minus(cost);
            cashPosition.totalCost = cashPosition.totalCost.minus(cost); // REDUCE COST BASIS OF CASH

            // Logic:
            // If I have $100 Cash (Cost $100) and Buy $100 Stock.
            // Cash Qty -> 0. Cash Cost -> 0.
            // Stock Qty -> 1. Stock Cost -> 100.
            // Total Portfolio Cost = 100. Correct.
        } else if (type === 'SELL') {
            if (!position.qty.isZero()) {
                const avgCost = position.totalCost.div(position.qty);
                const costRemoved = avgCost.times(txQty);
                position.totalCost = position.totalCost.minus(costRemoved);
            }
            position.qty = position.qty.minus(txQty);

            // Route proceeds: Crypto -> USDT, everything else -> CASH
            // Normalizing position.type to ensure routing works regardless of DB casing
            const liqSymbol = position.type.toUpperCase() === 'CRYPTO' ? 'USDT' : 'CASH';
            if (!map.has(liqSymbol)) {
                map.set(liqSymbol, { qty: new D(0), totalCost: new D(0), type: 'FIAT' });
            }
            const liqPos = map.get(liqSymbol)!;

            // Add to Liquid Position (Realized Value)
            liqPos.qty = liqPos.qty.plus(txValueUSD);
            
            // The cost basis of the liquidity should only increase by the cost basis of the shares sold.
            // This ensures profit stays as Unrealized PNL in the Liquid position.
            if (!position.qty.isZero() || txQty.gt(0)) {
                const avgCost = position.totalCost.div(position.qty.isZero() ? txQty : position.qty);
                const costRemoved = avgCost.times(txQty);
                liqPos.totalCost = liqPos.totalCost.plus(costRemoved);
            }
        } else if (type === 'DEPOSIT') {
            // Add to CASH
            // Quantity for Deposit is usually the amount of money
            // We assume 'quantity' is the amount in 'currency'
            const depositValueUSD = normalizeToUSD(tx.quantity, tx.currency || 'USD', rates);
            cashPosition.qty = cashPosition.qty.plus(depositValueUSD);
            cashPosition.totalCost = cashPosition.totalCost.plus(depositValueUSD); // Track Total Deposited
        } else if (type === 'WITHDRAWAL') {
            const withdrawValueUSD = normalizeToUSD(tx.quantity, tx.currency || 'USD', rates);
            cashPosition.qty = cashPosition.qty.minus(withdrawValueUSD);
            cashPosition.totalCost = cashPosition.totalCost.minus(withdrawValueUSD); // Reduce Total Deposited
        } else if (type === 'DIVIDEND') {
            // Dividends add cash to the portfolio. 
            // If price_per_unit is provided and > 0, use txValueUSD. Else assume quantity is the total cash amount.
            const dividendValueUSD = (tx.price_per_unit && tx.price_per_unit > 0) 
                 ? txValueUSD 
                 : normalizeToUSD(tx.quantity, tx.currency || 'USD', rates);
            
            cashPosition.qty = cashPosition.qty.plus(dividendValueUSD);
            // We DO NOT add to cashPosition.totalCost because dividends are generated internally, 
            // not external capital injected by the user. Decreasing cost or untouched cost is correct.
        }
    }

    const results: AssetPosition[] = [];

    // Auto-Balancing Logic:
    // If Cash goes below zero at any point (e.g. buying without depositing), we assume implicit funding.
    // Calculate the lowest point of cash balance.
    // Note: This simple check on final balance isn't enough for full history replay, 
    // but here we just check final state for display.
    // If current Cash < 0, we add an adjustment.

    const finalCash = map.get('CASH')!;
    if (finalCash.qty.isNegative()) {
        const deficit = finalCash.qty.abs();
        // Assume this deficit was funded by an external deposit at cost basis 1:1
        // We add it to Total Cost (Deposited Capital) so ROI calculations are correct.
        // And we zero out the Cash balance (or just add the deficit to make it 0).

        finalCash.totalCost = finalCash.totalCost.plus(deficit);
        finalCash.qty = finalCash.qty.plus(deficit);

        // This effectively treats "Buying power used" as "Deposited".
    }

    map.forEach((pos, symbol) => {
        // Include CASH if not zero, or if it has history (to show available liquidity)
        if (!pos.qty.isZero() || symbol === 'CASH') {
            const safeQty = pos.qty;
            // Avoid division by zero
            let safeAvgCost = new D(0);
            if (!safeQty.isZero()) {
                safeAvgCost = pos.totalCost.div(safeQty);
            }

            // If AvgCost is NaN or Infinity (from bad data), fallback to 0
            if (!safeAvgCost.isFinite()) {
                safeAvgCost = new D(0);
            }

            results.push({
                symbol,
                type: pos.type,
                quantity: safeQty,
                totalCost: pos.totalCost,
                averageCost: safeAvgCost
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

export function processAllPositions(transactions: EnrichedTransaction[], rates: Record<string, number>): AssetPosition[] {
    const sortedTx = [...transactions].sort((a, b) =>
        new Date(a.executed_at).getTime() - new Date(b.executed_at).getTime()
    );

    const map = new Map<string, { qty: any, totalCost: any, type: string, realizedPL: any }>();

    for (const tx of sortedTx) {
        const type = tx.transaction_type || tx.type;
        if (type === 'DEPOSIT' || type === 'WITHDRAWAL') continue;

        const symbol = tx.asset_symbol || (tx as any).symbol;
        if (!map.has(symbol)) {
            map.set(symbol, { qty: new D(0), totalCost: new D(0), type: tx.asset_type || 'STOCK', realizedPL: new D(0) });
        }

        const position = map.get(symbol)!;
        const txQty = new D(tx.quantity);
        
        position.type = tx.asset_type || position.type;
        const txPriceInUSD = normalizeToUSD(tx.price_per_unit || 0, tx.currency || 'USD', rates);
        const txValueUSD = txQty.times(txPriceInUSD);

        if (type === 'BUY') {
            position.qty = position.qty.plus(txQty);
            position.totalCost = position.totalCost.plus(txValueUSD);
        } else if (type === 'SELL') {
            let avgCost = new D(0);
            if (!position.qty.isZero()) {
                avgCost = position.totalCost.div(position.qty);
            }
            const costRemoved = avgCost.times(txQty);
            position.totalCost = position.totalCost.minus(costRemoved);
            position.qty = position.qty.minus(txQty);
            
            const pl = txPriceInUSD.minus(avgCost).times(txQty);
            position.realizedPL = position.realizedPL.plus(pl);
        } else if (type === 'DIVIDEND') {
            const dividendValueUSD = (tx.price_per_unit && tx.price_per_unit > 0) 
                 ? txValueUSD 
                 : normalizeToUSD(tx.quantity, tx.currency || 'USD', rates);
            position.realizedPL = position.realizedPL.plus(dividendValueUSD);
        }
    }

    const results: AssetPosition[] = [];

    map.forEach((pos, symbol) => {
        if (symbol === 'CASH') return;
        
        const safeQty = pos.qty;
        let safeAvgCost = new D(0);
        if (!safeQty.isZero()) {
            safeAvgCost = pos.totalCost.div(safeQty);
        }
        if (!safeAvgCost.isFinite()) {
            safeAvgCost = new D(0);
        }

        results.push({
            symbol,
            type: pos.type,
            quantity: safeQty,
            totalCost: pos.totalCost,
            averageCost: safeAvgCost,
            realizedPL: pos.realizedPL
        });
    });

    return results;
}

export function formatCompactNumber(number: number): string {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        notation: 'compact',
        maximumFractionDigits: 2
    }).format(number);
}
