'use client'

import { useState, useEffect, useMemo } from 'react'
import { AlertCircle } from 'lucide-react'
import {
    CartesianGrid,
    ComposedChart,
    Line,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts'
import { format, subDays, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'

type DolarHistory = {
    fecha: string
    compra: number
    venta: number
}

type ChartData = {
    date: string
    label: string
    oficial: number
    blue: number
    mep?: number
    ccl?: number
    gap: number
}

const CHART_STYLE = {
    ccl: '#34d399',
    mep: '#e4e8e5',
    blue: '#d6be92',
    oficial: '#7e8882',
    grid: 'rgba(255, 255, 255, 0.06)',
    tooltipBg: '#101312',
    tooltipBorder: 'rgba(255, 255, 255, 0.16)',
    tick: '#9aa39d',
} as const

export function GapHistoryChart() {
    const [data, setData] = useState<ChartData[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [period, setPeriod] = useState<90 | 180 | 365>(365)

    useEffect(() => {
        let cancelled = false
        const fetchData = async () => {
            setLoading(true)
            try {
                const [oficialRes, blueRes, mepRes, cclRes] = await Promise.all([
                    fetch('https://api.argentinadatos.com/v1/cotizaciones/dolares/oficial'),
                    fetch('https://api.argentinadatos.com/v1/cotizaciones/dolares/blue'),
                    fetch('https://api.argentinadatos.com/v1/cotizaciones/dolares/bolsa'),
                    fetch('https://api.argentinadatos.com/v1/cotizaciones/dolares/contadoconliqui'),
                ])

                if (!oficialRes.ok || !blueRes.ok) {
                    throw new Error('Error al conectar con ArgentinaDatos')
                }

                const [oficialData, blueData, mepData, cclData]: [
                    DolarHistory[],
                    DolarHistory[],
                    DolarHistory[],
                    DolarHistory[],
                ] = await Promise.all([
                    oficialRes.json(),
                    blueRes.json(),
                    mepRes.ok ? mepRes.json() : Promise.resolve([]),
                    cclRes.ok ? cclRes.json() : Promise.resolve([]),
                ])

                const cutoffDate = subDays(new Date(), period)
                const toMap = (list: DolarHistory[]) => {
                    const map = new Map<string, number>()
                    for (const item of list) {
                        const d = parseISO(item.fecha)
                        if (!Number.isNaN(d.getTime()) && d >= cutoffDate) {
                            map.set(item.fecha.split('T')[0], item.venta)
                        }
                    }
                    return map
                }

                const oficialMap = toMap(oficialData)
                const blueMap = toMap(blueData)
                const mepMap = toMap(mepData)
                const cclMap = toMap(cclData)

                const dates = Array.from(blueMap.keys()).sort()
                const rows: ChartData[] = []

                for (const date of dates) {
                    const oficial = oficialMap.get(date) || 0
                    const blue = blueMap.get(date) || 0
                    const mep = mepMap.get(date)
                    const ccl = cclMap.get(date)
                    if (oficial <= 0 || blue <= 0) continue

                    const refDollar = ccl && ccl > 0 ? ccl : mep && mep > 0 ? mep : blue
                    const gap = ((refDollar - oficial) / oficial) * 100
                    const parsed = parseISO(date)
                    const label = Number.isNaN(parsed.getTime())
                        ? date
                        : format(parsed, 'dd MMM', { locale: es })

                    rows.push({ date, label, oficial, blue, mep, ccl, gap })
                }

                if (!cancelled) {
                    setData(rows)
                    setError(null)
                }
            } catch {
                if (!cancelled) {
                    setError('No se pudieron cargar las cotizaciones históricas.')
                }
            } finally {
                if (!cancelled) setLoading(false)
            }
        }

        fetchData()
        return () => {
            cancelled = true
        }
    }, [period])

    const stats = useMemo(() => {
        if (data.length === 0) return { current: 0, max: 0, min: 0 }
        const gaps = data.map((d) => d.gap)
        return {
            current: gaps[gaps.length - 1] ?? 0,
            max: Math.max(...gaps),
            min: Math.min(...gaps),
        }
    }, [data])

    return (
        <div className="pv2-dash-panel p-4 sm:p-6 space-y-5 h-full flex flex-col justify-between">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 className="pv2-heading text-lg text-[var(--pv2-ink-strong)]">
                        Evolución de brecha cambiaria
                    </h2>
                    <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                        Comparativa histórica entre Dólar Oficial, MEP, CCL y Blue (ArgentinaDatos).
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <span className="pv2-mono text-xs px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/10 text-[var(--pv2-ink-strong)]">
                        Brecha actual: {stats.current.toFixed(1).replace('.', ',')}%
                    </span>
                    <div className="inline-flex rounded-lg bg-black/45 p-0.5 border border-[var(--pv2-line)]">
                        {([
                            { d: 90 as const, label: '90D' },
                            { d: 180 as const, label: '180D' },
                            { d: 365 as const, label: '1A' },
                        ]).map((opt) => (
                            <button
                                key={opt.d}
                                type="button"
                                onClick={() => setPeriod(opt.d)}
                                className={`px-2.5 py-1 rounded-md pv2-mono text-[11px] transition-colors cursor-pointer ${
                                    period === opt.d
                                        ? 'bg-[#f8faf8] text-[#080a09] font-semibold'
                                        : 'text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                }`}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[11px] text-[var(--pv2-muted)]">
                <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-[#34d399]" /> CCL
                </span>
                <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-[#e4e8e5]" /> MEP
                </span>
                <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-[#d6be92]" /> Blue
                </span>
                <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 border-t border-dashed border-[#7e8882]" /> Oficial
                </span>
                {data.length > 0 && (
                    <span className="ml-auto pv2-mono text-[11px] text-[var(--pv2-faint)]">
                        Rango brecha: {stats.min.toFixed(0)}% – {stats.max.toFixed(0)}%
                    </span>
                )}
            </div>

            {loading ? (
                <div className="h-[250px] rounded-xl bg-white/[0.02] border border-[var(--pv2-line)] animate-pulse" />
            ) : error ? (
                <div className="h-[250px] rounded-xl border border-dashed border-[var(--pv2-line)] flex flex-col items-center justify-center gap-2 text-center p-6">
                    <AlertCircle className="w-5 h-5 text-[var(--pv2-warning)]" aria-hidden="true" />
                    <p className="text-xs text-[var(--pv2-muted)]">{error}</p>
                </div>
            ) : (
                <figure
                    role="img"
                    aria-label={`Evolución histórica de tipos de cambio argentinos; brecha actual ${stats.current.toFixed(1)}%`}
                    className="h-[250px] w-full min-w-0"
                >
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={CHART_STYLE.grid} />
                            <XAxis
                                dataKey="label"
                                axisLine={false}
                                tickLine={false}
                                minTickGap={28}
                                tick={{ fill: CHART_STYLE.tick, fontSize: 11 }}
                            />
                            <YAxis
                                width={48}
                                axisLine={false}
                                tickLine={false}
                                domain={['auto', 'auto']}
                                tick={{ fill: CHART_STYLE.tick, fontSize: 11 }}
                                tickFormatter={(v: number) => `$${Math.round(v)}`}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: CHART_STYLE.tooltipBg,
                                    borderColor: CHART_STYLE.tooltipBorder,
                                    borderRadius: 12,
                                    fontFamily: 'var(--pv2-font-mono)',
                                    fontSize: 12,
                                    color: '#f8faf8',
                                }}
                                formatter={(value: unknown, name: unknown) => [
                                    `$${Number(value).toLocaleString('es-AR', { maximumFractionDigits: 1 })}`,
                                    String(name),
                                ]}
                            />
                            <Line type="monotone" dataKey="ccl" name="CCL ($)" stroke={CHART_STYLE.ccl} strokeWidth={2} dot={false} />
                            <Line type="monotone" dataKey="mep" name="MEP ($)" stroke={CHART_STYLE.mep} strokeWidth={1.6} dot={false} />
                            <Line type="monotone" dataKey="blue" name="Blue ($)" stroke={CHART_STYLE.blue} strokeWidth={1.5} dot={false} />
                            <Line type="monotone" dataKey="oficial" name="Oficial ($)" stroke={CHART_STYLE.oficial} strokeWidth={1.4} strokeDasharray="4 4" dot={false} />
                        </ComposedChart>
                    </ResponsiveContainer>
                </figure>
            )}
        </div>
    )
}
