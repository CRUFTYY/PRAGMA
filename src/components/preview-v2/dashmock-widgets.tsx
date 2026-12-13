'use client'

import { useMemo, useState } from 'react'
import { AssetLogo } from '@/components/ui/asset-logo'
import { getHealthTone } from '@/lib/dashboard-presenter'
import {
    DEMO_RADAR_DATA,
    DEMO_RADAR_INSIGHTS,
    formatSignedPct,
    type DemoAssetClass,
    type ValuedDemoPosition,
} from './demo-data'

const CLASS_TONAL_COLORS: Record<DemoAssetClass, string[]> = {
    CEDEAR: ['#e4e8e5', '#cbd2ce', '#a6b0aa'],
    BOND: ['#d6be92', '#c2a572', '#a88c5d'],
    CRYPTO: ['#739e86', '#5a846d', '#476b57'],
    FIAT: ['#5d6662', '#474f4c', '#747d79'],
}

const OTHER_SEGMENT_COLOR = '#4b5550'
const LEGEND_PAGE_SIZE = 10
const MAX_DONUT_SLICES = 8

function getSegmentColor(row: ValuedDemoPosition, classIndex: number): string {
    const palette = CLASS_TONAL_COLORS[row.assetClass] ?? ['#64748b']
    return palette[classIndex % palette.length]
}

interface RadarAxisPoint {
    subject: string
    A: number
    fullMark: number
}

interface CoherenceRadarSculpturalProps {
    compositeScore: number
    axes?: ReadonlyArray<RadarAxisPoint>
}

const LIVE_AXIS_HINTS: Record<string, string> = {
    Liquidez: 'Colchón en liquidez USD/FIAT óptimo entre 5% y 20% para aprovechar oportunidades sin frenar rendimiento.',
    Diversificación: 'Balance entre tipos de activo (acciones, bonos, cripto), cantidad de posiciones y baja concentración individual.',
    'Control Riesgo': 'Contención de exposición extrema en renta variable o cripto volátil frente al patrimonio consolidado.',
    'Motor Crecimiento': 'Participación de activos productivos con potencial de apreciación compuesta a mediano y largo plazo.',
    Rentabilidad: 'Eficiencia neta del capital invertido evaluada sobre rendimiento no realizado frente al costo base.',
}

