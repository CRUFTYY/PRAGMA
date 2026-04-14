'use client'

import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { Database } from '@/lib/database.types'
import { SmartSearch, type MarketAsset } from './smart-search'
import { AssetLogo } from '@/components/ui/asset-logo'
import { ThesisInput } from './thesis-input'
import { InvestmentThesis } from '@/types/thesis'
import { transactionSchema } from '@/lib/validations/transaction'
import { toast } from 'sonner'
import { Check, Info, TrendingDown, TrendingUp, Plus, Trash2, Layers } from 'lucide-react'
import { cn } from '@/lib/utils'

type Lot = { id: string; qty: string; price: string }

type Portfolio = Database['public']['Tables']['portfolios']['Row']

const FIAT_CURRENCIES = [
    'USD', 'USDT', 'USDC', 'DAI', 'ARS', 'EUR', 'BRL', 'PEN', 'CLP', 'UYU', 'MXN', 'COP', 'GBP', 'CHF', 'JPY', 'CNY'
]

export default function AddTransactionForm({ initialSymbol, onSuccess }: { initialSymbol?: string; onSuccess?: () => void }) {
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
    const [leverage, setLeverage] = useState(1)
    const [liquidationPrice, setLiquidationPrice] = useState('')
    const [thesis, setThesis] = useState<Partial<InvestmentThesis>>({}
    )
    const [batchMode, setBatchMode] = useState(false)
    const [lots, setLots] = useState<Lot[]>([{ id: crypto.randomUUID(), qty: '', price: '' }])

    useEffect(() => {
        supabase.from('portfolios').select('*').then(({ data }) => {
            if (data && data.length > 0) {
                setPortfolios(data)
                setPortfolioId(data[0].id)
            }
        })
    }, [supabase])

    useEffect(() => {
        if (txType === 'ADJUSTMENT') {
            setAssetType('FIAT')
            if (!assetSymbol) setAssetSymbol('USD')
            setPrice('1')
            setDeductFromCash(false) // Default to ROI memory only
        }
    }, [txType])

    const toggleBatchMode = () => {
        if (!batchMode) {
            setLots([
                { id: crypto.randomUUID(), qty: qty || '', price: price || '' },
                { id: crypto.randomUUID(), qty: '', price: '' },
            ])
        } else {
            const first = lots.find(l => l.qty || l.price)
            if (first) { setQty(first.qty); setPrice(first.price) }
        }
        setBatchMode(b => !b)
    }

    const updateLot = (id: string, field: 'qty' | 'price', value: string) => {
        setLots(prev => prev.map(l => l.id === id ? { ...l, [field]: value } : l))
    }

    const addLot = () => setLots(prev => [...prev, { id: crypto.randomUUID(), qty: '', price: '' }])

    const removeLot = (id: string) => {
        if (lots.length > 1) setLots(prev => prev.filter(l => l.id !== id))
    }

    const batchTotal = lots.reduce((acc, l) => {
        const q = parseFloat(l.qty) || 0
        const p = parseFloat(l.price) || 0
        return acc + q * p
    }, 0)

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
                leverage: leverage > 1 ? leverage : null,
                liquidation_price: (leverage > 1 && liquidationPrice) ? parseFloat(liquidationPrice) : null,
            }))

            const { error } = await supabase.from('transactions').insert(rows)
            if (error) {
                toast.error("Error al registrar lotes: " + error.message)
                setLoading(false)
                return
            }

            toast.success(`${validLots.length} lotes registrados exitosamente`)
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
            leverage: leverage > 1 ? leverage : undefined,
            liquidation_price: (leverage > 1 && liquidationPrice) ? parseFloat(liquidationPrice) : undefined,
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

    return (
        <div className="max-w-2xl mx-auto p-[var(--card-padding-lg)] bg-[var(--widget-bg)] border border-[var(--widget-border)] rounded-[var(--widget-radius)] shadow-[var(--widget-shadow)]">
            <div className="mb-8">
                <h2 className="text-xl font-bold text-white">Nueva Operación de Capital</h2>
                <p className="text-sm text-[var(--text-secondary)]">Registrá el movimiento con precisión bimonetaria.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                        <label htmlFor="portfolio-select" className="text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Portafolio Destino</label>
                        <select
                            id="portfolio-select"
                            className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 text-white focus:border-[var(--input-border-focus)] outline-none transition-colors"
                            value={portfolioId}
                            onChange={e => {
                                if (e.target.value === 'CREATE_NEW') {
                                    router.push('/dashboard/portfolios/new')
                                } else {
                                    setPortfolioId(e.target.value)
                                }
                            }}
                        >
                            {portfolios.map(p => <option key={p.id} value={p.id} className="bg-zinc-950 text-white">{p.name} ({p.currency})</option>)}
                            <option value="CREATE_NEW" className="bg-zinc-900 text-emerald-400 font-bold">+ Crear Nuevo Portafolio</option>
                        </select>
                    </div>
                    <div className="space-y-3">
                        <label htmlFor="date-input" className="text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Fecha de Ejecución</label>
                        <input
                            id="date-input"
                            type="datetime-local"
                            className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 text-white focus:border-[var(--input-border-focus)] outline-none transition-colors"
                            value={date}
                            onChange={e => setDate(e.target.value)}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-3">
                        <label htmlFor="category-select" className="text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Categoría</label>
                        <select
                            id="category-select"
                            className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 text-white focus:border-[var(--input-border-focus)] outline-none transition-colors"
                            value={assetType}
                            onChange={e => setAssetType(e.target.value)}
                        >
                            <option value="CRYPTO" className="bg-zinc-950 text-white">Criptoactivos</option>
                            <option value="STOCK" className="bg-zinc-950 text-white">Acciones / ETFs</option>
                            <option value="FUND" className="bg-zinc-950 text-white">Fondos de Inversión</option>
                            <option value="BOND" className="bg-zinc-950 text-white cursor-pointer hover:bg-zinc-800">Bonos</option>
                            <option value="FIAT" className="bg-zinc-950 text-white">Divisas / Liquidez</option>
                        </select>
                    </div>
                    <div className="space-y-3 md:col-span-2">
                        <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">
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

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 border border-zinc-800/50 rounded-2xl bg-[var(--widget-header-bg)] border-[var(--widget-border)]">
                    <div className="space-y-3">
                        <label htmlFor="tx-type-select" className="text-[10px] uppercase tracking-[0.2em] font-bold text-blue-400">Tipo Operación</label>
                        <select
                            id="tx-type-select"
                            className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 text-white focus:border-[var(--input-border-focus)] outline-none transition-colors"
                            value={txType}
                            onChange={e => setTxType(e.target.value)}
                        >
                            <option value="BUY" className="bg-zinc-950 text-white">Comprar</option>
                            <option value="SELL" className="bg-zinc-950 text-white">Vender</option>
                            <option value="DEPOSIT" className="bg-zinc-950 text-white">Depósito</option>
                            <option value="WITHDRAWAL" className="bg-zinc-950 text-white">Retiro</option>
                            <option value="DIVIDEND" className="bg-zinc-950 text-white">Dividendo</option>
                            <option value="ADJUSTMENT" className="bg-zinc-950 text-white">Ajuste de Saldo (Histórico)</option>
                        </select>
                    </div>
                    <div className="space-y-3">
                        <label htmlFor="qty-input" className="text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Cantidad</label>
                        <input
                            id="qty-input"
                            type="number" step="any" placeholder="0.00"
                            className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 text-white font-mono tabular-nums outline-none focus:border-white/20 transition-all"
                            value={qty}
                            onChange={e => setQty(e.target.value)}
                            required
                        />
                    </div>
                    <div className="space-y-3">
                        <label htmlFor="price-input" className="text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Precio de Ejecución</label>
                        <div className="relative">
                            <input
                                id="price-input"
                                type="number" step="any" placeholder="0.00"
                                className={`w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 pr-16 text-white font-mono tabular-nums outline-none focus:border-white/20 transition-all ${assetType === 'FIAT' ? 'opacity-50 cursor-not-allowed' : ''}`}
                                value={price}
                                onChange={e => setPrice(e.target.value)}
                                disabled={assetType === 'FIAT'}
                            />
                            <select
                                aria-label="Moneda de ejecución"
                                className={`absolute right-2 top-2 bottom-2 bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-lg px-2 text-[10px] font-bold text-zinc-400 ${assetType === 'FIAT' ? 'opacity-50 cursor-not-allowed' : ''}`}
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

                    {/* SHORT / LONG toggle — only for BUY/SELL on non-FIAT assets */}
                    {(txType === 'BUY' || txType === 'SELL') && assetType !== 'FIAT' && (
                        <div className="md:col-span-3 mt-2">
                            <div className="flex items-center gap-3 p-4 rounded-2xl bg-zinc-900/40 border border-zinc-800/50">
                                <div className="flex rounded-xl overflow-hidden border border-zinc-700/50">
                                    <button
                                        type="button"
                                        onClick={() => setIsShort(false)}
                                        className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold transition-all ${
                                            !isShort
                                                ? 'bg-emerald-500/15 text-emerald-400 border-r border-emerald-500/20'
                                                : 'bg-zinc-900 text-zinc-500 hover:text-zinc-300 border-r border-zinc-700/50'
                                        }`}
                                    >
                                        <TrendingUp className="w-3.5 h-3.5" />
                                        Long
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setIsShort(true)}
                                        className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold transition-all ${
                                            isShort
                                                ? 'bg-rose-500/15 text-rose-400'
                                                : 'bg-zinc-900 text-zinc-500 hover:text-zinc-300'
                                        }`}
                                    >
                                        <TrendingDown className="w-3.5 h-3.5" />
                                        Short
                                    </button>
                                </div>
                                {isShort && (
                                    <p className="text-[10px] text-zinc-500 leading-relaxed">
                                        Short: vendés acciones prestadas esperando que baje el precio.
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    {/* LEVERAGE — only for BUY/SELL */}
                    {(txType === 'BUY' || txType === 'SELL') && assetType !== 'FIAT' && (
                        <div className="md:col-span-3 mt-2 p-4 rounded-2xl bg-zinc-900/40 border border-zinc-800/50 space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] uppercase tracking-widest font-bold text-zinc-400">Apalancamiento</span>
                                <span className={`text-lg font-mono font-black tabular-nums leading-none ${leverage > 1 ? 'text-amber-400' : 'text-zinc-600'}`}>
                                    {leverage}x
                                </span>
                            </div>

                            {/* Preset buttons */}
                            <div className="flex gap-1.5 flex-wrap">
                                {[1, 2, 5, 10, 25, 50, 75, 100, 125].map(v => (
                                    <button
                                        key={v}
                                        type="button"
                                        onClick={() => setLeverage(v)}
                                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                                            leverage === v
                                                ? v === 1
                                                    ? 'bg-zinc-700 text-white'
                                                    : 'bg-amber-500/25 text-amber-400 ring-1 ring-amber-500/40'
                                                : 'bg-zinc-800/60 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-700/60'
                                        }`}
                                    >
                                        {v}x
                                    </button>
                                ))}
                            </div>

                            {/* Slider fino */}
                            <div className="space-y-1">
                                <input
                                    type="range"
                                    min={1}
                                    max={125}
                                    step={1}
                                    value={leverage}
                                    onChange={e => setLeverage(Number(e.target.value))}
                                    className="w-full h-1 cursor-pointer rounded-full appearance-none bg-zinc-700 accent-amber-400"
                                    style={{
                                        background: leverage > 1
                                            ? `linear-gradient(to right, rgb(251,191,36) 0%, rgb(251,191,36) ${((leverage - 1) / 124) * 100}%, rgb(63,63,70) ${((leverage - 1) / 124) * 100}%, rgb(63,63,70) 100%)`
                                            : 'rgb(63,63,70)'
                                    }}
                                />
                                <div className="flex justify-between text-[9px] text-zinc-700 font-mono select-none">
                                    <span>1x</span><span>25x</span><span>50x</span><span>100x</span><span>125x</span>
                                </div>
                            </div>

                            {/* Liq price — solo si apalancado */}
                            {leverage > 1 && (
                                <div className="pt-3 border-t border-zinc-800/50 space-y-2">
                                    <label className="text-[10px] uppercase tracking-widest font-bold text-rose-400/70">
                                        Precio de Liquidación <span className="text-zinc-600 normal-case tracking-normal">(opcional)</span>
                                    </label>
                                    <input
                                        type="number"
                                        step="any"
                                        placeholder="0.00"
                                        className="w-full bg-zinc-950 border border-rose-500/20 rounded-xl p-2.5 text-white text-sm font-mono tabular-nums outline-none focus:border-rose-500/40 transition-colors placeholder:text-zinc-700"
                                        value={liquidationPrice}
                                        onChange={e => setLiquidationPrice(e.target.value)}
                                    />
                                </div>
                            )}
                        </div>
                    )}

                    {txType === 'ADJUSTMENT' && (
                        <div className="md:col-span-3 mt-2 p-5 rounded-2xl bg-indigo-500/5 border border-indigo-500/10 flex gap-4 animate-in fade-in slide-in-from-top-2 duration-500">
                            <div className="shrink-0 p-2 rounded-xl bg-indigo-500/10 h-fit">
                                <Info className="w-5 h-5 text-indigo-400" />
                            </div>
                            <div className="space-y-1">
                                <h4 className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Sincronización de ROI Histórico</h4>
                                <p className="text-[11px] text-zinc-400 leading-relaxed">
                                    Utilizá este ajuste para <strong>migrar tus ganancias previas</strong>. 
                                    Ingresá el monto de beneficio acumulado que ya hayas cobrado. 
                                    Esto calibrará tu ROI para que sea exacto sin distorsionar tu capital invertido inicial.
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {((txType === 'BUY' && assetType !== 'FIAT') || txType === 'ADJUSTMENT') && (
                    <div className="space-y-3">
                        <div 
                            className="group flex items-start gap-4 p-5 rounded-2xl bg-zinc-900/30 border border-zinc-800/50 hover:border-zinc-700/50 transition-all cursor-pointer"
                            onClick={() => setDeductFromCash(!deductFromCash)}
                        >
                            <div className={cn(
                                "w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all mt-0.5",
                                deductFromCash ? "bg-white border-white text-black" : "border-zinc-700 group-hover:border-zinc-600"
                            )}>
                                {deductFromCash && <Check className="w-4 h-4" />}
                            </div>
                            <div className="flex-1 space-y-1">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-bold text-white">
                                        {txType === 'ADJUSTMENT' ? 'Sumar al saldo de liquidez actual' : 'Descontar de la liquidez'}
                                    </span>
                                    <Info className="w-3.5 h-3.5 text-zinc-500" />
                                </div>
                                <p className="text-xs text-zinc-500 leading-relaxed">
                                    {txType === 'ADJUSTMENT' 
                                        ? 'Si se activa, el ajuste se sumará como efectivo disponible en tu billetera. Si no, solo afectará el ROI histórico.'
                                        : 'Usa el saldo disponible en tu cuenta para financiar esta compra.'}
                                </p>
                            </div>
                        </div>

                        {txType === 'BUY' && deductFromCash && qty && price && (
                            <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">Costo Estimado</span>
                                    <span className="text-sm font-mono font-bold text-white">
                                        ${(parseFloat(qty) * parseFloat(price)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currency}
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100">
                    <ThesisInput value={thesis} onChange={setThesis} />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-5 bg-white text-black font-extrabold uppercase tracking-[0.3em] text-xs hover:bg-zinc-200 active:scale-[0.98] transition-all rounded-2xl shadow-[var(--widget-shadow-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                >
                    {loading ? 'Confirmando en el Ledger...' : 'Ejecutar Transacción'}
                </button>

            </form>
        </div>
    )
}
