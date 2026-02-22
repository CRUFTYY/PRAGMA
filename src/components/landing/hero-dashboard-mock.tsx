'use client'

import { motion } from 'framer-motion'
import { MetricCards } from '@/components/dashboard/metric-cards'
import { StaticWidgetCard } from '@/components/dashboard/widgets/static-widget-card'
import { AllocationChart } from '@/components/dashboard/allocation-chart'
import { CoherenceRadar } from '@/components/dashboard/coherence-radar'
import { AssetsWidget } from '@/components/dashboard/widgets/assets-widget'
import { ShieldCheck, Lock } from 'lucide-react'
import { useEffect, useState } from 'react'

// Initial Static Data (Fallback)
const initialMetrics = {
    netWorth: 124500.50,
    totalCost: 98000.00,
    globalROI: 27.04,
    globalUnrealizedPL: 26500.50
}

const initialAllocation = [
    { name: 'Bitcoin', value: 65 },
    { name: 'NVIDIA', value: 20 },
    { name: 'S&P 500', value: 10 },
    { name: 'Liquidez', value: 5 },
]

const mockRadar = [
    { subject: 'Liquidez', A: 80, fullMark: 100 },
    { subject: 'Diversif.', A: 65, fullMark: 100 },
    { subject: 'Riesgo', A: 90, fullMark: 100 },
    { subject: 'Rentab.', A: 85, fullMark: 100 },
    { subject: 'Cripto', A: 70, fullMark: 100 },
    { subject: 'Stocks', A: 60, fullMark: 100 },
]

const initialPositions = [
    {
        symbol: 'BTC',
        type: 'CRYPTO',
        quantity: 1.25,
        currentPrice: 68500,
        averageCost: 45000,
        currentValue: 85625,
        unrealizedPLPercent: 52.2,
        unrealizedPL: 40625
    },
    {
        symbol: 'NVDA',
        type: 'STOCK',
        quantity: 150,
        currentPrice: 128.50,
        averageCost: 95.00,
        currentValue: 19275,
        unrealizedPLPercent: 35.2,
        unrealizedPL: 5025
    },
    {
        symbol: 'SPY',
        type: 'STOCK',
        quantity: 45,
        currentPrice: 510.20,
        averageCost: 480.00,
        currentValue: 22959,
        unrealizedPLPercent: 6.2,
        unrealizedPL: 1359
    },
    {
        symbol: 'Liquidez',
        type: 'FIAT',
        quantity: 5000,
        currentPrice: 1,
        averageCost: 1,
        currentValue: 5000,
        unrealizedPLPercent: 0,
        unrealizedPL: 0
    },
]

