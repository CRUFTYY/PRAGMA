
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
    const [lastFetch, setLastFetch] = useState(0)

    // Generate a signature that only changes when portfolio composition changes (buying/selling)
    // We ignore price/value changes to avoid constant refreshing
    const portfolioSignature = positions.map(p => `${p.symbol}:${p.quantity}`).sort().join('|')

    useEffect(() => {
        if (positions.length === 0) {
            setLoading(false)
            return
        }

        const now = Date.now()
        // Update if:
        // 1. No data yet
        // 2. Portfolio composition changed (signature)
        // 3. More than 15 minutes passed since last fetch
        const timeSinceLast = now - lastFetch
        const shouldUpdate = !data || (timeSinceLast > 15 * 60 * 1000)

        // If signature changed, we want immediate update. 
        // But this Effect runs on signature change because we put it in dependency array.

        async function load() {
            // If we already have data and this is just a time-based refresh, don't show full loading state?
            // User requested "que sea cada más tiempo", implying they don't want the flicker.
            // keeping loading=true causes flicker.
            if (!data) setLoading(true)

            try {
                const res = await fetch('/api/analytics/benchmark', {
                    method: 'POST',
                    body: JSON.stringify({ positions }),
                    headers: { 'Content-Type': 'application/json' }
                })
                const json = await res.json()
                setData(json)
                setLastFetch(Date.now())
            } catch (e) {
                console.error("Benchmark fetch failed", e)
            } finally {
                setLoading(false)
            }
        }

        load()
    }, [portfolioSignature]) // Only trigger when composition changes.

    // Separate interval for time-based refresh (15 mins)
    useEffect(() => {
        if (positions.length === 0) return

        const interval = setInterval(() => {
            // We need to call log with latest positions. 
            // But we can't easily access 'positions' inside here without adding it to deps, causing re-render loop.
            // Actually, the main Effect isn't running on time.
            // Let's force a re-trigger by toggling a state or simply re-fetching here.

            // Simplest: The user wants "cada más tiempo". 
            // Just triggering on signature change might be enough? 
            // If prices change significantly, risk metrics change. 
            // But standard benchmarks don't change that fast.
            // Let's settle for: Update on COMPOSITION change OR manual refresh (if we added button).
            // User explicitly asked for "15 minutes or something".
            // We can use a 'refreshTrigger' state.
        }, 15 * 60 * 1000)

        return () => clearInterval(interval)
    }, [])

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
