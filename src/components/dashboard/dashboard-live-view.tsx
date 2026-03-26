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

    // Helper to get rate for type - Memoized for performance
    const getRate = useCallback((type: string) => {
        if (type === 'CRYPTO') return dolarRates?.cripto?.venta || 1300
        if (type === 'STOCK' || type === 'ETF') return dolarRates?.contadoconliqui?.venta || 1250
        return dolarRates?.blue?.venta || 1200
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

            {/* Top Bar: Actions only */}
            <div className="flex justify-end items-center gap-4">
                <MagneticWrapper strength={0.4}>
                    <motion.button
                        onClick={handleExportPDF}
                        disabled={isExporting}
                        whileHover={{ scale: 1.1, y: -2 }}
                        whileTap={{ scale: 0.9 }}
                        className="p-2 rounded-lg transition-colors border border-transparent text-zinc-400 hover:text-white hover:bg-[var(--btn-bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
                        aria-label="Exportar PDF"
                        title="Exportar a PDF"
                    >
                        {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                    </motion.button>
                </MagneticWrapper>
                <NotificationBell />
                <MagneticWrapper strength={0.4}>
                    <motion.button
                        onClick={() => setIsDraggable(!isDraggable)}
                        whileHover={{ scale: 1.1, rotate: 15 }}
                        whileTap={{ scale: 0.9 }}
                        className={`p-2 rounded-lg transition-colors border focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)] ${isDraggable ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'text-zinc-400 border-transparent hover:text-zinc-300 hover:bg-[var(--btn-bg-hover)]'}`}
                        aria-label={isDraggable ? 'Guardar layout' : 'Editar layout'}
                        title={isDraggable ? 'Guardar layout' : 'Editar layout'}
                    >
                        {isDraggable ? (
                            <Check className="w-4 h-4" />
                        ) : (
                            <Settings className="w-4 h-4" />
                        )}
                    </motion.button>
                </MagneticWrapper>
                <MagneticWrapper strength={0.2}>
                    <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.95 }}>
                        <Link id="tour-add-transaction" href="/dashboard/transactions/add" className="flex items-center gap-2 bg-white text-black px-4 py-1.5 rounded-full text-xs font-bold hover:bg-zinc-200 hover:shadow-[0_0_15px_rgba(255,255,255,0.4)] transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)]" aria-label="Registrar nueva operación">
                            + Operación
                        </Link>
                    </motion.div>
                </MagneticWrapper>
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
                allocationData={stableAllocationData}
                radarData={stableRadarData}
                assetsData={valuedPositions}
                currency={currency}
                getRate={getRate}
                isDraggable={isDraggable}
                positions={valuedPositions}
                extendedPrices={extendedPrices}
            />
            {/* FULL AUDIT SECTION */}
            <div className="mt-8 p-4 bg-black/40 border border-white/5 rounded-2xl overflow-hidden">
                <p className="text-[10px] font-bold text-zinc-500 mb-2 uppercase tracking-widest">Full Portfolio Audit (All Events)</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <p className="text-[9px] text-zinc-600 mb-1 uppercase font-bold">Processed Rows</p>
                        <pre className="text-[10px] text-emerald-400 font-mono overflow-auto max-h-60">
                            {JSON.stringify(valuedPositions.map(v => ({ s: v.symbol, q: v.quantity, tc: v.totalCost, v: v.currentValue })), null, 2)}
                        </pre>
                    </div>
                    <div>
                        <p className="text-[9px] text-zinc-600 mb-1 uppercase font-bold">Raw TX Log (Simplified)</p>
                        <pre className="text-[10px] text-amber-500 font-mono overflow-auto max-h-60">
                            {JSON.stringify(transactions.map(t => ({ 
                                type: (t.transaction_type || t.type), 
                                sym: t.asset_symbol, 
                                q: t.quantity, 
                                p: t.price_per_unit, 
                                cur: t.currency 
                            })), null, 2)}
                        </pre>
                    </div>
                </div>
            </div>
        </div>
    )
}
