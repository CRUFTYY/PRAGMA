import Decimal from 'decimal.js';

// Configuration for high precision
// Casting to any to avoid TS issues with definitions
(Decimal as any).set({ precision: 28, rounding: Decimal.ROUND_HALF_UP });

const D = Decimal;
type DecimalValue = InstanceType<typeof Decimal>;

export type Transaction = {
    id: string;
    portfolio_id: string;
    asset_symbol: string;
    asset_type?: string;
    type: 'BUY' | 'SELL' | 'DIVIDEND' | 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER_OUT' | 'TRANSFER_IN';
    transaction_type: string; // Prisma/Supabase compatibility
    quantity: number;
    price_per_unit: number;
    currency: string;
    executed_at: string;
    deduct_from_cash?: boolean;
    is_short?: boolean;
    leverage?: number | null;
    liquidation_price?: number | null;
    margin_added?: number | null;
}

// Serialized types for Client Component transport
export type SerializedAssetPosition = {
    symbol: string;
    type: string;
    quantity: number;
    averageCost: number;
    totalCost: number;
    currentValue?: number;
    currentPrice?: number;
    unrealizedPL?: number;
    unrealizedPLPercent?: number;
    realizedPL?: number;
    realizedCost?: number;
    exitPrice?: number;
    isShort?: boolean;
    leverage?: number;
    liquidationPrice?: number;
    /** Margen extra aportado (top-up de colateral) en USD, acumulado para la posición */
    addedMargin?: number;
}

export type AssetPosition = {
    symbol: string;
    type: string;
    quantity: any;
    averageCost: any;
    totalCost: any;
    currentValue?: any;
    currentPrice?: any;
    unrealizedPL?: any;
    unrealizedPLPercent?: any;
    realizedPL?: any;
    realizedCost?: any;
    exitPrice?: DecimalValue;
    isShort?: boolean;
    leverage?: number;
    liquidationPrice?: number;
    addedMargin?: any;
}

export function serializePositions(positions: AssetPosition[]): SerializedAssetPosition[] {
    return positions.map(p => {
        const result: any = {
            symbol: p.symbol,
            type: p.type,
            quantity: p.quantity.toNumber(),
            averageCost: p.averageCost.toNumber(),
            totalCost: p.totalCost.toNumber(),
            currentValue: p.currentValue ? p.currentValue.toNumber() : 0,
            currentPrice: (p as any).currentPrice?.toNumber?.() ?? undefined,
            unrealizedPL: p.unrealizedPL ? p.unrealizedPL.toNumber() : 0,
            unrealizedPLPercent: p.unrealizedPLPercent ? p.unrealizedPLPercent.toNumber() : 0,
            realizedPL: p.realizedPL ? p.realizedPL.toNumber() : 0,
            realizedCost: (p as any).realizedCost?.toNumber?.() ?? undefined,
            exitPrice: p.exitPrice?.toNumber?.() ?? undefined,
            isShort: p.isShort || false,
            leverage: p.leverage || undefined,
            liquidationPrice: p.liquidationPrice || undefined,
            addedMargin: (p as any).addedMargin?.toNumber?.() ?? ((p as any).addedMargin || 0),
        };
        if ((p as any).cashBreakdown) {
            result.cashBreakdown = (p as any).cashBreakdown;
        }
        return result;
    });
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
    const cur = (fromCurrency || 'USD').toUpperCase().trim();
    const val = new D(amount || 0);

    // Standard USD-equivalent stablecoins bypass conversion.
    if (cur === 'USD' || cur === 'USDT' || cur === 'USDC' || cur === 'DAI' || cur === 'UST' || cur === 'BUSD') {
        return val;
    }

    if (!rates) return val;
    
    // Look up rate using multiple keys (case-insensitive for 'blue', 'mep', etc. from exchange.ts)
    const rate = rates[cur] || rates[cur.toLowerCase()];
    if (!rate || rate === 1) return val;

    // Smart Conversion: Handles both multipliers (USD per Unit) and divisors (Units per USD)
    if (rate > 10) return val.div(rate);
    return val.times(rate);
}

export type EnrichedTransaction = Transaction & { symbol?: string };