export function HeroDashboardMock() {
    // We use drag controls to trick WidgetCard into rendering as a div, not a Reorder.Item
    // const controls = useDragControls()

    const [metrics, setMetrics] = useState(initialMetrics)
    const [positions, setPositions] = useState(initialPositions)
    const [allocation, setAllocation] = useState(initialAllocation)

    // Fetch Live Data
    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch('/api/landing-data')
                if (!res.ok) return
                const data = await res.json()

                // Optimized: Combine map and reduce into a single pass
                let totalValue = 0
                let totalCost = 0

                const updatedPositions = positions.map(p => {
                    let newPrice = p.currentPrice
                    if (p.symbol === 'BTC' && data.BTC) newPrice = data.BTC
                    if (p.symbol === 'NVDA' && data.NVDA) newPrice = data.NVDA
                    if (p.symbol === 'SPY' && data.SPY) newPrice = data.SPY

                    const currentValue = newPrice * p.quantity
                    const cost = p.averageCost * p.quantity
                    const unrealizedPL = currentValue - cost
                    const unrealizedPLPercent = ((newPrice - p.averageCost) / p.averageCost) * 100

                    // Accumulate totals during map
                    totalValue += currentValue
                    totalCost += cost

                    return { ...p, currentPrice: newPrice, currentValue, unrealizedPL, unrealizedPLPercent }
                })

                const globalUnrealizedPL = totalValue - totalCost
                const globalROI = (totalCost > 0) ? (globalUnrealizedPL / totalCost) * 100 : 0;

                setPositions(updatedPositions)
                setMetrics({
                    netWorth: totalValue,
                    totalCost: totalCost,
                    globalROI: globalROI,
                    globalUnrealizedPL: globalUnrealizedPL
                })

                // Update Allocation Chart
                // We can also optimize this by calculating it inside the loop above if we wanted to avoid another iteration,
                // but since allocation needs the final totalValue, we do it here or effectively roughly.
                // For now, mapping again is fine as N is small (4 items).
                const newAlloc = updatedPositions.map(p => ({
                    name: p.symbol === 'BTC' ? 'Bitcoin' : p.symbol === 'NVDA' ? 'NVIDIA' : p.symbol === 'SPY' ? 'S&P 500' : 'Liquidez',
                    value: Math.round((p.currentValue / totalValue) * 100)
                }))
                setAllocation(newAlloc)

            } catch (e) {
                console.error("Failed to fetch live landing data", e)
            }
        }

        fetchData()
    }, [])

    return (
        <div className="w-full bg-[#050505] border border-white/10 rounded-xl overflow-hidden shadow-2xl shadow-blue-900/10 flex flex-col relative group">

            {/* Window Chrome / Fake Browser Header */}
            <div className="h-10 border-b border-white/5 bg-[#09090b] flex items-center px-4 justify-between select-none">
                <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500/20 group-hover:bg-red-500/60 transition-colors"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500/20 group-hover:bg-yellow-500/60 transition-colors"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500/20 group-hover:bg-green-500/60 transition-colors"></div>
                </div>

                {/* Omnibar mock */}
                <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-md bg-white/5 text-[10px] text-zinc-400 font-mono border border-white/5">
                    <Lock className="w-3 h-3" />
                    <span>pragma.financial/dashboard</span>
                </div>

                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                    <span className="text-[10px] uppercase font-bold text-zinc-400">Live</span>
                </div>
            </div>

            {/* Content Area - Simulated Dashboard */}
            <div className="p-4 md:p-6 lg:p-8 bg-[#050505] flex flex-col gap-6 scale-[0.9] md:scale-100 origin-top">

                {/* Metric Cards - Privacy Mask Enabled by default via context */}
                <div className="pointer-events-none">
                    <MetricCards
                        netWorth={metrics.netWorth}
                        totalCost={metrics.totalCost}
                        globalROI={metrics.globalROI}
                        globalUnrealizedPL={metrics.globalUnrealizedPL}
                        currency="USD"
                    />
                </div>

                {/* Charts Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <StaticWidgetCard
                        title="Distribución"
                        className="h-80"
                    >
                        <AllocationChart data={allocation} />
                    </StaticWidgetCard>

                    <StaticWidgetCard
                        title="Radar de Riesgo"
                        subtitle="Valuación de Tesis"
                        className="h-80"
                    >
                        <div className="flex items-center justify-center h-full pb-6">
                            <CoherenceRadar data={mockRadar} />
                        </div>
                    </StaticWidgetCard>
                </div>

                {/* Assets Table */}
                <div className="rounded-2xl border border-white/5 bg-stone-900/40 backdrop-blur-sm overflow-hidden pointer-events-none">
                    <div className="p-4 border-b border-white/5 bg-white/[0.02]">
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider">Activos en Cartera</h3>
                    </div>
                    <AssetsWidget
                        positions={metrics.netWorth ? positions : []} // Fallback check
                        currency="USD"
                        getRate={() => 1}
                    />
                </div>
            </div>

            {/* Overlay Gradient to fade out bottom */}
            <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-[#050505] to-transparent pointer-events-none"></div>
        </div>
    )
}
