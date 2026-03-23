'use client'

import React, { useState, useTransition } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link2, Lock, Unlock, CheckCircle2, ChevronDown, AlertTriangle, History } from 'lucide-react'
import { formatCurrency, SerializedAssetPosition } from '@/lib/finance'
import { closePositionAction, getMarketPriceAction } from '@/app/dashboard/positions/actions'
import { PrivacyMask } from '@/components/ui/privacy-mask'

interface Props {
    position: SerializedAssetPosition
    portfolioId: string
    isHistorical?: boolean
    history?: any[]
}

export function PositionCard({ position, portfolioId, isHistorical = false, history = [] }: Props) {
    const [privacyMode, setPrivacyMode] = useState(false)
    const [isSharing, setIsSharing] = useState(false)
    const [isCopied, setIsCopied] = useState(false)
    const [showHistory, setShowHistory] = useState(false)
    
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

    const currentPrice = isHistorical 
        ? position.averageCost + (pnl / (position.quantity || 1)) 
        : position.currentValue && position.quantity ? position.currentValue / position.quantity : 0

    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.95 }} 
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="group relative flex flex-col overflow-hidden rounded-[24px] bg-[#0A0A0B] border border-white/[0.04] p-5 shadow-2xl transition-all duration-500 hover:border-white/[0.08] hover:shadow-[0_8px_30px_rgb(0,0,0,0.8)]"
        >
            {/* Ambient Background Glows */}
            <div className={`absolute -top-32 -right-32 w-64 h-64 rounded-full blur-[100px] opacity-20 mix-blend-screen transition-opacity duration-700 group-hover:opacity-30 ${isPositive ? 'bg-emerald-500' : 'bg-rose-500'}`} />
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
                            <span className="text-xl font-black text-white">{position.symbol.substring(0, 4)}</span>
                        </div>
                    )}

                    {/* Ticker & Pragma */}
                    <div className="flex flex-col">
                        <h3 className="text-2xl font-bold tracking-tight text-white leading-tight">
                            {position.symbol}
                        </h3>
                        <div className="flex items-center gap-1.5 opacity-40 mt-0.5 pointer-events-none group-hover:opacity-60 transition-opacity">
                            <img src="/logo.svg" alt="PRAGMA" className="w-3 h-3 grayscale" />
                            <span className="text-[9px] font-black tracking-[0.2em] uppercase">PRAGMA</span>
                        </div>
                    </div>
                </div>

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
                            : 'bg-rose-500/10 border-rose-500/20 text-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.1)]'
                    }`}>
                        <span className="text-3xl font-bold tracking-tighter">
                            {isPositive ? '+' : ''}{pnlPercent.toFixed(2)}%
                        </span>
                    </div>
                    {/* PNL Amount */}
                    <span className={`text-sm font-semibold mb-2 ml-1 ${isPositive ? 'text-emerald-400/80' : 'text-rose-400/80'}`}>
                        {isPositive ? '+' : ''}
                        <PrivacyMask value={formatCurrency(pnl)} />
                    </span>
                </div>
            </div>

            {/* METRICS GRID */}
            <div className="relative z-10 grid grid-cols-2 gap-2 mb-6">
                <div className="bg-white/[0.02] border border-white/[0.04] rounded-xl p-3 flex flex-col justify-between hover:bg-white/[0.04] transition-colors">
                    <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold mb-1.5">Costo Base</p>
                    <p className="text-sm font-bold text-white font-mono leading-none tracking-tight">
                        <PrivacyMask value={formatCurrency(position.averageCost)} />
                    </p>
                </div>
                
                <div className="bg-white/[0.02] border border-white/[0.04] rounded-xl p-3 flex flex-col justify-between hover:bg-white/[0.04] transition-colors">
                    <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold mb-1.5">
                        {isHistorical ? 'Salida' : 'Actual'}
                    </p>
                    <p className="text-sm font-bold text-white font-mono leading-none tracking-tight">
                        <PrivacyMask value={formatCurrency(currentPrice)} />
                    </p>
                </div>

                <div className="bg-white/[0.02] border border-white/[0.04] rounded-xl p-3 flex flex-col justify-between hover:bg-white/[0.04] transition-colors">
                    <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold mb-1.5">Inversión</p>
                    <div>
                        <p className="text-[10px] text-zinc-600 mb-1 leading-none">
                            <PrivacyMask value={`(${position.quantity.toFixed(4)} nom.)`} />
                        </p>
                        <p className="text-sm font-bold text-white font-mono leading-none tracking-tight">
                            <PrivacyMask value={formatCurrency(position.totalCost)} />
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
                        onClick={() => setPrivacyMode(!privacyMode)}
                        className="flex-1 py-2.5 flex items-center justify-center gap-1.5 text-[9px] md:text-[10px] uppercase tracking-widest font-bold text-zinc-400 bg-white/[0.03] border border-white/[0.05] rounded-xl hover:text-white hover:bg-white/[0.08] hover:border-white/10 transition-all duration-300"
                    >
                        {privacyMode ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                        {privacyMode ? 'Mostrar' : 'Ocultar'}
                    </button>
                    
                    <button 
                        onClick={() => setShowHistory(!showHistory)}
                        className={`flex-1 py-2.5 flex items-center justify-center gap-1.5 text-[9px] md:text-[10px] uppercase tracking-widest font-bold border rounded-xl transition-all duration-300 ${
                            showHistory 
                                ? 'bg-white/[0.05] text-white border-white/10 shadow-[0_4px_12px_rgba(255,255,255,0.05)]' 
                                : 'text-zinc-400 bg-white/[0.03] border-white/[0.05] hover:text-white hover:bg-white/[0.08] hover:border-white/10'
                        }`}
                    >
                        <History className="w-3 h-3" />
                        Historial
                    </button>

                    <button 
                        onClick={handleShare}
                        className="flex-1 py-2.5 flex items-center justify-center gap-1.5 text-[9px] md:text-[10px] uppercase tracking-widest font-bold text-zinc-400 bg-white/[0.03] border border-white/[0.05] rounded-xl hover:text-white hover:bg-white/[0.08] hover:border-white/10 transition-all duration-300"
                    >
                        {isCopied ? <CheckCircle2 className="w-3 h-3" /> : <Link2 className="w-3 h-3" />}
                        {isCopied ? 'Copiado' : 'Share'}
                    </button>
                </div>

                {!isHistorical && portfolioId !== 'global' && (
                    <button 
                        onClick={() => setIsClosing(!isClosing)}
                        className={`w-full py-2.5 text-[11px] uppercase tracking-widest font-bold rounded-xl border transition-all duration-300 flex items-center justify-center gap-2 ${
                            isClosing 
                                ? 'bg-white/[0.05] text-white border-white/10 hover:bg-white/10' 
                                : 'bg-transparent text-rose-500/80 border-rose-500/20 hover:text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/30'
                        }`}
                    >
                        {isClosing ? 'Cancelar Cierre' : 'Cerrar Posición Activa'}
                        {!isClosing && <AlertTriangle className="w-3.5 h-3.5" />}
                    </button>
                )}

                {/* Closing Form */}
                <AnimatePresence>
                    {!isHistorical && portfolioId !== 'global' && isClosing && (
                        <motion.div 
                            initial={{ opacity: 0, height: 0, marginTop: 0 }}
                            animate={{ opacity: 1, height: 'auto', marginTop: 8 }}
                            exit={{ opacity: 0, height: 0, marginTop: 0 }}
                            className="overflow-hidden"
                        >
                            <div className="bg-[#121213] border border-rose-500/20 rounded-2xl p-4 flex flex-col gap-3 relative shadow-[0_8px_30px_rgba(244,63,94,0.05)]">
                                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                                    <AlertTriangle className="w-4 h-4 text-rose-500" />
                                    Cerrar Operación
                                </h4>
                                <p className="text-[11px] text-zinc-400 leading-relaxed">
                                    Estás a punto de liquidar la posición entera de <strong className="text-white bg-white/10 px-1 py-0.5 rounded">{position.quantity.toFixed(4)}</strong> nominales. Esta acción es irreversible.
                                </p>
                                
                                <div className="flex gap-2">
                                    <input 
                                        type="number"
                                        value={closePrice}
                                        onChange={(e) => setClosePrice(Number(e.target.value))}
                                        placeholder="Precio unitario ($)"
                                        className="flex-1 bg-black border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-rose-500/50 transition-colors placeholder:text-zinc-600"
                                    />
                                    <button 
                                        onClick={handleFetchMarketPrice}
                                        disabled={isFetchingPrice}
                                        className="px-3 py-2 bg-white/5 border border-white/10 text-[11px] uppercase tracking-widest font-bold text-zinc-300 rounded-xl hover:bg-white/10 transition-colors whitespace-nowrap"
                                    >
                                        {isFetchingPrice ? '...' : 'Último'}
                                    </button>
                                </div>
                                <div className="pt-1">
                                    <button 
                                        onClick={handleCloseSubmit}
                                        disabled={isPending || !closePrice}
                                        className="w-full py-2.5 text-xs font-bold bg-rose-500/90 text-white rounded-xl hover:bg-rose-500 hover:shadow-[0_0_20px_rgba(244,63,94,0.4)] border border-rose-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isPending ? 'Cerrando...' : 'Confirmar Venta'}
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* History Panel */}
                <AnimatePresence>
                    {showHistory && (
                        <motion.div 
                            initial={{ opacity: 0, height: 0, marginTop: 0 }}
                            animate={{ opacity: 1, height: 'auto', marginTop: 8 }}
                            exit={{ opacity: 0, height: 0, marginTop: 0 }}
                            className="overflow-hidden"
                        >
                            <div className="bg-[#121213] border border-white/[0.08] rounded-2xl p-4 flex flex-col gap-3 relative shadow-[0_8px_30px_rgba(0,0,0,0.5)]">
                                <h4 className="text-sm font-bold text-white flex items-center gap-2 mb-1">
                                    <History className="w-4 h-4 text-zinc-400" />
                                    Actividad Reciente
                                </h4>
                                <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
                                    {history.map((tx, idx) => {
                                        const type = tx.transaction_type || tx.type;
                                        const isBuy = type === 'BUY' || type === 'DEPOSIT';
                                        const isSell = type === 'SELL' || type === 'WITHDRAWAL';
                                        const isDiv = type === 'DIVIDEND';
                                        
                                        return (
                                            <div key={tx.id || idx} className="flex justify-between items-center bg-white/[0.02] border border-white/[0.02] rounded-xl p-3">
                                                <div className="flex flex-col gap-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className={`text-[8px] sm:text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-widest ${
                                                            isBuy ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                                            : isSell ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                                            : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                                                        }`}>
                                                            {type === 'BUY' ? 'Compra' : type === 'SELL' ? 'Venta' : type === 'DIVIDEND' ? 'Dividendo' : type}
                                                        </span>
                                                        <span className="text-[10px] text-zinc-500 font-medium whitespace-nowrap">
                                                            {new Date(tx.executed_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: '2-digit'})}
                                                        </span>
                                                    </div>
                                                    <div className="text-[11px] text-zinc-400 flex items-center gap-1 flex-wrap">
                                                        <strong className="text-white">{tx.quantity}</strong> <span>nom.</span>
                                                        <span className="text-zinc-600 px-0.5">@</span>
                                                        <span className="text-white font-mono">{formatCurrency(tx.price_per_unit || 0)}</span>
                                                    </div>
                                                </div>
                                                <div className="text-right flex flex-col items-end flex-shrink-0">
                                                    <span className="text-[11px] sm:text-xs font-bold font-mono text-white">
                                                        {formatCurrency((tx.quantity || 0) * (tx.price_per_unit || 0))}
                                                    </span>
                                                </div>
                                            </div>
                                        )
                                    })}
                                    {history.length === 0 && (
                                        <p className="text-xs text-zinc-500 text-center py-4">No hay actividad registrada.</p>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {!isHistorical && portfolioId === 'global' && (
                    <div className="mt-2 text-center p-3 rounded-xl bg-white/[0.02] border border-dashed border-white/10">
                        <p className="text-[10px] text-zinc-500 font-medium">Debes seleccionar un portafolio específico para realizar un cierre.</p>
                    </div>
                )}
            </div>
        </motion.div>
    )
}
