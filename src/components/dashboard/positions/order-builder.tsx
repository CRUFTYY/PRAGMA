'use client'

import { useMemo } from 'react'
import { Plus, Target, ShieldAlert, X, TrendingUp, TrendingDown, Layers } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PositionOrderKind, PositionOrderLevelInput } from '@/lib/validations/position-order'

export type DraftOrder = {
    id: string
    kind: PositionOrderKind
    trigger_price: string
    close_percentage: string
    label?: string
}

export function newDraft(kind: PositionOrderKind, defaults?: Partial<DraftOrder>): DraftOrder {
    return {
        id: crypto.randomUUID(),
        kind,
        trigger_price: defaults?.trigger_price ?? '',
        close_percentage: defaults?.close_percentage ?? '100',
        label: defaults?.label,
    }
}

export function draftsToLevels(drafts: DraftOrder[]): PositionOrderLevelInput[] {
    return drafts
        .filter(d => d.trigger_price !== '' && d.close_percentage !== '')
        .map(d => ({
            kind: d.kind,
            trigger_price: Number(d.trigger_price),
            close_percentage: Number(d.close_percentage),
            label: d.label || undefined,
        }))
}

export function suggestDefaultPrice(opts: {
    kind: PositionOrderKind
    isShort: boolean
    entry: number
}): number | null {
    const { kind, isShort, entry } = opts
    if (!entry || !Number.isFinite(entry) || entry <= 0) return null
    const tpDelta = 0.10 // +10% por defecto
    const slDelta = 0.05 // -5% por defecto
    if (isShort) {
        return kind === 'TAKE_PROFIT' ? entry * (1 - tpDelta) : entry * (1 + slDelta)
    }
    return kind === 'TAKE_PROFIT' ? entry * (1 + tpDelta) : entry * (1 - slDelta)
}

interface OrderBuilderProps {
    drafts: DraftOrder[]
    onChange: (next: DraftOrder[]) => void
    isShort: boolean
    entryPrice: number
    /** Si está activo, la UI muestra el modo compacto pensado para el detail panel. */
    compact?: boolean
    title?: string
    subtitle?: string
}

