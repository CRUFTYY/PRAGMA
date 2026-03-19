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
            className="flex flex-col gap-3 group"
        >
            <div className="relative overflow-hidden rounded-[1.5rem] border border-white/5 bg-gradient-to-br from-[#121212] to-[#080808] p-6 shadow-xl flex flex-col gap-6 transition-all duration-300 group-hover:border-white/10 group-hover:shadow-[0_8px_30px_rgb(0,0,0,0.5)]">
                <div className={`absolute -top-20 -right-20 w-40 h-40 blur-[80px] rounded-full opacity-[0.15] transition-opacity duration-300 group-hover:opacity-30 ${isPositive ? 'bg-emerald-500' : 'bg-red-500'}`} />

                <div className="flex justify-between items-start z-10 w-full mb-4">
                    <div className="flex items-center gap-4">
                        {position.type === 'STOCK' ? (
                             <img 
                                 src={`https://ui-avatars.com/api/?name=${position.symbol}&background=202020&color=fff&size=96&font-size=0.45&bold=true`}
                                 alt={position.symbol}
                                 className="w-16 h-16 rounded-[16px] shadow-[0_0_20px_rgba(255,255,255,0.05)] border border-white/10"
                             />
                        ) : (
                             <div className="w-16 h-16 rounded-[16px] bg-zinc-900 border border-white/5 flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.05)]">
                                  <span className="text-3xl font-black text-white">{symbolInitial}</span>
                             </div>
                        )}
                        <div className="flex flex-col">
                            <div className="flex items-center gap-1.5 mb-1.5">
                                {isHistorical ? (
                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-zinc-800 text-zinc-400 uppercase tracking-wider">Histórico</span>
                                ) : (
                                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 uppercase tracking-wider shadow-[0_0_10px_rgba(99,102,241,0.2)]">Activo</span>
                                )}
                            </div>
                            <h3 className="text-3xl font-black text-white leading-none tracking-tight">{position.symbol}</h3>
                        </div>
                    </div>
                    
                    <div className="flex flex-col items-end gap-1 opacity-90 mix-blend-plus-lighter pointer-events-none mt-1">
                         <div className="flex items-center gap-1.5">
                             <img src="/logo.svg" alt="PRAGMA" className="w-5 h-5 drop-shadow-[0_0_8px_rgba(255,255,255,0.6)]" />
                             <span className="text-xs font-black tracking-widest uppercase bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">PRAGMA<span className="lowercase inline tracking-normal text-[10px] opacity-80">.investments</span></span>
                         </div>
                    </div>
                </div>

                <div className="z-10 flex flex-col gap-1">
                    <p className="text-xs text-zinc-500 font-medium">Retorno {isHistorical ? 'Realizado' : 'Flotante'}</p>
                    <div className="flex items-end gap-3">
                        <span className={`text-4xl font-light tracking-tight ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                            {isPositive ? '+' : ''}{pnlPercent.toFixed(2)}%
                        </span>
                        {!privacyMode && (
                            <span className={`text-lg mb-1 font-medium ${isPositive ? 'text-emerald-500/70' : 'text-red-500/70'}`}>
                                {isPositive ? '+' : ''}{formatCurrency(pnl)}
                            </span>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5 z-10">
                    <div>
                        <p className="text-[9px] text-zinc-500 uppercase tracking-widest mb-1">Costo Base</p>
                        <p className="text-base font-medium text-white">{formatCurrency(position.averageCost)}</p>
                    </div>
                    <div>
                        <p className="text-[9px] text-zinc-500 uppercase tracking-widest mb-1">
                            {isHistorical ? 'Salida' : 'Actual'}
                        </p>
                        <p className="text-base font-medium text-white">
                            {isHistorical ? formatCurrency(position.averageCost + (pnl / (position.quantity || 1))) : formatCurrency(position.currentValue ? position.currentValue / position.quantity : 0)}
                        </p>
                    </div>
                    
                    {!privacyMode && (
                        <>
                            <div>
                                <p className="text-[9px] text-zinc-500 uppercase tracking-widest mb-1">Inversión <span className="lowercase opacity-60 text-[8px]">({position.quantity.toFixed(2)} nom.)</span></p>
                                <p className="text-sm font-medium text-zinc-300">{formatCurrency(position.totalCost)}</p>
                            </div>
                            <div>
                                <p className="text-[9px] text-zinc-500 uppercase tracking-widest mb-1">{isHistorical ? 'Capital Final' : 'Capitalización'}</p>
                                <p className="text-sm font-medium text-zinc-300">
                                    {isHistorical ? formatCurrency(position.totalCost + pnl) : formatCurrency(position.currentValue)}
                                </p>
                            </div>
                        </>
                    )}
                </div>
            </div>

            <div className="flex gap-2">
                <button 
                    onClick={() => setPrivacyMode(!privacyMode)}
                    className="flex-[2] flex items-center justify-center gap-2 py-2.5 text-xs font-medium text-zinc-400 bg-[#121212] border border-white/5 rounded-xl hover:text-white hover:bg-white/5 hover:border-white/10 transition-all duration-300 shadow-sm"
                >
                    {privacyMode ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                    {privacyMode ? 'Mostrar' : 'Ocultar'}
                </button>
                <button 
                    onClick={handleShare}
                    className="flex-[3] flex items-center justify-center gap-2 py-2.5 text-xs font-medium text-indigo-400 bg-indigo-500/5 border border-indigo-500/20 rounded-xl hover:bg-indigo-500/15 hover:border-indigo-500/40 transition-all duration-300 shadow-[0_0_15px_-3px_rgba(99,102,241,0.1)] hover:shadow-[0_0_20px_-3px_rgba(99,102,241,0.2)]"
                >
                    {isCopied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                    {isCopied ? 'Enlace Copiado' : 'Compartir Posición'}
                </button>
            </div>

            {!isHistorical && portfolioId !== 'global' && (
                <div className="mt-1 text-center">
                    {!isClosing ? (
                         <button 
                             onClick={() => setIsClosing(true)}
                             className="text-xs text-red-500/50 hover:text-red-400 font-medium transition-colors border-b border-transparent hover:border-red-500/30 pb-0.5"
                         >
                             Cerrar Posición Activa
                         </button>
                    ) : (
                        <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="bg-[#121212] border border-red-500/20 rounded-[1rem] p-4 flex flex-col gap-3 relative text-left shadow-[0_8px_30px_rgba(239,68,68,0.1)]"
                        >
                            <h4 className="text-sm font-semibold text-white">Cerrar Operación</h4>
                            <p className="text-xs text-zinc-400 leading-relaxed">Vas a cerrar la posición completa de <strong className="text-zinc-200">{position.quantity.toFixed(2)}</strong> nominales. Esto no se puede deshacer.</p>
                            
                            <div className="flex gap-2">
                                <input 
                                    type="number"
                                    value={closePrice}
                                    onChange={(e) => setClosePrice(Number(e.target.value))}
                                    placeholder="Precio estimado unitario ($)"
                                    className="flex-1 bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-red-500/50 transition-colors delay-0"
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
                                    className="flex-1 py-2.5 text-xs font-bold text-zinc-400 hover:text-white transition-colors border border-white/5 hover:border-white/10 rounded-lg"
                                >
                                    Cancelar
                                </button>
                                <button 
                                    onClick={handleCloseSubmit}
                                    disabled={isPending || !closePrice}
                                    className="flex-1 py-2.5 text-xs font-bold bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 hover:text-red-300 border border-red-500/20 hover:border-red-500/30 transition-all duration-300 disabled:opacity-50"
                                >
                                    {isPending ? 'Cerrando...' : 'Confirmar Venta'}
                                </button>
                            </div>
                        </motion.div>
                    )}
                </div>
            )}
            
            {!isHistorical && portfolioId === 'global' && (
                <div className="mt-1 text-center">
                    <p className="text-[10px] text-zinc-600 font-medium">Selecciona un portafolio específico para cerrar posiciones.</p>
                </div>
            )}
        </motion.div>
    )
}
