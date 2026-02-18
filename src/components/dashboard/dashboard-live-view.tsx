'use client'

import { usePrices } from '@/context/price-context'
import { Eye, EyeOff } from 'lucide-react'
import { useSimulation } from '@/context/simulation-context'
import { SerializedAssetPosition } from '@/lib/finance'
import Link from 'next/link'
import Decimal from 'decimal.js'
import { useMemo, useState, useEffect, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { NotificationBell } from '@/components/layout/notification-bell'
import { useDebounce } from '@/hooks/use-debounce'
import { usePortfolioMetrics } from '@/hooks/use-portfolio-metrics'

const DashboardGrid = dynamic(
    () => import('./widgets/dashboard-grid').then(mod => mod.DashboardGrid),
    { ssr: false }
)
import { NetWorthHero } from '@/components/dashboard/net-worth-hero'

interface DashboardLiveViewProps {
    initialPositions: SerializedAssetPosition[]
    transactions: any[]
    portfolioName?: string
}

export function DashboardLiveView({ initialPositions, transactions, portfolioName }: DashboardLiveViewProps) {
    const { prices = {}, exchangeRates = {}, dolarRates = {}, privacyMode, togglePrivacyMode } = usePrices()
    const [currency, setCurrency] = useState<'USD' | 'ARS'>('USD')
    const [isDraggable, setIsDraggable] = useState(false)
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    // Helper to get rate for type - Memoized for performance
    const getRate = useCallback((type: string) => {
        if (type === 'CRYPTO') return dolarRates?.cripto?.venta || 1300
        if (type === 'STOCK' || type === 'ETF') return dolarRates?.contadoconliqui?.venta || 1250
        return dolarRates?.blue?.venta || 1200
    }, [dolarRates])

    // Simulation Context
    const { active: simActive, adjustments } = useSimulation()

    // Using Custom Hook for CLEAN CODE & Logic Separation
    const {
        netWorth,
        totalCost,
        globalROI,
        globalUnrealizedPL,
        valuedPositions,
        allocationData,
        radarData
    } = usePortfolioMetrics({
        transactions,
        exchangeRates,
        prices,
        dolarRates,
        currency,
        simActive,
        adjustments
    })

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
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700" suppressHydrationWarning>
            {/* Top Bar: Actions only */}
            <div className="flex justify-end items-center gap-3">
                <NotificationBell />
                <button
                    onClick={() => setIsDraggable(!isDraggable)}
                    className={`text-[10px] uppercase tracking-widest font-bold px-3 py-1.5 rounded transition-colors border ${isDraggable ? 'bg-green-500 text-black border-green-500' : 'bg-transparent text-zinc-500 border-zinc-800 hover:text-white hover:border-zinc-700'}`}
                >
                    {isDraggable ? 'Guardar' : 'Editar'}
                </button>
                <Link href="/dashboard/transactions/add" className="flex items-center gap-2 bg-white text-black px-4 py-1.5 rounded-full text-xs font-bold hover:bg-zinc-200 transition-all">
                    + Operación
                </Link>
            </div>

            {/* Hero Section */}
            <NetWorthHero
                netWorth={netWorth.toNumber()}
                totalCost={totalCost.toNumber()}
                globalROI={globalROI}
                globalUnrealizedPL={globalUnrealizedPL.toNumber()}
                currency={currency}
                privacyMode={privacyMode}
                togglePrivacyMode={togglePrivacyMode}
                setCurrency={setCurrency}
            />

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
