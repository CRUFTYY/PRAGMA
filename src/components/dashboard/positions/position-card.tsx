'use client'

import React, { useRef, useState, useTransition } from 'react'
import { toPng } from 'html-to-image'
import { motion } from 'framer-motion'
import { Share2, Lock, Unlock } from 'lucide-react'
import { formatCurrency, SerializedAssetPosition } from '@/lib/finance'
import { closePositionAction, getMarketPriceAction } from '@/app/dashboard/positions/actions'

interface Props {
    position: SerializedAssetPosition
    portfolioId: string
    isHistorical?: boolean
}

export function PositionCard({ position, portfolioId, isHistorical = false }: Props) {
    const cardRef = useRef<HTMLDivElement>(null)
    const [privacyMode, setPrivacyMode] = useState(false)
    const [isSharing, setIsSharing] = useState(false)
    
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

    const handleShare = async () => {
        if (!cardRef.current) return
        try {
            setIsSharing(true)
            await new Promise(r => setTimeout(r, 50))
            const dataUrl = await toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 })
            const link = document.createElement('a')
            link.download = `pragma-position-${position.symbol}.png`
            link.href = dataUrl
            link.click()
        } catch (err) {
            console.error('Error generating image', err)
        } finally {
            setIsSharing(false)
        }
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

    return (
        <motion.div 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-3"
        >
            <div 
                ref={cardRef} 
                className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#111] to-[#0a0a0a] p-6 shadow-2xl flex flex-col gap-6"
            >
                <div className={`absolute -top-20 -right-20 w-40 h-40 blur-[80px] rounded-full opacity-20 ${isPositive ? 'bg-emerald-500' : 'bg-red-500'}`} />

                <div className="flex justify-between items-start z-10">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            {isHistorical ? (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-zinc-800 text-zinc-400 uppercase tracking-wider">Histórico</span>
                            ) : (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 uppercase tracking-wider">Activo</span>
                            )}
                        </div>
                        <h3 className="text-2xl font-black text-white">{position.symbol}</h3>
                        <p className="text-xs text-zinc-500 uppercase tracking-widest">{position.type}</p>
                    </div>
                    
                    <div className="flex items-center gap-2 opacity-50">
                         <img src="/logo.svg" alt="PRAGMA" className="w-5 h-5 grayscale" />
                         <span className="text-[10px] font-bold tracking-widest uppercase">PRAGMA</span>
                    </div>
                </div>

                <div className="z-10 flex flex-col gap-1">
                    <p className="text-sm text-zinc-400 font-medium">Resultados {isHistorical ? 'Realizados' : 'No Realizados'}</p>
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
                        <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">Precio Compra Promed</p>
                        <p className="text-lg font-medium text-white">{formatCurrency(position.averageCost)}</p>
                    </div>
                    <div>
                        <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">
                            {isHistorical ? 'Precio Venta Promed' : 'Mercado Actual'}
                        </p>
                        <p className="text-lg font-medium text-white">
                            {isHistorical ? formatCurrency(position.averageCost + (pnl / (position.quantity || 1))) : formatCurrency(position.currentValue ? position.currentValue / position.quantity : 0)}
                        </p>
                    </div>
                    
                    {!privacyMode && (
                        <>
                            <div>
                                <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">Inversión ({position.quantity.toFixed(2)} nom.)</p>
                                <p className="text-sm font-medium text-zinc-300">{formatCurrency(position.totalCost)}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">{isHistorical ? 'Retorno Total' : 'Valor Actual'}</p>
                                <p className="text-sm font-medium text-zinc-300">
                                    {isHistorical ? formatCurrency(position.totalCost + pnl) : formatCurrency(position.currentValue)}
                                </p>
                            </div>
                        </>
                    )}
                </div>

                {isSharing && (
                    <div className="absolute bottom-[2px] w-full text-center opacity-30 left-0 right-0">
                        <span className="text-[8px] tracking-widest uppercase">Generado en pragma.investments</span>
                    </div>
                )}
            </div>

            <div className={`flex gap-2 ${isSharing ? 'hidden' : ''}`}>
                <button 
                    onClick={() => setPrivacyMode(!privacyMode)}
                    className="flex-1 flex items-center justify-center gap-2 py-2 text-xs font-medium text-zinc-400 bg-[#111] border border-white/5 rounded-lg hover:text-white hover:bg-white/5 transition-colors"
                >
                    {privacyMode ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                    {privacyMode ? 'Mostrar Saldos' : 'Ocultar Saldos'}
                </button>
                <button 
                    onClick={handleShare}
                    className="flex-1 flex items-center justify-center gap-2 py-2 text-xs font-medium text-zinc-400 bg-[#111] border border-white/5 rounded-lg hover:text-indigo-400 hover:border-indigo-500/30 hover:bg-indigo-500/10 transition-colors"
                >
                    <Share2 className="w-3.5 h-3.5" />
                    Compartir
                </button>
            </div>

            {!isHistorical && !isSharing && (
                <div className="mt-2 text-center">
                    {!isClosing ? (
                         <button 
                             onClick={() => setIsClosing(true)}
                             className="text-xs text-red-500/70 hover:text-red-400 font-medium transition-colors border-b border-transparent hover:border-red-500/50 pb-0.5"
                         >
                             Cerrar Posición Activa
                         </button>
                    ) : (
                        <div className="bg-[#111] border border-red-500/20 rounded-xl p-4 flex flex-col gap-3 relative text-left">
                            <h4 className="text-sm font-semibold text-white">Cerrar Operación</h4>
                            <p className="text-xs text-zinc-400">Vas a cerrar la posición completa ({position.quantity.toFixed(2)} nominales).</p>
                            
                            <div className="flex gap-2">
                                <input 
                                    type="number"
                                    value={closePrice}
                                    onChange={(e) => setClosePrice(Number(e.target.value))}
                                    placeholder="Precio de mercado ($)"
                                    className="flex-1 bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-red-500/50"
                                />
                                <button 
                                    onClick={handleFetchMarketPrice}
                                    disabled={isFetchingPrice}
                                    className="px-3 py-2 bg-zinc-800 text-xs font-medium text-zinc-300 rounded-lg hover:bg-zinc-700 transition-colors"
                                >
                                    {isFetchingPrice ? '...' : 'API'}
                                </button>
                            </div>
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => setIsClosing(false)}
                                    className="flex-1 py-2 text-xs font-medium text-zinc-400 hover:text-white transition-colors border border-white/5 rounded-lg"
                                >
                                    Cancelar
                                </button>
                                <button 
                                    onClick={handleCloseSubmit}
                                    disabled={isPending || !closePrice}
                                    className="flex-1 py-2 text-xs font-medium bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors disabled:opacity-50"
                                >
                                    {isPending ? 'Cerrando...' : 'Confirmar Venta'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </motion.div>
    )
}
