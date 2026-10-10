'use client'

import React from 'react'
import { formatCurrency, SerializedAssetPosition } from '@/lib/finance'
import { PrivacyMask } from '@/components/ui/privacy-mask'
import { UnifiedStatsGridSkeleton } from '@/components/ui/skeleton'

interface Props {
    position?: SerializedAssetPosition
    livePrice: number
    meta?: {
        regularMarketPrice?: number
        fiftyTwoWeekLow?: number
        fiftyTwoWeekHigh?: number
    }
    isLoading?: boolean
}

export function UnifiedStatsGrid({ position, livePrice, meta, isLoading }: Props) {
    if (isLoading) return <UnifiedStatsGridSkeleton />

    // Use the best available price: livePrice from batch API, or meta from chart data
    const effectivePrice = livePrice > 0 ? livePrice : (meta?.regularMarketPrice || 0)

    const isShort  = position?.isShort === true
    const leverage = (position?.leverage && position.leverage > 1) ? position.leverage : 1

    const rawQty  = position?.quantity || 0
    const absQty  = Math.abs(rawQty)
    const absCost = Math.abs(position?.totalCost || 0)
    const margin  = leverage > 1 ? absCost / leverage : absCost
    const avgPrice = position?.averageCost || 0

    // ── P&L Calculation ─────────────────────────────────────────────────────
    let unrealizedPnl    = 0
    let holdingValue     = 0   // "display value" shown as position value
    let unrealizedPnlPct = 0

    if (effectivePrice > 0 && absQty > 0) {
        if (isShort) {
            // Short: profit when price falls below entry
            const openNocional    = absCost                  // notional at open
            const currentNocional = absQty * effectivePrice  // cost to repurchase today
            unrealizedPnl = openNocional - currentNocional
            // Display value = equity (capital comprometido ± P&L)
            holdingValue = leverage > 1
                ? Math.max(margin + unrealizedPnl, 0)
                : currentNocional
        } else {
            unrealizedPnl = rawQty * effectivePrice - (position?.totalCost || 0)
            holdingValue = leverage > 1
                ? Math.max(margin + unrealizedPnl, 0)  // equity (margen ± PnL) para leveraged long
                : rawQty * effectivePrice
        }
        // % always over margin (real capital at risk)
        unrealizedPnlPct = margin > 0 ? (unrealizedPnl / margin) * 100 : 0
    } else if (absQty > 0) {
        // No price yet — show cost basis as value
        holdingValue = isShort ? margin : (position?.totalCost || 0)
    }

    const isPnlPositive = unrealizedPnl >= 0

    // ── 52W Position ─────────────────────────────────────────────────────────
    const chartPrice    = meta?.regularMarketPrice || effectivePrice
    const low52         = meta?.fiftyTwoWeekLow  || 0
    const high52        = meta?.fiftyTwoWeekHigh || 0
    const range52       = high52 - low52
    const position52Pct = range52 > 0
        ? Math.min(100, Math.max(0, ((chartPrice - low52) / range52) * 100))
        : 0

    // "vs Market" indicator logic — for shorts, winning when price is BELOW entry
    const isAboveAvg = effectivePrice >= avgPrice
    const beatMarket = isShort ? !isAboveAvg : isAboveAvg

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
            {/* Total Holding / Equity */}
            <div className="p-4 lg:p-5 rounded-2xl bg-surface border border-white/[0.04] flex flex-col justify-between hover:border-white/[0.08] transition group min-h-[100px]">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-micro text-zinc-500 uppercase tracking-[0.12em] font-bold">
                        {isShort ? 'Equity Short' : 'Tenencia Total'}
                    </span>
                    {isShort && (
                        <span className="text-micro font-black uppercase tracking-wide text-red-400 bg-red-500/10 border border-red-500/20 px-1.5 py-0.5 rounded-full">
                            SHORT{leverage > 1 ? ` ${leverage}×` : ''}
                        </span>
                    )}
                    {!isShort && leverage > 1 && (
                        <span className="text-micro font-black uppercase tracking-wide text-amber-400 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded-full">
                            {leverage}×
                        </span>
                    )}
                </div>
                <div className="flex flex-col">
                    <span className="text-lg lg:text-xl font-mono font-black text-white tracking-tighter leading-none">
                        <PrivacyMask value={absQty > 0 ? absQty.toFixed(absQty < 1 ? 6 : 2) : '—'} />
                    </span>
                    {holdingValue > 0 && (
                        <span className="text-xs text-zinc-500 font-mono mt-1.5 group-hover:text-zinc-400 transition-colors">
                            <PrivacyMask value={formatCurrency(holdingValue)} />
                        </span>
                    )}
                </div>
            </div>

            {/* Average Cost / Entry Price */}
            <div className="p-4 lg:p-5 rounded-2xl bg-surface border border-white/[0.04] flex flex-col justify-between hover:border-white/[0.08] transition group min-h-[100px]">
                <span className="text-micro text-zinc-500 uppercase tracking-[0.12em] font-bold mb-2">
                    {isShort ? 'Precio Entrada' : 'Costo Promedio'}
                </span>
                <div className="flex flex-col">
                    <span className="text-lg lg:text-xl font-mono font-black text-white tracking-tighter leading-none">
                        <PrivacyMask value={avgPrice > 0 ? formatCurrency(avgPrice) : '—'} />
                    </span>
                    {avgPrice > 0 && effectivePrice > 0 && (
                        <span className={`text-xs font-mono mt-1.5 ${beatMarket ? 'text-emerald-400/60' : 'text-red-400/60'}`}>
                            {isShort
                                ? (beatMarket ? '↓ Bajo entrada' : '↑ Sobre entrada')
                                : (beatMarket ? '↑' : '↓') + ' vs Market'
                            }
                        </span>
                    )}
                </div>
            </div>

            {/* Unrealized P/L */}
            <div className={`p-4 lg:p-5 rounded-2xl border flex flex-col justify-between transition group min-h-[100px] ${
                absQty <= 0 || effectivePrice <= 0
                    ? 'bg-surface border-white/[0.04]'
                    : isPnlPositive
                        ? 'bg-emerald-500/[0.04] border-emerald-500/10 hover:border-emerald-500/20'
                        : 'bg-red-500/[0.04] border-red-500/10 hover:border-red-500/20'
            }`}>
                <span className="text-micro text-zinc-500 uppercase tracking-[0.12em] font-bold mb-2">Resultado Flotante</span>
                <div className="flex flex-col">
                    <span className={`text-lg lg:text-xl font-mono font-black tracking-tighter leading-none ${
                        absQty <= 0 || effectivePrice <= 0 ? 'text-zinc-500' : isPnlPositive ? 'text-emerald-400' : 'text-red-400'
                    }`}>
                        {absQty > 0 && effectivePrice > 0
                            ? <PrivacyMask value={`${isPnlPositive ? '+' : ''}${formatCurrency(unrealizedPnl)}`} />
                            : '—'
                        }
                    </span>
                    {absQty > 0 && effectivePrice > 0 && (
                        <span className={`text-xs font-mono font-bold mt-1.5 ${isPnlPositive ? 'text-emerald-400/70' : 'text-red-400/70'}`}>
                            {isPnlPositive ? '+' : ''}{unrealizedPnlPct.toFixed(2)}%
                            {leverage > 1 && <span className="text-zinc-500 font-normal ml-1">s/margen</span>}
                        </span>
                    )}
                </div>
            </div>

            {/* 52W Position */}
            <div className="p-4 lg:p-5 rounded-2xl bg-surface border border-white/[0.04] flex flex-col justify-between hover:border-white/[0.08] transition group min-h-[100px]">
                <span className="text-micro text-zinc-500 uppercase tracking-[0.12em] font-bold mb-2">Posición 52W</span>
                <div className="flex flex-col">
                    <span className="text-lg lg:text-xl font-mono font-black text-white tracking-tighter leading-none">
                        {low52 > 0 ? `${position52Pct.toFixed(1)}%` : '—'}
                    </span>
                    {low52 > 0 && (
                        <>
                            <div className="relative h-1.5 bg-white/5 rounded-full overflow-hidden mt-2.5">
                                <div
                                    className="absolute top-0 left-0 h-full rounded-full bg-gradient-to-r from-red-400 via-amber-400 to-emerald-400 transition-[width,left,background-color] duration-500"
                                    style={{ width: `${position52Pct}%` }}
                                />
                                <div
                                    className="absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.5)] transition-[width,left,background-color] duration-500"
                                    style={{ left: `calc(${position52Pct}% - 4px)` }}
                                />
                            </div>
                            <div className="flex justify-between text-micro font-mono text-zinc-300 mt-1.5 font-bold">
                                <span>{formatCurrency(low52)}</span>
                                <span>{formatCurrency(high52)}</span>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}
