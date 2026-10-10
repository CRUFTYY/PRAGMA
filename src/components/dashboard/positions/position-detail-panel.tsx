'use client'

import React, { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { X, AlertTriangle, Target, History, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { formatCurrency, SerializedAssetPosition, EnrichedTransaction } from '@/lib/finance'
import { closePositionAction, getMarketPriceAction, addMarginAction } from '@/app/dashboard/positions/actions'
import {
    createPositionOrdersAction,
    evaluateNewOrdersImmediately,
    checkHistoricalOrdersAction,
    type HistoricalHit,
} from '@/app/dashboard/positions/orders-actions'
import { PrivacyMask } from '@/components/ui/privacy-mask'
import { OrderBuilder, draftsToLevels, type DraftOrder } from '@/components/dashboard/positions/order-builder'
import { ActiveOrdersList } from '@/components/dashboard/positions/active-orders-list'
import { useDialogA11y } from '@/hooks/use-dialog-a11y'

interface Props {
    position: SerializedAssetPosition
    portfolioId: string
    isHistorical: boolean
    history: any[]
    isOpen: boolean
    onClose: () => void
}

export function PositionDetailPanel({ position, portfolioId, isHistorical, history, isOpen, onClose }: Props) {
    const [isClosing, setIsClosing] = useState(false)
    const [closePrice, setClosePrice] = useState<number | ''>('')
    const [sellQuantity, setSellQuantity] = useState<number | ''>(position.quantity)
    const [isFetchingPrice, setIsFetchingPrice] = useState(false)
    const [isPending, startTransition] = useTransition()
    const [isOrdering, setIsOrdering] = useState(false)
    const [orderDrafts, setOrderDrafts] = useState<DraftOrder[]>([])
    const [ordersRefreshKey, setOrdersRefreshKey] = useState(0)
    const [savingOrders, setSavingOrders] = useState(false)
    const [historicalHits, setHistoricalHits] = useState<HistoricalHit[]>([])
    const [isAddingMargin, setIsAddingMargin] = useState(false)
    const [marginAmount, setMarginAmount] = useState<number | ''>('')
    const [newLiqPrice, setNewLiqPrice] = useState<number | ''>('')
    const [savingMargin, setSavingMargin] = useState(false)
    const router = useRouter()

    // Reset fields when opening/closing the sell form
    React.useEffect(() => {
        if (isClosing) {
            setSellQuantity(position.quantity)
            setClosePrice('')
        }
    }, [isClosing, position.quantity])

    const pnl = isHistorical ? (position.realizedPL || 0) : (position.unrealizedPL || 0)
    const isPositive = pnl >= 0
    const isShortPosition = position.isShort === true
    const leverage = (position.leverage && position.leverage > 1) ? position.leverage : 1
    const absQty   = Math.abs(position.quantity)
    const absCost  = Math.abs(position.totalCost)
    const addedMargin = position.addedMargin || 0
    const baseMargin = leverage > 1 ? absCost / leverage : absCost
    const margin   = baseMargin + addedMargin

    const pnlPercent = isHistorical
        ? (() => {
            const base = position.realizedCost && position.realizedCost > 0
                ? position.realizedCost
                : absCost;
            if (base === 0) return 0;
            const m = leverage > 1 ? base / leverage : base;
            return (pnl / m) * 100;
        })()
        : (position.unrealizedPLPercent || 0)

    const currentPrice = isHistorical
        ? position.averageCost + (pnl / (absQty || 1))
        : position.currentPrice
            || (position.currentValue && position.quantity
                ? Math.abs(position.currentValue) / (absQty || 1)
                : 0)

    const handleFetchMarketPrice = async () => {
        setIsFetchingPrice(true)
        const price = await getMarketPriceAction(position.symbol)
        setClosePrice(price)
        setIsFetchingPrice(false)
    }

    const handleSaveOrders = async () => {
        const levels = draftsToLevels(orderDrafts)
        if (levels.length === 0) { toast.error('Agregá al menos un nivel TP o SL.'); return }
        const entry = currentPrice && currentPrice > 0 ? currentPrice : position.averageCost
        if (!entry || entry <= 0) { toast.error('No se pudo determinar un precio de referencia.'); return }

        setSavingOrders(true)
        setHistoricalHits([])
        try {
            const created = await createPositionOrdersAction({
                portfolio_id: portfolioId,
                asset_symbol: position.symbol,
                asset_type: position.type,
                is_short: isShortPosition,
                entry_price: entry,
                levels,
            })

            toast.success(`${created.length} orden${created.length > 1 ? 'es' : ''} guardada${created.length > 1 ? 's' : ''}`)
            setOrderDrafts([])
            setIsOrdering(false)
            setOrdersRefreshKey(k => k + 1)

            const createdIds = created.map(o => o.id)

            // Chequeo inmediato: ¿el precio actual ya cruzó algún nivel?
            const immediateResult = await evaluateNewOrdersImmediately(createdIds)
            if (immediateResult.triggered > 0) {
                toast.success(
                    `🎯 ${immediateResult.triggered} orden${immediateResult.triggered > 1 ? 'es' : ''} ejecutada${immediateResult.triggered > 1 ? 's' : ''} inmediatamente`,
                    { description: 'El precio actual ya estaba en zona TP/SL.' }
                )
                router.refresh()
                return  // órdenes ejecutadas → no hace falta backcheck histórico
            }

            // Backcheck histórico: ¿tocó el nivel desde que abrió la posición?
            const openDate = history
                .filter((tx: any) => {
                    const type = (tx.transaction_type || tx.type || '').toUpperCase()
                    return type === 'BUY' || type === 'TRANSFER_IN'
                })
                .sort((a: any, b: any) => new Date(a.executed_at).getTime() - new Date(b.executed_at).getTime())[0]
                ?.executed_at

            if (openDate) {
                const { hits } = await checkHistoricalOrdersAction({
                    symbol: position.symbol,
                    is_short: isShortPosition,
                    openDate,
                    orders: created.map(o => ({ id: o.id, kind: o.kind, trigger_price: o.trigger_price })),
                })
                if (hits.length > 0) {
                    setHistoricalHits(hits)
                    toast.warning(
                        `⚠️ ${hits.length} nivel${hits.length > 1 ? 'es' : ''} ya fue${hits.length > 1 ? 'ron' : ''} cruzado${hits.length > 1 ? 's' : ''} históricamente`,
                        { description: 'El precio tocó la zona TP/SL desde que abriste la posición.' }
                    )
                }
            }

            router.refresh()
        } catch (e) {
            toast.error(e instanceof Error ? e.message : 'No se pudieron guardar las órdenes')
        } finally {
            setSavingOrders(false)
        }
    }

    const handleAddMargin = async () => {
        if (!marginAmount || isNaN(Number(marginAmount)) || Number(marginAmount) <= 0) {
            toast.error('Ingresá un monto de margen válido.')
            return
        }
        setSavingMargin(true)
        try {
            await addMarginAction({
                portfolioId,
                symbol: position.symbol,
                assetType: position.type,
                marginAmount: Number(marginAmount),
                currency: 'USD',
                liquidationPrice: newLiqPrice === '' ? null : Number(newLiqPrice),
            })
            toast.success('Margen agregado a la posición.')
            setIsAddingMargin(false)
            setMarginAmount('')
            setNewLiqPrice('')
            router.refresh()
        } catch (e) {
            toast.error(e instanceof Error ? e.message : 'No se pudo agregar el margen')
        } finally {
            setSavingMargin(false)
        }
    }

    const handleCloseSubmit = () => {
        if (!closePrice || isNaN(Number(closePrice))) return
        if (!sellQuantity || isNaN(Number(sellQuantity)) || Number(sellQuantity) <= 0) return
        if (Number(sellQuantity) > absQty) return   // can't sell/cover more than held
        
        startTransition(() => {
            closePositionAction(portfolioId, position.symbol, Number(sellQuantity), Number(closePrice), position.type)
                .then(() => {
                    setIsClosing(false)
                    router.refresh()
                    onClose()
                })
        })
    }

    // Escape, focus trap, focus return and scroll lock
    const dialogRef = useDialogA11y<HTMLDivElement>(isOpen, onClose)

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        aria-hidden="true"
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                    />

                    {/* Side Panel */}
                    <motion.div
                        ref={dialogRef}
                        role="dialog"
                        aria-modal="true"
                        aria-label={`Detalle de ${position.symbol}`}
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                        className="fixed right-0 top-0 h-full w-full sm:w-[400px] pt-safe pb-safe bg-surface border-l border-white/[0.06] shadow-2xl z-50 flex flex-col overflow-y-auto"
                    >
                        <div className="p-6 flex-1 flex flex-col">
                            {/* Header */}
                            <div className="flex justify-between items-start mb-8">
                                <div className="flex items-center gap-4">
                                    {position.type === 'STOCK' ? (
                                        <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center overflow-hidden flex-shrink-0">
                                            <img 
                                                src={`https://storage.googleapis.com/iex/api/logos/${position.symbol}.png`}
                                                onError={(e) => {
                                                    const target = e.target as HTMLImageElement;
                                                    target.src = `https://ui-avatars.com/api/?name=${position.symbol}&background=121212&color=fff&size=64`;
                                                }}
                                                alt={position.symbol}
                                                className="w-full h-full object-contain p-2"
                                            />
                                        </div>
                                    ) : (
                                        <div className="w-12 h-12 rounded-full bg-zinc-800 border border-white/10 flex items-center justify-center flex-shrink-0">
                                            <span className="text-lg font-black text-white">{position.symbol.substring(0, 4)}</span>
                                        </div>
                                    )}
                                    <div className="flex flex-col">
                                        <h2 className="text-xl font-bold text-white leading-tight">{position.symbol}</h2>
                                        <span className="text-xs text-zinc-500 font-medium">Pragma Asset</span>
                                    </div>
                                </div>
                                <button onClick={onClose} aria-label="Cerrar detalle" className="touch-target p-2 rounded-full bg-white/[0.03] hover:bg-white/[0.08] transition-colors border border-white/5 group">
                                    <X className="w-4 h-4 text-zinc-400 group-hover:text-white" />
                                </button>
                            </div>

                            {/* Valor Total / Equity */}
                            <div className="mb-6">
                                <p className="text-micro text-zinc-500 uppercase tracking-widest font-bold mb-2">
                                    {isShortPosition ? 'Equity' : 'Valor Total'}
                                </p>
                                <h3 className="text-3xl font-mono font-black text-white tracking-tighter mb-1">
                                    <PrivacyMask value={formatCurrency(
                                        isHistorical
                                            ? absCost + pnl
                                            : isShortPosition
                                                // equity = margin ± unrealizedPnl
                                                ? Math.max(margin + (position.unrealizedPL || 0), 0)
                                                : (position.currentValue || 0)
                                    )} />
                                </h3>
                                <p className={`text-sm font-bold flex items-center tracking-tight ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                                    {isPositive ? '+' : ''}<PrivacyMask value={formatCurrency(pnl)} /> 
                                    <span className="opacity-80 ml-1">({isPositive ? '+' : ''}{pnlPercent.toFixed(2)}%)</span>
                                </p>
                            </div>

                            {/* Grid Metrics */}
                            <div className="grid grid-cols-2 gap-3 mb-8">
                                <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4 flex flex-col justify-between">
                                    <p className="text-micro uppercase tracking-widest text-zinc-500 font-bold mb-2">Costo Promedio</p>
                                    <p className="text-sm font-mono font-bold text-white tracking-tight"><PrivacyMask value={formatCurrency(position.averageCost)} /></p>
                                </div>
                                <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4 flex flex-col justify-between">
                                    <p className="text-micro uppercase tracking-widest text-zinc-500 font-bold mb-2">Precio Actual</p>
                                    <p className="text-sm font-mono font-bold text-white tracking-tight"><PrivacyMask value={formatCurrency(currentPrice)} /></p>
                                </div>
                                <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4 flex flex-col justify-between">
                                    <p className="text-micro uppercase tracking-widest text-zinc-500 font-bold mb-2">Inversión / Margen</p>
                                    <p className="text-sm font-mono font-bold text-white tracking-tight">
                                        <PrivacyMask value={formatCurrency(margin)} />
                                    </p>
                                    {leverage > 1 && (
                                        <p className="text-micro text-zinc-500 mt-1">{leverage}× sobre {formatCurrency(absCost)}</p>
                                    )}
                                    {addedMargin > 0 && (
                                        <p className="text-micro text-emerald-500/80 mt-0.5">
                                            incl. {formatCurrency(addedMargin)} de margen extra
                                        </p>
                                    )}
                                </div>
                                <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4 flex flex-col justify-between">
                                    <p className="text-micro uppercase tracking-widest text-zinc-500 font-bold mb-2">
                                        {isShortPosition ? 'Nominales' : 'Acciones'}
                                        {isShortPosition && (
                                            <span className="ml-1.5 text-micro text-red-400 bg-red-500/10 border border-red-500/20 px-1 py-0.5 rounded-full">SHORT</span>
                                        )}
                                    </p>
                                    <p className="text-sm font-mono font-bold text-white tracking-tight"><PrivacyMask value={absQty.toFixed(4)} /></p>
                                </div>
                            </div>

                            {/* Órdenes Condicionales — sólo en posiciones abiertas */}
                            {!isHistorical && portfolioId !== 'global' && (
                                <div className="mb-6">
                                    <h4 className="text-[13px] font-bold text-white mb-4 pb-3 border-b border-white/[0.08] flex items-center gap-2">
                                        <Target className="w-3.5 h-3.5 text-violet-400" />
                                        Take Profit / Stop Loss
                                    </h4>
                                    <ActiveOrdersList
                                        symbol={position.symbol}
                                        portfolioId={portfolioId}
                                        refreshKey={ordersRefreshKey}
                                    />
                                </div>
                            )}

                            {/* Histórico TP/SL cruzado */}
                            {historicalHits.length > 0 && (
                                <div className="mb-6 space-y-2">
                                    <h4 className="text-[13px] font-bold text-white pb-3 border-b border-white/[0.08] flex items-center gap-2">
                                        <History className="w-3.5 h-3.5 text-amber-400" />
                                        Niveles cruzados históricamente
                                    </h4>
                                    {historicalHits.map(hit => (
                                        <div key={hit.orderId} className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-amber-500/[0.06] border border-amber-500/20">
                                            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-micro font-black uppercase tracking-widest text-amber-300">
                                                    {hit.kind === 'TAKE_PROFIT' ? 'Take Profit' : 'Stop Loss'} cruzado
                                                </p>
                                                <p className="text-micro text-zinc-400 font-mono mt-0.5">
                                                    Nivel {formatCurrency(hit.trigger_price)} · cruzado el{' '}
                                                    {new Date(hit.hit_date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                    {' '}(precio: {formatCurrency(hit.hit_price)})
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                    <p className="text-micro text-zinc-500 leading-relaxed px-1">
                                        El watcher solo ejecuta órdenes en tiempo real mientras la app está abierta. Estos niveles fueron cruzados antes de que se configurara el TP/SL.
                                    </p>
                                </div>
                            )}

                            {/* Actividad Reciente List */}
                            <div className="flex flex-col flex-1">
                                <h4 className="text-[13px] font-bold text-white mb-4 pb-3 border-b border-white/[0.08]">Actividad Reciente</h4>
                                <div className="flex flex-col gap-6">
                                    {history.slice(0, 10).map((tx, idx) => {
                                        const type = tx.transaction_type || tx.type;
                                        const marginTopUp = tx.margin_added != null && Number(tx.margin_added) > 0;
                                        const isBuy = type === 'BUY' || type === 'DEPOSIT';

                                        return (
                                            <div key={tx.id || idx} className="flex justify-between items-start">
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-semibold text-zinc-200 mb-0.5">
                                                        {marginTopUp ? 'Margen agregado' : isBuy ? 'Compra' : 'Venta'}
                                                    </span>
                                                    <span className="text-micro font-mono text-zinc-500">
                                                        {new Date(tx.executed_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric'})}
                                                    </span>
                                                </div>
                                                <div className="flex flex-col items-end text-right">
                                                    {marginTopUp ? (
                                                        <span className="text-xs font-semibold font-mono text-emerald-400 mb-0.5">
                                                            +{formatCurrency(Number(tx.margin_added))}
                                                        </span>
                                                    ) : (
                                                        <>
                                                            <span className="text-xs font-semibold font-mono text-white mb-0.5">
                                                                {tx.quantity} a {formatCurrency(tx.price_per_unit || 0)}
                                                            </span>
                                                            <span className="text-micro font-mono text-zinc-500">
                                                                {formatCurrency((tx.quantity || 0) * (tx.price_per_unit || 0))}
                                                            </span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        )
                                    })}
                                    {history.length === 0 && (
                                        <p className="text-micro text-zinc-500 py-2">No tienes transacciones para este activo.</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Sticky Bottom Actions */}
                        <div className="p-6 bg-surface border-t border-white/[0.06] mt-auto">
                            {!isHistorical && portfolioId !== 'global' && isClosing && (
                                <motion.div 
                                    initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                                    animate={{ opacity: 1, height: 'auto', marginBottom: 20 }}
                                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                                    className="overflow-hidden"
                                >
                                    <div className="bg-white/[0.03] border border-red-500/20 rounded-2xl p-4 flex flex-col gap-3 relative shadow-2xl">
                                        <div className="flex justify-between items-center mb-1">
                                            <h4 className="text-sm font-bold text-white flex items-center gap-2">
                                                <AlertTriangle className="w-4 h-4 text-red-400" />
                                                Cerrar Operación
                                            </h4>
                                            <button onClick={() => setIsClosing(false)} className="text-zinc-500 hover:text-white"><X className="w-4 h-4"/></button>
                                        </div>
                                        
                                        <p className="text-micro text-zinc-400 leading-relaxed">
                                            {Number(sellQuantity) === position.quantity 
                                                ? `Liquidando posición entera de ` 
                                                : `Liquidando parcial de `}
                                            <strong className="text-white bg-white/10 px-1 py-0.5 rounded">{sellQuantity}</strong> nominales.
                                        </p>

                                        {/* Quick Selection Buttons */}
                                        <div className="flex gap-2">
                                            {[25, 50, 75, 100].map((percent) => (
                                                <button
                                                    key={percent}
                                                    onClick={() => setSellQuantity((absQty * percent) / 100)}
                                                    className="flex-1 py-1.5 text-micro font-bold bg-white/5 border border-white/10 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
                                                >
                                                    {percent}%
                                                </button>
                                            ))}
                                        </div>

                                        <div className="grid grid-cols-2 gap-2">
                                            <div className="flex flex-col gap-1.5">
                                                <label className="text-micro font-bold text-zinc-500 uppercase tracking-widest ml-1 flex justify-between">
                                                    <span>{isShortPosition ? 'Nominales a cubrir' : 'Cantidad'}</span>
                                                    <span className="opacity-50 lowercase tracking-normal">Disp: {absQty.toFixed(2)}</span>
                                                </label>
                                                <input 
                                                    type="number"
                                                    step="any"
                                                    value={sellQuantity}
                                                    onChange={(e) => setSellQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                                                    placeholder="Cantidad"
                                                    className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl px-3 py-2 text-sm text-white transition-[border-color] duration-[var(--transition-base)] hover:border-[var(--input-border-hover)] focus:outline-none focus:border-[var(--input-border-focus)] focus:shadow-[var(--input-focus-ring)]"
                                                />
                                            </div>
                                            <div className="flex flex-col gap-1.5">
                                                <label className="text-micro font-bold text-zinc-500 uppercase tracking-widest ml-1">Precio ($)</label>
                                                <div className="relative flex">
                                                    <input 
                                                        type="number"
                                                        value={closePrice}
                                                        onChange={(e) => setClosePrice(e.target.value === '' ? '' : Number(e.target.value))}
                                                        placeholder="Precio"
                                                        className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl px-3 py-2 text-sm text-white transition-[border-color] duration-[var(--transition-base)] hover:border-[var(--input-border-hover)] focus:outline-none focus:border-[var(--input-border-focus)] focus:shadow-[var(--input-focus-ring)] pr-12"
                                                    />
                                                    <button 
                                                        onClick={handleFetchMarketPrice}
                                                        disabled={isFetchingPrice}
                                                        className="absolute right-1 top-1 bottom-1 px-2 bg-white/5 border-l border-white/10 text-micro uppercase font-bold text-zinc-400 rounded-lg hover:text-white"
                                                    >
                                                        {isFetchingPrice ? '...' : 'Market'}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        <button 
                                            onClick={handleCloseSubmit}
                                            disabled={isPending || !closePrice || !sellQuantity || Number(sellQuantity) > absQty}
                                            className="w-full mt-1 py-2.5 text-xs font-bold bg-red-500/90 text-white rounded-xl hover:bg-red-500 disabled:opacity-50"
                                        >
                                            {isPending ? 'Cerrando…' : isShortPosition ? 'Confirmar Cobertura' : 'Confirmar Venta'}
                                        </button>
                                        {Number(sellQuantity) > absQty && (
                                            <p className="text-micro text-red-400 font-bold text-center">
                                                {isShortPosition
                                                    ? 'No puedes cubrir más de lo que tienes abierto.'
                                                    : 'No puedes vender más de lo que tienes.'
                                                }
                                            </p>
                                        )}
                                    </div>
                                </motion.div>
                            )}

                            {/* Builder TP/SL colapsable */}
                            {!isHistorical && portfolioId !== 'global' && isOrdering && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                                    animate={{ opacity: 1, height: 'auto', marginBottom: 20 }}
                                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                                    className="overflow-hidden"
                                >
                                    <OrderBuilder
                                        compact
                                        drafts={orderDrafts}
                                        onChange={setOrderDrafts}
                                        isShort={isShortPosition}
                                        entryPrice={currentPrice && currentPrice > 0 ? currentPrice : position.averageCost}
                                        title="Programar TP / SL"
                                        subtitle="Se evalúan automáticamente con el precio en vivo mientras tengas la app abierta."
                                    />
                                    <div className="flex gap-2 mt-3">
                                        <button
                                            type="button"
                                            onClick={() => { setIsOrdering(false); setOrderDrafts([]) }}
                                            className="flex-1 py-2.5 text-micro font-bold rounded-xl bg-white/5 border border-white/10 text-zinc-400 hover:text-white"
                                        >
                                            Cancelar
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleSaveOrders}
                                            disabled={savingOrders || orderDrafts.length === 0}
                                            className="flex-1 py-2.5 text-micro font-extrabold rounded-xl bg-violet-500 text-white hover:bg-violet-400 disabled:opacity-50 transition-colors"
                                        >
                                            {savingOrders ? 'Guardando…' : 'Guardar órdenes'}
                                        </button>
                                    </div>
                                </motion.div>
                            )}

                            {/* Agregar margen — sólo posiciones apalancadas abiertas */}
                            {!isHistorical && portfolioId !== 'global' && leverage > 1 && isAddingMargin && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                                    animate={{ opacity: 1, height: 'auto', marginBottom: 20 }}
                                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                                    className="overflow-hidden"
                                >
                                    <div className="bg-white/[0.03] border border-emerald-500/20 rounded-2xl p-4 flex flex-col gap-3 shadow-2xl">
                                        <div className="flex justify-between items-center mb-1">
                                            <h4 className="text-sm font-bold text-white flex items-center gap-2">
                                                <Plus className="w-4 h-4 text-emerald-400" />
                                                Agregar Margen
                                            </h4>
                                            <button onClick={() => setIsAddingMargin(false)} className="text-zinc-500 hover:text-white"><X className="w-4 h-4" /></button>
                                        </div>
                                        <p className="text-micro text-zinc-400 leading-relaxed">
                                            Suma colateral extra a la posición sin cambiar su tamaño. Aumenta el equity y aleja el precio de liquidación.
                                        </p>
                                        <div className="grid grid-cols-2 gap-2">
                                            <div className="flex flex-col gap-1.5">
                                                <label className="text-micro font-bold text-zinc-500 uppercase tracking-widest ml-1">Margen ($)</label>
                                                <input
                                                    type="number"
                                                    step="any"
                                                    value={marginAmount}
                                                    onChange={(e) => setMarginAmount(e.target.value === '' ? '' : Number(e.target.value))}
                                                    placeholder="Monto"
                                                    className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl px-3 py-2 text-sm text-white transition-[border-color] duration-[var(--transition-base)] hover:border-[var(--input-border-hover)] focus:outline-none focus:border-[var(--input-border-focus)] focus:shadow-[var(--input-focus-ring)]"
                                                />
                                            </div>
                                            <div className="flex flex-col gap-1.5">
                                                <label className="text-micro font-bold text-zinc-500 uppercase tracking-widest ml-1 flex justify-between">
                                                    <span>Nueva liq.</span>
                                                    <span className="opacity-50 lowercase tracking-normal">opcional</span>
                                                </label>
                                                <input
                                                    type="number"
                                                    step="any"
                                                    value={newLiqPrice}
                                                    onChange={(e) => setNewLiqPrice(e.target.value === '' ? '' : Number(e.target.value))}
                                                    placeholder="Precio liq."
                                                    className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl px-3 py-2 text-sm text-white transition-[border-color] duration-[var(--transition-base)] hover:border-[var(--input-border-hover)] focus:outline-none focus:border-[var(--input-border-focus)] focus:shadow-[var(--input-focus-ring)]"
                                                />
                                            </div>
                                        </div>
                                        <button
                                            onClick={handleAddMargin}
                                            disabled={savingMargin || !marginAmount || Number(marginAmount) <= 0}
                                            className="w-full mt-1 py-2.5 text-xs font-bold bg-emerald-500/90 text-black rounded-xl hover:bg-emerald-500 disabled:opacity-50"
                                        >
                                            {savingMargin ? 'Agregando…' : 'Confirmar Margen'}
                                        </button>
                                    </div>
                                </motion.div>
                            )}

                            {!isHistorical && portfolioId !== 'global' && leverage > 1 && (
                                <button
                                    onClick={() => setIsAddingMargin(v => !v)}
                                    className={`w-full mb-2 py-3 rounded-xl text-[12px] font-bold transition border flex items-center justify-center gap-1.5 ${isAddingMargin ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200' : 'bg-zinc-900 border-white/5 text-zinc-300 hover:text-white hover:border-emerald-500/20'}`}
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                    Agregar margen
                                </button>
                            )}

                            <div className="grid grid-cols-3 gap-2">
                                <button
                                    onClick={() => setIsClosing(!isClosing)}
                                    className={`py-3.5 rounded-xl text-[12px] font-bold transition border ${isClosing ? 'bg-white/5 border-white/10 text-white' : 'bg-zinc-900 border-white/5 text-zinc-300 hover:text-white hover:border-white/20'}`}
                                >
                                    {isShortPosition ? 'Cubrir' : 'Vender'}
                                </button>
                                {!isHistorical && portfolioId !== 'global' ? (
                                    <button
                                        onClick={() => setIsOrdering(o => !o)}
                                        className={`py-3.5 rounded-xl text-[12px] font-bold transition border flex items-center justify-center gap-1.5 ${isOrdering ? 'bg-violet-500/15 border-violet-500/30 text-violet-200' : 'bg-zinc-900 border-white/5 text-zinc-300 hover:text-white hover:border-violet-500/20'}`}
                                    >
                                        <Target className="w-3.5 h-3.5" />
                                        TP/SL
                                    </button>
                                ) : (
                                    <div />
                                )}
                                <button
                                    onClick={() => { onClose(); router.push(`/dashboard/transactions/add?symbol=${position.symbol}&type=BUY`) }}
                                    className="py-3.5 rounded-xl bg-emerald-500 text-black border border-emerald-400/50 shadow-[0_0_20px_rgba(52,211,153,0.2)] hover:bg-emerald-400 hover:shadow-[0_0_25px_rgba(52,211,153,0.3)] text-[12px] font-extrabold transition"
                                >
                                    Comprar
                                </button>
                            </div>
                        </div>

                    </motion.div>
                </>
            )}
        </AnimatePresence>
    )
}
