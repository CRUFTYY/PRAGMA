'use client'

import { usePrices } from '@/context/price-context'
import { MetricCards } from '@/components/dashboard/metric-cards'
import { AllocationChart } from '@/components/dashboard/allocation-chart'
import { AssetPosition, SerializedAssetPosition, formatCurrency, processPortfolio, serializePositions } from '@/lib/finance'
import { PortfolioList } from '@/components/dashboard/portfolio-list'
import Link from 'next/link'
import Decimal from 'decimal.js'
import { useMemo } from 'react'
import { CoherenceRadar } from '@/components/dashboard/coherence-radar'

interface DashboardLiveViewProps {
    initialPositions: SerializedAssetPosition[]
    transactions: any[]
}

export function DashboardLiveView({ initialPositions, transactions }: DashboardLiveViewProps) {
    const { prices, exchangeRates } = usePrices()

    const currentPositions = useMemo(() => {
        const processed = processPortfolio(transactions, exchangeRates)
        return serializePositions(processed)
    }, [transactions, exchangeRates])

    const { netWorth, totalCost, globalROI, globalUnrealizedPL, valuedPositions, allocationData, radarData } = useMemo(() => {
        let netWorth = new Decimal(0)
        let totalCost = new Decimal(0)

        const valued = currentPositions.map((pos: SerializedAssetPosition) => {
            const price = prices[pos.symbol] || pos.averageCost || 0
            const quantity = new Decimal(pos.quantity)
            const posTotalCost = new Decimal(pos.totalCost)
            const value = quantity.times(price)

            netWorth = netWorth.plus(value)
            totalCost = totalCost.plus(posTotalCost)

            return {
                ...pos,
                currentPrice: price,
                currentValue: value,
                unrealizedPL: value.minus(posTotalCost),
                unrealizedPLPercent: posTotalCost.isZero() ? new Decimal(0) : (value.minus(posTotalCost)).div(posTotalCost).times(100)
            }
        })

        const allocation = valued.map((p) => ({
            name: p.symbol,
            value: p.currentValue.toNumber()
        })).sort((a, b) => b.value - a.value).slice(0, 5)

        const gUnrealizedPL = netWorth.minus(totalCost)
        const gROI = totalCost.isZero() ? 0 : gUnrealizedPL.div(totalCost).times(100).toNumber()

        // Real allocation analysis for Radar
        const typeValues = valued.reduce((acc, pos) => {
            const type = pos.type || 'STOCK';
            if (!acc[type]) acc[type] = new Decimal(0);
            acc[type] = acc[type].plus(pos.currentValue);
            return acc;
        }, {} as Record<string, any>);

        const totalValue = netWorth.isZero() ? new Decimal(1) : netWorth;

        const cryptoPct = (typeValues['CRYPTO'] || new Decimal(0)).div(totalValue).times(100).toNumber();
        const stockPct = (typeValues['STOCK'] || new Decimal(0)).div(totalValue).times(100).toNumber();
        const fiatPct = (typeValues['FIAT'] || new Decimal(0)).div(totalValue).times(100).toNumber();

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
            netWorth,
            totalCost,
            globalROI: gROI,
            globalUnrealizedPL: gUnrealizedPL,
            valuedPositions: valued,
            allocationData: allocation,
            radarData: radar
        }
    }, [currentPositions, prices])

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
                <div className="flex gap-3 w-full sm:w-auto">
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
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <div className="space-y-4">
                        <div className="flex justify-between items-center px-1">
                            <h3 className="text-lg md:text-xl font-bold text-white flex items-center gap-2">Desglose de Activos</h3>
                            <span className="text-[8px] md:text-[10px] uppercase tracking-widest text-zinc-600 font-mono">Real-Time</span>
                        </div>

                        <div className="border border-white/5 rounded-2xl overflow-hidden bg-stone-950/20 backdrop-blur-xl">
                            <div className="overflow-x-auto overflow-y-hidden">
                                <table className="w-full text-left text-sm min-w-[600px]">
                                    <thead className="bg-white/5 text-zinc-500 uppercase tracking-widest text-[10px] font-bold">
                                        <tr>
                                            <th className="p-4 md:p-5">Activo</th>
                                            <th className="p-4 md:p-5 text-right">Cantidad</th>
                                            <th className="p-4 md:p-5 text-right">Precio Prom.</th>
                                            <th className="p-4 md:p-5 text-right font-mono">Mercado</th>
                                            <th className="p-4 md:p-5 text-right">Valor</th>
                                            <th className="p-4 md:p-5 text-right">PNL %</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {valuedPositions.map((pos) => (
                                            <tr key={pos.symbol} className="hover:bg-white/[0.03] transition-colors group">
                                                <td className="p-4 md:p-5 font-bold text-white uppercase">{pos.symbol}</td>
                                                <td className="p-4 md:p-5 text-right font-mono text-zinc-300">{pos.quantity}</td>
                                                <td className="p-4 md:p-5 text-right font-mono text-zinc-500">{formatCurrency(pos.averageCost)}</td>
                                                <td className="p-4 md:p-5 text-right font-mono text-zinc-300">{formatCurrency(pos.currentPrice || 0)}</td>
                                                <td className="p-4 md:p-5 text-right font-mono text-white">{formatCurrency(pos.currentValue || 0)}</td>
                                                <td className={`p-4 md:p-5 text-right font-mono ${pos.unrealizedPLPercent?.gte(0) ? 'text-green-400' : 'text-red-400'}`}>
                                                    {pos.unrealizedPLPercent?.gte(0) ? '+' : ''}{pos.unrealizedPLPercent?.toFixed(2)}%
                                                </td>
                                            </tr>
                                        ))}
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
                    <div className="p-6 border border-blue-500/20 rounded-2xl bg-blue-500/5">
                        <h4 className="text-[10px] uppercase tracking-widest font-bold text-blue-400 mb-4 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                            Monitor de Divisas (ARS)
                        </h4>

                        <div className="space-y-3">
                            <div className="flex items-center justify-between text-xs">
                                <span className="text-zinc-500">Dólar Blue</span>
                                <span className="text-white font-mono font-bold">
                                    {exchangeRates['blue']?.toFixed(0) || '-'}
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-xs border-t border-white/5 pt-2">
                                <span className="text-zinc-500">Dólar MEP</span>
                                <span className="text-zinc-300 font-mono">
                                    {exchangeRates['mep']?.toFixed(0) || '-'}
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-xs border-t border-white/5 pt-2">
                                <span className="text-zinc-500">Dólar Cripto</span>
                                <span className="text-zinc-300 font-mono">
                                    {exchangeRates['cripto']?.toFixed(0) || '-'}
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-[10px] border-t border-white/5 pt-2 grayscale opacity-50">
                                <span className="text-zinc-500">Dólar Oficial</span>
                                <span className="text-zinc-400 font-mono">
                                    {exchangeRates['oficial']?.toFixed(0) || '-'}
                                </span>
                            </div>
                        </div>
                    </div>
                    <PortfolioList />
                </div>
            </div>
        </div>
    )
}
