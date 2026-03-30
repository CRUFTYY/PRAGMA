'use client'

import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { Database } from '@/lib/database.types'
import { SmartSearch, type MarketAsset } from './smart-search'
import { toast } from 'sonner'

type Portfolio = Database['public']['Tables']['portfolios']['Row']
type Transaction = Database['public']['Tables']['transactions']['Row']

const FIAT_CURRENCIES = [
    'USD', 'USDT', 'USDC', 'DAI', 'ARS', 'EUR', 'BRL', 'PEN', 'CLP', 'UYU', 'MXN', 'COP', 'GBP', 'CHF', 'JPY', 'CNY'
]

interface EditTransactionFormProps {
    transaction: Transaction;
    isOpen: boolean;
    onClose: () => void;
}

export function EditTransactionForm({ transaction, isOpen, onClose }: EditTransactionFormProps) {
    const supabase = createClient()
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [portfolios, setPortfolios] = useState<Portfolio[]>([])

    const [portfolioId, setPortfolioId] = useState(transaction.portfolio_id)
    const [assetSymbol, setAssetSymbol] = useState(transaction.asset_symbol)
    const [assetType, setAssetType] = useState(transaction.asset_type as 'CRYPTO' | 'STOCK' | 'FIAT')
    const [txType, setTxType] = useState(transaction.transaction_type as 'BUY' | 'SELL' | 'DIVIDEND' | 'DEPOSIT' | 'WITHDRAWAL')
    const [qty, setQty] = useState(transaction.quantity.toString())
    const [price, setPrice] = useState(transaction.price_per_unit?.toString() || '')
    const [currency, setCurrency] = useState(transaction.currency || 'USD')
    const [date, setDate] = useState(new Date(transaction.executed_at).toISOString().slice(0, 16))
    const [notes, setNotes] = useState(transaction.notes || '')

    if (!isOpen) return null;

    useEffect(() => {
        supabase.from('portfolios').select('*').then(({ data }) => {
            if (data && data.length > 0) {
                setPortfolios(data)
            }
        })
    }, [supabase])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        const { error } = await supabase
            .from('transactions')
            .update({
                portfolio_id: portfolioId,
                asset_symbol: assetSymbol.toUpperCase(),
                asset_type: assetType as 'CRYPTO' | 'STOCK' | 'FIAT',
                transaction_type: txType as 'BUY' | 'SELL' | 'DIVIDEND' | 'DEPOSIT' | 'WITHDRAWAL',
                quantity: parseFloat(qty),
                price_per_unit: price ? parseFloat(price) : null,
                currency,
                executed_at: new Date(date).toISOString(),
                notes: notes || null,
            })
            .eq('id', transaction.id)

        if (error) {
            toast.error("Error al actualizar: " + error.message)
            setLoading(false)
        } else {
            toast.success("Operación actualizada")
            router.refresh()
            onClose()
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-[var(--space-4)] bg-black/60 overflow-y-auto pt-20 pb-20 backdrop-blur-sm">
            <div className="w-full max-w-2xl p-[var(--card-padding-lg)] bg-[var(--widget-bg)] border border-[var(--widget-border)] rounded-[var(--widget-radius)] shadow-[var(--shadow-2xl)] animate-in fade-in zoom-in-95 duration-200 my-auto">
                <div className="mb-[var(--space-8)]">
                    <h2 className="text-xl font-bold text-white">Editar Operación</h2>
                    <p className="text-sm text-[var(--text-secondary)]">Modifica los detalles del registro de capital.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                            <label htmlFor="edit-portfolio-select" className="text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Portafolio Destino</label>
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
                            <label htmlFor="edit-date-input" className="text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Fecha de Ejecución</label>
                            <input
                                id="edit-date-input"
                                type="datetime-local"
                                className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 text-white focus:border-[var(--input-border-focus)] outline-none transition-colors"
                                value={date}
                                onChange={e => setDate(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-3">
                            <label htmlFor="edit-category-select" className="text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Categoría</label>
                            <select
                                id="edit-category-select"
                                className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 text-white focus:border-[var(--input-border-focus)] outline-none transition-colors"
                                value={assetType}
                                onChange={e => setAssetType(e.target.value as 'CRYPTO' | 'STOCK' | 'FIAT')}
                            >
                                <option value="CRYPTO" className="bg-zinc-950 text-white">Criptoactivos</option>
                                <option value="STOCK" className="bg-zinc-950 text-white">Acciones / ETFs</option>
                                <option value="FIAT" className="bg-zinc-950 text-white">Divisas / Liquidez</option>
                            </select>
                        </div>
                        <div className="space-y-3 md:col-span-2">
                            <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Activo {assetType === 'FIAT' ? '(Moneda)' : '(Buscador Inteligente)'}</label>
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
                                <SmartSearch
                                    onSelect={(asset) => {
                                        setAssetSymbol(asset.symbol)
                                        if (assetType !== 'CRYPTO') {
                                            setAssetType(asset.type as 'CRYPTO' | 'STOCK' | 'FIAT')
                                        }
                                    }}
                                    defaultValue={assetSymbol}
                                    filterType={assetType}
                                />
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 border border-zinc-800/50 rounded-2xl bg-[var(--widget-header-bg)] border border-[var(--widget-border)]">
                        <div className="space-y-3">
                            <label htmlFor="edit-tx-type" className="text-[10px] uppercase tracking-[0.2em] font-bold text-blue-400">Tipo Operación</label>
                            <select
                                id="edit-tx-type"
                                className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 text-white focus:border-blue-400/50 outline-none transition-colors"
                                value={txType}
                                onChange={e => setTxType(e.target.value as 'BUY' | 'SELL' | 'DIVIDEND' | 'DEPOSIT' | 'WITHDRAWAL')}
                            >
                                <option value="BUY" className="bg-zinc-950 text-white">Comprar</option>
                                <option value="SELL" className="bg-zinc-950 text-white">Vender</option>
                                <option value="DEPOSIT" className="bg-zinc-950 text-white">Depósito</option>
                                <option value="WITHDRAWAL" className="bg-zinc-950 text-white">Retiro</option>
                                <option value="DIVIDEND" className="bg-zinc-950 text-white">Dividendo</option>
                            </select>
                        </div>
                        <div className="space-y-3">
                            <label htmlFor="edit-qty-input" className="text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Cantidad</label>
                            <input
                                id="edit-qty-input"
                                type="number" step="any" placeholder="0.00"
                                className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 text-white font-mono tabular-nums outline-none focus:border-white/20 transition-all"
                                value={qty}
                                onChange={e => setQty(e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-3">
                            <label htmlFor="edit-price-input" className="text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Precio de Ejecución</label>
                            <div className="relative">
                                <input
                                    id="edit-price-input"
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
                    </div>

                    <div className="space-y-3">
                        <label htmlFor="edit-notes-area" className="text-[10px] uppercase tracking-[0.2em] font-bold text-green-400 flex items-center gap-2">
                            Tesis de Inversión <span className="text-[8px] bg-zinc-800 text-zinc-400 px-1.5 rounded">AI CONTEXT</span>
                        </label>
                        <textarea
                            id="edit-notes-area"
                            className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-[var(--space-4)] text-green-400 font-mono text-sm focus:border-green-500/50 outline-none transition-colors h-24 resize-none placeholder-[var(--text-muted)]"
                            placeholder="Documenta tu racional..."
                            value={notes}
                            onChange={e => setNotes(e.target.value)}
                        />
                    </div>

                    <div className="flex gap-[var(--space-4)]">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-[var(--space-4)] bg-[var(--btn-bg-default)] border border-[var(--btn-border-default)] text-[var(--text-secondary)] font-bold uppercase tracking-[0.3em] text-xs hover:bg-[var(--btn-bg-hover)] transition-all rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--btn-focus-ring)]"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-[2] py-[var(--space-4)] bg-[var(--text-primary)] text-[var(--bg-primary)] font-extrabold uppercase tracking-[0.3em] text-xs hover:opacity-90 active:scale-[0.98] transition-all rounded-2xl shadow-[var(--widget-shadow-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--btn-focus-ring)]"
                        >
                            {loading ? 'Actualizando...' : 'Guardar Cambios'}
                        </button>
                    </div>
                </form>
            </div>
        </div >
    )
}
