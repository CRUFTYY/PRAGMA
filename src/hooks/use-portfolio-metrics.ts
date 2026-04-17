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
    preferredFx?: string
    hiddenClasses?: string[]
}

export function usePortfolioMetrics({
    transactions,
    exchangeRates,
    prices,
    dolarRates,
    currency,
    simActive,
    adjustments,
    preferredFx = 'mep',
    hiddenClasses = []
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
        // Stablecoins always use cripto rate; everything else uses user's preferredFx
        const STABLECOIN_SYMBOLS = ['USD', 'USDT', 'USDC', 'DAI', 'BUSD', 'UST', 'CASH'];
        const criptoRate = dolarRates?.cripto?.venta || 1300;

        const FX_RATE_MAP: Record<string, number> = {
            blue:    dolarRates?.blue?.venta || 1250,
            mep:     dolarRates?.bolsa?.venta || dolarRates?.contadoconliqui?.venta || 1250,
            ccl:     dolarRates?.contadoconliqui?.venta || dolarRates?.bolsa?.venta || 1250,
            oficial: dolarRates?.oficial?.venta || 1000,
            cripto:  criptoRate,
        }
        const preferredRate = FX_RATE_MAP[preferredFx] ?? FX_RATE_MAP.mep;

        const getRateRaw = (type: string, symbol?: string) => {
            const sym = (symbol || '').toUpperCase();
            // Stablecoins always use cripto rate regardless of preference
            if (STABLECOIN_SYMBOLS.includes(sym)) return criptoRate;
            return preferredRate;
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
                // When filtering by class, historical memory from sold positions of ALL classes
                // would corrupt the per-class ROI. Only include it when showing everything.
                if (hiddenClasses.length === 0) {
                    adjUSD = adjUSD.plus(new Decimal(pos.quantity));
                }
                return;
            }

            // Skip positions whose asset class is hidden — filtering happens here (output)
            // not at the transaction level, so CASH is always computed from all transactions.
            const posType = (pos.type || 'STOCK').toUpperCase()
            if (hiddenClasses.length > 0 && hiddenClasses.includes(posType)) return

            // Stablecoins have price = $1 USD. Other FIAT (ARS) needs exchange rate.
            const isStablecoin = sym === 'CASH' || STABLECOINS.includes(sym);
            // All FIAT currencies (including ARS) are liquid assets for grouping purposes
            const isLiquid = isStablecoin || pos.type === 'FIAT';
            
            // 1. Get Base USD Price
            let price = isStablecoin ? 1 : (prices[pos.symbol] || Math.abs(pos.averageCost) || 0);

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

            const leverage = (pos as any).leverage || 1;
            const isShortPos = !!(pos as any).isShort;

            // Valor nocional crudo (negativo para shorts)
            const rawValueUSD = new Decimal(pos.quantity).times(price);
            const rawTotalCostUSD = new Decimal(pos.totalCost);

            // Para net worth y total cost:
            // Shorts apalancados: margen_inicial + PnL (refleja dirección short correctamente)
            //   margen_inicial = |totalCost| / leverage
            //   PnL_short = |totalCost| - |nocional_actual|  (gana cuando precio baja)
            // Shorts sin leverage o longs: valor directo
            let valueUSD: InstanceType<typeof Decimal>;
            let posTotalCostUSD: InstanceType<typeof Decimal>;
            if (isShortPos && leverage > 1) {
                const absTC = rawTotalCostUSD.abs();
                const absNocional = rawValueUSD.abs();
                const marginInicial = absTC.div(leverage);
                const pnl = absTC.minus(absNocional); // positivo = ganancia short
                valueUSD = Decimal.max(marginInicial.plus(pnl), new Decimal(0));
                posTotalCostUSD = marginInicial;
            } else if (isShortPos) {
                // Short sin leverage (acciones clásicas): nocional negativo
                valueUSD = rawValueUSD;
                posTotalCostUSD = rawTotalCostUSD;
            } else {
                valueUSD = rawValueUSD;
                posTotalCostUSD = rawTotalCostUSD;
            }

            // ARS Conversion: stablecoins → cripto, resto → MEP
            const rate = getRateRaw(pos.type, pos.symbol);
            const effectiveRate = (simActive && usdOverride !== null) ? usdOverride : rate;
            const valueARS = valueUSD.times(effectiveRate);
            const posTotalCostARS = posTotalCostUSD.times(rate);

            nwUSD = nwUSD.plus(valueUSD);
            tcUSD = tcUSD.plus(posTotalCostUSD);
            nwARS = nwARS.plus(valueARS);
            tcARS = tcARS.plus(posTotalCostARS);

            // vUSD/vARS = margen para short apalancado (ya normalizado), nocional para el resto
            const vUSD = valueUSD.toNumber();
            const vARS = valueARS.toNumber();

            // nocional raw para P&L (necesitamos el movimiento real del mercado)
            const rawVUSD = rawValueUSD.toNumber();
            const rawVARS = rawValueUSD.times(effectiveRate).toNumber();
            const rawTcUSD = rawTotalCostUSD.toNumber();
            const rawTcARS = rawTotalCostUSD.times(rate).toNumber();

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
                // P&L = movimiento real del nocional (rawValue - rawTotalCost)
                const pl = currency === 'USD' ? rawVUSD - rawTcUSD : rawVARS - rawTcARS;

                // Margin = |rawTotalCost| / leverage → base para el % de retorno
                const absTcUSD = Math.abs(rawTcUSD);
                const absTcARS = Math.abs(rawTcARS);
                const margin = leverage > 1
                    ? (currency === 'USD' ? absTcUSD : absTcARS) / leverage
                    : (currency === 'USD' ? absTcUSD : absTcARS);

                // % retorno sobre el margen invertido
                const pct = margin === 0 ? 0 : (pl / margin) * 100;

                // Valor display = margen (ya calculado en vUSD/vARS)
                const displayValueUSD = vUSD;
                const displayValueARS = vARS;

                otherPositions.push({
                    ...pos,
                    currentPrice: price,
                    // currentValue = margen para posiciones apalancadas, nocional para no apalancadas
                    currentValue: displayValueUSD,
                    currentValueARS: displayValueARS,
                    nocionalValue: rawVUSD,
                    unrealizedPL: pl,
                    unrealizedPLPercent: pct,
                });
            }
        });

        // Add Liquidez group if it has value
        const valued = liquidGroup.currentValue > 0 ? [liquidGroup, ...otherPositions] : otherPositions;

        const currentNetWorth = currency === 'USD' ? nwUSD : nwARS;
        const currentTotalCost = currency === 'USD' ? tcUSD : tcARS;

        const allocation = valued.map((p) => ({
            name: p.symbol.replace(/^[A-Z0-9]+:/, ''),
            value: (currency === 'USD' ? p.currentValue : p.currentValueARS)
        })).sort((a, b) => b.value - a.value).slice(0, 5);

        // Global ROI Math including Historical Performance
        const historicalMemoryUSD = adjUSD;
        const historicalMemoryARS = adjUSD.times(preferredRate);
        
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
        const nonFiatAssets = valued.filter(p => (p.type || 'STOCK').toUpperCase() !== 'FIAT');
        const totalNonFiat = nonFiatAssets.reduce((sum, p) => sum + (currency === 'USD' ? p.currentValue : p.currentValueARS), 0);
        let maxAllocationPct = 0;
        let activeAssetCount = 0;
        
        if (totalNonFiat > 0) {
            const maxVal = Math.max(...nonFiatAssets.map(p => (currency === 'USD' ? p.currentValue : p.currentValueARS)));
            activeAssetCount = nonFiatAssets.filter(p => (currency === 'USD' ? p.currentValue : p.currentValueARS) > 0).length;
            maxAllocationPct = (maxVal / totalNonFiat) * 100;
        }
        
        // Diversification Score Math (Strict):
        // Needs multiple assets to even qualify for 100.
        let baseCountScore = 0;
        if (activeAssetCount === 1) baseCountScore = 20;
        else if (activeAssetCount === 2) baseCountScore = 40;
        else if (activeAssetCount === 3) baseCountScore = 55;
        else if (activeAssetCount === 4) baseCountScore = 65;
        else if (activeAssetCount >= 5 && activeAssetCount <= 9) baseCountScore = 75 + (activeAssetCount - 5) * 2.5;
        else if (activeAssetCount >= 10) baseCountScore = 90 + (activeAssetCount - 10) * 2;
        baseCountScore = Math.min(100, baseCountScore);

        // Penalty for dominant asset (> 15% is bad)
        const allocPenalty = maxAllocationPct > 15 ? (maxAllocationPct - 15) * 1.5 : 0;
        const divScore = totalNonFiat === 0 ? 0 : Math.max(0, baseCountScore - allocPenalty);

        // 3. Control de Riesgo (Volatilidad y Estabilidad)
        // Penalize Crypto > 5% and Equities > 60% (lack of safe havens)
        const cryptoPenalty = cryptoPct > 5 ? (cryptoPct - 5) * 2 : 0;
        const equityPenalty = stockPct > 60 ? Math.min(40, (stockPct - 60) * 1.5) : 0; // Cap penalty at 40
        const riskScore = Math.max(0, 100 - cryptoPenalty - equityPenalty);

        // 4. Motor de Crecimiento (Acciones/Equities)
        // Optimal > 60% for full growth engine.
        const growthScore = stockPct >= 60 ? 100 : (stockPct / 60) * 100;

        // 5. Rendimiento (Eficiencia Global Estricta)
        // 0% ROI = 50. +40% ROI = 100. -40% ROI = 0.
        const perfScore = Math.max(0, Math.min(100, 50 + (gROI / 40) * 50));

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
    }, [currentPositions, prices, currency, dolarRates, simActive, adjustments, preferredFx, hiddenClasses])

    return metrics
}
