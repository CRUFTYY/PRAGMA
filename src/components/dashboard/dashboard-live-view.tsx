'use client'

import { usePrices } from '@/context/price-context'
import { MetricCards } from '@/components/dashboard/metric-cards'
import { AllocationChart } from '@/components/dashboard/allocation-chart'
import { AssetPosition, SerializedAssetPosition, formatCurrency } from '@/lib/finance'
import { PortfolioList } from '@/components/dashboard/portfolio-list'
import Link from 'next/link'
import Decimal from 'decimal.js'
import { useMemo } from 'react'

interface DashboardLiveViewProps {
    initialPositions: SerializedAssetPosition[]
}

export function DashboardLiveView({ initialPositions }: DashboardLiveViewProps) {
    const { prices } = usePrices()

    // Recalculate everything when prices change
    const { netWorth, totalCost, globalROI, globalUnrealizedPL, valuedPositions, allocationData } = useMemo(() => {
        let netWorth = new Decimal(0)
        let totalCost = new Decimal(0)

        const valued = initialPositions.map(pos => {
            // Get live price or fallback to initial/average
            // pos.averageCost is now a number, so no .toNumber() needed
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

        const allocation = valued.map(p => ({
            name: p.symbol,
            value: p.currentValue.toNumber()
        })).sort((a, b) => b.value - a.value).slice(0, 5)

        const globalUnrealizedPL = netWorth.minus(totalCost)
        const globalROI = totalCost.isZero() ? 0 : globalUnrealizedPL.div(totalCost).times(100).toNumber()

        return {
            netWorth,
            totalCost,
            globalROI,
            globalUnrealizedPL,
            valuedPositions: valued,
            allocationData: allocation
        }
    }, [initialPositions, prices])

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-between items-end border-b border-white/10 pb-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
                        Panel Financiero
                        <span className="flex h-2.5 w-2.5 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                        </span>
                    </h1>
                    <p className="text-zinc-500 mt-1">Conectado al mercado global en tiempo real.</p>
                </div>
                <div className="flex gap-3">
                    <Link href="/dashboard/transactions/add" className="bg-white text-black px-6 py-2 rounded-full text-sm font-bold hover:bg-zinc-200 transition-all shadow-[0_0_15px_rgba(255,255,255,0.1)]">
                        + Registrar Operación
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
                        <div className="flex justify-between items-center">
                            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                Desglose de Activos
                            </h3>
                            <span className="text-[10px] uppercase tracking-widest text-zinc-600 font-mono">
                                Actualización: Sub-Segundo
                            </span>
                        </div>

                        <div className="border border-white/5 rounded-2xl overflow-hidden bg-stone-950/20 backdrop-blur-xl">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-white/5 text-zinc-500 uppercase tracking-widest text-[10px] font-bold">
                                    <tr>
                                        <th className="p-5">Activo</th>
                                        <th className="p-5 text-right">Cantidad</th>
                                        <th className="p-5 text-right">Precio Prom.</th>
                                        <th className="p-5 text-right">Mercado</th>
                                        <th className="p-5 text-right">Valor</th>
                                        <th className="p-5 text-right">PNL %</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {valuedPositions.map(pos => (
                                        <tr key={pos.symbol} className="hover:bg-white/[0.03] transition-colors group">
                                            <td className="p-5">
                                                <span className="font-bold text-white group-hover:text-blue-400 transition-colors uppercase">{pos.symbol}</span>
                                            </td>
                                            <td className="p-5 text-right font-mono text-zinc-300 tabular-nums">{pos.quantity}</td>
                                            <td className="p-5 text-right font-mono text-zinc-500 tabular-nums">{formatCurrency(pos.averageCost)}</td>
                                            <td className="p-5 text-right font-mono text-zinc-300 tabular-nums animate-pulse duration-[2000ms]">{formatCurrency(pos.currentPrice || 0)}</td>
                                            <td className="p-5 text-right font-mono text-white tabular-nums">{formatCurrency(pos.currentValue || 0)}</td>
                                            <td className={`p-5 text-right font-mono tabular-nums ${pos.unrealizedPLPercent?.isPositive() ? 'text-green-400' : 'text-red-400'}`}>
                                                {pos.unrealizedPLPercent?.isPositive() ? '+' : ''}{pos.unrealizedPLPercent?.toFixed(2)}%
                                            </td>
                                        </tr>
                                    ))}
                                    {valuedPositions.length === 0 && (
                                        <tr>
                                            <td colSpan={6} className="p-12 text-center text-zinc-500 italic">
                                                No hay activos registrados.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="p-8 border border-white/5 rounded-2xl bg-stone-900/40">
                        <h3 className="text-xl font-bold text-white mb-6">Distribución de Capital</h3>
                        <AllocationChart data={allocationData} />
                    </div>
                </div>

                <div className="space-y-8">
                    <PortfolioList />
                </div>
            </div>
        </div>
    )
}
