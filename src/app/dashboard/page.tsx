import { createClient } from '@/lib/supabase-server'
import { processPortfolio, formatCurrency } from '@/lib/finance'
import { getBulkPrices } from '@/lib/prices'
import { PortfolioList } from '@/components/dashboard/portfolio-list'
import { AllocationChart } from '@/components/dashboard/allocation-chart'
import { MetricCards } from '@/components/dashboard/metric-cards'
import Link from 'next/link'
import Decimal from 'decimal.js'

export default async function DashboardPage() {
    const supabase = await createClient()

    const { data: transactions } = await supabase
        .from('transactions')
        .select('*')

    const positions = processPortfolio(transactions || [])
    const symbols = positions.map(p => p.symbol)
    const prices = await getBulkPrices(symbols)

    let netWorth = new Decimal(0)
    let totalCost = new Decimal(0)

    const valuedPositions = positions.map(pos => {
        const price = prices[pos.symbol] || 0
        const value = pos.quantity.times(price)

        netWorth = netWorth.plus(value)
        totalCost = totalCost.plus(pos.totalCost)

        return {
            ...pos,
            currentPrice: price,
            currentValue: value,
            unrealizedPL: value.minus(pos.totalCost),
            unrealizedPLPercent: pos.totalCost.isZero() ? new Decimal(0) : (value.minus(pos.totalCost)).div(pos.totalCost).times(100)
        }
    })

    // Prepare allocation data
    const allocationData = valuedPositions.map(p => ({
        name: p.symbol,
        value: p.currentValue.toNumber()
    })).sort((a, b) => b.value - a.value).slice(0, 5) // Top 5

    const globalUnrealizedPL = netWorth.minus(totalCost)
    const globalROI = totalCost.isZero() ? 0 : globalUnrealizedPL.div(totalCost).times(100).toNumber()

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-between items-end border-b border-white/10 pb-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-white">Panel Financiero</h1>
                    <p className="text-zinc-500 mt-1">Visión consolidada de patrimonio en tiempo real.</p>
                </div>
                <div className="flex gap-3">
                    <Link href="/dashboard/transactions/add" className="bg-white text-black px-6 py-2 rounded-full text-sm font-bold hover:bg-zinc-200 transition-all shadow-[0_0_15px_rgba(255,255,255,0.1)]">
                        + Registrar Operación
                    </Link>
                </div>
            </div>

            <MetricCards netWorth={netWorth} totalCost={totalCost} globalROI={globalROI} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">

                    <div className="space-y-4">
                        <h3 className="text-xl font-bold text-white flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                            Desglose de Activos
                        </h3>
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
                                            <td className="p-5 text-right font-mono text-zinc-300 tabular-nums">{pos.quantity.toNumber()}</td>
                                            <td className="p-5 text-right font-mono text-zinc-500 tabular-nums">{formatCurrency(pos.averageCost)}</td>
                                            <td className="p-5 text-right font-mono text-zinc-300 tabular-nums">{formatCurrency(pos.currentPrice || 0)}</td>
                                            <td className="p-5 text-right font-mono text-white tabular-nums">{formatCurrency(pos.currentValue || 0)}</td>
                                            <td className={`p-5 text-right font-mono tabular-nums ${pos.unrealizedPLPercent?.isPositive() ? 'text-green-400' : 'text-red-400'}`}>
                                                {pos.unrealizedPLPercent?.isPositive() ? '+' : ''}{pos.unrealizedPLPercent?.toFixed(2)}%
                                            </td>
                                        </tr>
                                    ))}
                                    {valuedPositions.length === 0 && (
                                        <tr>
                                            <td colSpan={6} className="p-12 text-center text-zinc-500 italic">
                                                No hay activos registrados. Empieza añadiendo una transacción.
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
