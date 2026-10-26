'use client'

import { useState, useEffect, memo, useMemo } from 'react'
import { Reorder, m, Variants } from 'framer-motion'
import { WidgetCard } from './widget-card'
import { AssetsWidget } from './assets-widget'
import { ChartsRowWidget } from './charts-row-widget'
import Link from 'next/link'
import { Plus, BarChart3, Clock, Activity, Bell, FolderOpen, TrendingDown, PieChart } from 'lucide-react'
import dynamic from 'next/dynamic'

// Dynamic imports for heavy content
const BenchmarkSection = dynamic(() => import('@/components/dashboard/widgets/benchmark-section').then(mod => mod.BenchmarkSection), {
    loading: () => <div className="h-[200px] w-full bg-zinc-900/20 animate-pulse rounded-xl" />
})
const WealthProjection = dynamic(() => import('@/components/dashboard/simulations/wealth-projection').then(mod => mod.WealthProjection), {
    loading: () => <div className="h-[200px] w-full bg-zinc-900/20 animate-pulse rounded-xl" />
})
const StressTest = dynamic(() => import('@/components/dashboard/simulations/stress-test').then(mod => mod.StressTest), {
    loading: () => <div className="h-[200px] w-full bg-zinc-900/20 animate-pulse rounded-xl" />
})
const AlertsWidget = dynamic(() => import('./alerts-widget').then(mod => mod.AlertsWidget), {
    loading: () => <div className="h-[200px] w-full bg-zinc-900/20 animate-pulse rounded-xl" />
})
const PortfolioList = dynamic(() => import('@/components/dashboard/portfolio-list').then(mod => mod.PortfolioList), {
    loading: () => <div className="h-[200px] w-full bg-zinc-900/20 animate-pulse rounded-xl" />
})
const NewsWidget = dynamic(() => import('./news-widget').then(mod => mod.NewsWidget), {
    loading: () => <div className="h-[300px] w-full bg-zinc-900/20 animate-pulse rounded-xl" />
})
const LiquidityAllocatorWidget = dynamic(() => import('./liquidity-allocator-widget').then(mod => mod.LiquidityAllocatorWidget), {
    loading: () => <div className="h-[200px] w-full bg-zinc-900/20 animate-pulse rounded-xl" />
})

interface DashboardGridProps {
    metricsData: any
    allocationData: any
    radarData: any
    assetsData: any
    currency: 'USD' | 'ARS'
    getRate: (type: string) => number
    isDraggable: boolean
    positions: any[]
    extendedPrices?: Record<string, any>
    portfolioId?: string
}

const DEFAULT_ORDER = ['charts_row', 'assets', 'analysis', 'news']

type AnalysisTab = 'benchmark' | 'projection' | 'stress' | 'alerts' | 'portfolios' | 'leaks' | 'allocator'

const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.04, delayChildren: 0.04 } },
}

