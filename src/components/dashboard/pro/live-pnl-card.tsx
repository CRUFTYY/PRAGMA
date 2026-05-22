'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TrendingUp, TrendingDown, Zap, RefreshCw, ChevronDown, ChevronUp, Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useLivePortfolioPnL } from '@/hooks/use-live-pnl'
import { SerializedAssetPosition } from '@/lib/finance'
import { useSettings } from '@/context/price-context'

interface LivePnLCardProps {
    positions: SerializedAssetPosition[]
    className?: string
}

function formatUSD(val: number, privacyMode: boolean): string {
    if (privacyMode) return '••••••'
    const abs = Math.abs(val)
    const sign = val < 0 ? '-' : val > 0 ? '+' : ''
    return `${sign}$${abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

function formatPct(val: number): string {
    const sign = val > 0 ? '+' : ''
    return `${sign}${val.toFixed(2)}%`
}

/**
 * LivePnLCard — PRO-exclusive dashboard widget
 *
 * Shows real-time unrealized P&L for the entire portfolio.
 * Throttled to 1 update/second via the useLivePortfolioPnL hook.
 * Renders top 5 positions by value in an expandable breakdown panel.
 */
export function LivePnLCard({ positions, className }: LivePnLCardProps) {
    const pnl = useLivePortfolioPnL(positions)
    const { privacyMode } = useSettings()
    const [expanded, setExpanded] = useState(false)
    const [flash, setFlash] = useState<'up' | 'down' | null>(null)
    const prevPnL = useRef<number | null>(null)

    // Flash effect on P&L direction change
    useEffect(() => {
        if (pnl === null) return
        const current = pnl.unrealizedPL
        if (prevPnL.current !== null && prevPnL.current !== current) {
            setFlash(current >= prevPnL.current ? 'up' : 'down')
            const t = setTimeout(() => setFlash(null), 600)
            return () => clearTimeout(t)
        }
        prevPnL.current = current
    }, [pnl?.unrealizedPL])

    const isPositive = (pnl?.unrealizedPL ?? 0) >= 0
    const accentColor = isPositive ? 'emerald' : 'red'

    return (
        <motion.div
            className={cn(
                'relative overflow-hidden rounded-2xl border transition-all duration-300',
                isPositive
                    ? 'bg-emerald-950/20 border-emerald-500/20 hover:border-emerald-500/35'
                    : 'bg-red-950/20 border-red-500/20 hover:border-red-500/35',
                flash === 'up' ? 'ring-1 ring-emerald-400/40' : '',
                flash === 'down' ? 'ring-1 ring-red-400/40' : '',
                className
            )}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
        >
            {/* Glow orb */}
            <div className={cn(
                'absolute -top-6 -right-6 w-32 h-32 rounded-full blur-[50px] pointer-events-none opacity-30',
                isPositive ? 'bg-emerald-500' : 'bg-red-500'
            )} />

            {/* Header */}
            <div className="relative p-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className={cn(
                        'w-9 h-9 rounded-xl flex items-center justify-center',
                        isPositive ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'
                    )}>
                        <Zap className="w-4 h-4" />
                    </div>
                    <div>
                        <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-zinc-500">Live P&L</p>
                        <div className="flex items-center gap-1.5">
                            <p className="text-[10px] text-zinc-600 font-mono">En tiempo real</p>
                            {pnl && (
                                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            )}
                        </div>
                    </div>
                </div>

                {/* Main P&L value */}
                <AnimatePresence mode="wait">
                    {pnl ? (
                        <motion.div
                            key={pnl.unrealizedPL.toFixed(2)}
                            className="text-right"
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            <p className={cn(
                                'text-xl font-black font-mono tabular-nums tracking-tight',
                                isPositive ? 'text-emerald-400' : 'text-red-400'
                            )}>
                                {formatUSD(pnl.unrealizedPL, privacyMode)}
                            </p>
                            <p className={cn(
                                'text-xs font-bold font-mono',
                                isPositive ? 'text-emerald-500/80' : 'text-red-500/80'
                            )}>
                                {formatPct(pnl.unrealizedPLPct)}
                            </p>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="loading"
                            className="text-right"
                            animate={{ opacity: [0.4, 1, 0.4] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                        >
                            <div className="h-6 w-24 bg-zinc-800 rounded animate-pulse" />
                            <div className="h-3 w-12 bg-zinc-800/60 rounded mt-1 animate-pulse ml-auto" />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Stats row */}
            {pnl && (
                <div className="px-5 pb-4 grid grid-cols-3 gap-3 border-t border-white/5 pt-4">
                    <div>
                        <p className="text-[9px] uppercase tracking-widest text-zinc-600 font-bold mb-1">Valor Actual</p>
                        <p className="text-xs font-mono font-bold text-white tabular-nums">
                            {privacyMode ? '••••••' : `$${pnl.totalValueUSD.toLocaleString('en-US', { maximumFractionDigits: 2 })}`}
                        </p>
                    </div>
                    <div>
                        <p className="text-[9px] uppercase tracking-widest text-zinc-600 font-bold mb-1">Costo Base</p>
                        <p className="text-xs font-mono font-bold text-zinc-400 tabular-nums">
                            {privacyMode ? '••••••' : `$${pnl.totalCostUSD.toLocaleString('en-US', { maximumFractionDigits: 2 })}`}
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-[9px] uppercase tracking-widest text-zinc-600 font-bold mb-1">Posiciones</p>
                        <p className="text-xs font-bold text-zinc-300">{pnl.positions.length}</p>
                    </div>
                </div>
            )}

            {/* Expandable position breakdown */}
            {pnl && pnl.positions.length > 0 && (
                <>
                    <button
                        type="button"
                        onClick={() => setExpanded(e => !e)}
                        className="w-full flex items-center justify-center gap-1 py-2 border-t border-white/5 text-[10px] text-zinc-500 hover:text-zinc-300 transition-colors font-bold uppercase tracking-widest"
                    >
                        {expanded ? 'Ocultar detalle' : 'Ver desglose'}
                        {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>

                    <AnimatePresence>
                        {expanded && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.25, ease: 'easeInOut' }}
                                className="overflow-hidden"
                            >
                                <div className="px-5 pb-5 space-y-2">
                                    {pnl.positions.slice(0, 5).map(pos => (
                                        <div key={pos.symbol} className="flex items-center justify-between py-1.5 border-b border-white/5 last:border-0">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs font-black text-white font-mono">{pos.symbol}</span>
                                                <span className="text-[10px] text-zinc-600 font-mono">
                                                    ×{pos.quantity.toLocaleString('en-US', { maximumFractionDigits: 4 })}
                                                </span>
                                            </div>
                                            <div className="text-right">
                                                <p className={cn(
                                                    'text-xs font-bold font-mono tabular-nums',
                                                    pos.isPositive ? 'text-emerald-400' : 'text-red-400'
                                                )}>
                                                    {privacyMode ? '••••' : formatUSD(pos.unrealizedPL, false)}
                                                </p>
                                                <p className={cn(
                                                    'text-[10px] font-mono',
                                                    pos.isPositive ? 'text-emerald-600' : 'text-red-600'
                                                )}>
                                                    {formatPct(pos.unrealizedPLPct)}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </>
            )}
        </motion.div>
    )
}
