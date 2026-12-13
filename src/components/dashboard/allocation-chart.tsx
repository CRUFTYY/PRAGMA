'use client'

import { memo, useMemo, useState } from 'react'
import Decimal from 'decimal.js'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'

interface AllocationChartProps {
    data: {
        name: string
        value: number
    }[]
}

const SLICE_PALETTE = [
    '#22c55e',
    '#d6be92',
    '#60a5fa',
    '#a7f3d0',
    '#fbbf24',
    '#9aa39d',
    '#f87171',
    '#34d399',
    '#6b7570',
] as const

const MAX_DONUT_SLICES = 8
const LEGEND_PAGE_SIZE = 10

export const AllocationChart = memo(function AllocationChart({ data }: AllocationChartProps) {
    const [page, setPage] = useState(1)

    const { total, rows, donutSlices } = useMemo(() => {
        const sorted = [...data]
            .filter((d) => Number.isFinite(d.value) && d.value > 0)
            .sort((a, b) => b.value - a.value)

        const totalDec = sorted.reduce((acc, item) => acc.plus(item.value), new Decimal(0))
        const totalNum = totalDec.toNumber()

        const enriched = sorted.map((item, idx) => {
            const pct = totalDec.gt(0)
                ? new Decimal(item.value).div(totalDec).times(100).toDecimalPlaces(1).toNumber()
                : 0
            return {
                name: item.name,
                value: item.value,
                pct,
                color: SLICE_PALETTE[idx % SLICE_PALETTE.length],
            }
        })

        const slices =
            enriched.length > MAX_DONUT_SLICES
                ? [
                      ...enriched.slice(0, MAX_DONUT_SLICES),
                      {
                          name: `Otros (${enriched.length - MAX_DONUT_SLICES})`,
                          value: enriched
                              .slice(MAX_DONUT_SLICES)
                              .reduce((acc, s) => acc.plus(s.value), new Decimal(0))
                              .toNumber(),
                          pct: enriched
                              .slice(MAX_DONUT_SLICES)
                              .reduce((acc, s) => acc.plus(s.pct), new Decimal(0))
                              .toDecimalPlaces(1)
                              .toNumber(),
                          color: SLICE_PALETTE[MAX_DONUT_SLICES],
                      },
                  ]
                : enriched

        return { total: totalNum, rows: enriched, donutSlices: slices }
    }, [data])

    const totalPages = Math.max(1, Math.ceil(rows.length / LEGEND_PAGE_SIZE))
    const safePage = Math.min(page, totalPages)
    const pageRows = useMemo(
        () => rows.slice((safePage - 1) * LEGEND_PAGE_SIZE, safePage * LEGEND_PAGE_SIZE),
        [rows, safePage],
    )

    if (rows.length === 0) {
        return (
            <div id="tour-allocation-chart" className="h-[240px] flex items-center justify-center text-xs text-[var(--pv2-muted)]">
                Sin activos valuados para mostrar distribución.
            </div>
        )
    }

    return (
        <div id="tour-allocation-chart" className="flex flex-col items-center gap-4 py-1">
            {/* Donut anclado arriba para mantenerse siempre visible aunque crezca la leyenda */}
            <div className="relative w-44 h-44 shrink-0">
                <ResponsiveContainer width="100%" height="100%" minWidth={140} minHeight={140}>
                    <PieChart>
                        <Pie
                            data={donutSlices}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={56}
                            outerRadius={80}
                            paddingAngle={2.5}
                            stroke="rgba(8,10,9,0.9)"
                            strokeWidth={2}
                            isAnimationActive={false}
                        >
                            {donutSlices.map((entry, idx) => (
                                <Cell key={`${entry.name}-${idx}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip
                            content={({ active, payload }) => {
                                if (!active || !payload?.length) return null
                                const p = payload[0]
                                const val = Number(p.value) || 0
                                const pct = total > 0 ? new Decimal(val).div(total).times(100).toDecimalPlaces(1).toNumber() : 0
                                return (
                                    <div className="rounded-lg border border-[var(--pv2-line-strong)] bg-[#0c100e] px-2.5 py-1.5 text-xs shadow-xl">
                                        <span className="font-semibold text-[var(--pv2-ink-strong)]">{p.name}</span>{' '}
                                        <span className="pv2-mono text-[var(--pv2-muted)]">{pct}%</span>
                                    </div>
                                )
                            }}
                        />
                    </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="pv2-mono text-2xl font-semibold text-[var(--pv2-ink-strong)] tabular-nums">
                        {rows.length}
                    </span>
                    <span className="text-[11px] text-[var(--pv2-faint)]">
                        {rows.length === 1 ? 'activo' : 'activos'}
                    </span>
                </div>
            </div>

            {/* Leyenda paginada de a 10 ítems */}
            <div className="w-full space-y-3">
                <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                    {pageRows.map((item) => (
                        <div key={item.name} className="flex items-center justify-between gap-2 min-w-0">
                            <div className="flex items-center gap-2 min-w-0">
                                <span
                                    className="w-2 h-2 rounded-full shrink-0"
                                    style={{ backgroundColor: item.color }}
                                />
                                <span className="text-xs font-medium text-[var(--pv2-ink)] truncate">
                                    {item.name}
                                </span>
                            </div>
                            <span className="pv2-mono text-xs text-[var(--pv2-muted)] shrink-0 tabular-nums">
                                {item.pct.toLocaleString('es-AR', {
                                    minimumFractionDigits: 1,
                                    maximumFractionDigits: 1,
                                })}
                                %
                            </span>
                        </div>
                    ))}
                </div>

                {totalPages > 1 && (
                    <div className="pt-2 border-t border-[var(--pv2-line)] flex items-center justify-between gap-2 text-xs">
                        <span className="pv2-mono text-[var(--pv2-faint)]">
                            {(safePage - 1) * LEGEND_PAGE_SIZE + 1}–
                            {Math.min(safePage * LEGEND_PAGE_SIZE, rows.length)} de {rows.length}
                        </span>
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                disabled={safePage <= 1}
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                className="px-2.5 py-1 rounded-md border border-[var(--pv2-line)] bg-white/[0.03] text-[var(--pv2-ink)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:bg-white/[0.08] transition-colors"
                            >
                                Anterior
                            </button>
                            <button
                                type="button"
                                disabled={safePage >= totalPages}
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                className="px-2.5 py-1 rounded-md border border-[var(--pv2-line)] bg-white/[0.03] text-[var(--pv2-ink)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:bg-white/[0.08] transition-colors"
                            >
                                Siguiente
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
})
