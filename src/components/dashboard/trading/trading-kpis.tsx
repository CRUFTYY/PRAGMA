'use client'

import { cn } from '@/lib/utils'
import type { TradeStats, TradeAdvStats } from '@/lib/trading-analyzer'

function n2(v: number) { return v.toFixed(2) }
function fmtUSDT(v: number) {
    const abs = Math.abs(v)
    const s = abs >= 10000
        ? abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        : abs.toFixed(4).replace(/\.?0+$/, '')
    return `${v < 0 ? '−' : ''}$${s}`
}

type Metric = {
    label: string
    value: string
    sub?: string
    sign?: 'pos' | 'neg' | 'neutral'
}

function Stat({ label, value, sub, sign = 'neutral' }: Metric) {
    const valueColor = sign === 'pos' ? 'text-emerald-400' : sign === 'neg' ? 'text-red-400' : 'text-white'
    return (
        <div className="flex flex-col justify-between p-4 border-b border-r border-white/[0.05] last:border-r-0">
            <p className="text-[8.5px] uppercase tracking-[0.22em] font-bold text-zinc-400 mb-2">{label}</p>
            <div>
                <p className={cn('text-xl font-black font-mono tabular-nums tracking-tight leading-none', valueColor)}>
                    {value}
                </p>
                {sub && <p className="text-[10px] text-zinc-400 font-mono mt-1 leading-snug">{sub}</p>}
            </div>
        </div>
    )
}

export function TradingKPIs({ stats, advStats }: { stats: TradeStats; advStats: TradeAdvStats }) {
    const p = stats.totalPnL >= 0 ? 'pos' : 'neg'
    const rr = advStats.riskRewardRatio

    return (
        <div className="border border-white/[0.05] rounded-xl overflow-hidden">
            {/* Primary row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 border-b border-white/[0.05]">
                <Stat label="PnL Total" value={fmtUSDT(stats.totalPnL)} sub={`${stats.trades} operaciones`} sign={p} />
                <Stat label="Win Rate" value={`${n2(stats.winRate)}%`} sub={`${stats.winCount}W / ${stats.lossCount}L`} sign={stats.winRate >= 50 ? 'pos' : 'neg'} />
                <Stat label="Profit Factor" value={stats.profitFactor >= 999 ? '∞' : n2(stats.profitFactor)} sub="ganancia / pérdida bruta" sign={stats.profitFactor >= 1 ? 'pos' : 'neg'} />
                <Stat label="Expectativa" value={fmtUSDT(advStats.expectedValue)} sub="por operación" sign={advStats.expectedValue >= 0 ? 'pos' : 'neg'} />
            </div>
            {/* Secondary row */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 border-b border-white/[0.05]">
                <Stat label="Mejor Op." value={fmtUSDT(stats.maxGain)} sub={stats.maxGainAsset} sign="pos" />
                <Stat label="Peor Op." value={fmtUSDT(advStats.maxLoss)} sub={`${n2(advStats.maxLossPercent)}%`} sign="neg" />
                <Stat label="Max Drawdown" value={fmtUSDT(stats.maxDrawdown)} sign={stats.maxDrawdown < 5 ? 'pos' : 'neg'} />
                <Stat label="Riesgo / Rdo." value={`${n2(rr)}R`} sub={`W ${fmtUSDT(advStats.avgWin)} · L ${fmtUSDT(advStats.avgLoss)}`} sign={rr >= 1 ? 'pos' : 'neg'} />
                <Stat
                    label="Duración media"
                    value={advStats.avgDurationHours < 1
                        ? `${Math.round(advStats.avgDurationHours * 60)}m`
                        : `${n2(advStats.avgDurationHours)}h`}
                />
                <Stat label="Racha máx." value={`${advStats.maxWinStreak}W / ${advStats.maxLossStreak}L`} sub="ganadora / perdedora" />
            </div>
            {/* Tertiary row — asset summary */}
            <div className="px-4 py-3 flex flex-wrap gap-x-6 gap-y-1.5 bg-white/[0.01]">
                {Object.entries(stats.byAsset).sort((a, b) => b[1].pnl - a[1].pnl).map(([asset, d]) => (
                    <div key={asset} className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-zinc-400 font-mono">{asset}</span>
                        <span className={cn('text-[10px] font-black font-mono tabular-nums', d.pnl >= 0 ? 'text-emerald-400' : 'text-red-400')}>
                            {d.pnl >= 0 ? '+' : ''}${Math.abs(d.pnl).toFixed(2)}
                        </span>
                        <span className="text-[9px] text-zinc-700 font-mono">{d.count} ops</span>
                    </div>
                ))}
            </div>
        </div>
    )
}
