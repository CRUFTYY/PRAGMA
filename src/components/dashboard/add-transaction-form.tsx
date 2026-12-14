'use client'

import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { Database } from '@/lib/database.types'
import { SmartSearch, type MarketAsset } from './smart-search'
import { AssetLogo } from '@/components/ui/asset-logo'
import { ThesisInput } from './thesis-input'
import { InvestmentThesis } from '@/types/thesis'
import { UpgradeModal } from './pro/upgrade-modal'
import { transactionSchema } from '@/lib/validations/transaction'
import { OrderBuilder, draftsToLevels, type DraftOrder } from './positions/order-builder'
import { createPositionOrdersAction } from '@/app/dashboard/positions/orders-actions'
import { toast } from 'sonner'
import { Check, Info, TrendingDown, TrendingUp, Plus, Trash2, Layers, ChevronDown, ChevronUp, X, AlertTriangle, ChevronsUp, ArrowDownToLine } from 'lucide-react'
import { cn } from '@/lib/utils'

type Lot = {
    id: string
    qty: string
    price: string
    useLeverage: boolean
    leverage: number
    liquidationPrice: string
    addedMargin: string
}

type Portfolio = Database['public']['Tables']['portfolios']['Row']

const FIAT_CURRENCIES = [
    'USD', 'USDT', 'USDC', 'DAI', 'ARS', 'EUR', 'BRL', 'PEN', 'CLP', 'UYU', 'MXN', 'COP', 'GBP', 'CHF', 'JPY', 'CNY'
]

const LEVERAGE_PRESETS = [1, 2, 3, 5, 10, 20, 25, 50, 75, 100, 125]

function LeverageSection({
    leverage,
    liquidationPrice,
    addedMargin,
    onLeverageChange,
    onLiquidationChange,
    onAddedMarginChange,
    compact = false,
}: {
    leverage: number
    liquidationPrice: string
    addedMargin: string
    onLeverageChange: (v: number) => void
    onLiquidationChange: (v: string) => void
    onAddedMarginChange: (v: string) => void
    compact?: boolean
}) {
    return (
        <div className={cn("space-y-3", compact ? "p-3 bg-amber-500/5 border border-amber-500/15 rounded-xl" : "p-4 bg-zinc-900/40 border border-zinc-800/50 rounded-2xl space-y-4")}>
            <div className="flex items-center justify-between">
                <span className="text-micro uppercase tracking-widest font-bold text-amber-400/80">Apalancamiento</span>
                <span className={cn("font-mono font-black tabular-nums leading-none", compact ? "text-base" : "text-lg", leverage > 1 ? 'text-amber-400' : 'text-zinc-500')}>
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
                        Margen extra <span className="text-zinc-500 normal-case tracking-normal">(opcional)</span>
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
                        Colateral adicional al margen del nocional. Aumenta el equity y descuenta de tu liquidez sin cambiar el tamaño.
                    </p>
                </div>
            )}
        </div>
    )
}

