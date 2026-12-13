'use client'

import { useState, useEffect, useMemo } from 'react'
import { AlertCircle } from 'lucide-react'
import {
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts'
import { format, subDays, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'

type APIResponse = {
    fecha: string
    valor?: number
    compra?: number
    venta?: number
}

type ChartData = {
    date: string
    label: string
    uva: number
    oficial: number
    blue: number
    uvaNormalized: number
    oficialNormalized: number
    blueNormalized: number
}

const CHART_STYLE = {
    uva: '#d6be92',
    blue: '#34d399',
    oficial: '#7e8882',
    grid: 'rgba(255, 255, 255, 0.06)',
    tooltipBg: '#101312',
    tooltipBorder: 'rgba(255, 255, 255, 0.16)',
    tick: '#9aa39d',
} as const

export function InflationVsDollarChart() {
    const [data, setData] = useState<ChartData[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [period, setPeriod] = useState<90 | 180 | 365>(365)

    useEffect(() => {
        let cancelled = false
        const fetchData = async () => {
            setLoading(true)
            try {
                const [uvaRes, oficialRes, blueRes] = await Promise.all([
                    fetch('https://api.argentinadatos.com/v1/finanzas/indices/uva/'),
                    fetch('https://api.argentinadatos.com/v1/cotizaciones/dolares/oficial'),
                    fetch('https://api.argentinadatos.com/v1/cotizaciones/dolares/blue'),
                ])

                if (!uvaRes.ok || !oficialRes.ok || !blueRes.ok) {
                    throw new Error('Error al conectar con ArgentinaDatos')
                }

                const [uvaData, oficialData, blueData]: [APIResponse[], APIResponse[], APIResponse[]] =
                    await Promise.all([uvaRes.json(), oficialRes.json(), blueRes.json()])

                const cutoffDate = subDays(new Date(), period)
                const now = new Date()

                const createMap = (list: APIResponse[], valueKey: 'valor' | 'venta') => {
                    const map = new Map<string, number>()
                    for (const item of list) {
                        const d = parseISO(item.fecha)
                        if (!Number.isNaN(d.getTime()) && d >= cutoffDate && d <= now) {
                            map.set(item.fecha.split('T')[0], item[valueKey] || 0)
                        }
                    }
                    return map
                }

                const uvaMap = createMap(uvaData, 'valor')
                const oficialMap = createMap(oficialData, 'venta')
                const blueMap = createMap(blueData, 'venta')

                const dates = Array.from(uvaMap.keys()).sort()
                let baseUva = 0
                let baseOficial = 0
                let baseBlue = 0
                const rows: ChartData[] = []

                for (const date of dates) {
                    const uva = uvaMap.get(date)
                    const oficial = oficialMap.get(date)
                    const blue = blueMap.get(date)
                    if (!uva || !oficial || !blue) continue

                    if (baseUva === 0) {
                        baseUva = uva
                        baseOficial = oficial
                        baseBlue = blue
                    }

                    const parsed = parseISO(date)
                    const label = Number.isNaN(parsed.getTime())
                        ? date
                        : format(parsed, 'dd MMM', { locale: es })

                    rows.push({
                        date,
                        label,
                        uva,
                        oficial,
                        blue,
                        uvaNormalized: Number(((uva / baseUva) * 100).toFixed(2)),
                        oficialNormalized: Number(((oficial / baseOficial) * 100).toFixed(2)),
                        blueNormalized: Number(((blue / baseBlue) * 100).toFixed(2)),
                    })
                }

                if (!cancelled) {
                    setData(rows)
                    setError(null)
                }
            } catch {
                if (!cancelled) {
                    setError('No se pudieron cargar los índices de inflación UVA y tipo de cambio.')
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

    const summary = useMemo(() => {
        if (data.length === 0) return { uvaPct: 0, bluePct: 0, oficialPct: 0 }
        const last = data[data.length - 1]
        return {
            uvaPct: last.uvaNormalized - 100,
            bluePct: last.blueNormalized - 100,
            oficialPct: last.oficialNormalized - 100,
        }
    }, [data])

    const realSpread = summary.bluePct - summary.uvaPct

    return (
        <div className="pv2-dash-panel p-4 sm:p-6 space-y-5 h-full flex flex-col justify-between">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 className="pv2-heading text-lg text-[var(--pv2-ink-strong)]">
                        Inflación (UVA) vs. Dólar
                    </h2>
                    <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                        Evolución comparativa en base 100 para medir poder adquisitivo real entre pesos ajustados por CER y divisas.
                    </p>
                </div>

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

            {data.length > 0 && (
                <div className="grid grid-cols-3 gap-3">
                    <div className="pv2-dash-well p-3">
                        <p className="text-[11px] text-[var(--pv2-muted)] flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-[#d6be92]" />
                            UVA (Inflación)
                        </p>
                        <p className="pv2-mono text-sm sm:text-base font-semibold text-[var(--pv2-champagne)] mt-1">
                            +{summary.uvaPct.toFixed(1).replace('.', ',')}%
                        </p>
                    </div>
                    <div className="pv2-dash-well p-3">
                        <p className="text-[11px] text-[var(--pv2-muted)] flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-[#34d399]" />
                            Dólar Blue
                        </p>
                        <p className="pv2-mono text-sm sm:text-base font-semibold text-[var(--pv2-positive)] mt-1">
                            {summary.bluePct >= 0 ? '+' : ''}
                            {summary.bluePct.toFixed(1).replace('.', ',')}%
                        </p>
                    </div>
                    <div className="pv2-dash-well p-3">
                        <p className="text-[11px] text-[var(--pv2-muted)] flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-[#7e8882]" />
                            Dólar Oficial
                        </p>
                        <p className="pv2-mono text-sm sm:text-base font-semibold text-[var(--pv2-ink)] mt-1">
                            {summary.oficialPct >= 0 ? '+' : ''}
                            {summary.oficialPct.toFixed(1).replace('.', ',')}%
                        </p>
                    </div>
                </div>
            )}

            {loading ? (
                <div className="h-[230px] rounded-xl bg-white/[0.02] border border-[var(--pv2-line)] animate-pulse" />
            ) : error ? (
                <div className="h-[230px] rounded-xl border border-dashed border-[var(--pv2-line)] flex flex-col items-center justify-center gap-2 text-center p-6">
                    <AlertCircle className="w-5 h-5 text-[var(--pv2-warning)]" aria-hidden="true" />
                    <p className="text-xs text-[var(--pv2-muted)]">{error}</p>
                </div>
            ) : (
                <figure
                    role="img"
                    aria-label={`Comparativa base 100 UVA vs Dólar Blue y Oficial durante los últimos ${period} días`}
                    className="h-[230px] w-full min-w-0"
                >
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={CHART_STYLE.grid} />
                            <XAxis
                                dataKey="label"
                                axisLine={false}
                                tickLine={false}
                                minTickGap={28}
                                tick={{ fill: CHART_STYLE.tick, fontSize: 11 }}
                            />
                            <YAxis
                                width={46}
                                axisLine={false}
                                tickLine={false}
                                domain={['auto', 'auto']}
                                tick={{ fill: CHART_STYLE.tick, fontSize: 11 }}
                                tickFormatter={(v: number) => `${Math.round(v)}`}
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
                                    `Base ${Number(value).toFixed(1)}`,
                                    String(name),
                                ]}
                            />
                            <Line type="monotone" dataKey="uvaNormalized" name="UVA (Inflación)" stroke={CHART_STYLE.uva} strokeWidth={2.2} dot={false} />
                            <Line type="monotone" dataKey="blueNormalized" name="Dólar Blue" stroke={CHART_STYLE.blue} strokeWidth={2} dot={false} />
                            <Line type="monotone" dataKey="oficialNormalized" name="Dólar Oficial" stroke={CHART_STYLE.oficial} strokeWidth={1.5} strokeDasharray="4 4" dot={false} />
                        </LineChart>
                    </ResponsiveContainer>
                </figure>
            )}

            {data.length > 0 && (
                <p className="text-xs text-[var(--pv2-muted)] pt-1 border-t border-[var(--pv2-line)]">
                    {realSpread >= 0
                        ? `El dólar paralelo superó al índice UVA por ${realSpread.toFixed(1).replace('.', ',')} puntos porcentuales en el período.`
                        : `La inflación medida por UVA le ganó al dólar paralelo por ${Math.abs(realSpread).toFixed(1).replace('.', ',')} puntos porcentuales (apreciación real del peso / encarecimiento en USD).`}
                </p>
            )}
        </div>
    )
}