export const DashboardGrid = memo(function DashboardGrid({ metricsData, allocationData, radarData, assetsData, currency, getRate, isDraggable, positions, extendedPrices, portfolioId }: DashboardGridProps) {
    const [order, setOrder] = useState(DEFAULT_ORDER)
    const [analysisTab, setAnalysisTab] = useState<AnalysisTab>('benchmark')
    // Cada pestaña se monta la primera vez que se abre y después queda montada
    // (conserva su estado). Montarlas todas al cargar costaba ~300 ms de JS en CPU lenta.
    const [visitedTabs, setVisitedTabs] = useState<AnalysisTab[]>(['benchmark'])
    const openTab = (tab: AnalysisTab) => {
        setAnalysisTab(tab)
        setVisitedTabs(prev => prev.includes(tab) ? prev : [...prev, tab])
    }

    useEffect(() => {
        const saved = localStorage.getItem('pragma_dashboard_layout_v3')
        if (saved) {
            try {
                const parsed = JSON.parse(saved)
                const merged = [...parsed]
                DEFAULT_ORDER.forEach(id => {
                    if (!merged.includes(id)) merged.push(id)
                })
                const filtered = merged.filter(id => DEFAULT_ORDER.includes(id))
                setOrder(filtered)
            } catch (e) {
                setOrder(DEFAULT_ORDER)
            }
        }
    }, [])


    const handleReorder = (newOrder: string[]) => {
        setOrder(newOrder)
        localStorage.setItem('pragma_dashboard_layout_v3', JSON.stringify(newOrder))
    }

    const analysisTabs: { key: AnalysisTab, label: string, icon: React.ReactNode }[] = [
        { key: 'benchmark', label: 'Rendimiento', icon: <BarChart3 className="w-3.5 h-3.5" /> },
        { key: 'projection', label: 'Proyección', icon: <Clock className="w-3.5 h-3.5" /> },
        { key: 'stress', label: 'Stress Test', icon: <Activity className="w-3.5 h-3.5" /> },
        { key: 'leaks', label: 'Leak Finder', icon: <TrendingDown className="w-3.5 h-3.5" /> },
        { key: 'alerts', label: 'Alertas', icon: <Bell className="w-3.5 h-3.5" /> },
        { key: 'portfolios', label: 'Portafolios', icon: <FolderOpen className="w-3.5 h-3.5" /> },
        { key: 'allocator', label: 'Proyector Liquidez', icon: <PieChart className="w-3.5 h-3.5" /> },
    ]

    const activeSymbols = useMemo(() => {
        return Array.from(new Set(positions.map(p => p.symbol).filter(s => s !== 'Liquidez')))
    }, [positions])

    return (
        <m.div
            className="space-y-4"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
        >
            {/* Los ítems son Reorder.Item (drag + layout, miden el DOM) solo en modo edición */}
            <Reorder.Group as="div" axis="y" values={order} onReorder={handleReorder} className="space-y-6">
                {order.map(id => {
                    if (id === 'charts_row') {
                        return (
                            <ChartsRowWidget
                                key={id}
                                id={id}
                                isDraggable={isDraggable}
                                allocationData={allocationData}
                                radarData={radarData}
                            />
                        )
                    }

                    if (id === 'assets') {
                        return (
                            <WidgetCard key={id} id="tour-asset-breakdown" title="Desglose de Activos" subtitle="Real-Time" isDraggable={isDraggable} reorder={isDraggable}>
                                <AssetsWidget positions={assetsData} currency={currency} getRate={getRate} extendedPrices={extendedPrices} portfolioId={portfolioId} />
                            </WidgetCard>
                        )
                    }

                    if (id === 'analysis') {
                        return (
                            <WidgetCard key={id} id="tour-analysis-section" title="Análisis" isDraggable={isDraggable} reorder={isDraggable}>
                                {/* Tab Navigation — flat hierarchy, no nested tabs */}
                                <div className="px-4 md:px-5 pt-4 md:pt-5">
                                    <div className="flex items-center gap-1 p-1 bg-zinc-900/60 rounded-lg overflow-x-auto" role="tablist" aria-label="Secciones de análisis">
                                        {analysisTabs.map(tab => (
                                            <m.button
                                                key={tab.key}
                                                id={`tour-tab-${tab.key}`}
                                                whileTap={{ scale: 0.95 }}
                                                onClick={() => openTab(tab.key)}
                                                role="tab"
                                                aria-selected={analysisTab === tab.key}
                                                className={`flex items-center gap-2 px-3 py-2 rounded-md text-micro font-bold uppercase tracking-wider transition-colors duration-[var(--transition-base)] whitespace-nowrap focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)] ${analysisTab === tab.key
                                                    ? 'bg-[var(--tab-bg-active)] text-[var(--tab-text-active)] shadow-[var(--tab-shadow-active)]'
                                                    : 'text-[var(--tab-text-default)] hover:text-[var(--tab-text-hover)] hover:bg-[var(--tab-bg-hover)]'
                                                    }`}
                                            >
                                                {tab.icon}
                                                {tab.label}
                                            </m.button>
                                        ))}
                                    </div>
                                </div>

                                {/* Tab Content — mounted on first visit, then hidden with CSS to preserve state */}
                                <div className="p-4 md:p-5">
                                    <div role="tabpanel" style={{ display: analysisTab === 'benchmark' ? 'block' : 'none' }}>
                                        {visitedTabs.includes('benchmark') && (<>
                                            <BenchmarkSection positions={positions} isWidget={true} />
                                        </>)}
                                    </div>
                                    <div role="tabpanel" style={{ display: analysisTab === 'projection' ? 'block' : 'none' }}>
                                        {visitedTabs.includes('projection') && (<>
                                            <WealthProjection initialWealth={metricsData.netWorth} currency={currency} />
                                        </>)}
                                    </div>
                                    <div role="tabpanel" style={{ display: analysisTab === 'stress' ? 'block' : 'none' }}>
                                        {visitedTabs.includes('stress') && (<>
                                            <StressTest positions={positions} />
                                        </>)}
                                    </div>
                                    <div role="tabpanel" style={{ display: analysisTab === 'leaks' ? 'block' : 'none' }}>
                                        {visitedTabs.includes('leaks') && (<>
                                            <div className="space-y-6">
                                                <div className="flex items-center justify-between">
                                                    <h4 className="text-xs font-bold uppercase tracking-widest text-emerald-400">Análisis de Fugas</h4>
                                                    <Link href="/dashboard/leak-finder" className="text-micro font-bold uppercase tracking-widest text-zinc-500 hover:text-white transition-colors">
                                                        Abrir Herramienta Full →
                                                    </Link>
                                                </div>
                                                <div className="p-8 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 text-center space-y-4">
                                                    <p className="text-sm text-zinc-400">
                                                        Detecta gastos recurrentes que están erosionando tu riqueza a largo plazo. 
                                                        ¿Sabías que $50/mes se convierten en <span className="text-white font-bold">$9,000</span> en 10 años?
                                                    </p>
                                                    <Link href="/dashboard/leak-finder" className="inline-block bg-emerald-500 text-black px-6 py-2 rounded-full text-micro font-black uppercase tracking-widest hover:bg-emerald-400 transition">
                                                        Empezar Análisis
                                                    </Link>
                                                </div>
                                            </div>
                                        </>)}
                                    </div>
                                    <div role="tabpanel" style={{ display: analysisTab === 'alerts' ? 'block' : 'none' }}>
                                        {visitedTabs.includes('alerts') && (<>
                                            <AlertsWidget />
                                        </>)}
                                    </div>
                                    <div role="tabpanel" style={{ display: analysisTab === 'portfolios' ? 'block' : 'none' }}>
                                        {visitedTabs.includes('portfolios') && (<>
                                            <div className="space-y-4">
                                                <div className="flex justify-end">
                                                    <Link href="/dashboard/portfolios/new" className="flex items-center gap-2 text-micro font-bold uppercase tracking-widest text-zinc-400 hover:text-white transition-colors border border-zinc-800 rounded px-2 py-1 hover:border-zinc-600">
                                                        <Plus className="w-3 h-3" /> Crear
                                                    </Link>
                                                </div>
                                                <PortfolioList hideHeader={true} />
                                            </div>
                                        </>)}
                                    </div>
                                    <div role="tabpanel" style={{ display: analysisTab === 'allocator' ? 'block' : 'none' }}>
                                        {visitedTabs.includes('allocator') && (<>
                                            <LiquidityAllocatorWidget positions={positions} />
                                        </>)}
                                    </div>
                                </div>
                            </WidgetCard>
                        )
                    }

                    if (id === 'news') {
                        return (
                            <WidgetCard key={id} id="tour-news-feed" title="Noticias Relevantes" isDraggable={isDraggable} reorder={isDraggable}>
                                <NewsWidget symbols={activeSymbols} />
                            </WidgetCard>
                        )
                    }

                    return null
                })}
            </Reorder.Group>
        </m.div>
    )
})
