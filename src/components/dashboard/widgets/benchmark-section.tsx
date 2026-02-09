
'use client'

import { useState, useEffect } from 'react'
import { SerializedAssetPosition } from '@/lib/finance'
import { BenchmarkChart } from '@/components/dashboard/charts/benchmark-chart'
import { RiskMetrics } from '@/components/dashboard/widgets/risk-metrics'
import { Activity } from 'lucide-react'

interface BenchmarkSectionProps {
    positions: SerializedAssetPosition[]
    isWidget?: boolean
}

export function BenchmarkSection({ positions, isWidget = false }: BenchmarkSectionProps) {
    const [data, setData] = useState<{ chart: any[], metrics: any } | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (positions.length === 0) {
            setLoading(false)
            return
        }

        async function load() {
            setLoading(true)
            try {
                const res = await fetch('/api/analytics/benchmark', {
                    method: 'POST',
                    body: JSON.stringify({ positions }),
                    headers: { 'Content-Type': 'application/json' }
                })
                const json = await res.json()
                setData(json)
            } catch (e) {
                console.error("Benchmark fetch failed", e)
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [positions])

    if (positions.length === 0) return null

    // If widget, we remove the outer padding/border as WidgetCard handles it
    const containerClass = isWidget
        ? "space-y-6"
        : "space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300"

    return (
        <div className={containerClass}>
            {!isWidget && (
                <div className="flex items-center gap-2 mb-4">
                    <Activity className="w-5 h-5 text-green-400" />
                    <h2 className="text-xl font-bold text-white">Análisis de Rendimiento & Riesgo</h2>
                </div>
            )}

            {loading ? (
                <div className="h-64 border border-zinc-800 rounded-xl bg-zinc-900/50 flex items-center justify-center animate-pulse">
                    <span className="text-zinc-500 text-sm">Analizando mercado histórico...</span>
                </div>
            ) : data ? (
                <>
                    <div className={`${isWidget ? 'bg-transparent border-0 p-0' : 'bg-zinc-900/50 border border-zinc-800 rounded-xl p-6'}`}>
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-widest">Backtesting (1 AÑO)</h3>
                            <span className="text-[10px] text-zinc-600 bg-zinc-900 border border-zinc-800 px-2 py-1 rounded">Simulación basada en tenencia actual</span>
                        </div>
                        <BenchmarkChart data={data.chart} />
                    </div>

                    <RiskMetrics data={data.metrics} />
                </>
            ) : (
                <div className="h-32 border border-zinc-800 rounded-xl bg-zinc-900/50 flex items-center justify-center">
                    <span className="text-zinc-500 text-sm">No se pudieron cargar los datos de referencia.</span>
                </div>
            )}
        </div>
    )
}