export function processPortfolio(transactions: EnrichedTransaction[], rates: Record<string, number>): AssetPosition[] {
    const sortedTx = [...transactions].sort((a, b) =>
        new Date(a.executed_at).getTime() - new Date(b.executed_at).getTime()
    );

    const map = new Map<string, { qty: any, totalCost: any, type: string, isShort?: boolean, leverage?: number, liquidationPrice?: number, addedMargin?: any }>();

    // Initialize CASH position
    map.set('CASH', { qty: new D(0), totalCost: new D(0), type: 'FIAT' });

    // Track individual currency contributions to CASH for breakdown display
    const cashBreakdown = new Map<string, { qty: any, label: string }>();

    for (const tx of sortedTx) {
        const symbol = (tx.asset_symbol || (tx as any).symbol || '').toUpperCase().trim();
        if (!symbol) continue;

        // UNIFIED LIQUIDITY: Treat all stablecoins/USD variants as physical CASH for accounting.
        // This ensures buying power is pooled and ROI calculations are correct.
        const STABLECOINS = ['USD', 'USDT', 'USDC', 'DAI', 'BUSD', 'UST'];
        const isLiquid = symbol === 'CASH' || STABLECOINS.includes(symbol) || tx.asset_type === 'FIAT';

        const targetSymbol = isLiquid ? 'CASH' : symbol;
        const targetType = isLiquid ? 'FIAT' : (tx.asset_type?.toUpperCase() || 'STOCK');

        if (!map.has(targetSymbol)) {
            map.set(targetSymbol, { 
                qty: new D(0), 
                totalCost: new D(0), 
                type: targetType
            });
        }

        const position = map.get(targetSymbol)!;
        const txQty = new D(tx.quantity);
        const txPriceInUSD = normalizeToUSD(tx.price_per_unit || 0, tx.currency || 'USD', rates);
        const txValueUSD = txQty.times(txPriceInUSD);
        const type = (tx.transaction_type || tx.type || '').toUpperCase();

        // CASH Position (The only source of buying power)
        const cashPosition = map.get('CASH')!;

        const isShortTx = !!(tx as any).is_short
        const txLeverage = (tx as any).leverage ? Number((tx as any).leverage) : undefined
        const txLiqPrice = (tx as any).liquidation_price ? Number((tx as any).liquidation_price) : undefined

        // === APORTE DE MARGEN (top-up de colateral) ===
        // Engrosa el margen/equity de una posición apalancada y descuenta el monto de
        // la liquidez. No altera el tamaño (qty/notional) ni el apalancamiento nominal.
        // Se procesa antes del switch de tipo y corta el flujo con `continue`.
        const marginAdded = (tx as any).margin_added != null ? new D((tx as any).margin_added) : null;
        if (marginAdded && !marginAdded.isZero() && !isLiquid) {
            const mUSD = normalizeToUSD(marginAdded, tx.currency || 'USD', rates);
            position.addedMargin = (position.addedMargin || new D(0)).plus(mUSD);
            if (txLiqPrice) position.liquidationPrice = txLiqPrice;

            // Descontar el margen aportado de la liquidez (misma moneda nativa)
            cashPosition.qty = cashPosition.qty.minus(mUSD);
            cashPosition.totalCost = cashPosition.totalCost.minus(mUSD);
            const bkKey = (tx.currency || 'USD').toUpperCase() === 'CASH' ? 'USD' : (tx.currency || 'USD').toUpperCase();
            if (!cashBreakdown.has(bkKey)) cashBreakdown.set(bkKey, { qty: new D(0), label: bkKey });
            cashBreakdown.get(bkKey)!.qty = cashBreakdown.get(bkKey)!.qty.minus(marginAdded);

            // Auto-balance si la liquidez quedó negativa (consistente con el resto del loop)
            if (cashPosition.qty.isNegative()) {
                const deficit = cashPosition.qty.abs();
                cashPosition.qty = new D(0);
                cashPosition.totalCost = cashPosition.totalCost.plus(deficit);
            }
            continue;
        }

        if (type === 'BUY') {
            if (isLiquid) {
                // Buying a fiat/stablecoin: add received currency to cash breakdown
                const normalizedQty = normalizeToUSD(txQty, tx.currency || 'USD', rates);
                cashPosition.qty = cashPosition.qty.plus(normalizedQty);
                cashPosition.totalCost = cashPosition.totalCost.plus(normalizedQty);

                const bkKey = symbol === 'CASH' ? 'USD' : symbol;
                if (!cashBreakdown.has(bkKey)) {
                    cashBreakdown.set(bkKey, { qty: new D(0), label: bkKey });
                }
                cashBreakdown.get(bkKey)!.qty = cashBreakdown.get(bkKey)!.qty.plus(txQty);

                // Currency exchange: deduct source currency when the payment currency differs
                // from the asset being received (e.g. buying USDT with USD: currency='USD', symbol='USDT').
                // The form must save currency as the SOURCE currency for this to fire.
                const paymentCurrency = (tx.currency || 'USD').toUpperCase();
                const isCurrencyExchange = tx.deduct_from_cash !== false
                    && txValueUSD.gt(0)
                    && paymentCurrency !== symbol
                    && paymentCurrency !== 'CASH';
                if (isCurrencyExchange) {
                    cashPosition.qty = cashPosition.qty.minus(txValueUSD);
                    cashPosition.totalCost = cashPosition.totalCost.minus(txValueUSD);
                    const costKey = paymentCurrency === 'USD' ? 'USD' : paymentCurrency;
                    if (!cashBreakdown.has(costKey)) cashBreakdown.set(costKey, { qty: new D(0), label: costKey });
                    const costQty = paymentCurrency === 'USD' ? txValueUSD : normalizeToUSD(txValueUSD, 'USD', rates);
                    cashBreakdown.get(costKey)!.qty = cashBreakdown.get(costKey)!.qty.minus(costQty);
                }
            } else if (isShortTx) {
                // Opening a short position
                position.qty = position.qty.minus(txQty);
                position.totalCost = position.totalCost.minus(txValueUSD);
                position.isShort = true;
                if (txLeverage) position.leverage = txLeverage;
                if (txLiqPrice) position.liquidationPrice = txLiqPrice;

                // Para margin/futures (apalancado o crypto): se debita el margen de la liquidez.
                // Para short clásico de acciones sin leverage: se acreditan los proceeds.
                const isClassicShort = !txLeverage || txLeverage <= 1;
                if (isClassicShort) {
                    // Stock short: recibís el nocional al vender las acciones prestadas
                    cashPosition.qty = cashPosition.qty.plus(txValueUSD);
                    cashPosition.totalCost = cashPosition.totalCost.plus(txValueUSD);
                    if (!cashBreakdown.has('USD')) cashBreakdown.set('USD', { qty: new D(0), label: 'USD' });
                    cashBreakdown.get('USD')!.qty = cashBreakdown.get('USD')!.qty.plus(txValueUSD);
                } else {
                    // Margin/Futures short: solo se debita el margen (nocional / leverage)
                    const margin = txValueUSD.div(txLeverage);
                    cashPosition.qty = cashPosition.qty.minus(margin);
                    cashPosition.totalCost = cashPosition.totalCost.minus(margin);
                    if (!cashBreakdown.has('USD')) cashBreakdown.set('USD', { qty: new D(0), label: 'USD' });
                    cashBreakdown.get('USD')!.qty = cashBreakdown.get('USD')!.qty.minus(margin);
                }
            } else {
                position.qty = position.qty.plus(txQty);
                position.totalCost = position.totalCost.plus(txValueUSD);
                if (txLeverage) position.leverage = txLeverage;
                if (txLiqPrice) position.liquidationPrice = txLiqPrice;

                if (tx.deduct_from_cash !== false) {
                    // Long apalancado: solo se debita el margen (nocional / leverage)
                    const cashDeduction = txLeverage && txLeverage > 1
                        ? txValueUSD.div(txLeverage)
                        : txValueUSD;
                    cashPosition.qty = cashPosition.qty.minus(cashDeduction);
                    cashPosition.totalCost = cashPosition.totalCost.minus(cashDeduction);

                    if (!cashBreakdown.has('USD')) {
                        cashBreakdown.set('USD', { qty: new D(0), label: 'USD' });
                    }
                    cashBreakdown.get('USD')!.qty = cashBreakdown.get('USD')!.qty.minus(cashDeduction);
                }
            }
        } else if (type === 'SELL') {
            if (isLiquid) {
                const normalizedQty = normalizeToUSD(txQty, tx.currency || 'USD', rates);
                cashPosition.qty = cashPosition.qty.minus(normalizedQty);
                cashPosition.totalCost = cashPosition.totalCost.minus(normalizedQty);

                const bkKey = symbol === 'CASH' ? 'USD' : symbol;
                if (!cashBreakdown.has(bkKey)) {
                    cashBreakdown.set(bkKey, { qty: new D(0), label: bkKey });
                }
                cashBreakdown.get(bkKey)!.qty = cashBreakdown.get(bkKey)!.qty.minus(txQty);
            } else if (isShortTx || (position.isShort && position.qty.isNegative())) {
                // Closing (covering) a short: buy back shares
                // avgCost = totalCost / qty  (both negative → positive avg cost)
                let costOfSharesCovered = new D(0);
                if (!position.qty.isZero()) {
                    const avgCost = position.totalCost.div(position.qty); // negative/negative = positive
                    costOfSharesCovered = avgCost.times(txQty); // positive
                    position.totalCost = position.totalCost.plus(costOfSharesCovered); // less negative
                }
                position.qty = position.qty.plus(txQty); // less negative or zero

                // Cash effect depends on whether the short was leveraged
                const closeLeverage = position.leverage ? new D(position.leverage) : undefined;
                if (closeLeverage && closeLeverage.gt(1)) {
                    // Leveraged short close: return margin + PnL to cash
                    // openNocional = avgCost × qty (at open price), closeNocional = txValueUSD (at close price)
                    const pnl = costOfSharesCovered.minus(txValueUSD); // positive when price fell
                    const marginReturned = costOfSharesCovered.div(closeLeverage);
                    const netReturn = marginReturned.plus(pnl);
                    cashPosition.qty = cashPosition.qty.plus(netReturn);
                    cashPosition.totalCost = cashPosition.totalCost.plus(netReturn);
                    if (!cashBreakdown.has('USD')) cashBreakdown.set('USD', { qty: new D(0), label: 'USD' });
                    cashBreakdown.get('USD')!.qty = cashBreakdown.get('USD')!.qty.plus(netReturn);
                } else {
                    // Classic (non-leveraged) short close: pay full buy-back price
                    cashPosition.qty = cashPosition.qty.minus(txValueUSD);
                    cashPosition.totalCost = cashPosition.totalCost.minus(costOfSharesCovered);
                    if (!cashBreakdown.has('USD')) cashBreakdown.set('USD', { qty: new D(0), label: 'USD' });
                    cashBreakdown.get('USD')!.qty = cashBreakdown.get('USD')!.qty.minus(txValueUSD);
                }
            } else {
                // Regular long sell
                let costOfSharesSold = new D(0);
                if (!position.qty.isZero()) {
                    const avgCost = position.totalCost.div(position.qty);
                    costOfSharesSold = avgCost.times(txQty);
                    position.totalCost = position.totalCost.minus(costOfSharesSold);
                }

                position.qty = position.qty.minus(txQty);

                cashPosition.qty = cashPosition.qty.plus(txValueUSD);
                cashPosition.totalCost = cashPosition.totalCost.plus(costOfSharesSold);

                if (!cashBreakdown.has('USD')) {
                    cashBreakdown.set('USD', { qty: new D(0), label: 'USD' });
                }
                cashBreakdown.get('USD')!.qty = cashBreakdown.get('USD')!.qty.plus(txValueUSD);
            }
        } else if (type === 'DEPOSIT') {
            const val = normalizeToUSD(tx.quantity, tx.currency || 'USD', rates);
            cashPosition.qty = cashPosition.qty.plus(val);
            cashPosition.totalCost = cashPosition.totalCost.plus(val);

            // Track deposit in breakdown
            const depositCur = (tx.currency || 'USD').toUpperCase();
            const bkKey = depositCur === 'CASH' ? 'USD' : depositCur;
            if (!cashBreakdown.has(bkKey)) {
                cashBreakdown.set(bkKey, { qty: new D(0), label: bkKey });
            }
            cashBreakdown.get(bkKey)!.qty = cashBreakdown.get(bkKey)!.qty.plus(txQty);

        } else if (type === 'WITHDRAWAL') {
            const val = normalizeToUSD(tx.quantity, tx.currency || 'USD', rates);
            cashPosition.qty = cashPosition.qty.minus(val);
            cashPosition.totalCost = cashPosition.totalCost.minus(val);

            // Track withdrawal in breakdown
            const withdrawCur = (tx.currency || 'USD').toUpperCase();
            const bkKey = withdrawCur === 'CASH' ? 'USD' : withdrawCur;
            if (!cashBreakdown.has(bkKey)) {
                cashBreakdown.set(bkKey, { qty: new D(0), label: bkKey });
            }
            cashBreakdown.get(bkKey)!.qty = cashBreakdown.get(bkKey)!.qty.minus(txQty);
        } else if (type === 'TRANSFER_OUT') {
            if (isLiquid) {
                const val = normalizeToUSD(txQty, tx.currency || 'USD', rates);
                cashPosition.qty = cashPosition.qty.minus(val);
                cashPosition.totalCost = cashPosition.totalCost.minus(val);
                const bkKey = symbol === 'CASH' ? 'USD' : symbol;
                if (!cashBreakdown.has(bkKey)) cashBreakdown.set(bkKey, { qty: new D(0), label: bkKey });
                cashBreakdown.get(bkKey)!.qty = cashBreakdown.get(bkKey)!.qty.minus(txQty);
            } else {
                if (!position.qty.isZero()) {
                    const avgCost = position.totalCost.div(position.qty);
                    position.totalCost = position.totalCost.minus(avgCost.times(txQty));
                }
                position.qty = position.qty.minus(txQty);
            }
        } else if (type === 'TRANSFER_IN') {
            if (isLiquid) {
                const val = normalizeToUSD(txQty, tx.currency || 'USD', rates);
                cashPosition.qty = cashPosition.qty.plus(val);
                cashPosition.totalCost = cashPosition.totalCost.plus(val);
                const bkKey = symbol === 'CASH' ? 'USD' : symbol;
                if (!cashBreakdown.has(bkKey)) cashBreakdown.set(bkKey, { qty: new D(0), label: bkKey });
                cashBreakdown.get(bkKey)!.qty = cashBreakdown.get(bkKey)!.qty.plus(txQty);
            } else {
                position.qty = position.qty.plus(txQty);
                position.totalCost = position.totalCost.plus(txValueUSD);
            }
        } else if (type === 'DIVIDEND') {
            const val = (tx.price_per_unit && tx.price_per_unit > 0) ? txValueUSD : normalizeToUSD(tx.quantity, tx.currency || 'USD', rates);
            cashPosition.qty = cashPosition.qty.plus(val);
        } else if (type === 'ADJUSTMENT') {
            const val = (tx.price_per_unit && tx.price_per_unit > 0) ? txValueUSD : normalizeToUSD(txQty, tx.currency || 'USD', rates);
            // If deduct_from_cash is TRUE for an ADJUSTMENT, it means the user WANTS to sum it to balance.
            // If FALSE (default), it's just ROI memory.
            if (tx.deduct_from_cash) {
                cashPosition.qty = cashPosition.qty.plus(val);

                // Track adjustment in breakdown  
                const adjCur = (tx.currency || 'USD').toUpperCase();
                const bkKey = adjCur === 'CASH' ? 'USD' : adjCur;
                if (!cashBreakdown.has(bkKey)) {
                    cashBreakdown.set(bkKey, { qty: new D(0), label: bkKey });
                }
                cashBreakdown.get(bkKey)!.qty = cashBreakdown.get(bkKey)!.qty.plus(txQty);
            } else {
                // Historical Memory: Add to a special hidden symbol that won't show in lists
                const histSymbol = '_HIST_PROFIT_';
                if (!map.has(histSymbol)) {
                    map.set(histSymbol, {
                        type: 'FIAT',
                        qty: new D(0),
                        totalCost: new D(0)
                    });
                }
                const histPos = map.get(histSymbol)!;
                histPos.qty = histPos.qty.plus(val);
            }
        }

        // Continuous Auto-Balancing:
        // If an operation (BUY/WITHDRAWAL) made cash negative, we assume an implicit deposit.
        // This ensures sales always add to a non-negative base.
        if (cashPosition.qty.isNegative()) {
            const deficit = cashPosition.qty.abs();
            cashPosition.qty = new D(0);
            cashPosition.totalCost = cashPosition.totalCost.plus(deficit);
        }
    }

    const results: AssetPosition[] = [];

    // Build the cashBreakdown serialized array
    const breakdownArr: { symbol: string, quantity: number }[] = [];
    cashBreakdown.forEach((bk, key) => {
        if (!bk.qty.isZero()) {
            breakdownArr.push({ symbol: key, quantity: bk.qty.toNumber() });
        }
    });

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

            const posResult: any = {
                symbol,
                type: pos.type,
                quantity: safeQty,
                totalCost: pos.totalCost,
                averageCost: safeAvgCost,
                isShort: pos.isShort || false,
                leverage: pos.leverage || undefined,
                liquidationPrice: pos.liquidationPrice || undefined,
                addedMargin: pos.addedMargin || undefined,
            };

            // Attach breakdown to CASH position
            if (symbol === 'CASH') {
                posResult.cashBreakdown = breakdownArr;
            }

            results.push(posResult);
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

/** Formatea un precio con decimales dinámicos:
 *  >= 1      → 2 dec  ($1.24)
 *  0.01–1    → 4 dec  ($0.2433)
 *  < 0.01    → 6 dec  ($0.000012)
 */
export const formatPrice = (amount: any | number, currency = 'USD') => {
    const num = typeof amount === 'number' ? amount : Number(amount);
    const abs = Math.abs(num);
    const decimals = abs < 0.01 ? 6 : abs < 1 ? 4 : 2;
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    }).format(num);
}

