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

            <div className="overflow-x-auto snap-x snap-mandatory custom-scrollbar relative pb-4 -mx-4 px-4 md:mx-0 md:px-0 md:pb-0">
                <div className="flex flex-col gap-2 min-w-[700px]">
                    {positions.map((pos) => (
                        <HistoricalRow key={`hist-${pos.symbol}`} pos={pos} userName={userName} />
                    ))}
                </div>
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
            <div className="grid grid-cols-5 items-center px-4 py-4 md:py-5 bg-[#121215] border border-white/[0.05] hover:bg-[#18181C] hover:border-white/10 rounded-2xl transition-all shadow-lg hover:shadow-[0_8px_30px_rgba(0,0,0,0.4)] snap-start group relative">

                {/* Asset Info - Sticky on Mobile */}
                <div className="flex items-center gap-4 col-span-1 sticky left-0 z-10 bg-[#121215] group-hover:bg-[#18181C] transition-colors py-2 -my-2 pl-2 -ml-2 rounded-l-xl pr-4 border-r border-transparent md:static md:bg-transparent md:group-hover:bg-transparent md:p-0 md:m-0 md:border-none shadow-[4px_0_12px_-6px_rgba(0,0,0,0.8)] md:shadow-none">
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
                        <span className="font-bold text-white text-lg tracking-tight leading-none truncate">{symbol}</span>
                        <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mt-1">Pragma</span>
                    </div>
                </div>

                {/* PnL % Chip */}
                <div className="flex justify-center col-span-1">
                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border backdrop-blur-md shadow-inner ${
                        isPositive
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : 'bg-red-500/10 text-red-400 border-red-500/20'
                    }`}>
                        <span className="text-sm font-bold tracking-tight">
                            {isPositive ? '+' : ''}{pnlPercent.toFixed(2)}%
                        </span>
                    </div>
                </div>

                {/* Capital Flow */}
                <div className="flex justify-center items-center col-span-2">
                    <div className="flex items-center gap-2 font-mono text-sm whitespace-nowrap">
                        <span className="text-zinc-400">{formatCurrency(base)}</span>
                        <ArrowRight className={`w-3.5 h-3.5 flex-shrink-0 ${isPositive ? 'text-emerald-500/60' : 'text-red-400/60'}`} />
                        <span className={`font-bold ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>{formatCurrency(finalCap)}</span>
                    </div>
                </div>

                {/* Net Realized PNL + Share button */}
                <div className="flex justify-end items-center gap-3 font-mono text-lg font-bold col-span-1">
                    <span className={isPositive ? 'text-emerald-400' : 'text-red-400'}>
                        {isPositive ? '+' : ''}{formatCurrency(pnl)}
                    </span>
                    <button
                        id={`hist-share-btn-${symbol}`}
                        onClick={() => setIsShareOpen(true)}
                        className="p-2 min-w-[44px] min-h-[44px] rounded-xl text-zinc-600 hover:text-white hover:bg-white/[0.06] border border-transparent hover:border-white/[0.08] transition-all duration-200 flex items-center justify-center flex-shrink-0 active:scale-95"
                        aria-label={`Compartir posición ${symbol}`}
                        title="Compartir"
                    >
                        <Share2 className="w-4 h-4" />
                    </button>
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
