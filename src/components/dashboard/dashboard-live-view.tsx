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
    const { prices = {}, extendedPrices = {}, exchangeRates = {}, dolarRates = {}, privacyMode, togglePrivacyMode } = usePrices()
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
            <div className="space-y-6 animate-pulse" suppressHydrationWarning>
                {/* Hero skeleton */}
                <div className="h-28 bg-zinc-900 rounded-3xl border border-zinc-800"></div>
                {/* Charts row skeleton */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="h-80 bg-zinc-900 rounded-2xl border border-zinc-800"></div>
                    <div className="h-80 bg-zinc-900 rounded-2xl border border-zinc-800"></div>
                </div>
                {/* Assets skeleton */}
                <div className="h-48 bg-zinc-900 rounded-2xl border border-zinc-800"></div>
            </div>
        )
    }

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-24" suppressHydrationWarning>
            {/* Top Bar: Actions only */}
            <div className="flex justify-end items-center gap-2">
                <NotificationBell />
                <button
                    onClick={() => setIsDraggable(!isDraggable)}
                    className={`p-2 rounded-lg transition-all border ${isDraggable ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'text-zinc-400 border-transparent hover:text-zinc-300 hover:bg-white/5'}`}
                    aria-label={isDraggable ? 'Guardar layout' : 'Editar layout'}
                    title={isDraggable ? 'Guardar layout' : 'Editar layout'}
                >
                    {isDraggable ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                    ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></svg>
                    )}
                </button>
                <Link id="tour-add-transaction" href="/dashboard/transactions/add" className="flex items-center gap-2 bg-white text-black px-4 py-1.5 rounded-full text-xs font-bold hover:bg-zinc-200 transition-all">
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
                extendedPrices={extendedPrices}
            />
        </div>
    )
}
