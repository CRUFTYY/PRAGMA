'use client'

import {
    AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { cn } from '@/lib/utils'
import type { CompletedTrade, TradeStats, TradeAdvStats } from '@/app/api/trading/analyze/route'

const COLORS = {
    profit: '#10b981',
    loss: '#f43f5e',
    violet: '#8b5cf6',
    amber: '#f59e0b',
    blue: '#3b82f6',
    zinc: '#52525b',
}

const CHART_THEME = {
    grid: 'rgba(255,255,255,0.04)',
    axis: '#52525b',
    text: '#71717a',
}

function ChartCard({ title, subtitle, children, className }: {
    title: string
    subtitle?: string
    children: React.ReactNode
    className?: string
}) {
    return (
        <div className={cn('bg-surface border border-white/[0.06] rounded-2xl p-5 flex flex-col gap-4', className)}>
            <div>
                <p className="text-micro uppercase tracking-[0.2em] font-black text-zinc-500">{title}</p>
                {subtitle && <p className="text-micro text-zinc-500 mt-0.5">{subtitle}</p>}
            </div>
            {children}
        </div>
    )
}

const CustomTooltip = ({ active, payload, label, prefix = '$' }: any) => {
    if (!active || !payload?.length) return null
    return (
        <div className="bg-[#111] border border-white/10 rounded-xl px-3 py-2 shadow-2xl text-xs">
            {label && <p className="text-zinc-400 mb-1 font-mono">{label}</p>}
            {payload.map((p: any, i: number) => (
                <p key={i} className="font-mono font-bold" style={{ color: p.color ?? '#fff' }}>
                    {p.name ? `${p.name}: ` : ''}{prefix}{typeof p.value === 'number' ? p.value.toFixed(4) : p.value}
                </p>
            ))}
        </div>
    )
}

// ─── Chart 1: Equity Curve ────────────────────────────────────────────────────
function EquityCurveChart({ advStats }: { advStats: TradeAdvStats }) {
    const data = advStats.equityCurve
    const isPos = data[data.length - 1]?.cumPnL >= 0
    const color = isPos ? COLORS.profit : COLORS.loss

    return (
        <ChartCard title="Curva de Capital" subtitle="Evolución acumulada del PnL" className="col-span-2">
            <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: 8 }}>
                    <defs>
                        <linearGradient id="eqGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={color} stopOpacity={0.2} />
                            <stop offset="95%" stopColor={color} stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_THEME.grid} />
                    <XAxis dataKey="date" tick={{ fill: CHART_THEME.text, fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={v => new Date(v).toLocaleDateString('es-AR', { day: '2-digit', month: 'short' })} />
                    <YAxis tick={{ fill: CHART_THEME.text, fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={v => `$${v}`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area
                        type="monotone" dataKey="cumPnL" name="Equity"
                        stroke={color} strokeWidth={2}
                        fill="url(#eqGrad)"
                        dot={false}
                        activeDot={{ r: 4, fill: color, stroke: '#0A0A0B', strokeWidth: 2 }}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </ChartCard>
    )
}

// ─── Chart 2: PnL by Asset ────────────────────────────────────────────────────
function PnLByAssetChart({ stats }: { stats: TradeStats }) {
    const data = Object.entries(stats.byAsset)
        .map(([asset, d]) => ({ asset, pnl: parseFloat(d.pnl.toFixed(4)) }))
        .sort((a, b) => b.pnl - a.pnl)

    return (
        <ChartCard title="PnL por Activo" subtitle="Ganancia neta acumulada">
            <ResponsiveContainer width="100%" height={200}>
                <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_THEME.grid} vertical={false} />
                    <XAxis dataKey="asset" tick={{ fill: CHART_THEME.text, fontSize: 11 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fill: CHART_THEME.text, fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={v => `$${v}`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="pnl" name="PnL" radius={[6, 6, 0, 0]}>
                        {data.map((entry, i) => (
                            <Cell key={i} fill={entry.pnl >= 0 ? COLORS.profit : COLORS.loss} fillOpacity={0.85} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </ChartCard>
    )
}

// ─── Chart 3: Win/Loss Donut ──────────────────────────────────────────────────
function WinLossDonut({ stats }: { stats: TradeStats }) {
    const data = [
        { name: 'Ganadoras', value: stats.winCount, color: COLORS.profit },
        { name: 'Perdedoras', value: stats.lossCount, color: COLORS.loss },
    ]
    return (
        <ChartCard title="Win Rate" subtitle={`${stats.winRate.toFixed(1)}% tasa de acierto`}>
            <div className="relative">
                <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                        <Pie
                            data={data} cx="50%" cy="50%"
                            innerRadius={55} outerRadius={80}
                            dataKey="value" strokeWidth={0}
                        >
                            {data.map((entry, i) => (
                                <Cell key={i} fill={entry.color} fillOpacity={0.85} />
                            ))}
                        </Pie>
                        <Tooltip formatter={(v) => [v, '']} />
                    </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="text-center">
                        <p className="text-2xl font-black text-white tabular-nums">{stats.winRate.toFixed(0)}%</p>
                        <p className="text-micro text-zinc-500 uppercase tracking-widest">Win</p>
                    </div>
                </div>
            </div>
            <div className="flex justify-center gap-4">
                {data.map(d => (
                    <div key={d.name} className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                        <span className="text-micro text-zinc-400 font-medium">{d.name} ({d.value})</span>
                    </div>
                ))}
            </div>
        </ChartCard>
    )
}

// ─── Chart 4: PnL por Día de Semana ───────────────────────────────────────────
function DayOfWeekChart({ advStats }: { advStats: TradeAdvStats }) {
    const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
    const data = advStats.byDayOfWeek.map((pnl, i) => ({
        day: days[i],
        pnl: parseFloat(pnl.toFixed(4)),
    }))
    return (
        <ChartCard title="PnL por Día" subtitle="Rendimiento acumulado por día de semana">
            <ResponsiveContainer width="100%" height={180}>
                <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_THEME.grid} vertical={false} />
                    <XAxis dataKey="day" tick={{ fill: CHART_THEME.text, fontSize: 11 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fill: CHART_THEME.text, fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={v => `$${v}`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="pnl" name="PnL" radius={[5, 5, 0, 0]}>
                        {data.map((d, i) => (
                            <Cell key={i} fill={d.pnl >= 0 ? COLORS.profit : COLORS.loss} fillOpacity={0.8} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </ChartCard>
    )
}

// ─── Chart 5: Win Rate by Asset ───────────────────────────────────────────────
function WinRateByAssetChart({ advStats }: { advStats: TradeAdvStats }) {
    const data = Object.entries(advStats.winRateByAsset)
        .map(([asset, wr]) => ({ asset, wr: parseFloat(wr.toFixed(1)) }))
        .sort((a, b) => b.wr - a.wr)
    return (
        <ChartCard title="Win Rate por Activo" subtitle="% de operaciones ganadoras">
            <ResponsiveContainer width="100%" height={180}>
                <BarChart data={data} layout="vertical" margin={{ top: 4, right: 32, bottom: 0, left: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_THEME.grid} horizontal={false} />
                    <XAxis type="number" domain={[0, 100]} tick={{ fill: CHART_THEME.text, fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={v => `${v}%`} />
                    <YAxis type="category" dataKey="asset" tick={{ fill: CHART_THEME.text, fontSize: 11 }} tickLine={false} axisLine={false} width={50} />
                    <Tooltip content={<CustomTooltip prefix="" />} />
                    <Bar dataKey="wr" name="Win Rate %" radius={[0, 5, 5, 0]}>
                        {data.map((d, i) => (
                            <Cell key={i} fill={d.wr >= 60 ? COLORS.profit : d.wr >= 40 ? COLORS.amber : COLORS.loss} fillOpacity={0.85} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </ChartCard>
    )
}

// ─── Chart 6: Distribución PnL ────────────────────────────────────────────────
function PnLDistributionChart({ advStats }: { advStats: TradeAdvStats }) {
    return (
        <ChartCard title="Distribución de Resultados" subtitle="Operaciones por rango de PnL">
            <ResponsiveContainer width="100%" height={180}>
                <BarChart data={advStats.pnlDistribution} margin={{ top: 4, right: 4, bottom: 0, left: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_THEME.grid} vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: CHART_THEME.text, fontSize: 11 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fill: CHART_THEME.text, fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip content={<CustomTooltip prefix="" />} />
                    <Bar dataKey="count" name="Operaciones" fill={COLORS.violet} fillOpacity={0.8} radius={[5, 5, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </ChartCard>
    )
}

// ─── Chart 7: Apalancamiento ──────────────────────────────────────────────────
function LeverageChart({ advStats }: { advStats: TradeAdvStats }) {
    const data = Object.entries(advStats.leverageDistribution)
        .map(([lev, count]) => ({ lev: `${lev}x`, count }))
        .sort((a, b) => parseInt(a.lev) - parseInt(b.lev))
    return (
        <ChartCard title="Distribución de Leverage" subtitle="Operaciones por apalancamiento">
            <ResponsiveContainer width="100%" height={180}>
                <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_THEME.grid} vertical={false} />
                    <XAxis dataKey="lev" tick={{ fill: CHART_THEME.text, fontSize: 11 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fill: CHART_THEME.text, fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip content={<CustomTooltip prefix="" />} />
                    <Bar dataKey="count" name="Ops" fill={COLORS.amber} fillOpacity={0.8} radius={[5, 5, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </ChartCard>
    )
}

// ─── Chart 8: Duración ────────────────────────────────────────────────────────
function DurationChart({ advStats }: { advStats: TradeAdvStats }) {
    return (
        <ChartCard title="PnL por Duración" subtitle="Corto, medio y largo plazo">
            <ResponsiveContainer width="100%" height={180}>
                <BarChart data={advStats.durationGroups} margin={{ top: 4, right: 4, bottom: 0, left: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_THEME.grid} vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: CHART_THEME.text, fontSize: 11 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fill: CHART_THEME.text, fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={v => `$${v}`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="pnl" name="PnL" radius={[6, 6, 0, 0]}>
                        {advStats.durationGroups.map((d, i) => (
                            <Cell key={i} fill={d.pnl >= 0 ? COLORS.profit : COLORS.loss} fillOpacity={0.85} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </ChartCard>
    )
}

// ─── Top Combos Table ──────────────────────────────────────────────────────────
function TopCombosTable({ advStats }: { advStats: TradeAdvStats }) {
    const cols = ['Modelo', 'Ops', 'WR%', 'PnL', 'Avg', 'Mejor', 'Peor']
    return (
        <ChartCard title="Mejores Combinaciones" subtitle="Activo / Dirección / Leverage" className="col-span-2">
            <div className="scroll-fade-x -mx-1">
                <table className="w-full text-xs min-w-[600px]">
                    <thead>
                        <tr className="border-b border-white/[0.06]">
                            {cols.map(c => (
                                <th key={c} className="text-left pb-2 text-micro uppercase tracking-[0.15em] text-zinc-500 font-black px-2">
                                    {c}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {advStats.topCombos.map((combo, i) => (
                            <tr
                                key={combo.key}
                                className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors"
                            >
                                <td className="py-2.5 px-2 font-medium text-zinc-200 font-mono">{combo.key}</td>
                                <td className="py-2.5 px-2 text-zinc-400 tabular-nums">{combo.count}</td>
                                <td className={`py-2.5 px-2 font-bold tabular-nums ${combo.winRate >= 60 ? 'text-emerald-400' : combo.winRate >= 40 ? 'text-amber-400' : 'text-red-400'}`}>
                                    {combo.winRate.toFixed(0)}%
                                </td>
                                <td className={`py-2.5 px-2 font-bold font-mono tabular-nums ${combo.pnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                    {combo.pnl >= 0 ? '+' : ''}${combo.pnl.toFixed(4)}
                                </td>
                                <td className={`py-2.5 px-2 font-mono tabular-nums ${combo.avgPnL >= 0 ? 'text-emerald-300/80' : 'text-red-300/80'}`}>
                                    {combo.avgPnL >= 0 ? '+' : ''}${combo.avgPnL.toFixed(4)}
                                </td>
                                <td className="py-2.5 px-2 text-emerald-400/80 font-mono tabular-nums">
                                    +${combo.best.toFixed(4)}
                                </td>
                                <td className="py-2.5 px-2 text-red-400/80 font-mono tabular-nums">
                                    ${combo.worst.toFixed(4)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </ChartCard>
    )
}

// ─── Root Export ──────────────────────────────────────────────────────────────
export function TradingCharts({
    trades, stats, advStats,
}: {
    trades: CompletedTrade[]
    stats: TradeStats
    advStats: TradeAdvStats
}) {
    return (
        <div className="space-y-4">
            {/* Row 1: Equity full-width + Win donut */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2"><EquityCurveChart advStats={advStats} /></div>
                <WinLossDonut stats={stats} />
            </div>

            {/* Row 2: 2x2 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <PnLByAssetChart stats={stats} />
                <WinRateByAssetChart advStats={advStats} />
            </div>

            {/* Row 3: 3-col */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <DayOfWeekChart advStats={advStats} />
                <LeverageChart advStats={advStats} />
                <DurationChart advStats={advStats} />
            </div>

            {/* Row 4: Distribution + Combos */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <PnLDistributionChart advStats={advStats} />
                <div className="lg:col-span-2"><TopCombosTable advStats={advStats} /></div>
            </div>
        </div>
    )
}
