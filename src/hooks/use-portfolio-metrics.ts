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

        // 1. Liquidez (Cushion & Drag)
        // Optimal: 5% - 20%. 
        let liqScore = 0;
        if (fiatPct < 5) {
            liqScore = (fiatPct / 5) * 100; // 0 to 100 steep curve
        } else if (fiatPct <= 20) {
            liqScore = 100;
        } else if (fiatPct <= 30) {
            liqScore = Math.max(0, 100 - (fiatPct - 20) * 1); // Drops slowly
        } else {
            liqScore = Math.max(0, 90 - (fiatPct - 30) * 1.5); // Drops faster
        }

        // 2. Diversificación (Riesgo de Concentración)
        const totalNonFiat = valued.filter(p => (p.type || 'STOCK').toUpperCase() !== 'FIAT').reduce((sum, p) => sum + (currency === 'USD' ? p.currentValue : p.currentValueARS), 0);
        let maxAllocationPct = 0;
        if (totalNonFiat > 0) {
            const maxVal = Math.max(...valued.filter(p => (p.type || 'STOCK').toUpperCase() !== 'FIAT').map(p => (currency === 'USD' ? p.currentValue : p.currentValueARS)));
            // BUGFIX: Se divide contra el capital total INVERTIDO y no contra el Patrimonio Neto (que inflaba la diversificación ilusoriamente).
            maxAllocationPct = (maxVal / totalNonFiat) * 100;
        }
        
        // Diversification Score Math:
        // <= 20% max allocation -> 100 score
        const divScore = totalNonFiat === 0 ? 0 : 
            maxAllocationPct <= 20 ? 100 : Math.max(0, 100 - (maxAllocationPct - 20) * 1.333);

        // 3. Control de Riesgo (Volatilidad Cripto)
        const riskScore = cryptoPct <= 15 ? 100 : Math.max(0, 100 - (cryptoPct - 15) * 3.33);

        // 4. Motor de Crecimiento (Acciones/Equities)
        const growthScore = stockPct >= 40 ? 100 : (stockPct / 40) * 100;

        // 5. Rendimiento (Eficiencia Global)
        // BUGFIX: Si gROI <= -20% (0), Si gROI = 0% (75), Si gROI >= 10% (100).
        let perfScore = 0;
        if (gROI >= 10) {
            perfScore = 100;
        } else if (gROI <= -20) {
            perfScore = 0;
        } else if (gROI > 0) {
            perfScore = 75 + (gROI / 10) * 25; // Sube de 75 a 100
        } else {
            perfScore = 75 - (Math.abs(gROI) / 20) * 75; // Baja de 75 a 0
        }

        const radar = [
            { subject: 'Liquidez', A: Math.round(liqScore), fullMark: 100 },
            { subject: 'Diversificación', A: Math.round(divScore), fullMark: 100 },
            { subject: 'Control Riesgo', A: Math.round(riskScore), fullMark: 100 },
            { subject: 'Motor Crecimiento', A: Math.round(growthScore), fullMark: 100 },
            { subject: 'Rentabilidad', A: Math.round(perfScore), fullMark: 100 },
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