export default function AddTransactionForm({
    initialSymbol,
    onSuccess,
    isPro = false,
    thesesCount = 0,
}: {
    initialSymbol?: string
    onSuccess?: () => void
    /** Whether the current user has an active PRO subscription */
    isPro?: boolean
    /** Number of existing investment theses (for Free tier enforcement) */
    thesesCount?: number
}) {
    const supabase = createClient()
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [portfolios, setPortfolios] = useState<Portfolio[]>([])

    const [portfolioId, setPortfolioId] = useState('')
    const [assetSymbol, setAssetSymbol] = useState(initialSymbol || '')
    const [assetType, setAssetType] = useState(() => {
        if (!initialSymbol) return 'STOCK'
        return (initialSymbol.includes('-') || initialSymbol.length > 5) ? 'CRYPTO' : 'STOCK'
    })
    const [txType, setTxType] = useState('BUY')
    const [qty, setQty] = useState('')
    const [price, setPrice] = useState('')
    const [currency, setCurrency] = useState('USD')
    const [date, setDate] = useState(new Date().toISOString().slice(0, 16))
    const [notes, setNotes] = useState('')
    const [deductFromCash, setDeductFromCash] = useState(true)
    const [isShort, setIsShort] = useState(false)

    // Single mode leverage
    const [useLeverage, setUseLeverage] = useState(false)
    const [leverage, setLeverage] = useState(1)
    const [liquidationPrice, setLiquidationPrice] = useState('')
    const [addedMargin, setAddedMargin] = useState('')

    const [thesis, setThesis] = useState<Partial<InvestmentThesis>>({})
    const [orderDrafts, setOrderDrafts] = useState<DraftOrder[]>([])
    const [maxLoading, setMaxLoading] = useState(false)
    const [priceLoading, setPriceLoading] = useState(false)
    const [upgradeOpen, setUpgradeOpen] = useState(false)

    const fetchCurrentPrice = async () => {
        if (!assetSymbol || assetType === 'FIAT') return
        setPriceLoading(true)
        try {
            const res = await fetch(`/api/market/extended?symbols=${encodeURIComponent(assetSymbol)}`)
            if (res.ok) {
                const data = await res.json()
                const quote = data[assetSymbol.toUpperCase()]
                const marketPrice = quote?.regularMarketPrice
                if (marketPrice) {
                    setPrice(String(marketPrice))
                    if (currency !== 'USD') setCurrency('USD')
                } else {
                    toast.error('No se encontró precio para este activo')
                }
            }
        } catch {
            toast.error('No se pudo obtener el precio actual')
        } finally {
            setPriceLoading(false)
        }
    }

    const fetchMaxQty = async () => {
        if (!assetSymbol) return
        setMaxLoading(true)
        try {
            const res = await fetch(`/api/portfolio/position?symbol=${encodeURIComponent(assetSymbol)}`)
            if (res.ok) {
                const { qty } = await res.json()
                if (qty > 0) setQty(String(qty))
                else toast.info('No tenés posición abierta en este activo')
            }
        } catch {
            toast.error('No se pudo obtener la posición actual')
        } finally {
            setMaxLoading(false)
        }
    }

    // Batch mode
    const [batchMode, setBatchMode] = useState(false)
    const [lots, setLots] = useState<Lot[]>([
        { id: crypto.randomUUID(), qty: '', price: '', useLeverage: false, leverage: 1, liquidationPrice: '', addedMargin: '' }
    ])
    const [expandedLot, setExpandedLot] = useState<string | null>(null)

    useEffect(() => {
        supabase.from('portfolios').select('*').then(({ data }) => {
            if (data && data.length > 0) {
                setPortfolios(data)
                const lastUsed = localStorage.getItem('pragma:lastPortfolioId')
                const defaultId = lastUsed && data.find(p => p.id === lastUsed) ? lastUsed : data[0].id
                setPortfolioId(defaultId)
            }
        })
    }, [supabase])

    useEffect(() => {
        if (txType === 'ADJUSTMENT') {
            setAssetType('FIAT')
            if (!assetSymbol) setAssetSymbol('USD')
            setPrice('1')
            setDeductFromCash(false)
        }
    }, [txType])

    const toggleBatchMode = () => {
        if (!batchMode) {
            setLots([
                { id: crypto.randomUUID(), qty: qty || '', price: price || '', useLeverage, leverage, liquidationPrice, addedMargin },
                { id: crypto.randomUUID(), qty: '', price: '', useLeverage: false, leverage: 1, liquidationPrice: '', addedMargin: '' },
            ])
            setExpandedLot(null)
        } else {
            const first = lots.find(l => l.qty || l.price)
            if (first) {
                setQty(first.qty)
                setPrice(first.price)
                setUseLeverage(first.useLeverage)
                setLeverage(first.leverage)
                setLiquidationPrice(first.liquidationPrice)
                setAddedMargin(first.addedMargin)
            }
        }
        setBatchMode(b => !b)
    }

    const updateLot = (id: string, field: keyof Lot, value: string | number | boolean) => {
        setLots(prev => prev.map(l => l.id === id ? { ...l, [field]: value } : l))
    }

    const addLot = () => {
        setLots(prev => [...prev, { id: crypto.randomUUID(), qty: '', price: '', useLeverage: false, leverage: 1, liquidationPrice: '', addedMargin: '' }])
    }

    const removeLot = (id: string) => {
        if (lots.length > 1) setLots(prev => prev.filter(l => l.id !== id))
    }

    // Margen real = (qty * price) / leverage cuando está apalancado
    const lotMargin = (l: Lot) => {
        const q = parseFloat(l.qty) || 0
        const p = parseFloat(l.price) || 0
        const lev = l.useLeverage && l.leverage > 1 ? l.leverage : 1
        return (q * p) / lev
    }

    const batchTotal = lots.reduce((acc, l) => acc + lotMargin(l), 0)

    const batchQtyTotal = lots.reduce((acc, l) => acc + (parseFloat(l.qty) || 0), 0)
    const validLotCount = lots.filter(l => l.qty && parseFloat(l.qty) > 0).length

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const baseDate = new Date(date)

        if (batchMode) {
            const validLots = lots.filter(l => l.qty && parseFloat(l.qty) > 0)
            if (validLots.length === 0) {
                toast.error("Ingresá al menos un lote válido")
                setLoading(false)
                return
            }

            const rows = validLots.map((l, i) => ({
                user_id: user.id,
                portfolio_id: portfolioId,
                asset_symbol: assetSymbol,
                asset_type: assetType,
                transaction_type: txType,
                quantity: parseFloat(l.qty),
                price_per_unit: l.price ? parseFloat(l.price) : null,
                currency: currency,
                executed_at: new Date(baseDate.getTime() + i * 1000).toISOString(),
                notes: notes || null,
                deduct_from_cash: deductFromCash,
                is_short: isShort,
                leverage: l.useLeverage && l.leverage > 1 ? l.leverage : null,
                liquidation_price: (l.useLeverage && l.leverage > 1 && l.liquidationPrice) ? parseFloat(l.liquidationPrice) : null,
            }))

            const { error } = await supabase.from('transactions').insert(rows)
            if (error) {
                toast.error("Error al registrar lotes: " + error.message)
                setLoading(false)
                return
            }

            // Filas de margen extra por lote apalancado (top-up de colateral).
            if (assetType !== 'FIAT') {
                const marginRows = validLots
                    .map((l, i) => ({ l, i }))
                    .filter(({ l }) => l.useLeverage && l.leverage > 1 && parseFloat(l.addedMargin) > 0)
                    .map(({ l, i }) => ({
                        user_id: user.id,
                        portfolio_id: portfolioId,
                        asset_symbol: assetSymbol,
                        asset_type: assetType,
                        transaction_type: 'DEPOSIT',
                        quantity: 0,
                        price_per_unit: null,
                        currency: currency,
                        margin_added: parseFloat(l.addedMargin),
                        executed_at: new Date(baseDate.getTime() + i * 1000 + 1).toISOString(),
                        notes: `Margen agregado · ${assetSymbol}`,
                        deduct_from_cash: true,
                        is_short: isShort,
                    }))
                if (marginRows.length > 0) {
                    const { error: marginErr } = await supabase.from('transactions').insert(marginRows)
                    if (marginErr) {
                        toast.warning("Lotes registrados, pero no se pudo agregar el margen extra: " + marginErr.message)
                    }
                }
            }

            toast.success(`${validLots.length} lote${validLots.length > 1 ? 's' : ''} registrado${validLots.length > 1 ? 's' : ''} exitosamente`)
            onSuccess?.()
            router.push('/dashboard/transactions')
            router.refresh()
            return
        }

        const rawData = {
            portfolio_id: portfolioId,
            asset_symbol: assetSymbol,
            asset_type: assetType,
            transaction_type: txType,
            quantity: parseFloat(qty),
            price_per_unit: price ? parseFloat(price) : undefined,
            currency: currency,
            executed_at: baseDate.toISOString(),
            notes: notes || undefined,
            deduct_from_cash: deductFromCash,
            is_short: isShort,
            leverage: useLeverage && leverage > 1 ? leverage : undefined,
            liquidation_price: (useLeverage && leverage > 1 && liquidationPrice) ? parseFloat(liquidationPrice) : undefined,
        }

        const parsed = transactionSchema.safeParse(rawData)
        if (!parsed.success) {
            const message = parsed.error.issues.map(i => i.message).join(', ')
            toast.error("Error de validación: " + message)
            setLoading(false)
            return
        }

        const validData = parsed.data

        const { data, error } = await supabase.from('transactions').insert({
            user_id: user.id,
            portfolio_id: validData.portfolio_id,
            asset_symbol: validData.asset_symbol,
            asset_type: validData.asset_type,
            transaction_type: validData.transaction_type,
            quantity: validData.quantity,
            price_per_unit: validData.price_per_unit ?? null,
            currency: validData.currency,
            executed_at: validData.executed_at,
            notes: validData.notes ?? null,
            deduct_from_cash: validData.deduct_from_cash,
            is_short: validData.is_short ?? false,
            leverage: validData.leverage ?? null,
            liquidation_price: validData.liquidation_price ?? null,
        }).select().single()

        if (error) {
            toast.error("Error al registrar: " + error.message)
            setLoading(false)
            return
        }

        // Margen extra al abrir (top-up de colateral): fila aditiva separada con
        // margin_added. No altera el tamaño de la posición; engrosa equity y
        // descuenta de la liquidez (procesado por finance.ts vía margin_added).
        const openMargin = parseFloat(addedMargin)
        if (txType === 'BUY' && assetType !== 'FIAT' && useLeverage && leverage > 1 && Number.isFinite(openMargin) && openMargin > 0) {
            const { error: marginErr } = await supabase.from('transactions').insert({
                user_id: user.id,
                portfolio_id: validData.portfolio_id,
                asset_symbol: validData.asset_symbol,
                asset_type: validData.asset_type,
                transaction_type: 'DEPOSIT',
                quantity: 0,
                price_per_unit: null,
                currency: validData.currency,
                margin_added: openMargin,
                executed_at: new Date(baseDate.getTime() + 1000).toISOString(),
                notes: `Margen agregado · ${validData.asset_symbol}`,
                deduct_from_cash: true,
                is_short: validData.is_short ?? false,
            })
            if (marginErr) {
                toast.warning("Operación registrada, pero no se pudo agregar el margen extra: " + marginErr.message)
            }
        }

        if (data && thesis.strategy) {
            const { error: thesisError } = await supabase.from('investment_theses').insert({
                transaction_id: data.id,
                strategy: thesis.strategy,
                horizon: thesis.horizon || 'MEDIUM_TERM',
                conviction: thesis.conviction || 5,
                thesis_notes: thesis.thesis_notes || '',
                price_target: thesis.price_target || null,
                stop_loss: thesis.stop_loss || null
            })

            if (thesisError) {
                console.error("Error saving thesis:", thesisError)
                toast.warning("Operación registrada, pero no se pudo guardar la tesis: " + thesisError.message)
            }
        }

        // Persistir TP/SL si el usuario los configuró (sólo apertura: BUY no-FIAT con precio)
        const canHaveOrders = txType === 'BUY' && assetType !== 'FIAT' && !!validData.price_per_unit
        if (canHaveOrders && orderDrafts.length > 0 && data) {
            const levels = draftsToLevels(orderDrafts)
            if (levels.length > 0) {
                try {
                    await createPositionOrdersAction({
                        portfolio_id: validData.portfolio_id,
                        asset_symbol: validData.asset_symbol,
                        asset_type: validData.asset_type,
                        is_short: validData.is_short ?? false,
                        entry_price: validData.price_per_unit,
                        source_transaction_id: data.id,
                        levels,
                    })
                    toast.success(`${levels.length} orden${levels.length > 1 ? 'es' : ''} TP/SL programada${levels.length > 1 ? 's' : ''}`)
                } catch (err) {
                    toast.warning('Transacción registrada, pero las órdenes TP/SL fallaron: ' + (err instanceof Error ? err.message : 'error'))
                }
            }
        }

        toast.success("Operación registrada exitosamente")
        onSuccess?.()
        router.push('/dashboard/transactions')
        router.refresh()
    }

    if (portfolios.length === 0) {
        return (
            <div className="text-center py-20 border border-dashed border-[var(--border-subtle)] rounded-2xl">
                <p className="text-[var(--text-secondary)] mb-6">Primero debes definir un portafolio de gobernanza.</p>
                <button
                    onClick={() => router.push('/dashboard/portfolios/new')}
                    className="px-6 py-2 bg-[var(--text-primary)] text-[var(--bg-primary)] font-bold rounded-full text-sm hover:opacity-90 transition-opacity"
                >
                    Configurar Portafolio
                </button>
            </div>
        )
    }

    const showPositionControls = (txType === 'BUY' || txType === 'SELL') && assetType !== 'FIAT'

    return (
        <div className="max-w-2xl mx-auto p-[var(--card-padding-lg)] bg-[var(--widget-bg)] border border-[var(--widget-border)] rounded-[var(--widget-radius)] shadow-[var(--widget-shadow)]">
            <div className="mb-8 flex items-start justify-between gap-4">
                <div>
                    <h2 className="text-xl font-bold text-white">Nueva Operación de Capital</h2>
                    <p className="text-sm text-[var(--text-secondary)]">Registrá el movimiento con precisión bimonetaria.</p>
                </div>

                {/* Batch mode toggle — solo para BUY/SELL */}
                {showPositionControls && (
                    <button
                        type="button"
                        onClick={toggleBatchMode}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition border shrink-0",
                            batchMode
                                ? "bg-violet-500/15 border-violet-500/30 text-violet-300 hover:bg-violet-500/20"
                                : "bg-zinc-800/60 border-zinc-700/50 text-zinc-400 hover:text-white hover:border-zinc-600/50"
                        )}
                    >
                        <Layers className="w-3.5 h-3.5" />
                        {batchMode ? 'Modo Único' : 'Compras Múltiples'}
                    </button>
                )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">

                {/* Portafolio + Fecha */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                        <label htmlFor="portfolio-select" className="text-micro uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Portafolio Destino</label>
                        <select
                            id="tour-full-form-portfolio"
                            className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 text-white focus:border-[var(--input-border-focus)] outline-none transition-colors"
                            value={portfolioId}
                            onChange={e => {
                                if (e.target.value === 'CREATE_NEW') {
                                    router.push('/dashboard/portfolios/new')
                                } else {
                                    setPortfolioId(e.target.value)
                                    localStorage.setItem('pragma:lastPortfolioId', e.target.value)
                                }
                            }}
                        >
                            {portfolios.map(p => <option key={p.id} value={p.id} className="bg-zinc-950 text-white">{p.name} ({p.currency})</option>)}
                            <option value="CREATE_NEW" className="bg-zinc-900 text-emerald-400 font-bold">+ Crear Nuevo Portafolio</option>
                        </select>
                    </div>
                    <div className="space-y-3">
                        <label htmlFor="date-input" className="text-micro uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Fecha de Ejecución</label>
                        <input
                            id="date-input"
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
                        <label htmlFor="category-select" className="text-micro uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Categoría</label>
                        <select
                            id="category-select"
                            className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 text-white focus:border-[var(--input-border-focus)] outline-none transition-colors"
                            value={assetType}
                            onChange={e => {
                                const next = e.target.value
                                setAssetType(next)
                                if (next !== 'FIAT' && txType === 'ADJUSTMENT') {
                                    setTxType('BUY')
                                }
                                // When switching to FIAT in BUY (convert) mode, source currency = USD
                                if (next === 'FIAT' && txType === 'BUY') {
                                    setCurrency('USD')
                                }
                            }}
                        >
                            <option value="CRYPTO" className="bg-zinc-950 text-white">Criptoactivos</option>
                            <option value="STOCK" className="bg-zinc-950 text-white">Acciones / ETFs</option>
                            <option value="FUND" className="bg-zinc-950 text-white">Fondos de Inversión</option>
                            <option value="BOND" className="bg-zinc-950 text-white cursor-pointer hover:bg-zinc-800">Bonos</option>
                            <option value="FIAT" className="bg-zinc-950 text-white">Divisas / Liquidez</option>
                        </select>
                    </div>
                    <div id="tour-full-form-asset" className="space-y-3 md:col-span-2">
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
                                    // BUY = convert: keep currency as the source (USD), not the asset being received
                                    if (txType !== 'BUY') setCurrency(e.target.value)
                                }}
                            >
                                <option value="" disabled className="bg-zinc-950 text-white">Seleccionar Moneda</option>
                                {FIAT_CURRENCIES.map(c => <option key={c} value={c} className="bg-zinc-950 text-white">{c}</option>)}
                            </select>
                        ) : (
                            <div className="flex gap-3">
                                <div className="flex-shrink-0 pt-1">
                                    <AssetLogo symbol={assetSymbol} type={assetType as 'STOCK' | 'CRYPTO'} className="w-10 h-10 rounded-xl" />
                                </div>
                                <div className="flex-1">
                                    <SmartSearch
                                        onSelect={(asset) => {
                                            setAssetSymbol(asset.symbol)
                                            if (assetType !== 'CRYPTO') {
                                                setAssetType(asset.type)
                                            }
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
                        <label htmlFor="tx-type-select" className="text-micro uppercase tracking-[0.2em] font-bold text-blue-400">Tipo Operación</label>
                        <select
                            id="tx-type-select"
                            className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 text-white focus:border-[var(--input-border-focus)] outline-none transition-colors"
                            value={txType}
                            onChange={e => {
                                const next = e.target.value
                                setTxType(next)
                                if (assetType === 'FIAT') {
                                    // BUY = convert mode: currency is the SOURCE (USD by default)
                                    // Other types: currency matches the asset symbol
                                    if (next === 'BUY') setCurrency('USD')
                                    else if (assetSymbol) setCurrency(assetSymbol)
                                }
                            }}
                        >
                            <option value="BUY" className="bg-zinc-950 text-white">Comprar</option>
                            <option value="SELL" className="bg-zinc-950 text-white">Vender</option>
                            <option value="DEPOSIT" className="bg-zinc-950 text-white">Depósito</option>
                            <option value="WITHDRAWAL" className="bg-zinc-950 text-white">Retiro</option>
                            {assetType !== 'FIAT' && <option value="DIVIDEND" className="bg-zinc-950 text-white">Dividendo</option>}
                            <option value="ADJUSTMENT" className="bg-zinc-950 text-white">Ajuste de Saldo (Histórico)</option>
                        </select>
                    </div>

                    {/* Cantidad + Precio — solo en modo único */}
                    {!batchMode && (
                        <>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <label htmlFor="qty-input" className="text-micro uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Cantidad</label>
                                    {(txType === 'SELL' || txType === 'WITHDRAWAL') && assetSymbol && assetType !== 'FIAT' && (
                                        <button
                                            type="button"
                                            onClick={fetchMaxQty}
                                            disabled={maxLoading}
                                            className="flex items-center gap-1 px-2 py-0.5 rounded-md text-micro font-bold text-emerald-400 border border-emerald-500/25 bg-emerald-500/8 hover:bg-emerald-500/15 hover:border-emerald-500/40 transition disabled:opacity-50"
                                        >
                                            <ChevronsUp className="w-3 h-3" />
                                            MAX
                                        </button>
                                    )}
                                </div>
                                <input
                                    id="qty-input"
                                    type="number" step="any" placeholder="0.00"
                                    className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 text-white font-mono tabular-nums outline-none focus:border-white/20 transition"
                                    value={qty}
                                    onChange={e => setQty(e.target.value)}
                                    required={!batchMode}
                                />
                            </div>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <label htmlFor="price-input" className="text-micro uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Precio de Ejecución</label>
                                    {assetSymbol && assetType !== 'FIAT' && (
                                        <button
                                            type="button"
                                            onClick={fetchCurrentPrice}
                                            disabled={priceLoading}
                                            className="flex items-center gap-1 px-2 py-0.5 rounded-md text-micro font-bold text-emerald-400 border border-emerald-500/25 bg-emerald-500/8 hover:bg-emerald-500/15 hover:border-emerald-500/40 transition disabled:opacity-50"
                                        >
                                            <ArrowDownToLine className="w-3 h-3" />
                                            Actual
                                        </button>
                                    )}
                                </div>
                                <div className="relative">
                                    <input
                                        id="price-input"
                                        type="number" step="any" placeholder="0.00"
                                        className={`w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 pr-16 text-white font-mono tabular-nums outline-none focus:border-white/20 transition ${assetType === 'FIAT' ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        value={price}
                                        onChange={e => setPrice(e.target.value)}
                                        disabled={assetType === 'FIAT'}
                                    />
                                    <select
                                        aria-label="Moneda de ejecución"
                                        className={`absolute right-2 top-2 bottom-2 bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-lg px-2 text-micro font-bold text-zinc-400 ${assetType === 'FIAT' && txType !== 'BUY' ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        value={currency}
                                        onChange={e => setCurrency(e.target.value)}
                                        disabled={assetType === 'FIAT' && txType !== 'BUY'}
                                    >
                                        <option value={currency} className="bg-zinc-950 text-white">{currency}</option>
                                        {assetType === 'FIAT' && txType === 'BUY' ? (
                                            // Convert mode: choose SOURCE currency to deduct from
                                            <>
                                                <option value="USD" className="bg-zinc-950 text-white">USD</option>
                                                <option value="USDT" className="bg-zinc-950 text-white">USDT</option>
                                                <option value="USDC" className="bg-zinc-950 text-white">USDC</option>
                                                <option value="DAI" className="bg-zinc-950 text-white">DAI</option>
                                                <option value="EUR" className="bg-zinc-950 text-white">EUR</option>
                                                <option value="ARS" className="bg-zinc-950 text-white">ARS</option>
                                            </>
                                        ) : assetType !== 'FIAT' ? (
                                            <>
                                                <option value="USD" className="bg-zinc-950 text-white">USD</option>
                                                <option value="USDT" className="bg-zinc-950 text-white">USDT</option>
                                                <option value="USDC" className="bg-zinc-950 text-white">USDC</option>
                                                <option value="DAI" className="bg-zinc-950 text-white">DAI</option>
                                                <option value="EUR" className="bg-zinc-950 text-white">EUR</option>
                                                <option value="ARS" className="bg-zinc-950 text-white">ARS</option>
                                            </>
                                        ) : null}
                                    </select>
                                </div>
                            </div>
                        </>
                    )}

                    {/* Batch mode — moneda sola en la primera fila */}
                    {batchMode && (
                        <div className="space-y-3">
                            <label className="text-micro uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Moneda</label>
                            <select
                                aria-label="Moneda de ejecución"
                                className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 text-white focus:border-[var(--input-border-focus)] outline-none transition-colors text-sm font-bold"
                                value={currency}
                                onChange={e => setCurrency(e.target.value)}
                            >
                                <option value="USD" className="bg-zinc-950 text-white">USD</option>
                                <option value="USDT" className="bg-zinc-950 text-white">USDT</option>
                                <option value="USDC" className="bg-zinc-950 text-white">USDC</option>
                                <option value="DAI" className="bg-zinc-950 text-white">DAI</option>
                                <option value="EUR" className="bg-zinc-950 text-white">EUR</option>
                                <option value="ARS" className="bg-zinc-950 text-white">ARS</option>
                            </select>
                        </div>
                    )}

                    {/* Long/Short */}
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

                                {/* Leverage toggle — solo modo único */}
                                {!batchMode && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setUseLeverage(u => !u)
                                            if (!useLeverage) setLeverage(2)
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
                                )}
                            </div>

                            {/* WARNING SHORT */}
                            {isShort && (
                                <div className="flex gap-3 p-4 rounded-2xl bg-red-500/[0.08] border border-red-500/25 animate-in fade-in slide-in-from-top-1 duration-200">
                                    <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                                    <div className="space-y-1">
                                        <p className="text-micro font-black text-red-300 uppercase tracking-widest">Posición Corta Activa</p>
                                        <p className="text-micro text-zinc-400 leading-relaxed">
                                            La cantidad se registrará como <strong className="text-red-300">negativa</strong> en el portafolio.
                                            Usá <strong>BUY</strong> para <em>abrir</em> un short, <strong>SELL</strong> para <em>cerrarlo</em> (cubrir).
                                            Si solo querés comprar con apalancamiento, seleccioná <strong className="text-emerald-400">Long</strong>.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Leverage panel — modo único */}
                    {showPositionControls && !batchMode && useLeverage && (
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

                {/* ===== BATCH MODE UI ===== */}
                {batchMode && (
                    <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        {/* Header */}
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="text-micro uppercase tracking-[0.2em] font-bold text-violet-400">Lotes de Compra</span>
                                <span className="px-1.5 py-0.5 bg-violet-500/15 text-violet-300 text-micro font-bold rounded-md">{validLotCount} válido{validLotCount !== 1 ? 's' : ''}</span>
                            </div>
                            {batchTotal > 0 && (
                                <div className="text-right">
                                    <p className="text-micro text-zinc-500 font-mono">Total invertido</p>
                                    <p className="text-sm font-mono font-bold text-white tabular-nums">
                                        ${batchTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-zinc-500">{currency}</span>
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Lotes */}
                        <div className="space-y-2">
                            {lots.map((lot, idx) => {
                                const lotTotal = lotMargin(lot)
                                const isExpanded = expandedLot === lot.id

                                return (
                                    <div
                                        key={lot.id}
                                        className={cn(
                                            "rounded-2xl border transition duration-200",
                                            lot.useLeverage
                                                ? "border-amber-500/20 bg-amber-500/5"
                                                : "border-zinc-800/60 bg-zinc-900/30"
                                        )}
                                    >
                                        {/* Fila principal del lote */}
                                        <div className="flex items-center gap-2 p-3">
                                            <span className="w-5 text-center text-micro font-black text-zinc-500 select-none">{idx + 1}</span>

                                            {/* Cantidad */}
                                            <div className="flex-1 min-w-0">
                                                <input
                                                    type="number"
                                                    step="any"
                                                    placeholder="Cantidad"
                                                    className="w-full bg-zinc-950/60 border border-zinc-800/50 rounded-xl p-2.5 text-white text-sm font-mono tabular-nums outline-none focus:border-zinc-600/50 transition-colors placeholder:text-zinc-500"
                                                    value={lot.qty}
                                                    onChange={e => updateLot(lot.id, 'qty', e.target.value)}
                                                />
                                            </div>

                                            {/* Precio */}
                                            <div className="flex-1 min-w-0">
                                                <div className="relative">
                                                    <input
                                                        type="number"
                                                        step="any"
                                                        placeholder="Precio"
                                                        className="w-full bg-zinc-950/60 border border-zinc-800/50 rounded-xl p-2.5 pr-12 text-white text-sm font-mono tabular-nums outline-none focus:border-zinc-600/50 transition-colors placeholder:text-zinc-500"
                                                        value={lot.price}
                                                        onChange={e => updateLot(lot.id, 'price', e.target.value)}
                                                    />
                                                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-micro font-bold text-zinc-500 pointer-events-none">{currency}</span>
                                                </div>
                                            </div>

                                            {/* Margen real del lote */}
                                            {lotTotal > 0 && (
                                                <span className="text-micro font-mono tabular-nums hidden sm:block whitespace-nowrap text-zinc-400" title={lot.useLeverage && lot.leverage > 1 ? `Nocional: $${((parseFloat(lot.qty)||0)*(parseFloat(lot.price)||0)).toLocaleString('en-US',{maximumFractionDigits:0})}` : undefined}>
                                                    {lot.useLeverage && lot.leverage > 1
                                                        ? <span className="text-amber-400/80">≈${lotTotal.toLocaleString('en-US', { maximumFractionDigits: 0 })}</span>
                                                        : `=$${lotTotal.toLocaleString('en-US', { maximumFractionDigits: 0 })}`
                                                    }
                                                </span>
                                            )}

                                            {/* Toggle apalancamiento del lote */}
                                            <button
                                                type="button"
                                                title="Apalancamiento"
                                                onClick={() => {
                                                    const nextUseLev = !lot.useLeverage
                                                    updateLot(lot.id, 'useLeverage', nextUseLev)
                                                    if (nextUseLev) {
                                                        updateLot(lot.id, 'leverage', 2)
                                                        setExpandedLot(lot.id)
                                                    } else {
                                                        updateLot(lot.id, 'leverage', 1)
                                                        if (expandedLot === lot.id) setExpandedLot(null)
                                                    }
                                                }}
                                                className={cn(
                                                    "p-2 rounded-xl border text-xs transition",
                                                    lot.useLeverage
                                                        ? "bg-amber-500/15 border-amber-500/30 text-amber-400"
                                                        : "bg-zinc-800/40 border-zinc-700/40 text-zinc-500 hover:text-zinc-400"
                                                )}
                                            >
                                                <span className="font-mono text-[11px] font-semibold leading-none px-0.5 tabular-nums">
                                                    {lot.useLeverage ? `${lot.leverage}x` : '1x'}
                                                </span>
                                            </button>

                                            {/* Expand leverage */}
                                            {lot.useLeverage && (
                                                <button aria-label="Mostrar u ocultar detalle del lote"
                                                    type="button"
                                                    onClick={() => setExpandedLot(isExpanded ? null : lot.id)}
                                                    className="p-2 rounded-xl text-amber-500/60 hover:text-amber-400 transition-colors"
                                                >
                                                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                                                </button>
                                            )}

                                            {/* Leverage badge */}
                                            {lot.useLeverage && lot.leverage > 1 && !isExpanded && (
                                                <span className="text-micro font-mono font-black text-amber-400 tabular-nums">{lot.leverage}x</span>
                                            )}

                                            {/* Eliminar lote */}
                                            <button aria-label="Quitar lote"
                                                type="button"
                                                onClick={() => removeLot(lot.id)}
                                                disabled={lots.length <= 1}
                                                className="p-2 rounded-xl text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition disabled:opacity-30 disabled:cursor-not-allowed"
                                            >
                                                <X className="w-3.5 h-3.5" />
                                            </button>
                                        </div>

                                        {/* Panel de leverage expandido */}
                                        {lot.useLeverage && isExpanded && (
                                            <div className="px-3 pb-3 animate-in fade-in slide-in-from-top-1 duration-200">
                                                <LeverageSection
                                                    compact
                                                    leverage={lot.leverage}
                                                    liquidationPrice={lot.liquidationPrice}
                                                    addedMargin={lot.addedMargin}
                                                    onLeverageChange={v => updateLot(lot.id, 'leverage', v)}
                                                    onLiquidationChange={v => updateLot(lot.id, 'liquidationPrice', v)}
                                                    onAddedMarginChange={v => updateLot(lot.id, 'addedMargin', v)}
                                                />
                                            </div>
                                        )}
                                    </div>
                                )
                            })}
                        </div>

                        {/* Agregar lote */}
                        <button
                            type="button"
                            onClick={addLot}
                            className="w-full py-2.5 border border-dashed border-zinc-700/50 rounded-2xl text-xs font-bold text-zinc-500 hover:text-zinc-300 hover:border-zinc-600/50 hover:bg-zinc-900/20 transition flex items-center justify-center gap-2"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            Agregar Lote
                        </button>

                        {/* Resumen batch */}
                        {validLotCount > 0 && (
                            <div className="p-4 rounded-2xl bg-violet-500/5 border border-violet-500/10 grid grid-cols-3 gap-4 text-center">
                                <div>
                                    <p className="text-micro uppercase tracking-widest text-zinc-500 font-bold mb-1">Lotes</p>
                                    <p className="text-base font-black text-violet-300 tabular-nums">{validLotCount}</p>
                                </div>
                                <div>
                                    <p className="text-micro uppercase tracking-widest text-zinc-500 font-bold mb-1">Qty Total</p>
                                    <p className="text-base font-black text-white font-mono tabular-nums">
                                        {batchQtyTotal.toLocaleString('en-US', { maximumFractionDigits: 6 })}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-micro uppercase tracking-widest text-zinc-500 font-bold mb-1">Precio Prom.</p>
                                    <p className="text-base font-black text-white font-mono tabular-nums">
                                        ${batchQtyTotal > 0 ? (batchTotal / batchQtyTotal).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 }) : '—'}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Descontar de liquidez */}
                {(txType === 'BUY' || txType === 'ADJUSTMENT' || (txType === 'DEPOSIT' && assetType === 'FIAT')) && (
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
                                            ? 'Registrar como liquidez disponible'
                                            : (assetType === 'FIAT' && currency !== assetSymbol)
                                            ? `Convertir ${currency} → ${assetSymbol}`
                                            : 'Descontar de la liquidez'}
                                    </span>
                                    <Info className="w-3.5 h-3.5 text-zinc-500" />
                                </div>
                                <p className="text-xs text-zinc-500 leading-relaxed">
                                    {txType === 'ADJUSTMENT'
                                        ? 'Si se activa, el ajuste se sumará como efectivo disponible en tu billetera. Si no, solo afectará el ROI histórico.'
                                        : txType === 'DEPOSIT'
                                        ? 'El depósito se sumará al saldo de liquidez del portafolio seleccionado.'
                                        : (assetType === 'FIAT' && currency !== assetSymbol)
                                        ? `Se descontarán ${qty ? parseFloat(qty).toFixed(2) : '—'} ${currency} de tu saldo para recibir ${qty ? parseFloat(qty).toFixed(2) : '—'} ${assetSymbol}.`
                                        : 'Usa el saldo disponible en tu cuenta para financiar esta compra.'}
                                </p>
                            </div>
                        </div>

                        {(txType === 'BUY' || (txType === 'DEPOSIT' && assetType === 'FIAT')) && deductFromCash && !batchMode && qty && price && (
                            <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                                {useLeverage && leverage > 1 ? (
                                    <>
                                        <div className="flex justify-between items-center">
                                            <span className="text-micro uppercase tracking-widest text-zinc-500 font-bold">Margen Requerido</span>
                                            <span className="text-sm font-mono font-bold text-amber-300">
                                                ${(parseFloat(qty) * parseFloat(price) / leverage).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currency}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-micro uppercase tracking-widest text-zinc-500 font-bold">Nocional ({leverage}x)</span>
                                            <span className="text-xs font-mono text-zinc-500">
                                                ${(parseFloat(qty) * parseFloat(price)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currency}
                                            </span>
                                        </div>
                                    </>
                                ) : (
                                    <div className="flex justify-between items-center">
                                        <span className="text-micro uppercase tracking-widest text-zinc-500 font-bold">Costo Estimado</span>
                                        <span className="text-sm font-mono font-bold text-white">
                                            ${(parseFloat(qty) * parseFloat(price)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currency}
                                        </span>
                                    </div>
                                )}
                            </div>
                        )}

                        {txType === 'BUY' && deductFromCash && batchMode && batchTotal > 0 && (
                            <div className="p-4 rounded-xl bg-black/40 border border-white/5 animate-in fade-in slide-in-from-top-2 duration-300">
                                <div className="flex justify-between items-center">
                                    <span className="text-micro uppercase tracking-widest text-zinc-500 font-bold">Costo Total Estimado</span>
                                    <span className="text-sm font-mono font-bold text-white">
                                        ${batchTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currency}
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* TP/SL — sólo apertura (BUY no-FIAT) en modo único */}
                {!batchMode && txType === 'BUY' && assetType !== 'FIAT' && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <OrderBuilder
                            drafts={orderDrafts}
                            onChange={setOrderDrafts}
                            isShort={isShort}
                            entryPrice={parseFloat(price) || 0}
                            title="Órdenes Condicionales (TP / SL)"
                            subtitle={`Se ejecutan automáticamente cuando el precio cruza el nivel definido. Soporta múltiples take-profits escalonados. ${isShort ? 'En short, los niveles van invertidos respecto a long.' : ''}`}
                        />
                    </div>
                )}

                {/* Thesis — solo modo único */}
                {!batchMode && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100">
                        <ThesisInput
                            value={thesis}
                            onChange={setThesis}
                            isPro={isPro}
                            thesesCount={thesesCount}
                            onUpgradeClick={() => setUpgradeOpen(true)}
                        />
                    </div>
                )}

                <button
                    id="tour-full-form-submit"
                    type="submit"
                    disabled={loading}
                    className="w-full py-5 bg-white text-black font-extrabold uppercase tracking-[0.3em] text-xs hover:bg-zinc-200 active:scale-[0.98] transition rounded-2xl shadow-[var(--widget-shadow-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                >
                    {loading
                        ? 'Confirmando en el Ledger…'
                        : batchMode
                            ? `Ejecutar ${validLotCount} Lote${validLotCount !== 1 ? 's' : ''}`
                            : 'Ejecutar Transacción'
                    }
                </button>

            </form>

            {/* PRO Upgrade Modal — triggered by locked thesis button */}
            <UpgradeModal open={upgradeOpen} onOpenChange={setUpgradeOpen} />
        </div>
    )
}
