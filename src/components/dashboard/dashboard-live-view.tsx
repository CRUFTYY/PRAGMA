'use client'

import { usePrices } from '@/context/price-context'
import { MetricCards } from '@/components/dashboard/metric-cards'
import { AllocationChart } from '@/components/dashboard/allocation-chart'
import { AssetPosition, SerializedAssetPosition, formatCurrency, processPortfolio, serializePositions } from '@/lib/finance'
import { PortfolioList } from '@/components/dashboard/portfolio-list'
import Link from 'next/link'
import Decimal from 'decimal.js'
import { useMemo, useState } from 'react'
import { CoherenceRadar } from '@/components/dashboard/coherence-radar'
import { RefreshCw, Eye, EyeOff } from 'lucide-react'
import { PrivacyMask } from '@/components/ui/privacy-mask'
import { AssetLogo } from '@/components/ui/asset-logo'
import { useSimulation } from '@/context/simulation-context'

interface DashboardLiveViewProps {
    initialPositions: SerializedAssetPosition[]
    transactions: any[]
}

export function DashboardLiveView({ initialPositions, transactions }: DashboardLiveViewProps) {
    const { prices, exchangeRates, dolarRates, privacyMode, togglePrivacyMode } = usePrices()
    const [currency, setCurrency] = useState<'USD' | 'ARS'>('USD')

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
                currentPrice: price,
                currentValue: valueUSD, // Keep base as USD for logic, convert on display
                currentValueARS: valueARS,
                unrealizedPL: currency === 'USD' ? valueUSD.minus(posTotalCostUSD) : valueARS.minus(posTotalCostARS),
                unrealizedPLPercent: posTotalCostUSD.isZero() ? new Decimal(0) : (valueUSD.minus(posTotalCostUSD)).div(posTotalCostUSD).times(100)
            }
        })

        let currentNetWorth = currency === 'USD' ? nwUSD : nwARS
        const currentTotalCost = currency === 'USD' ? tcUSD : tcARS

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
            value: (currency === 'USD' ? p.currentValue : p.currentValueARS).toNumber()
        })).sort((a, b) => b.value - a.value).slice(0, 5)

        const gUnrealizedPL = currentNetWorth.minus(currentTotalCost)
        const gROI = currentTotalCost.isZero() ? 0 : gUnrealizedPL.div(currentTotalCost).times(100).toNumber()

        // ... existing radar logic ...
        // Real allocation analysis for Radar
        const typeValues = valued.reduce((acc, pos) => {
            const type = pos.type || 'STOCK';
            if (!acc[type]) acc[type] = new Decimal(0);
            acc[type] = acc[type].plus(pos.currentValue); // Use USD for ratios to be consistent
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
    const formatMoney = (amount: any) => {
        return formatCurrency(new Decimal(amount).toNumber(), currency)
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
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

            <MetricCards
                netWorth={netWorth.toNumber()}
                totalCost={totalCost.toNumber()}
                globalROI={globalROI}
                globalUnrealizedPL={globalUnrealizedPL.toNumber()}
                currency={currency}
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <div className="space-y-4">
                        <div className="flex justify-between items-center px-1">
                            <h3 className="text-lg md:text-xl font-bold text-white flex items-center gap-2">Desglose de Activos</h3>
                            <span className="text-[8px] md:text-[10px] uppercase tracking-widest text-zinc-600 font-mono">Real-Time</span>
                        </div>

                        <div className="border border-white/5 rounded-2xl overflow-hidden bg-stone-950/20 backdrop-blur-xl">
                            <div className="w-full">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-white/5 text-zinc-500 uppercase tracking-widest text-[10px] font-bold">
                                        <tr>
                                            <th className="p-4 font-bold text-white">Activo</th>
                                            <th className="p-4 text-right hidden md:table-cell">Cantidad</th>
                                            <th className="p-4 text-right hidden lg:table-cell">Precio Prom.</th>
                                            <th className="p-4 text-right font-mono hidden lg:table-cell">Mercado</th>
                                            <th className="p-4 text-right">Valor ({currency})</th>
                                            <th className="p-4 text-right">PNL %</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {valuedPositions.map((pos) => {
                                            const displayValue = currency === 'USD' ? pos.currentValue : (pos as any).currentValueARS
                                            // Optional: Display converted price/cost logic if desired, for now keeping simple

                                            // For price/cost display in table:
                                            // If USD, show original. If ARS, show converted unit price/cost.
                                            const displayPrice = currency === 'USD' ? (pos.currentPrice || 0) : new Decimal(pos.currentPrice || 0).times(getRate(pos.type)).toNumber()
                                            const displayCost = currency === 'USD' ? pos.averageCost : new Decimal(pos.averageCost).times(getRate(pos.type)).toNumber()

                                            return (
                                                <tr key={pos.symbol} className="hover:bg-white/[0.03] transition-colors group">
                                                    <td className="p-4 font-bold text-white uppercase flex items-center gap-3">
                                                        <AssetLogo symbol={pos.symbol} type={pos.type as 'STOCK' | 'CRYPTO' | 'FIAT'} className="w-8 h-8 rounded-lg" />
                                                        {pos.symbol}
                                                    </td>
                                                    <td className="p-4 text-right font-mono text-zinc-300 hidden md:table-cell">{pos.quantity}</td>
                                                    <td className="p-4 text-right font-mono text-zinc-500 hidden lg:table-cell">
                                                        <PrivacyMask value={formatCurrency(displayCost, currency)} blur={false} />
                                                    </td>
                                                    <td className="p-4 text-right font-mono text-zinc-300 hidden lg:table-cell">
                                                        <PrivacyMask value={formatCurrency(displayPrice, currency)} blur={false} />
                                                    </td>
                                                    <td className="p-4 text-right font-mono text-white font-bold">
                                                        <PrivacyMask value={formatMoney(displayValue)} />
                                                    </td>
                                                    <td className={`p-4 text-right font-mono ${pos.unrealizedPLPercent?.gte(0) ? 'text-green-400' : 'text-red-400'}`}>
                                                        {pos.unrealizedPLPercent?.gte(0) ? '+' : ''}{pos.unrealizedPLPercent?.toFixed(2)}%
                                                    </td>
                                                </tr>
                                            )
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                        <div className="p-6 md:p-8 border border-white/5 rounded-2xl bg-stone-900/40">
                            <h3 className="text-lg font-bold text-white mb-6">Distribución de Capital</h3>
                            <AllocationChart data={allocationData} />
                        </div>
                        <div className="p-6 md:p-8 border border-white/5 rounded-2xl bg-stone-900/40">
                            <div className="mb-6">
                                <h3 className="text-lg font-bold text-white">Radar de Coherencia</h3>
                                <p className="text-[10px] text-zinc-500 uppercase tracking-widest mt-1">Valuación de Tesis en Tiempo Real</p>
                            </div>
                            <CoherenceRadar data={radarData} />
                            <div className="mt-4 pt-4 border-t border-white/5">
                                <p className="text-[9px] text-zinc-600 leading-relaxed uppercase tracking-widest font-bold">
                                    Análisis de Tesis Live
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="space-y-8">
                    {/* FX Monitor removed from here as it is now in the sidebar/header or redundant */}
                    <PortfolioList />
                </div>
            </div>
        </div>
    )
}