export function CoherenceRadarSculptural({ compositeScore, axes }: CoherenceRadarSculpturalProps) {
    const activeAxes = useMemo(
        () => (axes && axes.length >= 3 ? axes : DEMO_RADAR_DATA),
        [axes],
    )
    const [activeAxis, setActiveAxis] = useState<string>(activeAxes[0]?.subject ?? 'Liquidez')

    const geometry = useMemo(() => {
        const cx = 180
        const cy = 122
        const maxR = 72
        const count = activeAxes.length

        const pointAt = (idx: number, ratio: number) => {
            const angle = (Math.PI * 2 * idx) / count - Math.PI / 2
            const r = maxR * ratio
            return {
                x: Number((cx + Math.cos(angle) * r).toFixed(1)),
                y: Number((cy + Math.sin(angle) * r).toFixed(1)),
            }
        }

        const rings = [0.25, 0.5, 0.75, 1].map((ratio) =>
            activeAxes.map((_, i) => {
                const pt = pointAt(i, ratio)
                return `${pt.x},${pt.y}`
            }).join(' '),
        )

        const vertices = activeAxes.map((d, i) => {
            const safeMark = d.fullMark > 0 ? d.fullMark : 100
            const ratio = Math.max(0, Math.min(1, d.A / safeMark))
            const pt = pointAt(i, ratio)
            const outer = pointAt(i, 1)
            const labelPos = pointAt(i, 1.24)
            return {
                ...d,
                ...pt,
                outerX: outer.x,
                outerY: outer.y,
                labelX: labelPos.x,
                labelY: labelPos.y,
            }
        })

        const scorePolygon = vertices.map((v) => `${v.x},${v.y}`).join(' ')
        return { cx, cy, rings, vertices, scorePolygon }
    }, [activeAxes])

    const focused = activeAxes.find((d) => d.subject === activeAxis) ?? activeAxes[0]
    const insight = DEMO_RADAR_INSIGHTS[focused.subject] ?? LIVE_AXIS_HINTS[focused.subject] ?? ''
    const healthTone = getHealthTone(compositeScore)
    const focusedTone = getHealthTone(focused.A)

    return (
        <div className="flex flex-col justify-between h-full space-y-4">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                        Radar de Salud Patrimonial
                    </h2>
                    <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                        Equilibrio general en {activeAxes.length} dimensiones
                    </p>
                </div>
                <div className="text-right shrink-0 flex flex-col items-end gap-1">
                    <div>
                        <span className={`pv2-mono text-xl font-semibold ${healthTone.textClass}`}>
                            {compositeScore.toLocaleString('es-AR')}
                        </span>
                        <span className="pv2-mono text-xs text-[var(--pv2-faint)]"> / 100</span>
                    </div>
                    <span className={`pv2-mono text-[10px] font-semibold px-2 py-0.5 rounded ${healthTone.softClass}`}>
                        {healthTone.label}
                    </span>
                </div>
            </div>

            <div className="flex justify-center">
                <svg
                    viewBox="0 0 360 244"
                    className="w-full max-w-[340px] h-auto select-none overflow-visible"
                    role="img"
                    aria-label="Radar hexagonal de salud patrimonial en seis dimensiones"
                >
                    {geometry.rings.map((pts, idx) => (
                        <polygon
                            key={idx}
                            points={pts}
                            fill="none"
                            stroke={idx === 3 ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.07)'}
                            strokeWidth={idx === 3 ? '1.1' : '0.8'}
                        />
                    ))}

                    {geometry.vertices.map((v) => {
                        const isSel = v.subject === focused.subject
                        return (
                            <line
                                key={`spoke-${v.subject}`}
                                x1={geometry.cx}
                                y1={geometry.cy}
                                x2={v.outerX}
                                y2={v.outerY}
                                stroke={isSel ? healthTone.spoke : 'rgba(255,255,255,0.08)'}
                                strokeWidth={isSel ? '1.4' : '0.8'}
                            />
                        )
                    })}

                    <polygon
                        points={geometry.scorePolygon}
                        fill={healthTone.fill}
                        stroke={healthTone.hex}
                        strokeWidth="1.6"
                    />

                    {geometry.vertices.map((v) => {
                        const isSel = v.subject === focused.subject
                        const vTone = getHealthTone(v.A)
                        const anchor =
                            v.labelX < geometry.cx - 12
                                ? 'end'
                                : v.labelX > geometry.cx + 12
                                  ? 'start'
                                  : 'middle'
                        return (
                            <g
                                key={v.subject}
                                onMouseEnter={() => setActiveAxis(v.subject)}
                                onClick={() => setActiveAxis(v.subject)}
                                className="cursor-pointer"
                            >
                                <circle cx={v.x} cy={v.y} r="10" fill="transparent" />
                                <circle
                                    cx={v.x}
                                    cy={v.y}
                                    r={isSel ? '5.2' : '3.4'}
                                    fill={isSel ? '#f8faf8' : vTone.hex}
                                    stroke="#080a09"
                                    strokeWidth="1.5"
                                />
                                <text
                                    x={v.labelX}
                                    y={v.labelY + 3}
                                    textAnchor={anchor}
                                    fill={isSel ? '#f8faf8' : '#8b948e'}
                                    fontSize="9.5"
                                    fontWeight={isSel ? '600' : '500'}
                                    fontFamily="var(--pv2-font-sans)"
                                >
                                    {v.subject}
                                </text>
                            </g>
                        )
                    })}
                </svg>
            </div>

            {/* Lectura limpia del eje seleccionado */}
            <div className="border-t border-[var(--pv2-line)] pt-3.5 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-2">
                    <div className="grid grid-cols-3 sm:flex sm:flex-wrap gap-1.5 sm:gap-1">
                        {activeAxes.map((axis) => {
                            const isSel = axis.subject === focused.subject
                            return (
                                <button
                                    key={axis.subject}
                                    type="button"
                                    onClick={() => setActiveAxis(axis.subject)}
                                    className={`min-h-[38px] sm:min-h-0 px-2 sm:px-2.5 py-1.5 sm:py-1 rounded-lg text-[11px] truncate transition-colors cursor-pointer ${
                                        isSel
                                            ? 'bg-white/10 text-[var(--pv2-ink-strong)] font-semibold'
                                            : 'bg-white/[0.02] sm:bg-transparent text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] hover:bg-white/[0.04]'
                                    }`}
                                >
                                    {axis.subject}
                                </button>
                            )
                        })}
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                        <span className="sm:hidden text-xs font-medium text-[var(--pv2-ink-strong)]">
                            {focused.subject}
                        </span>
                        <span className={`pv2-mono text-xs font-semibold ${focusedTone.textClass}`}>
                            {focused.A}/100
                        </span>
                    </div>
                </div>
                <p className="text-xs text-[var(--pv2-muted)] leading-relaxed">{insight}</p>
            </div>
        </div>
    )
}

