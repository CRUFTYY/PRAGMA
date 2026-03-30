import { useMemo } from 'react'
import Decimal from 'decimal.js'
import { SerializedAssetPosition, processPortfolio, serializePositions } from '@/lib/finance'

interface UsePortfolioMetricsProps {
    transactions: any[]
    exchangeRates: Record<string, number>
    prices: Record<string, number>
    dolarRates: Record<string, any>
    currency: 'USD' | 'ARS'
    simActive: boolean
    adjustments: Record<string, number>
}

export function usePortfolioMetrics({
    transactions,
    exchangeRates,
    prices,
    dolarRates,
    currency,
    simActive,
    adjustments
}: UsePortfolioMetricsProps) {
    
    // 1. Process Raw Transactions into Positions
    const currentPositions = useMemo(() => {
        const processed = processPortfolio(transactions, exchangeRates)
        return serializePositions(processed)
    }, [transactions, exchangeRates])

    // 2. Calculate Metrics (Net Worth, ROI, etc.)
    const metrics = useMemo(() => {
        let nwUSD = new Decimal(0)
        let tcUSD = new Decimal(0)
        let nwARS = new Decimal(0)
        let tcARS = new Decimal(0)

        // Helper for rate access inside loop
        // Regla de conversión: Stablecoins → dólar cripto, todo lo demás → dólar MEP
        const STABLECOIN_SYMBOLS = ['USD', 'USDT', 'USDC', 'DAI', 'BUSD', 'UST', 'CASH'];
        const mepRate = dolarRates?.bolsa?.venta || dolarRates?.contadoconliqui?.venta || 1250;
        const criptoRate = dolarRates?.cripto?.venta || 1300;

        const getRateRaw = (type: string, symbol?: string) => {
            const sym = (symbol || '').toUpperCase();
            // Solo stablecoins usan dólar cripto
            if (STABLECOIN_SYMBOLS.includes(sym)) return criptoRate;
            // Todo lo demás (acciones, cripto, bonos, FIAT genérico) → dólar MEP
            return mepRate;
        }

        const usdOverride = simActive && adjustments['USD_RATE'] > 0 ? adjustments['USD_RATE'] : null
        const inflationMult = simActive ? 1 + (adjustments['INFLATION'] || 0) / 100 : 1

        const STABLECOINS = ['USD', 'USDT', 'USDC', 'DAI', 'BUSD', 'UST'];
        
        const liquidGroup = {
            symbol: 'Liquidez',
            type: 'FIAT',
            quantity: 0,
            averageCost: 1,
            totalCost: 0,
            currentPrice: 1,
            currentValue: 0,
            currentValueARS: 0,
            unrealizedPL: 0,
            unrealizedPLPercent: 0,
            breakdown: [] as any[]
        };

        let adjUSD = new Decimal(0);
        const otherPositions: any[] = [];

        currentPositions.forEach((pos: SerializedAssetPosition) => {
            const sym = pos.symbol.toUpperCase();
            
            // 0. Handle Historical Adjustment Memory (Hidden)
            if (sym === '_HIST_PROFIT_') {
                adjUSD = adjUSD.plus(new Decimal(pos.quantity));
                return;
            }

            // Stablecoins have price = $1 USD. Other FIAT (ARS) needs exchange rate.
            const isStablecoin = sym === 'CASH' || STABLECOINS.includes(sym);
            // All FIAT currencies (including ARS) are liquid assets for grouping purposes
            const isLiquid = isStablecoin || pos.type === 'FIAT';
            
            // 1. Get Base USD Price
            let price = isStablecoin ? 1 : (prices[pos.symbol] || pos.averageCost || 0);
            
            // 2. Override for ARS or other Fiat currencies if we have a rate
            const rateLookup = exchangeRates[pos.symbol] || exchangeRates[pos.symbol.toLowerCase()];
            if (sym === 'ARS' || (pos.type === 'FIAT' && !isStablecoin && rateLookup)) {
                const r = rateLookup || 1200;
                price = r > 10 ? 1 / r : r;
            }

            // Apply Asset adjustment
            if (simActive) {
                const adj = adjustments[pos.symbol];
                if (adj) price = price * (1 + adj / 100);
            }

            const valueUSD = new Decimal(pos.quantity).times(price);
            const posTotalCostUSD = new Decimal(pos.totalCost);

            // ARS Conversion: stablecoins → cripto, resto → MEP
            const rate = getRateRaw(pos.type, pos.symbol);
            const valueARS = valueUSD.times((simActive && usdOverride !== null) ? usdOverride : rate);
            const posTotalCostARS = posTotalCostUSD.times(rate);

            nwUSD = nwUSD.plus(valueUSD);
            tcUSD = tcUSD.plus(posTotalCostUSD);
            nwARS = nwARS.plus(valueARS);
            tcARS = tcARS.plus(posTotalCostARS);

            const vUSD = valueUSD.toNumber();
            const vARS = valueARS.toNumber();
            
            if (isLiquid) {
                liquidGroup.currentValue += vUSD;
                liquidGroup.currentValueARS += vARS;
                liquidGroup.totalCost += posTotalCostUSD.toNumber();
                liquidGroup.quantity += pos.quantity;

                // Pull the cashBreakdown from processPortfolio (attached to CASH position)
                if (sym === 'CASH' && (pos as any).cashBreakdown) {
                    liquidGroup.breakdown = (pos as any).cashBreakdown;
                }
            } else {
                const pl = currency === 'USD' ? vUSD - pos.totalCost : vARS - posTotalCostARS.toNumber();
                const costBasis = currency === 'USD' ? pos.totalCost : posTotalCostARS.toNumber();
                otherPositions.push({
                    ...pos,
                    currentPrice: price,
                    currentValue: vUSD,
                    currentValueARS: vARS,
                    unrealizedPL: pl,
                    unrealizedPLPercent: costBasis === 0 ? 0 : (pl / costBasis) * 100
                });
            }
        });

        // Add Liquidez group if it has value
        const valued = liquidGroup.currentValue > 0 ? [liquidGroup, ...otherPositions] : otherPositions;

        const currentNetWorth = currency === 'USD' ? nwUSD : nwARS;
        const currentTotalCost = currency === 'USD' ? tcUSD : tcARS;

        const allocation = valued.map((p) => ({
            name: p.symbol,
            value: (currency === 'USD' ? p.currentValue : p.currentValueARS)
        })).sort((a, b) => b.value - a.value).slice(0, 5);

        // Global ROI Math including Historical Performance
        const historicalMemoryUSD = adjUSD;
        const historicalMemoryARS = adjUSD.times(mepRate); // Memoria histórica siempre en MEP
        
        const memoryOffset = currency === 'USD' ? historicalMemoryUSD : historicalMemoryARS;

        const gUnrealizedPL = currentNetWorth.plus(memoryOffset).minus(currentTotalCost);
        const gROI = currentTotalCost.isZero() ? 0 : gUnrealizedPL.div(currentTotalCost).times(100).toNumber();

        // Radar Data (Coherence & Balance)
        const typeValues = valued.reduce((acc, pos) => {
            const t = (pos.type || 'STOCK').toUpperCase();
            if (!acc[t]) acc[t] = new Decimal(0);
            acc[t] = acc[t].plus(new Decimal(pos.currentValue));
            return acc;
        }, {} as Record<string, any>);

        const totalValueUSD = nwUSD.isZero() ? new Decimal(1) : nwUSD;
        // Ensure FIAT includes everything marked as FIAT
        const fiatPct = (typeValues['FIAT'] || new Decimal(0)).div(totalValueUSD).times(100).toNumber();
        const cryptoPct = (typeValues['CRYPTO'] || new Decimal(0)).div(totalValueUSD).times(100).toNumber();
        const stockPct = (typeValues['STOCK'] || new Decimal(0)).div(totalValueUSD).times(100).toNumber();

        // New Coherence Rule: Crypto Balance
        // Optimal exposure <= 15%. Penalty drops score to 0 at 45% exposure.
        // Penalty factor: (100 / (45 - 15)) = 3.33 per 1%
        const cryptoBalanceScore = cryptoPct <= 15 
            ? 100 
            : Math.max(0, 100 - (cryptoPct - 15) * 3.33);

        // Risk weighting (increased sensitivity to high crypto exposure)
        const cryptoRiskFactor = cryptoPct > 15 ? 1.2 : 0.8;
        const riskScore = cryptoPct * cryptoRiskFactor + Math.min(Math.abs(gROI), 20);

        const radar = [
            { subject: 'Balance Cripto', A: Math.round(cryptoBalanceScore), fullMark: 100 },
            { subject: 'Acciones', A: Math.min(stockPct, 100), fullMark: 100 }, 
            { subject: 'Liquidez', A: Math.min(fiatPct, 100), fullMark: 100 },   
            { subject: 'Riesgo Controlado', A: Math.max(0, 100 - riskScore), fullMark: 100 }, 
            { subject: 'Retorno', A: Math.min(Math.max(gROI, 0), 100), fullMark: 100 },
        ]

        return {
            netWorth: currentNetWorth,
            totalCost: currentTotalCost,
            globalROI: gROI,
            globalUnrealizedPL: gUnrealizedPL,
            valuedPositions: valued,
            allocationData: allocation,
            radarData: radar
        }
    }, [currentPositions, prices, currency, dolarRates, simActive, adjustments])

    return metrics
}