export function OrderBuilder({
    drafts, onChange, isShort, entryPrice, compact = false, title, subtitle,
}: OrderBuilderProps) {
    const validEntry = Number.isFinite(entryPrice) && entryPrice > 0

    const stats = useMemo(() => {
        const tps = drafts.filter(d => d.kind === 'TAKE_PROFIT')
        const sls = drafts.filter(d => d.kind === 'STOP_LOSS')
        const sumPct = (arr: DraftOrder[]) =>
            arr.reduce((s, d) => s + (Number(d.close_percentage) || 0), 0)
        return {
            tpCount: tps.length,
            slCount: sls.length,
            tpPct: sumPct(tps),
            slPct: sumPct(sls),
        }
    }, [drafts])

    const update = (id: string, patch: Partial<DraftOrder>) => {
        onChange(drafts.map(d => d.id === id ? { ...d, ...patch } : d))
    }
    const remove = (id: string) => onChange(drafts.filter(d => d.id !== id))
    const add = (kind: PositionOrderKind) => {
        const suggested = suggestDefaultPrice({ kind, isShort, entry: entryPrice })
        const sameKindCount = drafts.filter(d => d.kind === kind).length
        const defaultPct = sameKindCount === 0 ? '100' : String(Math.max(10, Math.floor(100 / (sameKindCount + 1))))
        onChange([
            ...drafts,
            newDraft(kind, {
                trigger_price: suggested != null ? suggested.toFixed(6).replace(/\.?0+$/, '') : '',
                close_percentage: defaultPct,
            }),
        ])
    }

    return (
        <div className={cn(
            'rounded-2xl border border-zinc-800/60 bg-zinc-900/30',
            compact ? 'p-3 space-y-3' : 'p-5 space-y-4'
        )}>
            {(title || subtitle) && (
                <div className="flex items-start justify-between gap-3">
                    <div>
                        {title && (
                            <h4 className={cn(
                                'font-black uppercase tracking-widest text-white flex items-center gap-2',
                                compact ? 'text-[11px]' : 'text-xs'
                            )}>
                                <Layers className="w-3.5 h-3.5 text-violet-400" />
                                {title}
                            </h4>
                        )}
                        {subtitle && (
                            <p className={cn('text-zinc-500 mt-1 leading-relaxed', compact ? 'text-[10px]' : 'text-[11px]')}>
                                {subtitle}
                            </p>
                        )}
                    </div>
                    <div className="shrink-0">
                        <span className={cn(
                            'inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest border',
                            isShort
                                ? 'bg-red-500/10 border-red-500/25 text-red-300'
                                : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                        )}>
                            {isShort ? <TrendingDown className="w-3 h-3" /> : <TrendingUp className="w-3 h-3" />}
                            {isShort ? 'Short' : 'Long'}
                        </span>
                    </div>
                </div>
            )}

            {!validEntry && (
                <p className="text-[10px] text-amber-400/80 font-bold uppercase tracking-widest">
                    Ingresá un precio de entrada para validar TP/SL.
                </p>
            )}

            {drafts.length === 0 && (
                <p className={cn('text-zinc-500 text-center py-3', compact ? 'text-[11px]' : 'text-xs')}>
                    Sin órdenes condicionales aún.
                </p>
            )}

            <div className="space-y-2">
                {drafts.map((d, idx) => {
                    const triggerNum = Number(d.trigger_price)
                    const hasTrigger = Number.isFinite(triggerNum) && triggerNum > 0
                    const directionWrong = validEntry && hasTrigger && (
                        d.kind === 'TAKE_PROFIT'
                            ? (isShort ? triggerNum >= entryPrice : triggerNum <= entryPrice)
                            : (isShort ? triggerNum <= entryPrice : triggerNum >= entryPrice)
                    )
                    const isTp = d.kind === 'TAKE_PROFIT'
                    const accent = isTp ? 'emerald' : 'red'
                    const pct = validEntry && hasTrigger
                        ? ((triggerNum - entryPrice) / entryPrice) * 100
                        : null

                    return (
                        <div
                            key={d.id}
                            className={cn(
                                'rounded-xl border p-3 space-y-2 transition-colors',
                                isTp
                                    ? 'border-emerald-500/15 bg-emerald-500/[0.03]'
                                    : 'border-red-500/15 bg-red-500/[0.03]',
                                directionWrong && 'ring-1 ring-amber-500/40'
                            )}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 min-w-0">
                                    <div className={cn(
                                        'shrink-0 p-1.5 rounded-lg',
                                        isTp ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'
                                    )}>
                                        {isTp ? <Target className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
                                    </div>
                                    <span className={cn(
                                        'text-[10px] font-black uppercase tracking-widest',
                                        isTp ? 'text-emerald-300' : 'text-red-300'
                                    )}>
                                        {isTp ? 'Take Profit' : 'Stop Loss'} #{idx + 1}
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => remove(d.id)}
                                    className="p-1 rounded-md text-zinc-600 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                                    aria-label="Quitar"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                    <label className="text-[9px] uppercase tracking-widest font-bold text-zinc-500 flex justify-between">
                                        <span>Precio</span>
                                        {pct !== null && (
                                            <span className={cn(
                                                'font-mono tabular-nums normal-case tracking-normal',
                                                isTp ? 'text-emerald-400/70' : 'text-red-400/70'
                                            )}>
                                                {pct >= 0 ? '+' : ''}{pct.toFixed(2)}%
                                            </span>
                                        )}
                                    </label>
                                    <input
                                        type="number"
                                        step="any"
                                        placeholder="0.00"
                                        value={d.trigger_price}
                                        onChange={e => update(d.id, { trigger_price: e.target.value })}
                                        className="w-full bg-zinc-950 border border-zinc-800/70 rounded-lg p-2 text-white text-sm font-mono tabular-nums outline-none focus:border-zinc-600 transition-colors placeholder:text-zinc-700"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[9px] uppercase tracking-widest font-bold text-zinc-500">% a cerrar</label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            min={1}
                                            max={100}
                                            step={1}
                                            placeholder="100"
                                            value={d.close_percentage}
                                            onChange={e => update(d.id, { close_percentage: e.target.value })}
                                            className="w-full bg-zinc-950 border border-zinc-800/70 rounded-lg p-2 pr-7 text-white text-sm font-mono tabular-nums outline-none focus:border-zinc-600 transition-colors placeholder:text-zinc-700"
                                        />
                                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-zinc-600 font-bold pointer-events-none">%</span>
                                    </div>
                                </div>
                            </div>

                            {directionWrong && (
                                <p className="text-[10px] text-amber-400 font-bold">
                                    {isTp
                                        ? (isShort ? 'En short el TP va por DEBAJO del precio de entrada.' : 'En long el TP va por ENCIMA del precio de entrada.')
                                        : (isShort ? 'En short el SL va por ENCIMA del precio de entrada.' : 'En long el SL va por DEBAJO del precio de entrada.')}
                                </p>
                            )}
                        </div>
                    )
                })}
            </div>

            <div className="grid grid-cols-2 gap-2">
                <button
                    type="button"
                    onClick={() => add('TAKE_PROFIT')}
                    className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-[11px] font-bold hover:bg-emerald-500/20 transition-colors"
                >
                    <Plus className="w-3.5 h-3.5" />
                    Take Profit
                </button>
                <button
                    type="button"
                    onClick={() => add('STOP_LOSS')}
                    className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 text-[11px] font-bold hover:bg-red-500/20 transition-colors"
                >
                    <Plus className="w-3.5 h-3.5" />
                    Stop Loss
                </button>
            </div>

            {(stats.tpCount > 0 || stats.slCount > 0) && (
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-800/60">
                    <div className="text-[10px]">
                        <span className="text-zinc-500 uppercase tracking-widest font-bold mr-1">TP:</span>
                        <span className={cn('font-mono font-black tabular-nums', stats.tpPct > 100 ? 'text-amber-400' : 'text-emerald-300')}>
                            {stats.tpCount} niveles · {stats.tpPct}%
                        </span>
                    </div>
                    <div className="text-[10px] text-right">
                        <span className="text-zinc-500 uppercase tracking-widest font-bold mr-1">SL:</span>
                        <span className={cn('font-mono font-black tabular-nums', stats.slPct > 100 ? 'text-amber-400' : 'text-red-300')}>
                            {stats.slCount} niveles · {stats.slPct}%
                        </span>
                    </div>
                </div>
            )}
        </div>
    )
}
