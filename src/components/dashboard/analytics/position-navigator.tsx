'use client'

import React, { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { PrivacyMask } from '@/components/ui/privacy-mask'
import { AssetLogo } from '@/components/ui/asset-logo'
import { formatCurrency, SerializedAssetPosition } from '@/lib/finance'
import { cleanSymbol } from '@/lib/utils'

interface NavigatorPosition extends SerializedAssetPosition {
    shortName?: string
}

interface Props {
    positions: NavigatorPosition[]
    currentSymbol: string
}

export function PositionNavigator({ positions, currentSymbol }: Props) {
    const router = useRouter()
    const [isPending, startTransition] = useTransition()
    const [pendingSymbol, setPendingSymbol] = React.useState<string | null>(null)

    const totalPortfolioValue = positions.reduce((sum, p) => sum + (p.currentValue || 0), 0)

    const handleSelect = (symbol: string) => {
        if (symbol === currentSymbol) return
        setPendingSymbol(symbol)
        startTransition(() => {
            router.push(`/dashboard/analytics?symbol=${encodeURIComponent(symbol)}`)
        })
    }

    return (
        <div className="flex flex-col h-full overflow-hidden">
            {/* Navigator Header */}
            <div className="p-5 border-b border-white/5 bg-[#0D0D0E]">
                <div className="flex items-center justify-between mb-3">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">Portafolio</h3>
                    <span className="text-[10px] font-mono text-zinc-400">{positions.length} activos</span>
                </div>
                <div className="flex flex-col">
                    <span className="text-lg font-mono font-black text-white tracking-tighter">
                        <PrivacyMask value={formatCurrency(totalPortfolioValue)} />
                    </span>
                    <span className="text-[10px] text-zinc-400 font-mono mt-0.5">Valor de mercado</span>
                </div>
            </div>
            
            {/* Scrollable Asset List */}
            <div className="flex-1 overflow-y-auto custom-scrollbar relative">
                {/* Global loading indicator */}
                {isPending && (
                    <div className="absolute top-0 left-0 right-0 h-0.5 bg-emerald-400/20 overflow-hidden z-10">
                        <div className="h-full w-1/3 bg-emerald-400 animate-[slide_1s_ease-in-out_infinite]" 
                            style={{ animation: 'slide 1s ease-in-out infinite' }}
                        />
                    </div>
                )}

                {positions.map((pos) => {
                    const isActive = pos.symbol === currentSymbol
                    const isLoading = pendingSymbol === pos.symbol && isPending
                    const isPositive = (pos.unrealizedPL || 0) >= 0
                    const showPnl = (pos.unrealizedPLPercent || 0) !== 0
                    const resolvedType: 'STOCK' | 'CRYPTO' | 'FIAT' | 'BOND' = 
                        pos.type === 'CRYPTO' ? 'CRYPTO' : 
                        pos.type === 'BOND' ? 'BOND' : 
                        pos.type === 'FIAT' ? 'FIAT' : 'STOCK'

                    return (
                        <button
                            key={pos.symbol}
                            onClick={() => handleSelect(pos.symbol)}
                            disabled={isPending}
                            className={`w-full text-left px-5 py-4 transition-all duration-200 relative group border-b border-white/[0.03] ${
                                isActive 
                                    ? 'bg-white/[0.04]' 
                                    : isLoading
                                        ? 'bg-emerald-400/[0.03]'
                                        : 'hover:bg-white/[0.02]'
                            } ${isPending && !isLoading ? 'opacity-50' : ''}`}
                        >
                            {/* Active Indicator */}
                            {(isActive || isLoading) && (
                                <div className={`absolute left-0 top-0 bottom-0 w-[3px] transition-all duration-300 ${
                                    isLoading 
                                        ? 'bg-emerald-400/50 animate-pulse' 
                                        : 'bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.4)]'
                                }`} />
                            )}

                            <div className="flex items-center gap-3">
                                <div className={`transition-transform duration-200 ${isLoading ? 'scale-90 opacity-60' : ''}`}>
                                    <AssetLogo symbol={pos.symbol} type={resolvedType} className="w-8 h-8 rounded-lg flex-shrink-0" />
                                </div>
                                
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-baseline mb-0.5">
                                        <span className={`text-sm font-bold tracking-tight truncate transition-colors duration-200 ${
                                            isActive ? 'text-white' : isLoading ? 'text-emerald-400' : 'text-zinc-300 group-hover:text-white'
                                        }`}>
                                            {pos.shortName || cleanSymbol(pos.symbol)}
                                        </span>
                                        <span className={`text-[10px] font-mono font-bold ml-2 flex-shrink-0 ${
                                            !showPnl ? 'text-zinc-400' : isPositive ? 'text-emerald-400' : 'text-red-400'
                                        }`}>
                                            {showPnl ? `${isPositive ? '+' : ''}${(pos.unrealizedPLPercent || 0).toFixed(1)}%` : '—'}
                                        </span>
                                    </div>
                                    
                                    <div className="flex justify-between items-baseline">
                                        <span className="text-[10px] text-zinc-400 font-mono">
                                            {cleanSymbol(pos.symbol)}
                                        </span>
                                        <span className="text-[11px] font-mono text-zinc-400 group-hover:text-zinc-400 transition-colors">
                                            <PrivacyMask value={formatCurrency(pos.currentValue || 0)} />
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </button>
                    )
                })}

                {positions.length === 0 && (
                    <div className="p-8 text-center flex flex-col items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-zinc-400 text-lg">📊</div>
                        <p className="text-zinc-400 text-[11px] uppercase tracking-widest font-bold">Sin posiciones activas</p>
                        <p className="text-zinc-700 text-[10px]">Registra tu primera operación</p>
                    </div>
                )}
            </div>

            <style jsx>{`
                @keyframes slide {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(400%); }
                }
            `}</style>
        </div>
    )
}
