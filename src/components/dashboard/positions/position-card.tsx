'use client'

import React, { useState, useTransition } from 'react'
import { motion } from 'framer-motion'
import { Link2, Lock, Unlock, CheckCircle2 } from 'lucide-react'
import { formatCurrency, SerializedAssetPosition } from '@/lib/finance'
import { closePositionAction, getMarketPriceAction } from '@/app/dashboard/positions/actions'

interface Props {
    position: SerializedAssetPosition
    portfolioId: string
    isHistorical?: boolean
}

export function PositionCard({ position, portfolioId, isHistorical = false }: Props) {
    const [privacyMode, setPrivacyMode] = useState(false)
    const [isSharing, setIsSharing] = useState(false)
    const [isCopied, setIsCopied] = useState(false)
    
    // Close Position State
    const [isClosing, setIsClosing] = useState(false)
    const [closePrice, setClosePrice] = useState<number | ''>('')
    const [isFetchingPrice, setIsFetchingPrice] = useState(false)
    const [isPending, startTransition] = useTransition()

    const pnl = isHistorical ? (position.realizedPL || 0) : (position.unrealizedPL || 0)
    const isPositive = pnl >= 0
    const pnlPercent = isHistorical 
        ? (position.totalCost > 0 ? (pnl / position.totalCost) * 100 : 0)
        : (position.unrealizedPLPercent || 0)

    const handleShare = () => {
        setIsSharing(true)
        const payload = {
            s: position.symbol,
            t: position.type,
            q: position.quantity,
            tc: position.totalCost,
            ac: position.averageCost,
            cv: position.currentValue,
            upnl: position.unrealizedPL,
            upnlp: position.unrealizedPLPercent,
            rpnl: position.realizedPL,
            h: isHistorical,
            p: privacyMode
        }
        const encoded = btoa(JSON.stringify(payload))
        const url = `${window.location.origin}/shared/position?d=${encoded}`
        
        navigator.clipboard.writeText(url).then(() => {
            setIsCopied(true)
            setTimeout(() => {
                setIsCopied(false)
                setIsSharing(false)
            }, 2000)
        })
    }

    const handleFetchMarketPrice = async () => {
        setIsFetchingPrice(true)
        const price = await getMarketPriceAction(position.symbol)
        setClosePrice(price)
        setIsFetchingPrice(false)
    }

    const handleCloseSubmit = () => {
        if (!closePrice || isNaN(Number(closePrice))) return
        startTransition(() => {
            closePositionAction(portfolioId, position.symbol, position.quantity, Number(closePrice), position.type)
                .then(() => {
                    setIsClosing(false)
                })
        })
    }

    const symbolInitial = position.symbol.charAt(0)

    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.95 }} 
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ y: -4 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="flex flex-col gap-[var(--space-3)] group"
        >
            <div className="relative overflow-hidden rounded-[var(--widget-radius)] border border-[var(--widget-border)] bg-gradient-to-br from-[var(--widget-bg)] to-black p-[var(--card-padding-lg)] shadow-[var(--shadow-xl)] flex flex-col gap-[var(--space-6)] transition-all duration-[var(--transition-base)] group-hover:border-[var(--widget-border-hover)] group-hover:shadow-[var(--widget-shadow-hover)]">
                <div className={`absolute -top-20 -right-20 w-40 h-40 blur-[80px] rounded-full opacity-[0.15] transition-opacity duration-[var(--transition-slow)] group-hover:opacity-30 ${isPositive ? 'bg-[var(--accent-positive)]' : 'bg-[var(--color-danger)]'}`} />

                {/* Logo PRAGMA Protagonista y Status minimizado */}
                <div className="flex justify-between items-center z-10 w-full mb-[var(--space-3)]">
                     <div className="flex items-center gap-[var(--space-2-5)] opacity-90 mix-blend-plus-lighter pointer-events-none">
                          <img src="/logo.svg" alt="PRAGMA" className="w-6 h-6 drop-shadow-[0_0_8px_rgba(255,255,255,0.6)]" />
                          <span className="text-sm font-black tracking-widest uppercase bg-gradient-to-r from-white to-[var(--text-secondary)] bg-clip-text text-transparent">PRAGMA<span className="text-[11px] lowercase opacity-70 font-bold tracking-normal inline">.investments</span></span>
                     </div>
                     {isHistorical ? (
                         <span className="text-[9px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Histórico</span>
                     ) : (
                         <span className="flex items-center gap-[var(--space-1-5)] text-[9px] font-bold text-indigo-400/70 uppercase tracking-widest">
                             <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.8)] absolute animate-ping opacity-50"></span>
                             <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(99,102,241,0.8)] relative"></span>
                             Activo
                         </span>
                     )}
                </div>

                <div className="flex items-center gap-[var(--space-4)] z-10 w-full border-b border-[var(--widget-border)] pb-[var(--space-4)] mb-[var(--space-2)]">
                    {position.type === 'STOCK' ? (
                         <img 
                             src={`https://storage.googleapis.com/iex/api/logos/${position.symbol}.png`}
                             onError={(e) => {
                                 const target = e.target as HTMLImageElement;
                                 if (target.src.includes('iex')) {
                                     target.src = `https://assets.parqet.com/logos/symbol/${position.symbol}?format=png`;
                                 } else if (target.src.includes('parqet')) {
                                     target.src = `https://ui-avatars.com/api/?name=${position.symbol}&background=202020&color=fff&size=96&font-size=0.3&bold=true&length=${Math.min(position.symbol.length, 4)}`;
                                 }
                             }}
                             alt={position.symbol}
                             className="w-14 h-14 rounded-xl shadow-[var(--shadow-glow-sm)] border border-[var(--widget-border-hover)] object-contain bg-[var(--input-bg-default)] p-1"
                         />
                    ) : (
                         <div className="w-14 h-14 rounded-xl bg-[var(--widget-header-bg)] border border-[var(--widget-border)] flex items-center justify-center shadow-[var(--shadow-glow-sm)]">
                              <span className="text-xl font-black text-white">{position.symbol.substring(0, 4)}</span>
                         </div>
                    )}
                    <h3 className="text-3xl font-black text-white leading-none tracking-tight">{position.symbol}</h3>
                </div>

                <div className="z-10 flex flex-col gap-[var(--space-1)]">
                    <p className="text-xs text-[var(--text-secondary)] tracking-[0.05em] uppercase font-bold">Retorno {isHistorical ? 'Realizado' : 'Flotante'}</p>
                    <div className="flex items-center flex-wrap gap-x-[var(--space-3)] gap-y-[var(--space-1)]">
                        <span className={`text-4xl lg:text-5xl font-light tracking-tight ${isPositive ? 'text-[var(--accent-positive)]' : 'text-[var(--color-danger)]'}`}>
                            {isPositive ? '+' : ''}{pnlPercent.toFixed(2)}%
                        </span>
                        {!privacyMode && (
                            <span className={`text-xl font-medium ${isPositive ? 'text-[var(--accent-positive)]/80' : 'text-[var(--color-danger)]/80'}`}>
                                {isPositive ? '+' : ''}{formatCurrency(pnl)}
                            </span>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-y-[var(--space-5)] gap-x-[var(--space-4)] pt-[var(--space-5)] border-t border-[var(--widget-border)] z-10">
                    <div>
                        <p className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-[0.05em] mb-[var(--space-1-5)] font-bold">Costo Base</p>
                        <p className="text-base font-medium text-white">{formatCurrency(position.averageCost)}</p>
                    </div>
                    <div>
                        <p className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-[0.05em] mb-[var(--space-1-5)] font-bold">
                            {isHistorical ? 'Salida' : 'Actual'}
                        </p>
                        <p className="text-base font-medium text-white">
                            {isHistorical ? formatCurrency(position.averageCost + (pnl / (position.quantity || 1))) : formatCurrency(position.currentValue ? position.currentValue / position.quantity : 0)}
                        </p>
                    </div>
                    
                    {!privacyMode && (
                        <>
                            <div className="flex flex-col">
                                <p className="text-[10px] text-[#9CA3AF] uppercase tracking-[0.05em] mb-1 font-bold leading-relaxed">Inversión</p>
                                <p className="text-[11px] text-[#A1A1AA] mb-1.5 lowercase leading-[1.2]">({position.quantity.toFixed(2)} nom.)</p>
                                <p className="text-sm font-medium text-zinc-300">{formatCurrency(position.totalCost)}</p>
                            </div>
                            <div className="flex flex-col justify-end">
                                <p className="text-[10px] text-[#9CA3AF] uppercase tracking-[0.05em] mb-1.5 font-bold">{isHistorical ? 'Capital Final' : 'Capitalización'}</p>
                                <p className="text-sm font-medium text-zinc-300">
                                    {isHistorical ? formatCurrency(position.totalCost + pnl) : formatCurrency(position.currentValue)}
                                </p>
                            </div>
                        </>
                    )}
                </div>
                
                {/* Botones Integrados */}
                <div className="flex flex-col gap-2 mt-2 z-10 w-full">
                    <div className="flex gap-2 w-full">
                        <button 
                            onClick={() => setPrivacyMode(!privacyMode)}
                            className="flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold text-[#9CA3AF] bg-[#121212] border border-white/5 rounded-xl hover:text-white hover:bg-white/5 hover:border-white/10 transition-all duration-300 shadow-sm"
                        >
                            {privacyMode ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                            {privacyMode ? 'Mostrar' : 'Ocultar'}
                        </button>
                        <button 
                            onClick={handleShare}
                            className="flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold text-indigo-400 bg-indigo-500/5 border border-indigo-500/20 rounded-xl hover:bg-indigo-500/15 hover:border-indigo-500/40 transition-all duration-300 shadow-[0_0_15px_-3px_rgba(99,102,241,0.1)] hover:shadow-[0_0_20px_-3px_rgba(99,102,241,0.2)]"
                        >
                            {isCopied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                            {isCopied ? 'Enlace Copiado' : 'Compartir'}
                        </button>
                    </div>

                    {!isHistorical && portfolioId !== 'global' && !isClosing && (
                        <button 
                            onClick={() => setIsClosing(true)}
                            className="w-full py-2.5 text-xs font-bold text-[#FF6B6B] bg-transparent border border-[#FF6B6B]/20 rounded-xl hover:bg-[#FF6B6B]/10 hover:border-[#FF6B6B]/40 transition-all duration-300"
                        >
                            Cerrar Posición Activa
                        </button>
                    )}

                    {!isHistorical && portfolioId === 'global' && (
                        <div className="mt-1 text-center">
                            <p className="text-[10px] text-zinc-600 font-medium">Selecciona un portafolio específico para cerrar posiciones.</p>
                        </div>
                    )}
                    
                    {/* Panel de Cierre */}
                    {!isHistorical && portfolioId !== 'global' && isClosing && (
                        <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="bg-[#121212] border border-[#FF6B6B]/20 rounded-xl p-4 flex flex-col gap-3 relative text-left shadow-[0_8px_30px_rgba(255,107,107,0.1)] mt-2"
                        >
                            <h4 className="text-sm font-semibold text-white">Cerrar Operación</h4>
                            <p className="text-xs text-zinc-400 leading-relaxed">Vas a cerrar la posición completa de <strong className="text-zinc-200">{position.quantity.toFixed(2)}</strong> nominales. Esto no se puede deshacer.</p>
                            
                            <div className="flex gap-2">
                                <input 
                                    type="number"
                                    value={closePrice}
                                    onChange={(e) => setClosePrice(Number(e.target.value))}
                                    placeholder="Precio estimado unitario ($)"
                                    className="flex-1 bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B6B]/50 transition-colors delay-0"
                                />
                                <button 
                                    onClick={handleFetchMarketPrice}
                                    disabled={isFetchingPrice}
                                    className="px-4 py-2 bg-zinc-800 text-xs font-bold text-zinc-300 rounded-lg hover:bg-zinc-700 transition-colors whitespace-nowrap"
                                >
                                    {isFetchingPrice ? '...' : 'Último Precio'}
                                </button>
                            </div>
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => setIsClosing(false)}
                                    className="flex-1 py-2 text-xs font-bold text-zinc-400 hover:text-white transition-colors border border-white/5 hover:border-white/10 rounded-lg"
                                >
                                    Cancelar
                                </button>
                                <button 
                                    onClick={handleCloseSubmit}
                                    disabled={isPending || !closePrice}
                                    className="flex-1 py-2 text-xs font-bold bg-[#FF6B6B]/10 text-[#FF6B6B] rounded-lg hover:bg-[#FF6B6B]/20 hover:text-[#FF6B6B] border border-[#FF6B6B]/20 hover:border-[#FF6B6B]/30 transition-all duration-300 disabled:opacity-50"
                                >
                                    {isPending ? 'Cerrando...' : 'Confirmar Venta'}
                                </button>
                            </div>
                        </motion.div>
                    )}
                </div>
            </div>
        </motion.div>
    )
}