interface AllocationRingSculpturalProps {
    rows: ValuedDemoPosition[]
    fmtMoney: (usd: number) => string
    onViewHeatmap?: () => void
}

export function AllocationRingSculptural({
    rows,
    fmtMoney,
    onViewHeatmap,
}: AllocationRingSculpturalProps) {
    const [hoveredSymbol, setHoveredSymbol] = useState<string | null>(null)
    const [legendPage, setLegendPage] = useState(1)

    const sortedRows = useMemo(
        () => [...rows].sort((a, b) => b.weightPct - a.weightPct || b.valueUsd - a.valueUsd),
        [rows],
    )

    const colorBySymbol = useMemo(() => {
        const classCounters: Record<DemoAssetClass, number> = {
            CEDEAR: 0,
            BOND: 0,
            CRYPTO: 0,
            FIAT: 0,
        }
        const map = new Map<string, string>()
        sortedRows.forEach((row) => {
            const idx = classCounters[row.assetClass]
            classCounters[row.assetClass] = idx + 1
            map.set(row.symbol, getSegmentColor(row, idx))
        })
        return map
    }, [sortedRows])

    const segments = useMemo(() => {
        const radius = 56
        const circumference = 2 * Math.PI * radius
        const hasOtherBucket = sortedRows.length > MAX_DONUT_SLICES + 1
        const topSliceRows = hasOtherBucket ? sortedRows.slice(0, MAX_DONUT_SLICES) : sortedRows
        const otherRows = hasOtherBucket ? sortedRows.slice(MAX_DONUT_SLICES) : []

        const raw: Array<{
            key: string
            symbol: string
            weightPct: number
            valueUsd: number
            color: string
            isOther: boolean
        }> = topSliceRows.map((row) => ({
            key: row.symbol,
            symbol: row.symbol,
            weightPct: row.weightPct,
            valueUsd: row.valueUsd,
            color: colorBySymbol.get(row.symbol) ?? '#8a948e',
            isOther: false,
        }))

        if (otherRows.length > 0) {
            const otherWeight = otherRows.reduce((acc, r) => acc + r.weightPct, 0)
            const otherUsd = otherRows.reduce((acc, r) => acc + r.valueUsd, 0)
            raw.push({
                key: '__OTHER__',
                symbol: `Otros (${otherRows.length.toLocaleString('es-AR')})`,
                weightPct: Number(otherWeight.toFixed(1)),
                valueUsd: otherUsd,
                color: OTHER_SEGMENT_COLOR,
                isOther: true,
            })
        }

        const totalPct = raw.reduce((acc, r) => acc + r.weightPct, 0) || 100
        return raw.reduce<
            Array<{
                key: string
                symbol: string
                weightPct: number
                valueUsd: number
                color: string
                isOther: boolean
                dashArray: string
                dashOffset: number
            }>
        >((acc, entry) => {
            const prevOffset =
                acc.length === 0
                    ? 0
                    : acc[acc.length - 1].dashOffset -
                      (acc[acc.length - 1].weightPct / totalPct) * circumference
            const len = (entry.weightPct / totalPct) * circumference
            const visibleLen = Math.max(len > 0 ? 1.2 : 0, len - 2.2)
            acc.push({
                ...entry,
                dashArray: `${visibleLen.toFixed(2)} ${circumference.toFixed(2)}`,
                dashOffset: prevOffset,
            })
            return acc
        }, [])
    }, [sortedRows, colorBySymbol])

    const totalLegendPages = Math.max(1, Math.ceil(sortedRows.length / LEGEND_PAGE_SIZE))
    const safeLegendPage = Math.min(legendPage, totalLegendPages)
    const paginatedLegendRows = useMemo(
        () =>
            sortedRows.slice(
                (safeLegendPage - 1) * LEGEND_PAGE_SIZE,
                safeLegendPage * LEGEND_PAGE_SIZE,
            ),
        [sortedRows, safeLegendPage],
    )

    const focusedRow =
        hoveredSymbol === '__OTHER__'
            ? segments.find((s) => s.key === '__OTHER__') ?? null
            : sortedRows.find((r) => r.symbol === hoveredSymbol) ?? null

    const topSymbolsSet = useMemo(() => {
        const hasOther = sortedRows.length > MAX_DONUT_SLICES + 1
        return new Set(
            (hasOther ? sortedRows.slice(0, MAX_DONUT_SLICES) : sortedRows).map((r) => r.symbol),
        )
    }, [sortedRows])

    return (
        <div className="flex flex-col h-full gap-4">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                        Distribución de cartera
                    </h2>
                    <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                        Peso por activo sobre total valuado
                    </p>
                </div>
                {onViewHeatmap && (
                    <button
                        type="button"
                        onClick={onViewHeatmap}
                        className="text-xs font-medium text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] transition-colors shrink-0 cursor-pointer"
                    >
                        Ver mapa de calor
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-start">
                <div className="sm:col-span-5 flex items-center justify-center relative self-start">
                    <svg
                        viewBox="0 0 180 180"
                        aria-hidden="true"
                        className="absolute w-[198px] h-[198px] pointer-events-none select-none pv2-dial-spin"
                    >
                        <circle
                            cx="90"
                            cy="90"
                            r="84"
                            fill="none"
                            stroke="rgba(214, 190, 146, 0.16)"
                            strokeWidth="1"
                            strokeDasharray="3 7"
                        />
                        <line x1="90" y1="2" x2="90" y2="9" stroke="rgba(214, 190, 146, 0.5)" strokeWidth="1.2" />
                        <line x1="90" y1="171" x2="90" y2="178" stroke="rgba(214, 190, 146, 0.5)" strokeWidth="1.2" />
                        <line x1="2" y1="90" x2="9" y2="90" stroke="rgba(214, 190, 146, 0.35)" strokeWidth="1" />
                        <line x1="171" y1="90" x2="178" y2="90" stroke="rgba(214, 190, 146, 0.35)" strokeWidth="1" />
                    </svg>
                    <svg viewBox="0 0 148 148" className="relative z-10 w-44 h-44 -rotate-90 select-none">
                        <circle
                            cx="74"
                            cy="74"
                            r="58"
                            fill="none"
                            stroke="rgba(255,255,255,0.06)"
                            strokeWidth="10.5"
                        />
                        {segments.map((seg) => {
                            const isFocused =
                                hoveredSymbol !== null &&
                                (hoveredSymbol === seg.key ||
                                    (seg.isOther && !topSymbolsSet.has(hoveredSymbol)))
                            const isDimmed = hoveredSymbol !== null && !isFocused
                            return (
                                <circle
                                    key={seg.key}
                                    cx="74"
                                    cy="74"
                                    r="56"
                                    fill="none"
                                    stroke={seg.color}
                                    strokeWidth={isFocused ? '12.5' : '10'}
                                    strokeDasharray={seg.dashArray}
                                    strokeDashoffset={seg.dashOffset}
                                    strokeLinecap="round"
                                    opacity={isDimmed ? 0.25 : 1}
                                    onMouseEnter={() => setHoveredSymbol(seg.key)}
                                    onMouseLeave={() => setHoveredSymbol(null)}
                                    onClick={() =>
                                        setHoveredSymbol((prev) => (prev === seg.key ? null : seg.key))
                                    }
                                    className="cursor-pointer transition-[opacity,stroke-width] duration-200"
                                />
                            )
                        })}
                    </svg>

                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-6">
                        {focusedRow ? (
                            <>
                                <span className="pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)] max-w-[110px] truncate">
                                    {focusedRow.symbol}
                                </span>
                                <span className="pv2-mono text-sm font-semibold text-[var(--pv2-positive)]">
                                    {focusedRow.weightPct.toLocaleString('es-AR')}%
                                </span>
                                <span className="pv2-sensitive pv2-mono text-[0.6875rem] text-[var(--pv2-muted)]">
                                    {fmtMoney(focusedRow.valueUsd)}
                                </span>
                            </>
                        ) : rows.length === 0 ? (
                            <>
                                <span className="pv2-mono text-xl font-semibold text-[var(--pv2-ink-strong)]">
                                    0
                                </span>
                                <span className="text-[0.6875rem] text-[var(--pv2-muted)] leading-tight">
                                    activos
                                </span>
                            </>
                        ) : (
                            <>
                                <span className="pv2-mono text-xl font-semibold text-[var(--pv2-ink-strong)]">
                                    {rows.length.toLocaleString('es-AR')}
                                </span>
                                <span className="text-[0.6875rem] text-[var(--pv2-muted)] leading-tight">
                                    {rows.length === 1 ? 'activo' : 'activos'}
                                </span>
                            </>
                        )}
                    </div>
                </div>

                {rows.length === 0 ? (
                    <div className="sm:col-span-7 flex flex-col items-start justify-center rounded-xl border border-dashed border-[var(--pv2-line)] bg-white/[0.02] p-4 space-y-1">
                        <p className="text-xs font-medium text-[var(--pv2-ink-strong)]">Sin posiciones cargadas</p>
                        <p className="text-xs text-[var(--pv2-muted)]">
                            Agregá una operación o importá un CSV para ver el peso por instrumento.
                        </p>
                    </div>
                ) : (
                    <div className="sm:col-span-7 space-y-2.5 min-w-0">
                        <div className="grid grid-cols-2 gap-1.5">
                            {paginatedLegendRows.map((row, idx) => {
                                const active = hoveredSymbol === row.symbol
                                const isOddLast =
                                    idx === paginatedLegendRows.length - 1 &&
                                    paginatedLegendRows.length % 2 === 1
                                const segColor = colorBySymbol.get(row.symbol) ?? '#8a948e'
                                return (
                                    <button
                                        key={row.symbol}
                                        type="button"
                                        onMouseEnter={() => setHoveredSymbol(row.symbol)}
                                        onMouseLeave={() => setHoveredSymbol(null)}
                                        onClick={() =>
                                            setHoveredSymbol((prev) =>
                                                prev === row.symbol ? null : row.symbol,
                                            )
                                        }
                                        className={`min-h-[42px] sm:min-h-0 flex items-center justify-between gap-2 px-2.5 py-2.5 sm:py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                                            isOddLast ? 'col-span-2 sm:col-span-1' : ''
                                        } ${
                                            active
                                                ? 'bg-white/[0.08] border-white/20'
                                                : 'bg-white/[0.025] border-white/[0.05] hover:bg-white/[0.05] hover:border-white/[0.12]'
                                        }`}
                                    >
                                        <span className="flex items-center gap-2 min-w-0">
                                            <span
                                                className="w-2 h-2 rounded-full shrink-0"
                                                style={{ backgroundColor: segColor }}
                                            />
                                            <span
                                                title={row.symbol}
                                                className="pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)] truncate"
                                            >
                                                {row.symbol}
                                            </span>
                                        </span>
                                        <span className="pv2-mono text-[11px] text-[var(--pv2-muted)] shrink-0">
                                            {row.weightPct.toFixed(1)}%
                                        </span>
                                    </button>
                                )
                            })}
                        </div>

                        {totalLegendPages > 1 && (
                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[var(--pv2-line-soft)] text-[11px] text-[var(--pv2-muted)]">
                                <span className="pv2-mono">
                                    Mostrando {(safeLegendPage - 1) * LEGEND_PAGE_SIZE + 1}–
                                    {Math.min(safeLegendPage * LEGEND_PAGE_SIZE, sortedRows.length)} de{' '}
                                    {sortedRows.length.toLocaleString('es-AR')}
                                </span>
                                <div className="inline-flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        disabled={safeLegendPage <= 1}
                                        onClick={() => setLegendPage((p) => Math.max(1, p - 1))}
                                        className="min-h-[38px] sm:min-h-0 px-2.5 py-1 rounded-md border border-[var(--pv2-line)] bg-white/[0.03] text-[var(--pv2-ink-strong)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                                    >
                                        Anterior
                                    </button>
                                    <span className="pv2-mono px-1">
                                        {safeLegendPage}/{totalLegendPages}
                                    </span>
                                    <button
                                        type="button"
                                        disabled={safeLegendPage >= totalLegendPages}
                                        onClick={() =>
                                            setLegendPage((p) => Math.min(totalLegendPages, p + 1))
                                        }
                                        className="min-h-[38px] sm:min-h-0 px-2.5 py-1 rounded-md border border-[var(--pv2-line)] bg-white/[0.03] text-[var(--pv2-ink-strong)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                                    >
                                        Siguiente
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}

interface PortfolioHeatmapGridProps {
    rows: ValuedDemoPosition[]
    fmtMoney: (usd: number) => string
    onSelectThesis: (thesisId: string) => void
}

export function PortfolioHeatmapGrid({
    rows,
    fmtMoney,
    onSelectThesis,
}: PortfolioHeatmapGridProps) {
    if (rows.length === 0) {
        return (
            <div className="pv2-dash-panel p-8 text-center space-y-1.5">
                <p className="text-sm font-medium text-[var(--pv2-ink-strong)]">
                    Todavía no hay activos para mapear
                </p>
                <p className="text-xs text-[var(--pv2-muted)]">
                    Cuando registres posiciones o cambies el filtro de clase, vas a ver el peso y rendimiento relativo acá.
                </p>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3 auto-rows-[minmax(112px,auto)]">
            {rows.map((pos, idx) => {
                const colSpan =
                    idx === 0
                        ? 'col-span-2 md:col-span-3 md:row-span-2'
                        : idx <= 2
                          ? 'col-span-1 md:col-span-3'
                          : idx <= 5
                            ? 'col-span-1 md:col-span-2'
                            : 'col-span-1 md:col-span-2'

                const toneStyle =
                    pos.plPct > 5
                        ? 'bg-emerald-500/[0.15] border-emerald-400/35 hover:border-emerald-300/60'
                        : pos.plPct > 0
                          ? 'bg-emerald-500/[0.08] border-emerald-500/20 hover:border-emerald-400/45'
                          : pos.plPct < 0
                            ? 'bg-red-500/[0.14] border-red-400/35 hover:border-red-300/60'
                            : 'bg-white/[0.03] border-white/10 hover:border-white/25'

                return (
                    <div
                        key={pos.symbol}
                        className={`${colSpan} ${toneStyle} rounded-xl border p-4 flex flex-col justify-between transition-colors duration-200`}
                    >
                        <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                                <AssetLogo symbol={pos.symbol} type={pos.logoType} className="w-7 h-7 shrink-0" />
                                <div className="min-w-0">
                                    <p
                                        title={pos.symbol}
                                        className="pv2-mono text-sm font-semibold text-[var(--pv2-ink-strong)] truncate"
                                    >
                                        {pos.symbol}
                                    </p>
                                    <p title={pos.broker} className="text-[11px] text-[var(--pv2-muted)] truncate">
                                        {pos.broker}
                                    </p>
                                </div>
                            </div>
                            <span className="pv2-mono text-xs font-semibold px-2 py-0.5 rounded-full bg-black/40 border border-white/10 text-[var(--pv2-ink-strong)] shrink-0">
                                {pos.weightPct.toFixed(1)}%
                            </span>
                        </div>

                        <div className="flex items-end justify-between gap-2 pt-4">
                            <div>
                                <p className="pv2-sensitive pv2-mono text-sm sm:text-base font-semibold text-[var(--pv2-ink-strong)]">
                                    {fmtMoney(pos.valueUsd)}
                                </p>
                                <p
                                    className={`pv2-mono text-xs font-semibold ${
                                        pos.plPct > 0
                                            ? 'text-[var(--pv2-positive)]'
                                            : pos.plPct < 0
                                              ? 'text-[var(--pv2-negative)]'
                                              : 'text-[var(--pv2-muted)]'
                                    }`}
                                >
                                    {formatSignedPct(pos.plPct)}
                                </p>
                            </div>
                            {pos.thesisId && (
                                <button
                                    type="button"
                                    onClick={() => onSelectThesis(pos.thesisId!)}
                                    className="text-xs font-medium text-[var(--pv2-accent)] hover:underline cursor-pointer"
                                >
                                    Ver tesis
                                </button>
                            )}
                        </div>
                    </div>
                )
            })}
        </div>
    )
}
