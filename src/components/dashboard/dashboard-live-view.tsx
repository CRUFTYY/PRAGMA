'use client'

import { usePrices } from '@/context/price-context'
import { Eye, EyeOff, Settings, Check, Download, Loader2 } from 'lucide-react'
import { useSimulation } from '@/context/simulation-context'
import { SerializedAssetPosition } from '@/lib/finance'
import Link from 'next/link'
import Decimal from 'decimal.js'
import { useMemo, useState, useEffect, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { NotificationBell } from '@/components/layout/notification-bell'
import { useDebounce } from '@/hooks/use-debounce'
import { usePortfolioMetrics } from '@/hooks/use-portfolio-metrics'
import { motion } from 'framer-motion'
import { MagneticWrapper } from '@/components/ui/magnetic-wrapper'
import { generateDashboardPDF } from '@/lib/pdf-generator'
import { sileo as toast } from 'sileo'

const DashboardGrid = dynamic(
    () => import('./widgets/dashboard-grid').then(mod => mod.DashboardGrid),
    { ssr: false }
)
import { NetWorthHero } from '@/components/dashboard/net-worth-hero'
import { PdfReportTemplate } from '@/components/dashboard/pdf-report-template'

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
    const [isExporting, setIsExporting] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    const handleExportPDF = async () => {
        try {
            setIsExporting(true)
            await toast.promise(generateDashboardPDF({
                elementId: 'pdf-report-payload',
                filenamePrefix: `PRAGMA_${portfolioName || 'General'}`,
                theme: 'dark' // We can make this dynamic if the app supports light mode later
            }), {
                loading: { title: 'Generando reporte PDF...' },
                success: { title: 'Reporte descargado correctamente' },
                error: { title: 'Error al generar el reporte' }
            })
        } catch (error) {
            console.error(error)
        } finally {
            setIsExporting(false)
        }
    }

    // Helper to get rate for type - Unificado: todo usa MEP excepto stablecoins (cripto)
    // NOTA: Esta función recibe 'type' del activo. Para el caso de stablecoins,
    // el tipo es 'FIAT' y el cálculo ya se maneja correctamente en use-portfolio-metrics.
    // Aquí usamos MEP como tasa universal para display de precio/costo.
    const getRate = useCallback((type: string) => {
        return dolarRates?.bolsa?.venta || dolarRates?.contadoconliqui?.venta || 1250
    }, [dolarRates])

    // Simulation Context
    const { active: simActive, adjustments } = useSimulation()

    // Price Snapshotting for Chart Stability
    // We only update the chart snapshot when transactions change or on initial load
    const [priceSnapshot, setPriceSnapshot] = useState<Record<string, number>>({})
    
    useEffect(() => {
        if (Object.keys(prices).length > 0) {
            setPriceSnapshot(prices)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [transactions])

    const hasPrices = Object.keys(prices).length > 0
    useEffect(() => {
        if (hasPrices && Object.keys(priceSnapshot).length === 0) {
            setPriceSnapshot(prices)
        }
    }, [hasPrices, priceSnapshot])

    // 1. Stable Metrics (for charts)
    const {
        allocationData: stableAllocationData,
        radarData: stableRadarData
    } = usePortfolioMetrics({
        transactions,
        exchangeRates,
        prices: priceSnapshot, // Use snapshot
        dolarRates,
        currency,
        simActive,
        adjustments
    })

    // 2. Live Metrics (for Hero and Assets List)
    const {
        netWorth,
        totalCost,
        globalROI,
        globalUnrealizedPL,
        valuedPositions
    } = usePortfolioMetrics({
        transactions,
        exchangeRates,
        prices, // Use live prices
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
            {/* Hidden PDF Report Payload Template */}
            <PdfReportTemplate
                netWorth={netWorth.toNumber()}
                totalCost={totalCost.toNumber()}
                globalROI={globalROI}
                globalUnrealizedPL={globalUnrealizedPL.toNumber()}
                currency={currency}
                positions={valuedPositions}
                portfolioName={portfolioName}
            />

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
                allocationData={stableAllocationData}
                radarData={stableRadarData}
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
