'use client'

import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { Database } from '@/lib/database.types'
import { SmartSearch } from './smart-search'
import { AssetLogo } from '@/components/ui/asset-logo'
import { toast } from 'sonner'
import { Check, Info, TrendingDown, TrendingUp, AlertTriangle, X, Target, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { OrderBuilder, draftsToLevels, type DraftOrder } from './positions/order-builder'
import { ActiveOrdersList } from './positions/active-orders-list'
import { createPositionOrdersAction } from '@/app/dashboard/positions/orders-actions'
import { useDialogA11y } from '@/hooks/use-dialog-a11y'

type Portfolio = Database['public']['Tables']['portfolios']['Row']
type Transaction = Database['public']['Tables']['transactions']['Row']

const FIAT_CURRENCIES = [
    'USD', 'USDT', 'USDC', 'DAI', 'ARS', 'EUR', 'BRL', 'PEN', 'CLP', 'UYU', 'MXN', 'COP', 'GBP', 'CHF', 'JPY', 'CNY'
]

const LEVERAGE_PRESETS = [1, 2, 3, 5, 10, 20, 25, 50, 75, 100, 125]

interface EditTransactionFormProps {
    transaction: Transaction
    isOpen: boolean
    onClose: () => void
}

function LeverageSection({
    leverage,
    liquidationPrice,
    addedMargin,
    onLeverageChange,
    onLiquidationChange,
    onAddedMarginChange,
}: {
    leverage: number
    liquidationPrice: string
    addedMargin: string
    onLeverageChange: (v: number) => void
    onLiquidationChange: (v: string) => void
    onAddedMarginChange: (v: string) => void
}) {
    return (
        <div className="p-4 bg-zinc-900/40 border border-zinc-800/50 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
                <span className="text-micro uppercase tracking-widest font-bold text-amber-400/80">Apalancamiento</span>
                <span className={cn("text-lg font-mono font-black tabular-nums leading-none", leverage > 1 ? 'text-amber-400' : 'text-zinc-500')}>
                    {leverage}x
                </span>
            </div>

            <div className="flex gap-1.5 flex-wrap">
                {LEVERAGE_PRESETS.map(v => (
                    <button
                        key={v}
                        type="button"
                        onClick={() => onLeverageChange(v)}
                        className={cn(
                            "px-2.5 py-1 rounded-lg text-micro font-bold transition",
                            leverage === v
                                ? v === 1
                                    ? 'bg-zinc-700 text-white'
                                    : 'bg-amber-500/25 text-amber-400 ring-1 ring-amber-500/40'
                                : 'bg-zinc-800/60 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-700/60'
                        )}
                    >
                        {v}x
                    </button>
                ))}
            </div>

            <input
                type="range"
                min={1}
                max={125}
                step={1}
                value={leverage}
                onChange={e => onLeverageChange(Number(e.target.value))}
                className="w-full h-1 cursor-pointer rounded-full appearance-none bg-zinc-700 accent-amber-400"
                style={{
                    background: leverage > 1
                        ? `linear-gradient(to right, rgb(251,191,36) 0%, rgb(251,191,36) ${((leverage - 1) / 124) * 100}%, rgb(63,63,70) ${((leverage - 1) / 124) * 100}%, rgb(63,63,70) 100%)`
                        : 'rgb(63,63,70)'
                }}
            />

            {leverage > 1 && (
                <div className="pt-2 border-t border-zinc-800/50 space-y-2">
                    <label className="text-micro uppercase tracking-widest font-bold text-red-400/70">
                        Precio de Liquidación <span className="text-zinc-500 normal-case tracking-normal">(opcional)</span>
                    </label>
                    <input
                        type="number"
                        step="any"
                        placeholder="0.00"
                        className="w-full bg-zinc-950 border border-[var(--input-border-default)] rounded-xl p-2.5 text-white text-sm font-mono tabular-nums outline-none focus:border-[var(--input-border-focus)] transition-colors placeholder:text-zinc-500"
                        value={liquidationPrice}
                        onChange={e => onLiquidationChange(e.target.value)}
                    />
                    <label className="text-micro uppercase tracking-widest font-bold text-emerald-400/70 pt-1 block">
                        Agregar margen extra <span className="text-zinc-500 normal-case tracking-normal">(opcional)</span>
                    </label>
                    <input
                        type="number"
                        step="any"
                        placeholder="0.00"
                        className="w-full bg-zinc-950 border border-[var(--input-border-default)] rounded-xl p-2.5 text-white text-sm font-mono tabular-nums outline-none focus:border-[var(--input-border-focus)] transition-colors placeholder:text-zinc-500"
                        value={addedMargin}
                        onChange={e => onAddedMarginChange(e.target.value)}
                    />
                    <p className="text-micro text-zinc-500 leading-relaxed">
                        Colateral adicional al margen del nocional. Se registra como un aporte aparte que aumenta el equity y descuenta de tu liquidez.
                    </p>
                </div>
            )}
        </div>
    )
}

export function EditTransactionForm({ transaction, isOpen, onClose }: EditTransactionFormProps) {
    const supabase = createClient()
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [portfolios, setPortfolios] = useState<Portfolio[]>([])

    const [portfolioId, setPortfolioId] = useState(transaction.portfolio_id)
    const [assetSymbol, setAssetSymbol] = useState(transaction.asset_symbol)
    const [assetType, setAssetType] = useState<string>(transaction.asset_type)
    const [txType, setTxType] = useState<string>(transaction.transaction_type)
    const [qty, setQty] = useState(transaction.quantity.toString())
    const [price, setPrice] = useState(transaction.price_per_unit?.toString() || '')
    const [currency, setCurrency] = useState(transaction.currency || 'USD')
    const [date, setDate] = useState(new Date(transaction.executed_at).toISOString().slice(0, 16))
    const [notes, setNotes] = useState(transaction.notes || '')
    const [deductFromCash, setDeductFromCash] = useState((transaction as any).deduct_from_cash ?? true)
    const [isShort, setIsShort] = useState((transaction as any).is_short ?? false)

    const initLeverage = Number((transaction as any).leverage ?? 1)
    const [useLeverage, setUseLeverage] = useState(initLeverage > 1)
    const [leverage, setLeverage] = useState(initLeverage > 1 ? initLeverage : 1)
    const [liquidationPrice, setLiquidationPrice] = useState((transaction as any).liquidation_price?.toString() ?? '')
    // Aporte de margen extra (top-up). Arranca vacío: al guardar, si hay valor,
    // se registra como una transacción de margen aparte (no altera esta operación).
    const [addedMargin, setAddedMargin] = useState('')

    // TP/SL
    const [showOrderBuilder, setShowOrderBuilder] = useState(false)
    const [orderDrafts, setOrderDrafts] = useState<DraftOrder[]>([])
    const [savingOrders, setSavingOrders] = useState(false)
    const [ordersRefreshKey, setOrdersRefreshKey] = useState(0)

    useEffect(() => {
        supabase.from('portfolios').select('*').then(({ data }) => {
            if (data && data.length > 0) setPortfolios(data)
        })
    }, [supabase])

    const dialogRef = useDialogA11y<HTMLDivElement>(isOpen, onClose)

    if (!isOpen) return null

    const canHaveOrders = (txType === 'BUY') && assetType !== 'FIAT' && !!transaction.price_per_unit

    const handleSaveOrders = async () => {
        const levels = draftsToLevels(orderDrafts)
        if (levels.length === 0) { toast.error('Agregá al menos un nivel TP o SL.'); return }
        const entryPrice = Number(price) || Number(transaction.price_per_unit) || 0
        if (entryPrice <= 0) { toast.error('No se pudo determinar el precio de entrada.'); return }
        setSavingOrders(true)
        try {
            await createPositionOrdersAction({
                portfolio_id: portfolioId,
                asset_symbol: assetSymbol.toUpperCase(),
                asset_type: assetType,
                is_short: isShort,
                entry_price: entryPrice,
                source_transaction_id: transaction.id,
                levels,
            })
            toast.success(`${levels.length} orden${levels.length > 1 ? 'es' : ''} guardada${levels.length > 1 ? 's' : ''}`)
            setOrderDrafts([])
            setShowOrderBuilder(false)
            setOrdersRefreshKey(k => k + 1)
        } catch (e) {
            toast.error(e instanceof Error ? e.message : 'Error al guardar órdenes')
        } finally {
            setSavingOrders(false)
        }
    }

    const showPositionControls = (txType === 'BUY' || txType === 'SELL') && assetType !== 'FIAT'

    const estimatedMargin = qty && price
        ? (parseFloat(qty) * parseFloat(price)) / (useLeverage && leverage > 1 ? leverage : 1)
        : null

    const estimatedNocional = qty && price
        ? parseFloat(qty) * parseFloat(price)
        : null

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        const { error } = await supabase
            .from('transactions')
            .update({
                portfolio_id: portfolioId,
                asset_symbol: assetSymbol.toUpperCase(),
                asset_type: assetType,
                transaction_type: txType,
                quantity: parseFloat(qty),
                price_per_unit: price ? parseFloat(price) : null,
                currency,
                executed_at: new Date(date).toISOString(),
                notes: notes || null,
                deduct_from_cash: deductFromCash,
                is_short: isShort,
                leverage: useLeverage && leverage > 1 ? leverage : null,
                liquidation_price: useLeverage && leverage > 1 && liquidationPrice ? parseFloat(liquidationPrice) : null,
            } as any)
            .eq('id', transaction.id)

        if (error) {
            toast.error("Error al actualizar: " + error.message)
            setLoading(false)
            return
        }

        // Margen extra: fila aditiva separada (no modifica esta operación). Sólo en
        // aperturas apalancadas. Engrosa equity y descuenta de la liquidez.
        const openMargin = parseFloat(addedMargin)
        if (txType === 'BUY' && assetType !== 'FIAT' && useLeverage && leverage > 1 && Number.isFinite(openMargin) && openMargin > 0) {
            const { data: { user } } = await supabase.auth.getUser()
            const { error: marginErr } = await supabase.from('transactions').insert({
                user_id: user?.id ?? transaction.user_id,
                portfolio_id: portfolioId,
                asset_symbol: assetSymbol.toUpperCase(),
                asset_type: assetType,
                transaction_type: 'DEPOSIT',
                quantity: 0,
                price_per_unit: null,
                currency,
                margin_added: openMargin,
                executed_at: new Date(new Date(date).getTime() + 1000).toISOString(),
                notes: `Margen agregado · ${assetSymbol.toUpperCase()}`,
                deduct_from_cash: true,
                is_short: isShort,
            })
            if (marginErr) {
                toast.warning("Operación actualizada, pero no se pudo agregar el margen extra: " + marginErr.message)
                router.refresh()
                onClose()
                return
            }
        }

        toast.success("Operación actualizada")
        router.refresh()
        onClose()
    }

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/70 overflow-y-auto py-12 backdrop-blur-sm">
            <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="edit-tx-title" className="w-full max-w-2xl p-[var(--card-padding-lg)] bg-zinc-950 border border-[var(--widget-border)] rounded-[var(--widget-radius)] shadow-[var(--shadow-xl)] animate-in fade-in zoom-in-95 duration-200 my-auto">

                {/* Header */}
                <div className="mb-8 flex items-start justify-between gap-4">
                    <div>
                        <h2 id="edit-tx-title" className="text-xl font-bold text-white">Editar operación</h2>
                        <p className="text-sm text-[var(--text-secondary)]">Modificá los detalles del registro de capital.</p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Cerrar"
                        className="touch-target p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800/60 transition"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">

                    {/* Portafolio + Fecha */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                            <label htmlFor="edit-portfolio-select" className="text-micro uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Portafolio Destino</label>
                            <select
                                id="edit-portfolio-select"
                                className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 text-white focus:border-[var(--input-border-focus)] outline-none transition-colors"
                                value={portfolioId}
                                onChange={e => setPortfolioId(e.target.value)}
                            >
                                {portfolios.map(p => <option key={p.id} value={p.id} className="bg-zinc-950 text-white">{p.name} ({p.currency})</option>)}
                            </select>
                        </div>
                        <div className="space-y-3">
                            <label htmlFor="edit-date-input" className="text-micro uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Fecha de Ejecución</label>
                            <input
                                id="edit-date-input"
                                type="datetime-local"
                                className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 text-white focus:border-[var(--input-border-focus)] outline-none transition-colors"
                                value={date}
                                onChange={e => setDate(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Categoría + Activo */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-3">
                            <label htmlFor="edit-category-select" className="text-micro uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Categoría</label>
                            <select
                                id="edit-category-select"
                                className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 text-white focus:border-[var(--input-border-focus)] outline-none transition-colors"
                                value={assetType}
                                onChange={e => {
                                    const next = e.target.value
                                    setAssetType(next)
                                    if (next === 'FIAT' && (txType === 'BUY' || txType === 'SELL')) {
                                        setTxType('DEPOSIT')
                                    }
                                }}
                            >
                                <option value="CRYPTO" className="bg-zinc-950 text-white">Criptoactivos</option>
                                <option value="STOCK" className="bg-zinc-950 text-white">Acciones / ETFs</option>
                                <option value="FUND" className="bg-zinc-950 text-white">Fondos de Inversión</option>
                                <option value="BOND" className="bg-zinc-950 text-white">Bonos</option>
                                <option value="FIAT" className="bg-zinc-950 text-white">Divisas / Liquidez</option>
                            </select>
                        </div>
                        <div className="space-y-3 md:col-span-2">
                            <label className="text-micro uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">
                                {assetType === 'FIAT' ? 'Activo (Moneda)' : 'Activo (Buscador Inteligente)'}
                            </label>
                            {assetType === 'FIAT' ? (
                                <select
                                    className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 text-white focus:border-[var(--input-border-focus)] outline-none transition-colors"
                                    value={assetSymbol}
                                    onChange={e => {
                                        setAssetSymbol(e.target.value)
                                        setPrice('1')
                                        setCurrency(e.target.value)
                                    }}
                                >
                                    <option value="" disabled className="bg-zinc-950 text-white">Seleccionar Moneda</option>
                                    {FIAT_CURRENCIES.map(c => <option key={c} value={c} className="bg-zinc-950 text-white">{c}</option>)}
                                </select>
                            ) : (
                                <div className="flex gap-3">
                                    <div className="flex-shrink-0 pt-1">
                                        <AssetLogo symbol={assetSymbol} type={(assetType === 'CRYPTO' ? 'CRYPTO' : 'STOCK') as 'STOCK' | 'CRYPTO'} className="w-10 h-10 rounded-xl" />
                                    </div>
                                    <div className="flex-1">
                                        <SmartSearch
                                            onSelect={(asset) => {
                                                setAssetSymbol(asset.symbol)
                                                if (assetType !== 'CRYPTO') setAssetType(asset.type as string)
                                            }}
                                            defaultValue={assetSymbol}
                                            filterType={assetType}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Operación */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 border border-zinc-800/50 rounded-2xl bg-[var(--widget-header-bg)] border-[var(--widget-border)]">
                        {/* Tipo */}
                        <div className="space-y-3">
                            <label htmlFor="edit-tx-type" className="text-micro uppercase tracking-[0.2em] font-bold text-blue-400">Tipo Operación</label>
                            <select
                                id="edit-tx-type"
                                className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 text-white focus:border-blue-400/50 outline-none transition-colors"
                                value={txType}
                                onChange={e => setTxType(e.target.value)}
                            >
                                {assetType !== 'FIAT' && <option value="BUY" className="bg-zinc-950 text-white">Comprar</option>}
                                {assetType !== 'FIAT' && <option value="SELL" className="bg-zinc-950 text-white">Vender</option>}
                                <option value="DEPOSIT" className="bg-zinc-950 text-white">Depósito</option>
                                <option value="WITHDRAWAL" className="bg-zinc-950 text-white">Retiro</option>
                                {assetType !== 'FIAT' && <option value="DIVIDEND" className="bg-zinc-950 text-white">Dividendo</option>}
                                <option value="ADJUSTMENT" className="bg-zinc-950 text-white">Ajuste de Saldo (Histórico)</option>
                            </select>
                        </div>

                        {/* Cantidad */}
                        <div className="space-y-3">
                            <label htmlFor="edit-qty-input" className="text-micro uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Cantidad</label>
                            <input
                                id="edit-qty-input"
                                type="number" step="any" placeholder="0.00"
                                className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 text-white font-mono tabular-nums outline-none focus:border-white/20 transition"
                                value={qty}
                                onChange={e => setQty(e.target.value)}
                                required
                            />
                        </div>

                        {/* Precio */}
                        <div className="space-y-3">
                            <label htmlFor="edit-price-input" className="text-micro uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Precio de Ejecución</label>
                            <div className="relative">
                                <input
                                    id="edit-price-input"
                                    type="number" step="any" placeholder="0.00"
                                    className={cn(
                                        "w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 pr-16 text-white font-mono tabular-nums outline-none focus:border-white/20 transition",
                                        assetType === 'FIAT' && 'opacity-50 cursor-not-allowed'
                                    )}
                                    value={price}
                                    onChange={e => setPrice(e.target.value)}
                                    disabled={assetType === 'FIAT'}
                                />
                                <select
                                    aria-label="Moneda de ejecución"
                                    className={cn(
                                        "absolute right-2 top-2 bottom-2 bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-lg px-2 text-micro font-bold text-zinc-400",
                                        assetType === 'FIAT' && 'opacity-50 cursor-not-allowed'
                                    )}
                                    value={currency}
                                    onChange={e => setCurrency(e.target.value)}
                                    disabled={assetType === 'FIAT'}
                                >
                                    <option value={currency} className="bg-zinc-950 text-white">{currency}</option>
                                    {assetType !== 'FIAT' && (
                                        <>
                                            <option value="USD" className="bg-zinc-950 text-white">USD</option>
                                            <option value="USDT" className="bg-zinc-950 text-white">USDT</option>
                                            <option value="USDC" className="bg-zinc-950 text-white">USDC</option>
                                            <option value="DAI" className="bg-zinc-950 text-white">DAI</option>
                                            <option value="EUR" className="bg-zinc-950 text-white">EUR</option>
                                            <option value="ARS" className="bg-zinc-950 text-white">ARS</option>
                                        </>
                                    )}
                                </select>
                            </div>
                        </div>

                        {/* Long/Short + toggle apalancamiento */}
                        {showPositionControls && (
                            <div className="md:col-span-3 mt-2 space-y-2">
                                <div className="flex items-center gap-3 p-4 rounded-2xl bg-zinc-900/40 border border-zinc-800/50">
                                    <div className="flex rounded-xl overflow-hidden border border-zinc-700/50">
                                        <button
                                            type="button"
                                            onClick={() => setIsShort(false)}
                                            className={cn(
                                                "flex items-center gap-1.5 px-4 py-2 text-xs font-bold transition",
                                                !isShort
                                                    ? 'bg-emerald-500/15 text-emerald-400 border-r border-emerald-500/20'
                                                    : 'bg-zinc-900 text-zinc-500 hover:text-zinc-300 border-r border-zinc-700/50'
                                            )}
                                        >
                                            <TrendingUp className="w-3.5 h-3.5" />
                                            Long
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setIsShort(true)}
                                            className={cn(
                                                "flex items-center gap-1.5 px-4 py-2 text-xs font-bold transition",
                                                isShort
                                                    ? 'bg-red-500/15 text-red-400'
                                                    : 'bg-zinc-900 text-zinc-500 hover:text-zinc-300'
                                            )}
                                        >
                                            <TrendingDown className="w-3.5 h-3.5" />
                                            Short
                                        </button>
                                    </div>

                                    {/* Leverage toggle */}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const next = !useLeverage
                                            setUseLeverage(next)
                                            if (next) setLeverage(prev => prev > 1 ? prev : 2)
                                            else setLeverage(1)
                                        }}
                                        className={cn(
                                            "ml-auto flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition",
                                            useLeverage
                                                ? "bg-amber-500/15 border-amber-500/30 text-amber-300 hover:bg-amber-500/20"
                                                : "bg-zinc-800/60 border-zinc-700/50 text-zinc-500 hover:text-zinc-300 hover:border-zinc-600"
                                        )}
                                    >
                                        <span aria-hidden="true" className="font-mono text-[11px] font-semibold leading-none tabular-nums">
                                            {useLeverage ? `${leverage}x` : '1x'}
                                        </span>
                                        Apalancado
                                    </button>
                                </div>

                                {/* WARNING SHORT */}
                                {isShort && (
                                    <div className="flex gap-3 p-4 rounded-2xl bg-red-500/[0.08] border border-red-500/25 animate-in fade-in slide-in-from-top-1 duration-200">
                                        <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                                        <div className="space-y-1">
                                            <p className="text-micro font-black text-rose-300 uppercase tracking-widest">Posición Corta Activa</p>
                                            <p className="text-micro text-zinc-400 leading-relaxed">
                                                La cantidad se registrará como <strong className="text-rose-300">negativa</strong> en el portafolio.
                                                Usá <strong>BUY</strong> para <em>abrir</em> un short, <strong>SELL</strong> para <em>cerrarlo</em> (cubrir).
                                                Si solo querés comprar con apalancamiento, seleccioná <strong className="text-emerald-400">Long</strong>.
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Panel leverage */}
                        {showPositionControls && useLeverage && (
                            <div className="md:col-span-3 animate-in fade-in slide-in-from-top-2 duration-300">
                                <LeverageSection
                                    leverage={leverage}
                                    liquidationPrice={liquidationPrice}
                                    addedMargin={addedMargin}
                                    onLeverageChange={setLeverage}
                                    onLiquidationChange={setLiquidationPrice}
                                    onAddedMarginChange={setAddedMargin}
                                />
                            </div>
                        )}

                        {/* Info ADJUSTMENT */}
                        {txType === 'ADJUSTMENT' && (
                            <div className="md:col-span-3 mt-2 p-5 rounded-2xl bg-info-500/5 border border-info-500/10 flex gap-4 animate-in fade-in slide-in-from-top-2 duration-500">
                                <div className="shrink-0 p-2 rounded-xl bg-info-500/10 h-fit">
                                    <Info className="w-5 h-5 text-info-400" />
                                </div>
                                <div className="space-y-1">
                                    <h4 className="text-micro font-black text-info-300 uppercase tracking-widest">Sincronización de ROI Histórico</h4>
                                    <p className="text-micro text-zinc-400 leading-relaxed">
                                        Utilizá este ajuste para <strong>migrar tus ganancias previas</strong>.
                                        Ingresá el monto de beneficio acumulado que ya hayas cobrado.
                                        Esto calibrará tu ROI para que sea exacto sin distorsionar tu capital invertido inicial.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Descontar de liquidez */}
                    {((txType === 'BUY' && assetType !== 'FIAT') || txType === 'ADJUSTMENT' || (txType === 'DEPOSIT' && assetType === 'FIAT')) && (
                        <div className="space-y-3">
                            <div
                                className="group flex items-start gap-4 p-5 rounded-2xl bg-zinc-900/30 border border-zinc-800/50 hover:border-zinc-700/50 transition cursor-pointer"
                                onClick={() => setDeductFromCash(!deductFromCash)}
                            >
                                <div className={cn(
                                    "w-6 h-6 rounded-lg border-2 flex items-center justify-center transition mt-0.5",
                                    deductFromCash ? "bg-white border-white text-black" : "border-zinc-700 group-hover:border-zinc-600"
                                )}>
                                    {deductFromCash && <Check className="w-4 h-4" />}
                                </div>
                                <div className="flex-1 space-y-1">
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm font-bold text-white">
                                            {txType === 'ADJUSTMENT'
                                                ? 'Sumar al saldo de liquidez actual'
                                                : txType === 'DEPOSIT'
                                                ? 'Descontar costo de la liquidez'
                                                : 'Descontar de la liquidez'}
                                        </span>
                                        <Info className="w-3.5 h-3.5 text-zinc-500" />
                                    </div>
                                    <p className="text-xs text-zinc-500 leading-relaxed">
                                        {txType === 'ADJUSTMENT'
                                            ? 'Si se activa, el ajuste se sumará como efectivo disponible en tu billetera. Si no, solo afectará el ROI histórico.'
                                            : txType === 'DEPOSIT'
                                            ? `Se descontará el costo equivalente de tu liquidez. Usalo para registrar conversiones entre divisas.`
                                            : 'Usa el saldo disponible en tu cuenta para financiar esta compra.'}
                                    </p>
                                </div>
                            </div>

                            {/* Costo / Margen estimado */}
                            {txType === 'BUY' && deductFromCash && estimatedNocional !== null && estimatedNocional > 0 && (
                                <div className="p-4 rounded-xl bg-black/40 border border-white/5 animate-in fade-in slide-in-from-top-2 duration-300">
                                    {useLeverage && leverage > 1 ? (
                                        <>
                                            <div className="flex justify-between items-center">
                                                <span className="text-micro uppercase tracking-widest text-zinc-500 font-bold">Margen Requerido</span>
                                                <span className="text-sm font-mono font-bold text-amber-300">
                                                    ${estimatedMargin!.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currency}
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center mt-1">
                                                <span className="text-micro uppercase tracking-widest text-zinc-500 font-bold">Nocional ({leverage}x)</span>
                                                <span className="text-xs font-mono text-zinc-500">
                                                    ${estimatedNocional.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currency}
                                                </span>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="flex justify-between items-center">
                                            <span className="text-micro uppercase tracking-widest text-zinc-500 font-bold">Costo Estimado</span>
                                            <span className="text-sm font-mono font-bold text-white">
                                                ${estimatedNocional.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currency}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/* TP / SL — sólo para operaciones BUY no-FIAT */}
                    {canHaveOrders && (
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Target className="w-3.5 h-3.5 text-violet-400" />
                                    <span className="text-micro uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Take Profit / Stop Loss</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowOrderBuilder(v => !v)}
                                    className={cn(
                                        'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-micro font-bold border transition',
                                        showOrderBuilder
                                            ? 'bg-violet-500/15 border-violet-500/30 text-violet-200'
                                            : 'bg-zinc-800/60 border-zinc-700/50 text-zinc-400 hover:text-white hover:border-zinc-600'
                                    )}
                                >
                                    <Plus className="w-3 h-3" />
                                    Agregar orden
                                </button>
                            </div>

                            {/* Órdenes activas */}
                            <ActiveOrdersList
                                symbol={assetSymbol.toUpperCase()}
                                portfolioId={portfolioId}
                                refreshKey={ordersRefreshKey}
                            />

                            {/* Builder colapsable */}
                            {showOrderBuilder && (
                                <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-200">
                                    <OrderBuilder
                                        compact
                                        drafts={orderDrafts}
                                        onChange={setOrderDrafts}
                                        isShort={isShort}
                                        entryPrice={Number(price) || Number(transaction.price_per_unit) || 0}
                                        title="Nueva orden condicional"
                                        subtitle={`Ejecución automática al cruzar el precio mientras la app esté abierta.`}
                                    />
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() => { setShowOrderBuilder(false); setOrderDrafts([]) }}
                                            className="flex-1 py-2 text-micro font-bold rounded-xl bg-white/5 border border-white/10 text-zinc-400 hover:text-white transition-colors"
                                        >
                                            Cancelar
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleSaveOrders}
                                            disabled={savingOrders || orderDrafts.length === 0}
                                            className="flex-1 py-2 text-micro font-extrabold rounded-xl bg-violet-500 text-white hover:bg-violet-400 disabled:opacity-50 transition-colors"
                                        >
                                            {savingOrders ? 'Guardando…' : 'Guardar órdenes'}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Notas */}
                    <div className="space-y-3">
                        <label htmlFor="edit-notes-area" className="text-micro uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">
                            Notas
                        </label>
                        <textarea
                            id="edit-notes-area"
                            className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-4 text-white text-sm font-mono focus:border-white/20 outline-none transition-colors h-20 resize-none placeholder-[var(--text-muted)]"
                            placeholder="Comentario opcional…"
                            value={notes}
                            onChange={e => setNotes(e.target.value)}
                        />
                    </div>

                    {/* Acciones */}
                    <div className="flex gap-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-4 bg-[var(--btn-bg-default)] border border-[var(--btn-border-default)] text-[var(--text-secondary)] font-bold uppercase tracking-[0.3em] text-xs hover:bg-[var(--btn-bg-hover)] transition rounded-2xl focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)]"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-[2] py-4 bg-white text-black font-extrabold uppercase tracking-[0.3em] text-xs hover:bg-zinc-200 active:scale-[0.98] transition rounded-2xl shadow-[var(--widget-shadow-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                        >
                            {loading ? 'Guardando…' : 'Guardar Cambios'}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    )
}
