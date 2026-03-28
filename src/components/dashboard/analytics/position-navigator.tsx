'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { PrivacyMask } from '@/components/ui/privacy-mask'
import { AssetLogo } from '@/components/ui/asset-logo'
import { formatCurrency, SerializedAssetPosition } from '@/lib/finance'

interface NavigatorPosition extends SerializedAssetPosition {
    shortName?: string
}

interface Props {
    positions: NavigatorPosition[]
    currentSymbol: string
}

export function PositionNavigator({ positions, currentSymbol }: Props) {
    const router = useRouter()

    const totalPortfolioValue = positions.reduce((sum, p) => sum + (p.currentValue || 0), 0)

    return (
        <div className="flex flex-col h-full overflow-hidden">
            {/* Navigator Header */}
            <div className="p-5 border-b border-white/5 bg-[#0D0D0E]">
                <div className="flex items-center justify-between mb-3">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Portafolio</h3>
                    <span className="text-[10px] font-mono text-zinc-600">{positions.length} activos</span>
                </div>
                <div className="flex flex-col">
                    <span className="text-lg font-mono font-black text-white tracking-tighter">
                        <PrivacyMask value={formatCurrency(totalPortfolioValue)} />
                    </span>
                    <span className="text-[10px] text-zinc-600 font-mono mt-0.5">Valor de mercado</span>
                </div>
            </div>
            
            {/* Scrollable Asset List */}
            <div className="flex-1 overflow-y-auto custom-scrollbar">
                {positions.map((pos) => {
                    const isActive = pos.symbol === currentSymbol
                    const isPositive = (pos.unrealizedPL || 0) >= 0
                    const resolvedType: 'STOCK' | 'CRYPTO' | 'FIAT' | 'BOND' = 
                        pos.type === 'CRYPTO' ? 'CRYPTO' : 
                        pos.type === 'BOND' ? 'BOND' : 
                        pos.type === 'FIAT' ? 'FIAT' : 'STOCK'

                    return (
                        <button
                            key={pos.symbol}
                            onClick={() => router.push(`/dashboard/analytics?symbol=${encodeURIComponent(pos.symbol)}`)}
                            className={`w-full text-left px-5 py-4 transition-all relative group border-b border-white/[0.03] ${
                                isActive 
                                    ? 'bg-white/[0.04]' 
                                    : 'hover:bg-white/[0.02]'
                            }`}
                        >
                            {/* Active Indicator */}
                            {isActive && (
                                <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#00ffa3] shadow-[0_0_12px_rgba(0,255,163,0.4)]" />
                            )}

                            <div className="flex items-center gap-3">
                                <AssetLogo symbol={pos.symbol} type={resolvedType} className="w-8 h-8 rounded-lg flex-shrink-0" />
                                
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-baseline mb-0.5">
                                        <span className={`text-sm font-bold tracking-tight truncate ${isActive ? 'text-white' : 'text-zinc-300 group-hover:text-white'} transition-colors`}>
                                            {pos.shortName || pos.symbol}
                                        </span>
                                        <span className={`text-[10px] font-mono font-bold ml-2 flex-shrink-0 ${isPositive ? 'text-[#00ffa3]' : 'text-rose-500'}`}>
                                            {isPositive ? '+' : ''}{(pos.unrealizedPLPercent || 0).toFixed(1)}%
                                        </span>
                                    </div>
                                    
                                    <div className="flex justify-between items-baseline">
                                        <span className="text-[10px] text-zinc-600 font-mono">
                                            {pos.symbol}
                                        </span>
                                        <span className="text-[11px] font-mono text-zinc-500 group-hover:text-zinc-400 transition-colors">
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
                        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-zinc-600 text-lg">📊</div>
                        <p className="text-zinc-600 text-[11px] uppercase tracking-widest font-bold">Sin posiciones activas</p>
                        <p className="text-zinc-700 text-[10px]">Registra tu primera operación</p>
                    </div>
                )}
            </div>
        </div>
    )
}
