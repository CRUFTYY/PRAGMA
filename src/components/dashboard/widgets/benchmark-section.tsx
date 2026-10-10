
'use client'

import { useState, useEffect, useMemo, useRef, useCallback, memo } from 'react'
import { SerializedAssetPosition } from '@/lib/finance'
import { BenchmarkChart } from '@/components/dashboard/charts/benchmark-chart'
import { RiskMetrics } from '@/components/dashboard/widgets/risk-metrics'
import { Activity } from 'lucide-react'

interface BenchmarkSectionProps {
    positions: SerializedAssetPosition[]
    isWidget?: boolean
}

export const BenchmarkSection = memo(function BenchmarkSection({ positions, isWidget = false }: BenchmarkSectionProps) {
    const [data, setData] = useState<{ chart: any[], metrics: any } | null>(null)
    const [loading, setLoading] = useState(true)
    const positionsRef = useRef(positions)
    positionsRef.current = positions

    // Generate a signature that only changes when portfolio composition changes (buying/selling)
    const portfolioSignature = useMemo(() => positions.map(p => `${p.symbol}:${p.quantity}`).sort().join('|'), [positions])

    // Fetch benchmark data (shared logic)
    const fetchBenchmark = useCallback(async (showLoading: boolean) => {
        const currentPositions = positionsRef.current
        if (currentPositions.length === 0) return

        if (showLoading) setLoading(true)

        try {
            const res = await fetch('/api/analytics/benchmark', {
                method: 'POST',
                body: JSON.stringify({ positions: currentPositions }),
                headers: { 'Content-Type': 'application/json' }
            })
            const json = await res.json().catch(() => null)
            // Un error de la API (401/429/503) o un gráfico vacío no son datos: mostrar el estado de error
            if (!res.ok || !Array.isArray(json?.chart) || json.chart.length === 0) {
                setData(null)
                return
            }
            setData(json)
        } catch (e) {
            console.error("Benchmark fetch failed", e)
            setData(null)
        } finally {
            setLoading(false)
        }
    }, [])

    // Fetch on composition change (immediate, with loading state on first load)
    useEffect(() => {
        if (positions.length === 0) {
            setLoading(false)
            return
        }
        fetchBenchmark(!data)
    }, [portfolioSignature])

    // Silent background refresh every 10 minutes
    useEffect(() => {
        if (positions.length === 0) return

        const interval = setInterval(() => {
            fetchBenchmark(false) // Silent — no loading flicker
        }, 10 * 60 * 1000)

        return () => clearInterval(interval)
    }, [fetchBenchmark])

    if (positions.length === 0) return null

    // If widget, we remove the outer padding/border as WidgetCard handles it
    const containerClass = isWidget
        ? "space-y-6"
        : "space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300"

    return (
        <div className={containerClass}>
            {!isWidget && (
                <div className="flex items-center gap-2 mb-4">
                    <Activity className="w-5 h-5 text-emerald-400" />
                    <h2 className="text-xl font-bold text-white">Análisis de Rendimiento & Riesgo</h2>
                </div>
            )}

            {loading ? (
                <div className="h-64 border border-[var(--widget-border)] rounded-xl bg-[var(--widget-bg)] flex items-center justify-center animate-pulse">
                    <span className="text-[var(--text-tertiary)] text-sm">Analizando mercado histórico…</span>
                </div>
            ) : data ? (
                <>
                    <div className={`${isWidget ? 'bg-transparent border-0 p-0' : 'bg-[var(--widget-bg)] border border-[var(--widget-border)] rounded-xl p-[var(--card-padding-lg)]'}`}>
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-sm font-bold text-[var(--text-secondary)] uppercase tracking-widest">Backtesting (1 AÑO)</h3>
                            <span className="text-micro text-[var(--text-muted)] bg-[var(--widget-header-bg)] border border-[var(--widget-border)] px-2 py-1 rounded">Simulación basada en tenencia actual (excluye liquidez fiat)</span>
                        </div>
                        <BenchmarkChart data={data.chart} />
                    </div>

                    {data.metrics && <RiskMetrics data={data.metrics} />}
                </>
            ) : (
                <div className="h-64 border border-[var(--widget-border)] rounded-xl bg-[var(--widget-bg)] flex flex-col items-center justify-center gap-3 px-6 text-center">
                    <span className="text-[var(--text-secondary)] text-sm font-medium">No pudimos cargar el historial de precios.</span>
                    <span className="text-[var(--text-tertiary)] text-xs max-w-sm">El proveedor de datos de mercado no respondió. Suele resolverse en unos minutos.</span>
                    <button
                        type="button"
                        onClick={() => fetchBenchmark(true)}
                        className="mt-1 px-4 min-h-10 rounded-lg border border-white/10 text-sm font-semibold text-white hover:bg-white/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
                    >
                        Reintentar
                    </button>
                </div>
            )}
        </div>
    )
})
