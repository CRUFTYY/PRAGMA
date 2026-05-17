'use client'

import { TrendingUp, TrendingDown, Target, Zap, Clock, BarChart3, Activity, Award, AlertTriangle, ShieldAlert } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { TradeStats, TradeAdvStats } from '@/app/api/trading/analyze/route'

function fmt(n: number, prefix = '$') {
    const abs = Math.abs(n)
    const s = abs >= 1000
        ? abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        : abs.toFixed(4).replace(/\.?0+$/, '')
    return `${n < 0 ? '-' : ''}${prefix}${s}`
}

function KPICard({
    label, value, sub, icon: Icon, positive, neutral = false,
}: {
    label: string
    value: string
    sub?: string
    icon: React.ElementType
    positive?: boolean
    neutral?: boolean
}) {
    const colorClass = neutral ? 'text-zinc-300' : positive ? 'text-emerald-400' : 'text-red-400'
    const bgClass = neutral
        ? 'bg-white/[0.03] border-white/[0.06]'
        : positive
            ? 'bg-emerald-500/[0.04] border-emerald-500/[0.12]'
            : 'bg-red-500/[0.04] border-red-500/[0.12]'

    return (
        <div className={cn('relative rounded-2xl border p-5 flex flex-col gap-3 overflow-hidden group transition-all duration-300 hover:scale-[1.01]', bgClass)}>
            <div className="flex items-center justify-between">
                <p className="text-[9px] uppercase tracking-[0.2em] font-black text-zinc-500">{label}</p>
                <div className={cn('p-1.5 rounded-lg', neutral ? 'bg-white/[0.05]' : positive ? 'bg-emerald-500/10' : 'bg-red-500/10')}>
                    <Icon className={cn('w-3.5 h-3.5', colorClass)} />
                </div>
            </div>
            <p className={cn('text-2xl font-black font-mono tabular-nums tracking-tight leading-none', colorClass)}>
                {value}
            </p>
            {sub && <p className="text-[10px] text-zinc-600 font-medium leading-snug">{sub}</p>}
        </div>
    )
}

export function TradingKPIs({ stats, advStats }: { stats: TradeStats; advStats: TradeAdvStats }) {
    const isPositive = (n: number) => n >= 0
    const pnlPos = isPositive(stats.totalPnL)

    return (
        <div className="space-y-4">
            {/* Row 1 — Primary KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <KPICard
                    label="PnL Total"
                    value={fmt(stats.totalPnL)}
                    sub={`${stats.trades} operaciones`}
                    icon={pnlPos ? TrendingUp : TrendingDown}
                    positive={pnlPos}
                />
                <KPICard
                    label="Win Rate"
                    value={`${stats.winRate.toFixed(1)}%`}
                    sub={`${stats.winCount}W / ${stats.lossCount}L`}
                    icon={Target}
                    positive={stats.winRate >= 50}
                />
                <KPICard
                    label="Profit Factor"
                    value={stats.profitFactor >= 999 ? '∞' : stats.profitFactor.toFixed(2)}
                    sub="ganancia / pérdida bruta"
                    icon={BarChart3}
                    positive={stats.profitFactor >= 1}
                    neutral={stats.profitFactor >= 1.5}
                />
                <KPICard
                    label="Expectativa"
                    value={fmt(advStats.expectedValue)}
                    sub="por operación"
                    icon={Activity}
                    positive={isPositive(advStats.expectedValue)}
                />
            </div>

            {/* Row 2 — Secondary KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                <KPICard
                    label="Mejor Op."
                    value={fmt(stats.maxGain)}
                    sub={`${stats.maxGainAsset} · ${stats.maxGainPercent.toFixed(1)}%`}
                    icon={Award}
                    positive
                />
                <KPICard
                    label="Peor Op."
                    value={fmt(advStats.maxLoss)}
                    sub={`${advStats.maxLossPercent.toFixed(1)}%`}
                    icon={AlertTriangle}
                    positive={false}
                />
                <KPICard
                    label="Max Drawdown"
                    value={fmt(stats.maxDrawdown)}
                    sub="caída desde el pico"
                    icon={ShieldAlert}
                    positive={stats.maxDrawdown < Math.abs(stats.totalPnL) * 0.2}
                />
                <KPICard
                    label="Riesgo/Recomp."
                    value={`${advStats.riskRewardRatio.toFixed(2)}R`}
                    sub={`Avg W: ${fmt(advStats.avgWin)} · L: ${fmt(advStats.avgLoss)}`}
                    icon={Zap}
                    positive={advStats.riskRewardRatio >= 1}
                    neutral={advStats.riskRewardRatio >= 2}
                />
                <KPICard
                    label="Duración Media"
                    value={advStats.avgDurationHours < 1
                        ? `${Math.round(advStats.avgDurationHours * 60)}m`
                        : `${advStats.avgDurationHours.toFixed(1)}h`}
                    sub="por operación"
                    icon={Clock}
                    neutral
                />
                <KPICard
                    label="Racha Max."
                    value={`${advStats.maxWinStreak}W / ${advStats.maxLossStreak}L`}
                    sub="ganadora / perdedora"
                    icon={TrendingUp}
                    positive={advStats.maxWinStreak > advStats.maxLossStreak}
                />
            </div>
        </div>
    )
}
