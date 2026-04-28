'use client'

import { useState } from 'react'
import { Share2, ArrowRight } from 'lucide-react'
import { SerializedAssetPosition, formatCurrency } from '@/lib/finance'
import { ShareCardModal } from '@/components/dashboard/positions/share-card-modal'

export function HistoricalPositionsList({ positions, userName = 'Usuario' }: { positions: SerializedAssetPosition[], userName?: string }) {
    if (positions.length === 0) return null;

    return (
        <div className="w-full mt-4">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-zinc-800">
                <div className="flex flex-col gap-1">
                    <h2 className="text-xl font-bold text-white tracking-tight">Historial de Posiciones</h2>
                    <p className="text-[11px] text-zinc-500 uppercase tracking-widest font-bold">Rendimiento de posiciones cerradas</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-xs font-semibold text-zinc-300">
                    {positions.length} cerradas
                </span>
            </div>

            <div className="flex flex-col gap-2">
                {positions.map((pos) => (
                    <HistoricalRow key={`hist-${pos.symbol}`} pos={pos} userName={userName} />
                ))}
            </div>
        </div>
    )
}

// ─── Sub-component: Historical Row with its own share modal state ─────────────
function HistoricalRow({ pos, userName }: { pos: SerializedAssetPosition, userName: string }) {
    const [isShareOpen, setIsShareOpen] = useState(false)

    const symbol = pos.symbol
    const pnl = pos.realizedPL || 0
    const isPositive = pnl >= 0
    const base = pos.realizedCost && pos.realizedCost > 0
        ? pos.realizedCost
        : Math.abs(pos.totalCost)
    const leverage = pos.leverage && pos.leverage > 1 ? pos.leverage : 1
    const margin = leverage > 1 ? base / leverage : base
    const pnlPercent = margin > 0 ? (pnl / margin) * 100 : 0
    const finalCap = (pos.realizedCost || Math.abs(pos.totalCost)) + pnl

    return (
        <>
            <div className="grid grid-cols-2 md:grid-cols-5 items-center px-4 py-4 md:py-5 bg-[#121215] border border-white/[0.05] hover:bg-[#18181C] hover:border-white/10 rounded-2xl transition-all shadow-lg hover:shadow-[0_8px_30px_rgba(0,0,0,0.4)]">

                {/* Asset Info */}
                <div className="flex items-center gap-4 col-span-2 md:col-span-1">
                    {pos.type !== 'FIAT' ? (
                        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center overflow-hidden flex-shrink-0 shadow-inner">
                            <img
                                src={`https://storage.googleapis.com/iex/api/logos/${symbol}.png`}
                                alt={symbol}
                                className="w-full h-full object-contain p-1.5"
                                onError={(e) => {
                                    const target = e.target as HTMLImageElement
                                    target.src = `https://ui-avatars.com/api/?name=${symbol}&background=121212&color=fff&size=64`
                                }}
                            />
                        </div>
                    ) : (
                        <div className="w-10 h-10 rounded-full bg-zinc-800 border border-white/10 flex items-center justify-center flex-shrink-0 text-xs font-bold text-white shadow-inner">
                            FIAT
                        </div>
                    )}
                    <div className="flex flex-col">
                        <span className="font-bold text-white text-lg tracking-tight leading-none">{symbol}</span>
                        <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mt-1">Pragma Asset</span>
                    </div>
                </div>

                {/* PnL % Chip */}
                <div className="flex justify-end md:justify-center col-span-2 md:col-span-1 mt-3 md:mt-0">
                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border backdrop-blur-md shadow-inner ${
                        isPositive
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    }`}>
                        <span className="text-sm font-bold tracking-tight">
                            {isPositive ? '+' : ''}{pnlPercent.toFixed(2)}%
                        </span>
                    </div>
                </div>

                {/* Capital Flow */}
                <div className="hidden md:flex justify-center items-center col-span-2">
                    <div className="flex items-center gap-2 font-mono text-sm">
                        <span className="text-zinc-400">{formatCurrency(base)}</span>
                        <ArrowRight className={`w-3.5 h-3.5 flex-shrink-0 ${isPositive ? 'text-emerald-500/60' : 'text-rose-500/60'}`} />
                        <span className={`font-bold ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>{formatCurrency(finalCap)}</span>
                    </div>
                </div>

                {/* Net Realized PNL + Share button */}
                <div className="hidden md:flex justify-end items-center gap-3 font-mono text-lg font-bold col-span-1">
                    <span className={isPositive ? 'text-emerald-400' : 'text-rose-500'}>
                        {isPositive ? '+' : ''}{formatCurrency(pnl)}
                    </span>
                    <button
                        id={`hist-share-btn-${symbol}`}
                        onClick={() => setIsShareOpen(true)}
                        className="p-2 rounded-xl text-zinc-600 hover:text-white hover:bg-white/[0.06] border border-transparent hover:border-white/[0.08] transition-all duration-200 flex-shrink-0"
                        aria-label={`Compartir posición ${symbol}`}
                        title="Compartir"
                    >
                        <Share2 className="w-3.5 h-3.5" />
                    </button>
                </div>

                {/* Mobile: Capital flow + PNL + Share */}
                <div className="md:hidden col-span-2 mt-3 pt-3 border-t border-white/5 space-y-2">
                    <div className="flex items-center justify-between font-mono text-sm">
                        <div className="flex items-center gap-2">
                            <span className="text-zinc-400">{formatCurrency(base)}</span>
                            <ArrowRight className={`w-3 h-3 flex-shrink-0 ${isPositive ? 'text-emerald-500/60' : 'text-rose-500/60'}`} />
                            <span className={`font-bold ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>{formatCurrency(finalCap)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className={`font-bold ${isPositive ? 'text-emerald-400' : 'text-rose-500'}`}>
                                {isPositive ? '+' : ''}{formatCurrency(pnl)}
                            </span>
                            <button
                                id={`hist-share-btn-mobile-${symbol}`}
                                onClick={() => setIsShareOpen(true)}
                                className="p-1.5 rounded-lg text-zinc-600 hover:text-white hover:bg-white/[0.06] border border-transparent hover:border-white/[0.08] transition-all duration-200"
                                aria-label={`Compartir posición ${symbol}`}
                            >
                                <Share2 className="w-3 h-3" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <ShareCardModal
                isOpen={isShareOpen}
                onClose={() => setIsShareOpen(false)}
                position={pos}
                isHistorical={true}
                userName={userName}
            />
        </>
    )
}