export function processAllPositions(transactions: EnrichedTransaction[], rates: Record<string, number>): AssetPosition[] {
    const sortedTx = [...transactions].sort((a, b) =>
        new Date(a.executed_at).getTime() - new Date(b.executed_at).getTime()
    );

    const map = new Map<string, { qty: any, totalCost: any, type: string, realizedPL: any, realizedCost: any, closedQty: DecimalValue, closedEntryValue: DecimalValue, closedExitValue: DecimalValue, lastClosedIsShort: boolean, isShort: boolean, leverage?: number, liquidationPrice?: number, addedMargin?: any }>();

    for (const tx of sortedTx) {
        const type = tx.transaction_type || tx.type;
        // Las filas de aporte de margen viajan con transaction_type 'DEPOSIT' como placeholder
        // de enum; no deben ser descartadas por el skip de movimientos de liquidez, ya que su
        // colateral debe acumularse en la posición (intercepción de margin_added más abajo).
        const isMarginTopUp = (tx as any).margin_added != null && Number((tx as any).margin_added) !== 0;
        if (!isMarginTopUp && (type === 'DEPOSIT' || type === 'WITHDRAWAL' || type === 'TRANSFER_OUT' || type === 'TRANSFER_IN')) continue;

        const symbol = (tx.asset_symbol || (tx as any).symbol || '').toUpperCase().trim();
        if (!symbol) continue;

        const STABLECOINS = ['USD', 'USDT', 'USDC', 'DAI', 'BUSD', 'UST'];
        const isLiquid = symbol === 'CASH' || STABLECOINS.includes(symbol) || tx.asset_type === 'FIAT';
        const targetType = isLiquid ? 'FIAT' : (tx.asset_type?.toUpperCase() || 'STOCK');

        if (!map.has(symbol)) {
            map.set(symbol, { qty: new D(0), totalCost: new D(0), type: targetType, realizedPL: new D(0), realizedCost: new D(0), closedQty: new D(0), closedEntryValue: new D(0), closedExitValue: new D(0), lastClosedIsShort: false, isShort: false });
        }

        const position = map.get(symbol)!;
        const txQty = new D(tx.quantity);

        position.type = targetType;
        const txPriceInUSD = normalizeToUSD(tx.price_per_unit || 0, tx.currency || 'USD', rates);
        const txValueUSD = txQty.times(txPriceInUSD);

        // Aporte de margen: acumula colateral extra para la posición (base del ROI).
        const marginAdded = (tx as any).margin_added != null ? new D((tx as any).margin_added) : null;
        if (marginAdded && !marginAdded.isZero() && !isLiquid) {
            const mUSD = normalizeToUSD(marginAdded, tx.currency || 'USD', rates);
            position.addedMargin = (position.addedMargin || new D(0)).plus(mUSD);
            const liq = (tx as any).liquidation_price ? Number((tx as any).liquidation_price) : undefined;
            if (liq) position.liquidationPrice = liq;
            continue;
        }

        if (type === 'BUY') {
            if ((tx as any).is_short) {
                position.isShort = true;
                position.qty = position.qty.minus(txQty);
                position.totalCost = position.totalCost.minus(txValueUSD);
            } else {
                position.qty = position.qty.plus(txQty);
                position.totalCost = position.totalCost.plus(txValueUSD);
            }
            if ((tx as any).leverage) position.leverage = Number((tx as any).leverage);
        } else if (type === 'SELL') {
            const isClosingShort = !!(tx as any).is_short || position.isShort;
            let avgCost = new D(0);
            if (!position.qty.isZero()) {
                avgCost = position.totalCost.div(position.qty);
            }
            const costRemoved = avgCost.times(txQty);
            
            if (isClosingShort || (position.isShort && position.qty.isNegative())) {
                position.totalCost = position.totalCost.plus(costRemoved);
                position.qty = position.qty.plus(txQty);
            } else {
                position.totalCost = position.totalCost.minus(costRemoved);
                position.qty = position.qty.minus(txQty);
            }
            
            if (position.qty.isZero()) position.isShort = false;

            // Track cumulative cost basis and weighted entry/exit metrics of realized portions
            const absTxQty = txQty.abs();
            position.closedQty = position.closedQty.plus(absTxQty);
            position.closedEntryValue = position.closedEntryValue.plus(costRemoved.abs());
            position.closedExitValue = position.closedExitValue.plus(txValueUSD.abs());
            position.lastClosedIsShort = isClosingShort;
            position.realizedCost = position.realizedCost.plus(costRemoved.abs());

            // SHORT profits when close price < open price (sign is flipped vs long)
            const pl = isClosingShort
                ? avgCost.minus(txPriceInUSD).times(txQty)
                : txPriceInUSD.minus(avgCost).times(txQty);
            position.realizedPL = position.realizedPL.plus(pl);
        } else if (type === 'DIVIDEND') {
            const dividendValueUSD = (tx.price_per_unit && tx.price_per_unit > 0) 
                 ? txValueUSD 
                 : normalizeToUSD(tx.quantity, tx.currency || 'USD', rates);
            position.realizedPL = position.realizedPL.plus(dividendValueUSD);
        } else if (type === 'ADJUSTMENT') {
            const adjustmentValueUSD = (tx.price_per_unit && tx.price_per_unit > 0) ? txValueUSD : normalizeToUSD(txQty, tx.currency || 'USD', rates);
            // Include adjustments in analytics so they contribute to ROI and cost basis
            if (tx.deduct_from_cash) {
                // If it adds to balance, treat it like a buy of value
                position.qty = position.qty.plus(txQty);
                position.totalCost = position.totalCost.plus(adjustmentValueUSD);
            } else {
                // Just adds profit memory
                position.realizedPL = position.realizedPL.plus(adjustmentValueUSD);
            }
        }
    }

    const results: AssetPosition[] = [];

    map.forEach((pos, symbol) => {
        if (symbol === 'CASH') return;
        
        const safeQty = pos.qty;
        let safeAvgCost = new D(0);
        let safeExitPrice: DecimalValue | undefined = undefined;
        const isClosedWithHistory = safeQty.isZero() && pos.closedQty.gt(0);

        if (!safeQty.isZero()) {
            safeAvgCost = pos.totalCost.div(safeQty);
        } else if (isClosedWithHistory) {
            safeAvgCost = pos.closedEntryValue.div(pos.closedQty);
            safeExitPrice = pos.closedExitValue.div(pos.closedQty);
            if (!safeExitPrice.isFinite()) {
                safeExitPrice = new D(0);
            }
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
            realizedPL: pos.realizedPL,
            realizedCost: pos.realizedCost,
            ...(safeExitPrice !== undefined ? { exitPrice: safeExitPrice } : {}),
            isShort: isClosedWithHistory ? pos.lastClosedIsShort : pos.isShort,
            leverage: pos.leverage,
            liquidationPrice: pos.liquidationPrice,
            addedMargin: pos.addedMargin || undefined,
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
