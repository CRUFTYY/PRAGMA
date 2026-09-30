'use client'

import { useState } from 'react'
import { ChevronUp, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { CompletedTrade } from '@/app/api/trading/analyze/route'

type SortKey = keyof Pick<CompletedTrade, 'date' | 'asset' | 'pnl' | 'pnlPercent' | 'leverage' | 'capital' | 'durationHours'>

const DIRECTION_LABELS: Record<string, { label: string; color: string }> = {
    'Comprar':      { label: 'Long',       color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
    'Vender':       { label: 'Short',      color: 'text-red-400 bg-red-500/10 border-red-500/20' },
    'Abrir Long':   { label: 'Abrir L',    color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
    'Cerrar Long':  { label: 'Cerrar L',   color: 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20' },
    'Abrir Short':  { label: 'Abrir S',    color: 'text-red-400 bg-red-500/10 border-red-500/20' },
    'Cerrar Short': { label: 'Cerrar S',   color: 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20' },
}

export function TradingTable({ trades }: { trades: CompletedTrade[] }) {
    const [sortKey, setSortKey] = useState<SortKey>('date')
    const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
    const [page, setPage] = useState(0)
    const PAGE_SIZE = 15

    const sorted = [...trades].sort((a, b) => {
        let av: number | string = a[sortKey] as any
        let bv: number | string = b[sortKey] as any
        if (sortKey === 'date') { av = new Date(av as string).getTime(); bv = new Date(bv as string).getTime() }
        if (typeof av === 'number' && typeof bv === 'number') return sortDir === 'asc' ? av - bv : bv - av
        return sortDir === 'asc' ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av))
    })

    const paged = sorted.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)
    const totalPages = Math.ceil(sorted.length / PAGE_SIZE)

    const toggleSort = (key: SortKey) => {
        if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
        else { setSortKey(key); setSortDir('desc') }
    }

    const SortIcon = ({ k }: { k: SortKey }) => (
        sortKey === k
            ? sortDir === 'desc'
                ? <ChevronDown className="w-3 h-3" />
                : <ChevronUp className="w-3 h-3" />
            : <span className="w-3" />
    )

    return (
        <div className="bg-[#0A0A0B] border border-white/[0.06] rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.05] flex items-center justify-between">
                <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] font-black text-zinc-400">Historial de Operaciones</p>
                    <p className="text-[11px] text-zinc-400 mt-0.5">{trades.length} operaciones completas</p>
                </div>
                {totalPages > 1 && (
                    <div className="flex items-center gap-2">
                        <button
                            disabled={page === 0}
                            onClick={() => setPage(p => p - 1)}
                            className="px-3 py-1.5 rounded-lg text-[10px] font-bold border border-white/[0.08] text-zinc-400 hover:text-white disabled:opacity-30 transition-colors"
                        >
                            ←
                        </button>
                        <span className="text-[10px] text-zinc-400 font-mono">{page + 1} / {totalPages}</span>
                        <button
                            disabled={page >= totalPages - 1}
                            onClick={() => setPage(p => p + 1)}
                            className="px-3 py-1.5 rounded-lg text-[10px] font-bold border border-white/[0.08] text-zinc-400 hover:text-white disabled:opacity-30 transition-colors"
                        >
                            →
                        </button>
                    </div>
                )}
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-xs min-w-[720px]">
                    <thead>
                        <tr className="border-b border-white/[0.05]">
                            {([
                                ['date',          'Apertura'],
                                ['asset',         'Activo'],
                                ['direction',     'Dirección'],
                                ['leverage',      'Lev.'],
                                ['capital',       'Capital'],
                                ['durationHours', 'Duración'],
                                ['pnl',           'PnL'],
                                ['pnlPercent',    '%'],
                            ] as [SortKey | 'direction', string][]).map(([key, label]) => (
                                <th
                                    key={key}
                                    onClick={() => key !== 'direction' && toggleSort(key as SortKey)}
                                    className={cn(
                                        'text-left px-4 py-3 text-[9px] uppercase tracking-[0.15em] text-zinc-400 font-black select-none',
                                        key !== 'direction' && 'cursor-pointer hover:text-zinc-400 transition-colors'
                                    )}
                                >
                                    <div className="flex items-center gap-1">
                                        {label}
                                        {key !== 'direction' && <SortIcon k={key as SortKey} />}
                                    </div>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {paged.map((t, i) => {
                            const dir = DIRECTION_LABELS[t.direction] ?? { label: t.direction, color: 'text-zinc-400 bg-zinc-800/60 border-zinc-700/40' }
                            const dur = t.durationHours < 1
                                ? `${Math.round(t.durationHours * 60)}m`
                                : t.durationHours < 24
                                    ? `${t.durationHours.toFixed(1)}h`
                                    : `${(t.durationHours / 24).toFixed(1)}d`
                            return (
                                <tr
                                    key={i}
                                    className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors group"
                                >
                                    <td className="px-4 py-3 font-mono text-zinc-400 whitespace-nowrap">
                                        {new Date(t.date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })}
                                        <span className="text-zinc-400 ml-1 text-[10px]">
                                            {new Date(t.date).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 font-bold text-white">{t.asset}</td>
                                    <td className="px-4 py-3">
                                        <span className={cn('px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border', dir.color)}>
                                            {dir.label}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 font-mono text-amber-400/80 tabular-nums">{t.leverage}x</td>
                                    <td className="px-4 py-3 font-mono text-zinc-400 tabular-nums">
                                        ${t.capital.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </td>
                                    <td className="px-4 py-3 font-mono text-zinc-400 tabular-nums">{dur}</td>
                                    <td className={cn('px-4 py-3 font-black font-mono tabular-nums', t.pnl >= 0 ? 'text-emerald-400' : 'text-red-400')}>
                                        {t.pnl >= 0 ? '+' : ''}${Math.abs(t.pnl).toFixed(4)}
                                    </td>
                                    <td className={cn('px-4 py-3 font-bold tabular-nums', t.pnlPercent >= 0 ? 'text-emerald-400/80' : 'text-red-400/80')}>
                                        {t.pnlPercent >= 0 ? '+' : ''}{t.pnlPercent.toFixed(2)}%
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
