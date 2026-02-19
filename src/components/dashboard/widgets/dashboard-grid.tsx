'use client'

import { useState, useEffect, memo } from 'react'
import { Reorder } from 'framer-motion'
import { WidgetCard } from './widget-card'
import { MetricCards } from '@/components/dashboard/metric-cards'
import { AssetsWidget } from './assets-widget'
import { PortfolioList } from '@/components/dashboard/portfolio-list'
import { ChartsRowWidget } from './charts-row-widget'
import { BenchmarkSection } from '@/components/dashboard/widgets/benchmark-section'
import { SimulationPanel } from '@/components/dashboard/widgets/simulation-panel'
import { AlertsWidget } from './alerts-widget'
import Link from 'next/link'
import { Plus } from 'lucide-react'

interface DashboardGridProps {
    metricsData: any
    allocationData: any
    radarData: any
    assetsData: any
    currency: 'USD' | 'ARS'
    getRate: (type: string) => number
    isDraggable: boolean
    positions: any[]
}

const DEFAULT_ORDER = ['metrics', 'charts_row', 'assets', 'benchmark', 'simulation', 'alerts', 'portfolios']

export const DashboardGrid = memo(function DashboardGrid({ metricsData, allocationData, radarData, assetsData, currency, getRate, isDraggable, positions }: DashboardGridProps) {
    const [order, setOrder] = useState(DEFAULT_ORDER)

    useEffect(() => {
        const saved = localStorage.getItem('pragma_dashboard_layout_v2')
        if (saved) {
            try {
                const parsed = JSON.parse(saved)
                // Merge any new widgets from DEFAULT_ORDER that aren't in saved
                const merged = [...parsed]
                DEFAULT_ORDER.forEach(id => {
                    if (!merged.includes(id)) {
                        merged.push(id)
                    }
                })
                // Also remove any widgets that no longer exist in DEFAULT_ORDER
                const filtered = merged.filter(id => DEFAULT_ORDER.includes(id))
                setOrder(filtered)
            } catch (e) {
                setOrder(DEFAULT_ORDER)
            }
        }
    }, [])

    const handleReorder = (newOrder: string[]) => {
        setOrder(newOrder)
        localStorage.setItem('pragma_dashboard_layout_v2', JSON.stringify(newOrder))
    }

    return (
        <div className="space-y-4">

            <Reorder.Group axis="y" values={order} onReorder={handleReorder} className="space-y-6">
                {order.map(id => {
                    if (id === 'metrics') {
                        return (
                            <Reorder.Item key={id} value={id} dragListener={false}>
                                <MetricCards {...metricsData} currency={currency} />
                            </Reorder.Item>
                        )
                    }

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
                            <WidgetCard key={id} id={id} title="Desglose de Activos" subtitle="Real-Time" isDraggable={isDraggable}>
                                <AssetsWidget positions={assetsData} currency={currency} getRate={getRate} />
                            </WidgetCard>
                        )
                    }

                    if (id === 'benchmark') {
                        return (
                            <WidgetCard key={id} id={id} title="Análisis de Rendimiento & Riesgo" subtitle="Backtesting y Volatilidad" isDraggable={isDraggable}>
                                <BenchmarkSection positions={positions} isWidget={true} />
                            </WidgetCard>
                        )
                    }

                    if (id === 'simulation') {
                        return (
                            <WidgetCard key={id} id={id} title="Laboratorio de Simulación" subtitle="Proyecciones y Stress Test" isDraggable={isDraggable}>
                                <SimulationPanel positions={positions} netWorth={metricsData.netWorth} currency={currency} isWidget={true} />
                            </WidgetCard>
                        )
                    }

                    if (id === 'alerts') {
                        return (
                            <WidgetCard key={id} id={id} title="Alertas de Precio" subtitle="Notificaciones In-App" isDraggable={isDraggable}>
                                <AlertsWidget />
                            </WidgetCard>
                        )
                    }

                    if (id === 'portfolios') {
                        return (
                            <WidgetCard
                                key={id}
                                id={id}
                                title="Mis Portafolios"
                                isDraggable={isDraggable}
                                action={
                                    <Link href="/dashboard/portfolios/new" className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-white transition-colors border border-zinc-800 rounded px-2 py-1 hover:border-zinc-600">
                                        <Plus className="w-3 h-3" /> Crear
                                    </Link>
                                }
                            >
                                <PortfolioList hideHeader={true} />
                            </WidgetCard>
                        )
                    }

                    return null
                })}
            </Reorder.Group>
        </div>
    )
})
