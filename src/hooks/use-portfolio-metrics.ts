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
        const getRateRaw = (type: string) => {
            const t = (type || '').toUpperCase();
            if (t === 'CRYPTO') return dolarRates?.cripto?.venta || 1300
            if (t === 'STOCK' || t === 'ETF') return dolarRates?.contadoconliqui?.venta || 1250
            return dolarRates?.blue?.venta || 1200
        }

        const usdOverride = simActive && adjustments['USD_RATE'] > 0 ? adjustments['USD_RATE'] : null
        const inflationMult = simActive ? 1 + (adjustments['INFLATION'] || 0) / 100 : 1

        const STABLECOINS = ['USDT', 'USDC', 'DAI', 'BUSD', 'UST'];
        
        const valuedMap = new Map<string, any>();

        currentPositions.forEach((pos: SerializedAssetPosition) => {
            const isLiquid = pos.symbol === 'CASH' || STABLECOINS.includes(pos.symbol.toUpperCase());
            const displaySymbol = isLiquid ? 'Liquidez' : pos.symbol;
            
            // For liquidity, price is always 1 USD. For others, use live price or avg cost.
            let price = isLiquid ? 1 : (prices[pos.symbol] || pos.averageCost || 0);

            // Apply Asset adjustment if exists
            if (simActive) {
                const adj = adjustments[pos.symbol];
                if (adj) {
                    price = price * (1 + adj / 100);
                }
            }

            const quantity = new Decimal(pos.quantity);
            const posTotalCostUSD = new Decimal(pos.totalCost);
            const valueUSD = quantity.times(price);

            // ARS Conversion per asset type
            const originalRate = getRateRaw(pos.type);
            const simRate = (simActive && usdOverride !== null) ? usdOverride : originalRate;

            const valueARS = valueUSD.times(simRate);
            const posTotalCostARS = posTotalCostUSD.times(originalRate);

            nwUSD = nwUSD.plus(valueUSD);
            tcUSD = tcUSD.plus(posTotalCostUSD);
            nwARS = nwARS.plus(valueARS);
            tcARS = tcARS.plus(posTotalCostARS);

            const vUSD = valueUSD.toNumber();
            const vARS = valueARS.toNumber();
            const pl = currency === 'USD' ? vUSD - pos.totalCost : vARS - posTotalCostARS.toNumber();
            const plPct = pos.totalCost === 0 ? 0 : (pl / pos.totalCost) * 100;

            if (valuedMap.has(displaySymbol)) {
                const existing = valuedMap.get(displaySymbol);
                existing.quantity += pos.quantity;
                existing.totalCost += pos.totalCost;
                existing.currentValue += vUSD;
                existing.currentValueARS += vARS;
                existing.unrealizedPL += pl;
                // Average the percentage or recalculate it? Recalculate is better.
                existing.unrealizedPLPercent = existing.totalCost === 0 ? 0 : (existing.unrealizedPL / existing.totalCost) * 100;
            } else {
                valuedMap.set(displaySymbol, {
                    ...pos,
                    symbol: displaySymbol,
                    currentPrice: price,
                    currentValue: vUSD,
                    currentValueARS: vARS,
                    unrealizedPL: pl,
                    unrealizedPLPercent: plPct
                });
            }
        });

        const valued = Array.from(valuedMap.values());

        let currentNetWorth = currency === 'USD' ? nwUSD : nwARS
        const currentTotalCost = currency === 'USD' ? tcUSD : tcARS

        // Inflation adjustment (Simulated Real Net Worth)
        if (simActive && inflationMult !== 1) {
            // Optional: Implement real term adjustment if needed
        }

        const allocation = valued.map((p) => ({
            name: p.symbol,
            value: (currency === 'USD' ? p.currentValue : p.currentValueARS)
        })).sort((a, b) => b.value - a.value).slice(0, 5)

        const gUnrealizedPL = currentNetWorth.minus(currentTotalCost)
        const gROI = currentTotalCost.isZero() ? 0 : gUnrealizedPL.div(currentTotalCost).times(100).toNumber()

        // Radar Data (Coherence & Balance)
        const typeValues = valued.reduce((acc, pos) => {
            const type = pos.type || 'STOCK';
            if (!acc[type]) acc[type] = new Decimal(0);
            acc[type] = acc[type].plus(new Decimal(pos.currentValue));
            return acc;
        }, {} as Record<string, any>);

        const totalValueUSD = nwUSD.isZero() ? new Decimal(1) : nwUSD;
        const cryptoPct = (typeValues['CRYPTO'] || new Decimal(0)).div(totalValueUSD).times(100).toNumber();
        const stockPct = (typeValues['STOCK'] || new Decimal(0)).div(totalValueUSD).times(100).toNumber();
        const fiatPct = (typeValues['FIAT'] || new Decimal(0)).div(totalValueUSD).times(100).toNumber();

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
            { subject: 'Acciones', A: Math.min(stockPct * 1.5, 100), fullMark: 100 }, // Scaled for better visualization
            { subject: 'Liquidez', A: Math.min(fiatPct * 2, 100), fullMark: 100 },   // Scaled for better visualization
            { subject: 'Riesgo Controlado', A: Math.max(0, 100 - riskScore), fullMark: 100 }, // Inverted for "Coherence"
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
