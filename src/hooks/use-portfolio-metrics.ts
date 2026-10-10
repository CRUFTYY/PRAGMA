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
    /** Pre-computed positions to skip the expensive processPortfolio step. */
    precomputedPositions?: SerializedAssetPosition[]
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
    hiddenClasses = [],
    precomputedPositions,
}: UsePortfolioMetricsProps) {

    // 1. Process Raw Transactions into Positions (skipped when caller provides pre-computed)
    const derivedPositions = useMemo(() => {
        if (precomputedPositions) return precomputedPositions
        const processed = processPortfolio(transactions, exchangeRates)
        return serializePositions(processed)
    }, [precomputedPositions, transactions, exchangeRates])

    const currentPositions = derivedPositions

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
            // Margen extra aportado (top-up de colateral). Engrosa equity y base de ROI.
            const addedMargin = new Decimal((pos as any).addedMargin || 0);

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
                // El margen agregado suma al equity y a la base del ROI (no afecta el PnL).
                valueUSD = Decimal.max(marginInicial.plus(addedMargin).plus(pnl), new Decimal(0));
                posTotalCostUSD = marginInicial.plus(addedMargin);
            } else if (isShortPos) {
                // Short sin leverage (acciones clásicas): nocional negativo
                valueUSD = rawValueUSD;
                posTotalCostUSD = rawTotalCostUSD;
            } else if (leverage > 1) {
                // Long apalancado: margen_inicial + PnL (mismo modelo que short)
                //   margen_inicial = totalCost / leverage
                //   PnL_long = nocional_actual - nocional_open (gana cuando precio sube)
                const absTc = rawTotalCostUSD.abs();
                const pnl = rawValueUSD.minus(rawTotalCostUSD);
                const marginInicial = absTc.div(leverage);
                valueUSD = Decimal.max(marginInicial.plus(addedMargin).plus(pnl), new Decimal(0));
                posTotalCostUSD = marginInicial.plus(addedMargin);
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

                // Margin = |rawTotalCost| / leverage (+ margen agregado) → base para el % de retorno
                const absTcUSD = Math.abs(rawTcUSD);
                const absTcARS = Math.abs(rawTcARS);
                const addedMarginUSD = addedMargin.toNumber();
                const addedMarginARS = addedMargin.times(rate).toNumber();
                const baseMargin = leverage > 1
                    ? (currency === 'USD' ? absTcUSD : absTcARS) / leverage
                    : (currency === 'USD' ? absTcUSD : absTcARS);
                const margin = baseMargin + (currency === 'USD' ? addedMarginUSD : addedMarginARS);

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

        // 2. Diversificación (Riesgo de Concentración) — v3
        // Tres componentes independientes que capturan realidades distintas:
        //   A) Diversidad de TIPOS de activo (STOCK / BOND / CRYPTO) — 35 pts
        //      10 stocks tech = peor que 5 stocks + 2 bonos + algo de cripto.
        //      La correlación entre activos del mismo tipo destruye la diversificación real.
        //   B) Cantidad de posiciones significativas (sin dust) — 35 pts
        //      3 empresas = concentrado, sin importar que sean "buenas".
        //   C) Concentración del activo dominante — 30 pts
        //      MSFT al 65% del portafolio no-FIAT = riesgo de nombre individual alto.

        const nonFiatAssets = valued.filter(p => (p.type || 'STOCK').toUpperCase() !== 'FIAT')
        const totalNonFiat = nonFiatAssets.reduce((sum, p) => sum + (currency === 'USD' ? p.currentValue : p.currentValueARS), 0)

        // Excluir dust (< 0.5% del non-FIAT) del conteo real
        const DUST_THRESHOLD_PCT = 0.5
        const meaningfulAssets = totalNonFiat > 0
            ? nonFiatAssets.filter(p => {
                const val = currency === 'USD' ? p.currentValue : p.currentValueARS
                return val > 0 && (val / totalNonFiat * 100) >= DUST_THRESHOLD_PCT
            })
            : []

        const activeAssetCount = meaningfulAssets.length
        let maxAllocationPct = 0

        if (totalNonFiat > 0 && meaningfulAssets.length > 0) {
            const maxVal = Math.max(...meaningfulAssets.map(p => currency === 'USD' ? p.currentValue : p.currentValueARS))
            maxAllocationPct = (maxVal / totalNonFiat) * 100
        }

        // Componente A — Diversidad de TIPOS de activo no-FIAT (0–35 pts)
        // STOCK, BOND y CRYPTO pertenecen a clases de riesgo distintas y descorrelacionadas.
        // Solo equities = todo el portafolio se mueve bajo los mismos drivers macro.
        // Bonus de convergencia: tener BONDs o cash-equivalents aporta protección real.
        const presentTypes = new Set(
            meaningfulAssets.map(p => (p.type || 'STOCK').toUpperCase())
        )
        const typeCount = presentTypes.size
        // 1 tipo: sólo stocks (o sólo crypto) → sin descorrelación real entre clases
        // 2 tipos: stocks + algo (bonds o crypto) → algo de cobertura
        // 3 tipos: stocks + bonds + crypto → descorrelación máxima alcanzable en PRAGMA
        let typeDiversityScore = 0
        if (typeCount === 0) typeDiversityScore = 0
        else if (typeCount === 1) typeDiversityScore = 8   // Un solo tipo: muy concentrado
        else if (typeCount === 2) typeDiversityScore = 22  // Dos tipos: diversificación básica
        else if (typeCount >= 3) typeDiversityScore = 35   // Tres tipos: diversificación real

        // Bonus por tener BONDs (activo anti-correlacionado con equity en crisis)
        const hasBonds = presentTypes.has('BOND')
        if (hasBonds && typeDiversityScore < 35) typeDiversityScore = Math.min(35, typeDiversityScore + 8)

        // Componente B — Cantidad de posiciones individuales significativas (0–35 pts)
        // 2-3 posiciones = riesgo de empresa individual muy alto (fraude, quiebra, evento)
        // Mínimo recomendado para un portafolio accionario: 8-10 posiciones
        let countScore = 0
        if      (activeAssetCount === 0) countScore = 0
        else if (activeAssetCount === 1) countScore = 4
        else if (activeAssetCount === 2) countScore = 8
        else if (activeAssetCount === 3) countScore = 12
        else if (activeAssetCount === 4) countScore = 17
        else if (activeAssetCount === 5) countScore = 22
        else if (activeAssetCount === 6) countScore = 26
        else if (activeAssetCount === 7) countScore = 29
        else if (activeAssetCount === 8) countScore = 32
        else if (activeAssetCount === 9) countScore = 34
        else if (activeAssetCount >= 10) countScore = 35

        // Componente C — Concentración del activo dominante (0–30 pts)
        // Óptimo: ningún activo supera el 20% del portafolio no-FIAT.
        // Problema: un activo al 65% = exposición fatal a un único evento de empresa.
        // La penalización es rápida: cada % por encima de 20% resta 0.75pts.
        const concentrationScore = Math.max(0, 30 - Math.max(0, maxAllocationPct - 20) * 0.75)

        const divScore = totalNonFiat === 0 ? 0 : Math.min(100, typeDiversityScore + countScore + concentrationScore)

        // 3. Control de Riesgo (Volatilidad Estructural) — v2
        // Threshold de equity: 60% (antes) → 80% (ahora).
        // Razón: 60% stocks es el objetivo óptimo de Motor Crecimiento.
        // Penalizar desde 60% creaba conflicto directo — era imposible maximizar ambos ejes.
        // Penalizamos concentración extrema (>80%) y exceso de crypto (>10%).
        const cryptoPenalty = cryptoPct > 10 ? Math.min(60, (cryptoPct - 10) * 2) : 0
        const equityPenalty = stockPct > 80 ? Math.min(50, (stockPct - 80) * 2.5) : 0
        const riskScore = Math.max(0, 100 - cryptoPenalty - equityPenalty)

        // 4. Motor de Crecimiento (Acciones + Cripto) — v2
        // Crypto recibe 50% del crédito como activo de crecimiento.
        // 40% stocks + 40% crypto = growthPct 60 → score 100 (portafolio growth válido).
        const growthPct = stockPct + cryptoPct * 0.5
        const growthScore = growthPct >= 60 ? 100 : (growthPct / 60) * 100

        // 5. Rendimiento (Eficiencia Global) — v2
        // Rango ±25% ROI (antes ±40%). Más sensible a retornos reales de mercado:
        // ROI 0% = 50 | ROI +10% = 70 | ROI +25% = 100 | ROI −25% = 0.
        const perfScore = Math.max(0, Math.min(100, 50 + (gROI / 25) * 50))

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
    }, [currentPositions, prices, currency, dolarRates, exchangeRates, simActive, adjustments, preferredFx, hiddenClasses])

    return metrics
}
