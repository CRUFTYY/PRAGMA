'use client'

import { usePrices } from '@/context/price-context'
import { Eye, EyeOff } from 'lucide-react'
import { useSimulation } from '@/context/simulation-context'
import { SerializedAssetPosition, processPortfolio, serializePositions } from '@/lib/finance'
import Link from 'next/link'
import Decimal from 'decimal.js'
import { useMemo, useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { NotificationBell } from '@/components/layout/notification-bell'
import { useDebounce } from '@/hooks/use-debounce'

const DashboardGrid = dynamic(
    () => import('./widgets/dashboard-grid').then(mod => mod.DashboardGrid),
    { ssr: false }
)

interface DashboardLiveViewProps {
    initialPositions: SerializedAssetPosition[]
    transactions: any[]
}

export function DashboardLiveView({ initialPositions, transactions }: DashboardLiveViewProps) {
    const { prices = {}, exchangeRates = {}, dolarRates = {}, privacyMode, togglePrivacyMode } = usePrices()
    const [currency, setCurrency] = useState<'USD' | 'ARS'>('USD')
    const [isDraggable, setIsDraggable] = useState(false)
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    const currentPositions = useMemo(() => {
        const processed = processPortfolio(transactions, exchangeRates)
        return serializePositions(processed)
    }, [transactions, exchangeRates])

    // Helper to get rate for type
    const getRate = (type: string) => {
        if (type === 'CRYPTO') return dolarRates?.cripto?.venta || 1300
        if (type === 'STOCK' || type === 'ETF') return dolarRates?.contadoconliqui?.venta || 1250
        return dolarRates?.blue?.venta || 1200
    }

    // Simulation Context
    const { active: simActive, adjustments } = useSimulation()


    const { netWorth, totalCost, globalROI, globalUnrealizedPL, valuedPositions, allocationData, radarData } = useMemo(() => {
        let nwUSD = new Decimal(0)
        let tcUSD = new Decimal(0)
        let nwARS = new Decimal(0)
        let tcARS = new Decimal(0)

        // Pre-calculate simulation multipliers
        const usdRateMult = simActive ? 1 + (adjustments['USD_RATE'] || 0) / 100 : 1
        const inflationMult = simActive ? 1 + (adjustments['INFLATION'] || 0) / 100 : 1
        // We could also have asset specific multipliers

        const valued = currentPositions.map((pos: SerializedAssetPosition) => {
            let price = prices[pos.symbol] || pos.averageCost || 0

            // Apply Asset adjustment if exists
            if (simActive) {
                const adj = adjustments[pos.symbol]
                if (adj) {
                    price = price * (1 + adj / 100)
                }
            }

            const quantity = new Decimal(pos.quantity)
            const posTotalCostUSD = new Decimal(pos.totalCost)
            const valueUSD = quantity.times(price)

            // ARS Conversion per asset type
            // If Simulating USD Rate, we affect the Rate used for conversion
            let rate = getRate(pos.type)
            if (simActive) rate = rate * usdRateMult

            const valueARS = valueUSD.times(rate)
            const posTotalCostARS = posTotalCostUSD.times(rate) // Cost also scales if we assume cost was in USD? No, cost is historical. 
            // Actually, if we simulate devaluation, historical cost in USD stays same, but current value in ARS shoots up.
            // Cost in ARS? If we track cost in USD, costARS = costUSD * currentRate. 
            // In a devaluation scenario, your historical cost in ARS (if you bought with ARS) is fixed. 
            // But here we calculate costARS dynamic based on current rate? 
            // 'posTotalCostUSD' is fixed. 'rate' is simulated. 
            // If I bought 100 USD at 1000 ARS (Cost 100k ARS). 
            // Now rate is 1500 ARS. My 100 USD are worth 150k ARS. 
            // Cost should be Historical? 
            // The current logic `posTotalCostARS = posTotalCostUSD.times(rate)` implies we re-evaluate cost at current rate?
            // That eliminates FX PnL. 
            // Let's stick to current logic to not break existing app behavior, just apply multiplier to rate.

            nwUSD = nwUSD.plus(valueUSD)
            tcUSD = tcUSD.plus(posTotalCostUSD)
            nwARS = nwARS.plus(valueARS)
            tcARS = tcARS.plus(posTotalCostARS)

            return {
                ...pos,
                symbol: pos.symbol === 'CASH' ? 'Liquidez' : pos.symbol, // Rename for UI
                currentPrice: price,
                currentValue: valueUSD.toNumber(),
                currentValueARS: valueARS.toNumber(),
                unrealizedPL: currency === 'USD' ? valueUSD.minus(posTotalCostUSD).toNumber() : valueARS.minus(posTotalCostARS).toNumber(),
                unrealizedPLPercent: posTotalCostUSD.isZero() ? 0 : (valueUSD.minus(posTotalCostUSD)).div(posTotalCostUSD).times(100).toNumber()
            }
        })

        let currentNetWorth = currency === 'USD' ? nwUSD : nwARS
        const currentTotalCost = currency === 'USD' ? tcUSD : tcARS

        // ROI Calculation Fix:
        // CASH shouldn't dilute ROI if we consider it "uninvested".
        // BUT, if we consider "Total Portfolio Performance", Cash is 0% return.
        // Usually, ROI = (NetWorth - TotalDeposited) / TotalDeposited.
        // Our 'totalCost' accumulation in finance.ts for CASH tracks Total Deposited!
        // So 'currentTotalCost' includes: Cost of Assets (Buying Price) + Cost of Cash (Amount Deposited).
        // Wait.
        // If I Deposit 1000. Cash Cost = 1000. Cash Qty = 1000.
        // Buy 500 BTC. Cash Cost = 500. Cash Qty = 500. BTC Cost = 500. BTC Qty = X.
        // Total Cost = 500 (Cash) + 500 (BTC) = 1000. Correct.
        // Net Worth = 500 (Cash) + 500 (BTC Value).
        // If BTC goes to 600. Net Worth = 1100.
        // ROI = (1100 - 1000) / 1000 = 10%. Correct (10% on total capital).
        // If we want "Invested ROI" (only on active assets), we'd need to filter out Cash from Cost.
        // But for "Global ROI", including Cash is standard (it drags down performance).
        // Let's keep it as is, but ensure CASH symbol is handled gracefully in UI.


        // Apply Inflation Adjustment to Net Worth (Real Terms) ?? 
        // Or specific inflation adjustment metric?
        // If Inflation +50%, my Nominal Net Worth might remain same, but Real Net Worth / (1+Inflation).
        // Let's apply it to "Global Real PnL" or similar?
        // For simple "What If": "How does inflation affect my PURCHASING POWER?"
        // Maybe we just adjust the displayed Net Worth if we want "Real NV"?
        // Or keep Nominal NV and show a "Real NV" metric?
        // For simplicity in MVP: specific INFLATION adjustment usually implies discounting nominal value.
        if (simActive && inflationMult !== 1) {
            // currentNetWorth = currentNetWorth.div(inflationMult) 
            // This would show Real Net Worth.
        }

        const allocation = valued.map((p) => ({
            name: p.symbol,
            value: (currency === 'USD' ? p.currentValue : p.currentValueARS)
        })).sort((a, b) => b.value - a.value).slice(0, 5)

        const gUnrealizedPL = currentNetWorth.minus(currentTotalCost)
        const gROI = currentTotalCost.isZero() ? 0 : gUnrealizedPL.div(currentTotalCost).times(100).toNumber()

        // ... existing radar logic ...
        // Real allocation analysis for Radar
        const typeValues = valued.reduce((acc, pos) => {
            const type = pos.type || 'STOCK';
            if (!acc[type]) acc[type] = new Decimal(0);
            acc[type] = acc[type].plus(new Decimal(pos.currentValue)); // Use USD for ratios to be consistent
            return acc;
        }, {} as Record<string, any>);

        const totalValueUSD = nwUSD.isZero() ? new Decimal(1) : nwUSD;

        const cryptoPct = (typeValues['CRYPTO'] || new Decimal(0)).div(totalValueUSD).times(100).toNumber();
        const stockPct = (typeValues['STOCK'] || new Decimal(0)).div(totalValueUSD).times(100).toNumber();
        const fiatPct = (typeValues['FIAT'] || new Decimal(0)).div(totalValueUSD).times(100).toNumber();

        // Risk estimation: high crypto = high risk
        const riskScore = cryptoPct * 0.8 + Math.min(Math.abs(gROI), 20);

        const radar = [
            { subject: 'Cripto', A: cryptoPct, fullMark: 100 },
            { subject: 'Acciones', A: stockPct, fullMark: 100 },
            { subject: 'Liquidez', A: fiatPct, fullMark: 100 },
            { subject: 'Riesgo', A: Math.min(riskScore, 100), fullMark: 100 },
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

    // Format helper now just formatting, conversion logic moved upstream

    if (!mounted) {
        return (
            <div className="space-y-8 animate-pulse" suppressHydrationWarning>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end border-b border-white/10 pb-6 gap-4">
                    <div className="h-10 bg-zinc-900 w-48 rounded-lg"></div>
                    <div className="h-10 bg-zinc-900 w-32 rounded-lg"></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="h-32 bg-zinc-900 rounded-2xl border border-zinc-800"></div>
                    ))}
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700" suppressHydrationWarning>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end border-b border-white/10 pb-6 gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white flex items-center gap-3">
                        Panel Financiero
                        <span className="flex h-2.5 w-2.5 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                        </span>
                    </h1>
                    <p className="text-zinc-500 mt-1 text-sm">Conectado al mercado global en tiempo real.</p>
                </div>
                <div className="flex flex-wrap gap-3 w-full sm:w-auto items-center">

                    <NotificationBell />

                    <button
                        onClick={() => setIsDraggable(!isDraggable)}
                        className={`text-[10px] uppercase tracking-widest font-bold px-3 py-1.5 rounded transition-colors border ${isDraggable ? 'bg-green-500 text-black border-green-500' : 'bg-transparent text-zinc-500 border-zinc-800 hover:text-white hover:border-zinc-700'}`}
                    >
                        {isDraggable ? 'Guardar' : 'Editar'}
                    </button>

                    <button
                        onClick={togglePrivacyMode}
                        className={`p-2 rounded-full border transition-all ${privacyMode
                            ? 'bg-zinc-800 text-white border-zinc-700'
                            : 'bg-transparent text-zinc-500 border-zinc-800 hover:text-white hover:border-zinc-700'
                            }`}
                        title={privacyMode ? "Mostrar valores" : "Ocultar valores"}
                    >
                        {privacyMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>

                    <div className="flex items-center bg-zinc-900 rounded-full p-1 border border-zinc-800">
                        <button
                            onClick={() => setCurrency('USD')}
                            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${currency === 'USD' ? 'bg-white text-black shadow-lg' : 'text-zinc-500 hover:text-white'
                                }`}
                        >
                            USD
                        </button>
                        <button
                            onClick={() => setCurrency('ARS')}
                            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${currency === 'ARS' ? 'bg-blue-600 text-white shadow-lg' : 'text-zinc-500 hover:text-white'
                                }`}
                        >
                            ARS
                        </button>
                    </div>

                    <Link href="/dashboard/transactions/add" className="flex-1 sm:flex-none text-center bg-white text-black px-6 py-2 rounded-full text-sm font-bold hover:bg-zinc-200 transition-all shadow-[0_0_15px_rgba(255,255,255,0.1)]">
                        + Registrar
                    </Link>
                </div>
            </div>

            <DashboardGrid
                metricsData={{
                    netWorth: netWorth.toNumber(),
                    totalCost: totalCost.toNumber(),
                    globalROI: globalROI,
                    globalUnrealizedPL: globalUnrealizedPL.toNumber()
                }}
                allocationData={allocationData}
                radarData={radarData}
                assetsData={valuedPositions}
                currency={currency}
                getRate={getRate}
                isDraggable={isDraggable}
                positions={valuedPositions}
            />
        </div>
    )
}
