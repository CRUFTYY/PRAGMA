'use client'

import React, { useState, useTransition } from 'react'
import { Plus, ArrowUpRight, ArrowDownRight, History, X, AlertTriangle } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { closePositionAction, getMarketPriceAction } from '@/app/dashboard/positions/actions'
import { SerializedAssetPosition, formatCurrency } from '@/lib/finance'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'

interface Props {
    symbol: string
    position?: SerializedAssetPosition
    portfolioId?: string
}

export function OperationToolbar({ symbol, position, portfolioId }: Props) {
    const [isPending, startTransition] = useTransition()
    const [isSellOpen, setIsSellOpen] = useState(false)
    const [sellQuantity, setSellQuantity] = useState<number | ''>(position?.quantity || 0)
    const [sellPrice, setSellPrice] = useState<number | ''>('')
    const [isFetchingPrice, setIsFetchingPrice] = useState(false)
    const router = useRouter()

    const isShortPosition = position?.isShort === true

    const handleOpenSell = () => {
        if (!position || position.quantity === 0) {
            toast.warning('No tenés posición activa para cerrar.')
            return
        }
        setSellQuantity(Math.abs(position.quantity))
        setSellPrice('')
        setIsSellOpen(true)
    }

    const handleFetchMarketPrice = async () => {
        setIsFetchingPrice(true)
        const price = await getMarketPriceAction(symbol)
        setSellPrice(price)
        setIsFetchingPrice(false)
    }

    const handleConfirmSell = () => {
        if (!sellPrice || isNaN(Number(sellPrice))) return
        if (!sellQuantity || isNaN(Number(sellQuantity)) || Number(sellQuantity) <= 0) return
        if (!portfolioId || !position) return

        startTransition(() => {
            closePositionAction(portfolioId, symbol, Number(sellQuantity), Number(sellPrice), position.type)
                .then(() => {
                    setIsSellOpen(false)
                    router.refresh()
                })
        })
    }

    const maxQty = Math.abs(position?.quantity || 0)
    const isOverMax = Number(sellQuantity) > maxQty

    return (
        <>
            {/* Main Toolbar Row */}
            <div className="flex flex-wrap gap-3 py-3">
                <Link
                    href={`/dashboard/transactions/add?symbol=${symbol}&type=BUY`}
                    className="flex-1 min-w-[120px] py-3.5 rounded-2xl bg-emerald-400 text-black font-black text-sm flex items-center justify-center gap-2 hover:bg-emerald-300 transition active:scale-95 shadow-[0_0_20px_rgba(52,211,153,0.2)]"
                >
                    <ArrowUpRight className="w-4 h-4" />
                    Comprar
                </Link>

                <button
                    disabled={!position || position.quantity === 0 || isPending}
                    onClick={isSellOpen ? () => setIsSellOpen(false) : handleOpenSell}
                    className={`flex-1 min-w-[120px] py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition active:scale-95 disabled:opacity-30 disabled:grayscale ${
                        isSellOpen 
                            ? 'bg-red-500/20 border border-red-500/40 text-red-400' 
                            : 'bg-red-600/10 border border-red-500/20 text-red-400 hover:bg-red-500/20'
                    }`}
                >
                    <ArrowDownRight className="w-4 h-4" />
                    {isShortPosition ? 'Cubrir Short' : 'Vender'}
                </button>

                <Link
                    href={`/dashboard/transactions/add?symbol=${symbol}`}
                    className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-zinc-400 hover:text-white hover:bg-white/10 transition active:scale-95"
                    title="Nueva Operación"
                >
                    <Plus className="w-5 h-5" />
                </Link>

                <Link
                    href={`/dashboard/positions`}
                    className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-zinc-400 hover:text-white hover:bg-white/10 transition active:scale-95 ml-auto"
                    title="Ver todas las posiciones"
                >
                    <History className="w-5 h-5" />
                </Link>
            </div>

            {/* Sell Panel — slides up above the toolbar */}
            <AnimatePresence>
                {isSellOpen && position && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="overflow-hidden"
                    >
                        <div className="bg-[#111114] border border-red-500/15 rounded-2xl p-5 mb-3 relative">
                            {/* Header */}
                            <div className="flex justify-between items-center mb-4">
                                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                                    <AlertTriangle className="w-4 h-4 text-red-400" />
                                    {isShortPosition ? `Cubrir Short — ${symbol}` : `Cerrar Operación — ${symbol}`}
                                </h4>
                                <button aria-label="Cerrar" onClick={() => setIsSellOpen(false)} className="touch-target text-zinc-500 hover:text-white transition-colors p-1">
                                    <X className="w-4 h-4"/>
                                </button>
                            </div>

                            {/* Quick % Buttons */}
                            <div className="flex gap-2 mb-4">
                                {[25, 50, 75, 100].map((percent) => (
                                    <button
                                        key={percent}
                                        onClick={() => setSellQuantity(Number(((maxQty * percent) / 100).toFixed(6)))}
                                        className={`flex-1 py-1.5 text-micro font-bold rounded-lg transition-colors ${
                                            Number(sellQuantity) === Number(((maxQty * percent) / 100).toFixed(6))
                                                ? 'bg-red-500/20 border border-red-500/30 text-red-400'
                                                : 'bg-white/5 border border-white/10 text-zinc-400 hover:text-white hover:bg-white/10'
                                        }`}
                                    >
                                        {percent}%
                                    </button>
                                ))}
                            </div>

                            {/* Inputs Row */}
                            <div className="grid grid-cols-2 gap-3 mb-4">
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-micro font-bold text-zinc-500 uppercase tracking-widest flex justify-between">
                                        <span>{isShortPosition ? 'Nominales a cubrir' : 'Cantidad'}</span>
                                        <span className="opacity-50 lowercase tracking-normal">Disp: {maxQty.toFixed(4)}</span>
                                    </label>
                                    <input 
                                        type="number"
                                        step="any"
                                        value={sellQuantity}
                                        onChange={(e) => setSellQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                                        placeholder="Cantidad"
                                        className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-[var(--input-border-focus)] transition-colors"
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-micro font-bold text-zinc-500 uppercase tracking-widest">Precio ($)</label>
                                    <div className="relative flex">
                                        <input 
                                            type="number"
                                            step="any"
                                            value={sellPrice}
                                            onChange={(e) => setSellPrice(e.target.value === '' ? '' : Number(e.target.value))}
                                            placeholder="Precio"
                                            className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-[var(--input-border-focus)] pr-16 transition-colors"
                                        />
                                        <button 
                                            onClick={handleFetchMarketPrice}
                                            disabled={isFetchingPrice}
                                            className="absolute right-1.5 top-1.5 bottom-1.5 px-2.5 bg-white/5 border border-white/10 text-micro uppercase font-bold text-zinc-400 rounded-lg hover:text-white hover:bg-white/10 transition-colors disabled:opacity-50"
                                        >
                                            {isFetchingPrice ? '...' : 'Market'}
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Summary + Confirm */}
                            <div className="flex items-center gap-3">
                                {sellQuantity && sellPrice ? (
                                    <p className="text-micro text-zinc-400 flex-1">
                                        Total: <span className="text-white font-mono font-bold">
                                            {formatCurrency(Number(sellQuantity) * Number(sellPrice))}
                                        </span>
                                    </p>
                                ) : (
                                    <p className="text-micro text-zinc-500 flex-1">Ingresá cantidad y precio</p>
                                )}
                                <button 
                                    onClick={handleConfirmSell}
                                    disabled={isPending || !sellPrice || !sellQuantity || isOverMax || Number(sellQuantity) <= 0}
                                    className="px-6 py-2.5 text-xs font-bold bg-red-500/90 text-white rounded-xl hover:bg-red-500 disabled:opacity-40 disabled:grayscale transition active:scale-95"
                                >
                                    {isPending ? 'Procesando…' : isShortPosition ? 'Confirmar Cobertura' : 'Confirmar Venta'}
                                </button>
                            </div>
                            
                            {isOverMax && (
                                <p className="text-micro text-red-400 font-bold mt-2">
                                    {isShortPosition
                                        ? `No puedes cubrir más de lo que tienes abierto (${maxQty.toFixed(4)}).`
                                        : `No puedes vender más de lo que tienes (${maxQty.toFixed(4)}).`
                                    }
                                </p>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    )
}
