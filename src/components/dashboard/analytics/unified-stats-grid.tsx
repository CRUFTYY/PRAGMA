'use client'

import React from 'react'
import { formatCurrency, SerializedAssetPosition } from '@/lib/finance'
import { PrivacyMask } from '@/components/ui/privacy-mask'

interface Props {
    position?: SerializedAssetPosition
    livePrice: number
    meta?: {
        regularMarketPrice?: number
        fiftyTwoWeekLow?: number
        fiftyTwoWeekHigh?: number
    }
}

export function UnifiedStatsGrid({ position, livePrice, meta }: Props) {
    // Use the best available price: livePrice from batch API, or meta from chart data
    const effectivePrice = livePrice > 0 ? livePrice : (meta?.regularMarketPrice || 0)
    
    const holdingAmount = position?.quantity || 0
    const holdingValue = holdingAmount * effectivePrice
    const avgPrice = position?.averageCost || 0
    const totalInvested = position?.totalCost || 0
    const unrealizedPnl = effectivePrice > 0 ? (holdingValue - totalInvested) : 0
    const unrealizedPnlPct = totalInvested > 0 ? (unrealizedPnl / totalInvested) * 100 : 0
    const isPnlPositive = unrealizedPnl >= 0

    // 52W Position — use meta.regularMarketPrice (from chart API) which is always correct
    const chartPrice = meta?.regularMarketPrice || effectivePrice
    const low52 = meta?.fiftyTwoWeekLow || 0
    const high52 = meta?.fiftyTwoWeekHigh || 0
    const range52 = high52 - low52
    // Clamp to 0-100% to avoid impossible values
    const position52Pct = range52 > 0 
        ? Math.min(100, Math.max(0, ((chartPrice - low52) / range52) * 100))
        : 0

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
            {/* Total Holding */}
            <div className="p-4 lg:p-5 rounded-2xl bg-[#0E0E10] border border-white/[0.04] flex flex-col justify-between hover:border-white/[0.08] transition-all group min-h-[100px]">
                <span className="text-[9px] text-zinc-600 uppercase tracking-[0.15em] font-bold mb-2">Tenencia Total</span>
                <div className="flex flex-col">
                    <span className="text-lg lg:text-xl font-mono font-black text-white tracking-tighter leading-none">
                        <PrivacyMask value={holdingAmount > 0 ? holdingAmount.toFixed(holdingAmount < 1 ? 6 : 2) : '—'} />
                    </span>
                    {holdingValue > 0 && (
                        <span className="text-[11px] text-zinc-600 font-mono mt-1.5 group-hover:text-zinc-500 transition-colors">
                            <PrivacyMask value={formatCurrency(holdingValue)} />
                        </span>
                    )}
                </div>
            </div>

            {/* Average Cost */}
            <div className="p-4 lg:p-5 rounded-2xl bg-[#0E0E10] border border-white/[0.04] flex flex-col justify-between hover:border-white/[0.08] transition-all group min-h-[100px]">
                <span className="text-[9px] text-zinc-600 uppercase tracking-[0.15em] font-bold mb-2">Costo Promedio</span>
                <div className="flex flex-col">
                    <span className="text-lg lg:text-xl font-mono font-black text-white tracking-tighter leading-none">
                        <PrivacyMask value={avgPrice > 0 ? formatCurrency(avgPrice) : '—'} />
                    </span>
                    {avgPrice > 0 && effectivePrice > 0 && (
                        <span className={`text-[11px] font-mono mt-1.5 ${effectivePrice >= avgPrice ? 'text-[#00ffa3]/60' : 'text-rose-500/60'}`}>
                            {effectivePrice >= avgPrice ? '↑' : '↓'} vs Market
                        </span>
                    )}
                </div>
            </div>

            {/* Unrealized P/L */}
            <div className={`p-4 lg:p-5 rounded-2xl border flex flex-col justify-between transition-all group min-h-[100px] ${
                holdingAmount <= 0 || effectivePrice <= 0
                    ? 'bg-[#0E0E10] border-white/[0.04]'
                    : isPnlPositive 
                        ? 'bg-emerald-500/[0.04] border-emerald-500/10 hover:border-emerald-500/20' 
                        : 'bg-rose-500/[0.04] border-rose-500/10 hover:border-rose-500/20'
            }`}>
                <span className="text-[9px] text-zinc-600 uppercase tracking-[0.15em] font-bold mb-2">Resultado Flotante</span>
                <div className="flex flex-col">
                    <span className={`text-lg lg:text-xl font-mono font-black tracking-tighter leading-none ${
                        holdingAmount <= 0 || effectivePrice <= 0 ? 'text-zinc-600' : isPnlPositive ? 'text-[#00ffa3]' : 'text-rose-500'
                    }`}>
                        {holdingAmount > 0 && effectivePrice > 0
                            ? <PrivacyMask value={`${isPnlPositive ? '+' : ''}${formatCurrency(unrealizedPnl)}`} />
                            : '—'
                        }
                    </span>
                    {holdingAmount > 0 && effectivePrice > 0 && (
                        <span className={`text-[11px] font-mono font-bold mt-1.5 ${isPnlPositive ? 'text-emerald-400/70' : 'text-rose-400/70'}`}>
                            {isPnlPositive ? '+' : ''}{unrealizedPnlPct.toFixed(2)}%
                        </span>
                    )}
                </div>
            </div>

            {/* 52W Position */}
            <div className="p-4 lg:p-5 rounded-2xl bg-[#0E0E10] border border-white/[0.04] flex flex-col justify-between hover:border-white/[0.08] transition-all group min-h-[100px]">
                <span className="text-[9px] text-zinc-600 uppercase tracking-[0.15em] font-bold mb-2">Posición 52W</span>
                <div className="flex flex-col">
                    <span className="text-lg lg:text-xl font-mono font-black text-white tracking-tighter leading-none">
                        {low52 > 0 ? `${position52Pct.toFixed(1)}%` : '—'}
                    </span>
                    {low52 > 0 && (
                        <>
                            <div className="relative h-1.5 bg-white/5 rounded-full overflow-hidden mt-2.5">
                                <div 
                                    className="absolute top-0 left-0 h-full rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-[#00ffa3] transition-all duration-500"
                                    style={{ width: `${position52Pct}%` }}
                                />
                                {/* Current position dot */}
                                <div 
                                    className="absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.5)] transition-all duration-500"
                                    style={{ left: `calc(${position52Pct}% - 4px)` }}
                                />
                            </div>
                            <div className="flex justify-between text-[8px] font-mono text-zinc-700 mt-1.5">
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
