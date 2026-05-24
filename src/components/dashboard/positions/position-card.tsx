'use client'

import React, { useState, useTransition } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Share2, Lock, Unlock, ArrowRight, Target, Eye, EyeOff } from 'lucide-react'
import { formatCurrency, formatPrice, SerializedAssetPosition } from '@/lib/finance'
import { cleanSymbol } from '@/lib/utils'
import { PrivacyMask } from '@/components/ui/privacy-mask'
import { PositionDetailPanel } from '@/components/dashboard/positions/position-detail-panel'
import { ShareCardModal } from '@/components/dashboard/positions/share-card-modal'
import { useOrdersCount } from '@/components/dashboard/positions/orders-count-provider'
import { useSettings } from '@/context/price-context'

interface Props {
    position: SerializedAssetPosition
    portfolioId: string
    isHistorical?: boolean
    history?: any[]
    userName?: string
}

export const PositionCard = React.memo(function PositionCard({ position, portfolioId, isHistorical = false, history = [], userName = 'Usuario' }: Props) {
    const { privacyMode, togglePrivacyMode } = useSettings()
    const [isDetailOpen, setIsDetailOpen] = useState(false)
    const [isShareOpen, setIsShareOpen] = useState(false)
    const [hideCostBase, setHideCostBase] = useState(false)
    const pendingOrdersCount = useOrdersCount(position.symbol)

    const pnl = isHistorical ? (position.realizedPL || 0) : (position.unrealizedPL || 0)
    const isPositive = pnl >= 0
    const pnlPercent = isHistorical
        ? (() => {
            // Use cumulative cost basis tracked at close time; fall back to abs(totalCost)
            const base = position.realizedCost && position.realizedCost > 0
                ? position.realizedCost
                : Math.abs(position.totalCost);
            if (base === 0) return 0;
            const leverage = position.leverage && position.leverage > 1 ? position.leverage : 1;
            const margin = leverage > 1 ? base / leverage : base;
            return (pnl / margin) * 100;
        })()
        : (position.unrealizedPLPercent || 0)

    const currentPrice = isHistorical
        ? position.averageCost + (pnl / (Math.abs(position.quantity) || 1))
        : position.currentPrice
            || (position.currentValue && position.quantity
                ? Math.abs(position.currentValue) / Math.abs(position.quantity)
                : 0)

    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.95 }} 
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="group relative flex flex-col overflow-hidden rounded-[24px] bg-[#0A0A0B] border border-white/[0.04] p-5 shadow-2xl transition-all duration-500 hover:border-white/[0.08] hover:shadow-[0_8px_30px_rgb(0,0,0,0.8)]"
        >
            {/* Ambient Background Glows */}
            <div className={`absolute -top-32 -right-32 w-64 h-64 rounded-full blur-[100px] opacity-20 mix-blend-screen transition-opacity duration-700 group-hover:opacity-30 ${isPositive ? 'bg-emerald-500' : 'bg-red-500'}`} />
            <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/[0.05] to-transparent" />

            {/* HEADER: Branding & Status */}
            <div className="relative z-10 flex justify-between items-start mb-6">
                <div className="flex items-center gap-4">
                    {/* Asset Icon */}
                    {position.type === 'STOCK' ? (
                        <div className="relative p-1.5 rounded-2xl bg-white/[0.02] border border-white/[0.05] shadow-inner flex-shrink-0">
                            <img 
                                src={`https://storage.googleapis.com/iex/api/logos/${position.symbol}.png`}
                                onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    if (target.src.includes('iex')) {
                                        target.src = `https://assets.parqet.com/logos/symbol/${position.symbol}?format=png`;
                                    } else if (target.src.includes('parqet')) {
                                        target.src = `https://ui-avatars.com/api/?name=${position.symbol}&background=121212&color=fff&size=96&font-size=0.3&bold=true&length=${Math.min(position.symbol.length, 4)}`;
                                    }
                                }}
                                alt={position.symbol}
                                className="w-10 h-10 object-contain rounded-xl"
                            />
                        </div>
                    ) : (
                        <div className="relative w-14 h-14 rounded-2xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-center flex-shrink-0">
                            <span className="text-xl font-black text-white">{cleanSymbol(position.symbol).substring(0, 4)}</span>
                        </div>
                    )}

                    {/* Ticker & Pragma */}
                    <div className="flex flex-col">
                        <h3 className="text-2xl font-bold tracking-tight text-white leading-tight">
                            {cleanSymbol(position.symbol)}
                        </h3>
                        <div className="flex items-center gap-1.5 opacity-40 mt-0.5 pointer-events-none group-hover:opacity-60 transition-opacity">
                            <img src="/logo.svg" alt="PRAGMA" className="w-3 h-3 grayscale" />
                            <span className="text-[9px] font-black tracking-[0.2em] uppercase">PRAGMA</span>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col items-end gap-1.5">
                    {/* Status Badge */}
                    <div className={`px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest flex items-center gap-1.5 border backdrop-blur-md transition-colors ${
                        isHistorical
                            ? 'bg-zinc-500/10 text-zinc-400 border-white/5'
                            : 'bg-white/[0.05] text-white border-white/10'
                    }`}>
                        {!isHistorical && (
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 relative flex items-center justify-center">
                                <span className="absolute animate-ping w-full h-full rounded-full bg-emerald-400 opacity-75"></span>
                            </span>
                        )}
                        {isHistorical ? 'Histórico' : 'Activo'}
                    </div>
                    {/* TP/SL Badge */}
                    {!isHistorical && pendingOrdersCount > 0 && (
                        <button
                            type="button"
                            onClick={() => setIsDetailOpen(true)}
                            title={`${pendingOrdersCount} orden${pendingOrdersCount > 1 ? 'es' : ''} TP/SL activa${pendingOrdersCount > 1 ? 's' : ''}`}
                            className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1 border bg-violet-500/10 border-violet-500/25 text-violet-300 hover:bg-violet-500/20 hover:border-violet-500/40 transition-colors"
                        >
                            <Target className="w-2.5 h-2.5" />
                            {pendingOrdersCount} TP/SL
                        </button>
                    )}
                </div>
            </div>

            {/* PNL SECTION - Chips style */}
            <div className="relative z-10 flex flex-col gap-2 mb-7">
                <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest pl-1">
                    {isHistorical ? 'Retorno Realizado' : 'Retorno Flotante'}
                </p>
                <div className="flex items-end gap-3 flex-wrap">
                    {/* ROI Chip */}
                    <div className={`flex items-baseline gap-1 px-4 py-1.5 rounded-2xl border backdrop-blur-md ${
                        isPositive 
                            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.1)]' 
                            : 'bg-red-500/10 border-red-500/20 text-red-400 shadow-[0_0_20px_rgba(244,63,94,0.1)]'
                    }`}>
                        <span className="text-3xl font-bold tracking-tighter">
                            {isPositive ? '+' : ''}{pnlPercent.toFixed(2)}%
                        </span>
                    </div>
                    {/* PNL Amount */}
                    <span className={`text-sm font-semibold mb-2 ml-1 ${isPositive ? 'text-emerald-400/80' : 'text-red-400/80'}`}>
                        {isPositive ? '+' : ''}
                        <PrivacyMask value={formatCurrency(pnl)} />
                    </span>
                </div>
            </div>

            {/* METRICS GRID */}
            <div className="relative z-10 grid grid-cols-2 gap-2 mb-6">
                <div className="bg-white/[0.02] border border-white/[0.04] rounded-xl p-3 flex flex-col justify-between hover:bg-white/[0.04] transition-colors">
                    <div className="flex items-center justify-between mb-1.5">
                        <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold">Costo Base</p>
                        <button
                            onClick={() => setHideCostBase(v => !v)}
                            className="text-zinc-600 hover:text-zinc-400 transition-colors"
                            title={hideCostBase ? 'Mostrar costo base' : 'Ocultar costo base'}
                        >
                            {hideCostBase ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        </button>
                    </div>
                    <p className={`text-sm font-bold text-white font-mono leading-none tracking-tight transition-all duration-300 ${hideCostBase ? 'filter blur-sm select-none' : ''}`}>
                        {formatPrice(position.averageCost)}
                    </p>
                </div>
                
                <div className="bg-white/[0.02] border border-white/[0.04] rounded-xl p-3 flex flex-col justify-between hover:bg-white/[0.04] transition-colors">
                    <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold mb-1.5">
                        {isHistorical ? 'Salida' : 'Actual'}
                    </p>
                    <p className="text-sm font-bold text-white font-mono leading-none tracking-tight">
                        <PrivacyMask value={formatPrice(currentPrice)} />
                    </p>
                </div>

                <div className="bg-white/[0.02] border border-white/[0.04] rounded-xl p-3 flex flex-col justify-between hover:bg-white/[0.04] transition-colors">
                    <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold mb-1.5">Inversión</p>
                    <div>
                        <p className="text-[10px] text-zinc-600 mb-1 leading-none">
                            <PrivacyMask value={`(${Math.abs(position.quantity).toFixed(4)} nom.)`} />
                        </p>
                        <p className="text-sm font-bold text-white font-mono leading-none tracking-tight">
                            <PrivacyMask value={formatCurrency(
                                (() => {
                                    const lev = position.leverage && position.leverage > 1 ? position.leverage : 1;
                                    const absTc = Math.abs(position.totalCost);
                                    const effectiveCost = lev > 1 ? absTc / lev : absTc;
                                    if (isHistorical) return position.realizedCost || absTc;
                                    return effectiveCost;
                                })()
                            )} />
                        </p>
                    </div>
                </div>

                <div className="bg-white/[0.02] border border-white/[0.04] rounded-xl p-3 flex flex-col justify-between hover:bg-white/[0.04] transition-colors">
                    <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold mb-1.5">
                        {isHistorical ? 'Cap. Final' : 'Valor'}
                    </p>
                    <p className="text-sm font-bold text-white font-mono leading-none tracking-tight">
                        <PrivacyMask value={formatCurrency(isHistorical ? position.totalCost + pnl : (position.currentValue || 0))} />
                    </p>
                </div>
            </div>

            {/* ACTION FOOTER */}
            <div className="relative z-10 flex flex-col gap-2 mt-auto pt-4 border-t border-white/5">
                <div className="flex gap-2">
                    <button
                        onClick={togglePrivacyMode}
                        className="flex-1 py-2.5 min-h-[44px] flex items-center justify-center gap-1.5 text-[9px] md:text-[10px] uppercase tracking-widest font-bold text-zinc-400 bg-white/[0.03] border border-white/[0.05] rounded-xl hover:text-white hover:bg-white/[0.08] hover:border-white/10 transition-all duration-300 active:scale-95"
                    >
                        {privacyMode ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                        {privacyMode ? 'Mostrar' : 'Ocultar'}
                    </button>
                    
                    <button 
                        onClick={() => setIsDetailOpen(true)}
                        className="flex-1 py-2.5 min-h-[44px] flex items-center justify-center gap-1.5 text-[9px] md:text-[10px] uppercase tracking-widest font-bold border rounded-xl transition-all duration-300 text-zinc-400 bg-white/[0.03] border-white/[0.05] hover:text-white hover:bg-white/[0.08] hover:border-white/10 active:scale-95"
                    >
                        <ArrowRight className="w-3 h-3" />
                        Detalles
                    </button>

                    <button 
                        id={`share-btn-${position.symbol}`}
                        onClick={() => setIsShareOpen(true)}
                        className="flex-1 py-2.5 min-h-[44px] flex items-center justify-center gap-1.5 text-[9px] md:text-[10px] uppercase tracking-widest font-bold text-zinc-400 bg-white/[0.03] border border-white/[0.05] rounded-xl hover:text-white hover:bg-white/[0.08] hover:border-white/10 transition-all duration-300 active:scale-95"
                    >
                        <Share2 className="w-3 h-3" />
                        Share
                    </button>
                </div>
            </div>

            <PositionDetailPanel 
                isOpen={isDetailOpen} 
                onClose={() => setIsDetailOpen(false)} 
                position={position} 
                portfolioId={portfolioId} 
                isHistorical={isHistorical} 
                history={history} 
            />

            <ShareCardModal
                isOpen={isShareOpen}
                onClose={() => setIsShareOpen(false)}
                position={position}
                isHistorical={isHistorical}
                userName={userName}
            />
        </motion.div>
    )
})
