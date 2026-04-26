'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { SmartSearch, type MarketAsset } from './smart-search'
import { AssetLogo } from '@/components/ui/asset-logo'
import { toast } from 'sonner'
import { ArrowRight, ChevronsUp, AlertTriangle, ArrowLeftRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { transferAsset } from '@/app/dashboard/transactions/transfer/actions'
import { Database } from '@/lib/database.types'

type Portfolio = Database['public']['Tables']['portfolios']['Row']

export default function TransferForm({ onSuccess }: { onSuccess?: () => void }) {
    const supabase = createClient()
    const router = useRouter()

    const [portfolios, setPortfolios] = useState<Portfolio[]>([])
    const [fromId, setFromId] = useState('')
    const [toId, setToId] = useState('')
    const [asset, setAsset] = useState<MarketAsset | null>(null)
    const [qty, setQty] = useState('')
    const [date, setDate] = useState(new Date().toISOString().slice(0, 16))
    const [notes, setNotes] = useState('')
    const [available, setAvailable] = useState<number | null>(null)
    const [maxLoading, setMaxLoading] = useState(false)
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        supabase.from('portfolios').select('*').then(({ data }) => {
            if (data && data.length > 0) {
                setPortfolios(data)
                setFromId(data[0].id)
                setToId(data.length > 1 ? data[1].id : '')
            }
        })
    }, [supabase])

    // Fetch available balance when asset + source portfolio changes
    useEffect(() => {
        if (!asset || !fromId) { setAvailable(null); return }
        setAvailable(null)
        fetch(`/api/portfolio/position?portfolioId=${fromId}&symbol=${encodeURIComponent(asset.symbol)}`)
            .then(r => r.json())
            .then(({ qty }) => setAvailable(typeof qty === 'number' ? qty : null))
            .catch(() => setAvailable(null))
    }, [asset, fromId])

    const handleMax = async () => {
        if (available === null || !asset || !fromId) return
        setMaxLoading(true)
        try {
            const res = await fetch(`/api/portfolio/position?portfolioId=${fromId}&symbol=${encodeURIComponent(asset.symbol)}`)
            const { qty: q } = await res.json()
            if (q > 0) setQty(String(q))
            else toast.info('No tenés posición en este activo en este portafolio')
        } finally {
            setMaxLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!asset) { toast.error('Seleccioná un activo'); return }
        if (!toId) { toast.error('Seleccioná un portafolio destino'); return }
        if (fromId === toId) { toast.error('Origen y destino no pueden ser el mismo'); return }

        const qtyNum = parseFloat(qty)
        if (!qtyNum || qtyNum <= 0) { toast.error('Ingresá una cantidad válida'); return }
        if (available !== null && qtyNum > available) {
            toast.error(`Superás el saldo disponible (${available.toLocaleString('en-US', { maximumFractionDigits: 8 })} ${asset.symbol})`)
            return
        }

        setLoading(true)
        const result = await transferAsset({
            fromPortfolioId: fromId,
            toPortfolioId: toId,
            assetSymbol: asset.symbol,
            assetType: asset.type,
            quantity: qtyNum,
            currency: 'USD',
            executedAt: new Date(date).toISOString(),
            notes: notes || undefined,
        })
        setLoading(false)

        if (!result.success) {
            toast.error(result.error)
            return
        }

        toast.success('Transferencia registrada')
        onSuccess?.()
        router.push('/dashboard/transactions')
        router.refresh()
    }

    const fromPortfolio = portfolios.find(p => p.id === fromId)
    const toPortfolio = portfolios.find(p => p.id === toId)
    const qtyNum = parseFloat(qty) || 0
    const overMax = available !== null && qtyNum > available

    if (portfolios.length < 2) {
        return (
            <div className="text-center py-20 border border-dashed border-[var(--border-subtle)] rounded-2xl">
                <ArrowLeftRight className="w-8 h-8 text-zinc-600 mx-auto mb-4" />
                <p className="text-[var(--text-secondary)] mb-2 font-bold">Necesitás al menos dos portafolios para transferir.</p>
                <p className="text-sm text-zinc-500 mb-6">Creá un segundo portafolio y volvé aquí.</p>
                <button
                    onClick={() => router.push('/dashboard/portfolios/new')}
                    className="px-6 py-2 bg-[var(--text-primary)] text-[var(--bg-primary)] font-bold rounded-full text-sm hover:opacity-90 transition-opacity"
                >
                    Crear Portafolio
                </button>
            </div>
        )
    }

    return (
        <div className="max-w-2xl mx-auto p-[var(--card-padding-lg)] bg-[var(--widget-bg)] border border-[var(--widget-border)] rounded-[var(--widget-radius)] shadow-[var(--widget-shadow)]">
            <div className="mb-8">
                <h2 className="text-xl font-bold text-white">Transferir Activo</h2>
                <p className="text-sm text-[var(--text-secondary)]">Mové activos entre tus portafolios. Solo podés transferir lo que tenés.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">

                {/* Origen → Destino */}
                <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-4">
                    <div className="space-y-3">
                        <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Origen</label>
                        <select
                            className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 text-white focus:border-[var(--input-border-focus)] outline-none transition-colors"
                            value={fromId}
                            onChange={e => {
                                setFromId(e.target.value)
                                if (e.target.value === toId) setToId('')
                            }}
                        >
                            {portfolios.map(p => (
                                <option key={p.id} value={p.id} className="bg-zinc-950">{p.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="pb-3 flex items-center justify-center">
                        <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center">
                            <ArrowRight className="w-4 h-4 text-zinc-400" />
                        </div>
                    </div>

                    <div className="space-y-3">
                        <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Destino</label>
                        <select
                            className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 text-white focus:border-[var(--input-border-focus)] outline-none transition-colors"
                            value={toId}
                            onChange={e => setToId(e.target.value)}
                        >
                            <option value="" disabled className="bg-zinc-950 text-zinc-500">— Seleccionar —</option>
                            {portfolios.filter(p => p.id !== fromId).map(p => (
                                <option key={p.id} value={p.id} className="bg-zinc-950">{p.name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Activo */}
                <div className="space-y-3">
                    <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Activo a Transferir</label>
                    <div className="flex gap-3 items-start">
                        <div className="flex-shrink-0 pt-1">
                            <AssetLogo
                                symbol={asset?.symbol ?? ''}
                                type={(asset?.type as 'STOCK' | 'CRYPTO') ?? 'STOCK'}
                                className="w-10 h-10 rounded-xl"
                            />
                        </div>
                        <div className="flex-1">
                            <SmartSearch
                                onSelect={a => setAsset(a)}
                                defaultValue={asset?.symbol ?? ''}
                                clearOnSelect={false}
                            />
                        </div>
                    </div>

                    {/* Saldo disponible en origen */}
                    {asset && fromPortfolio && (
                        <div className={cn(
                            "flex items-center justify-between px-4 py-2.5 rounded-xl border text-xs font-mono",
                            available === 0
                                ? "bg-rose-500/5 border-rose-500/20 text-rose-400"
                                : "bg-zinc-900/40 border-zinc-800/50 text-zinc-400"
                        )}>
                            <span className="text-[10px] uppercase tracking-widest font-bold text-zinc-500">
                                Disponible en {fromPortfolio.name}
                            </span>
                            <span className={cn("font-black tabular-nums", available === 0 ? "text-rose-400" : "text-white")}>
                                {available === null
                                    ? '…'
                                    : `${available.toLocaleString('en-US', { maximumFractionDigits: 8 })} ${asset.symbol.replace(/^[A-Z]+:/, '').replace(/USDT$/, '')}`
                                }
                            </span>
                        </div>
                    )}
                </div>

                {/* Cantidad + Fecha */}
                <div className="grid grid-cols-2 gap-6 p-6 border border-zinc-800/50 rounded-2xl bg-[var(--widget-header-bg)]">
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Cantidad</label>
                            {asset && available !== null && available > 0 && (
                                <button
                                    type="button"
                                    onClick={handleMax}
                                    disabled={maxLoading}
                                    className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold text-emerald-400 border border-emerald-500/25 bg-emerald-500/8 hover:bg-emerald-500/15 transition-all disabled:opacity-50"
                                >
                                    <ChevronsUp className="w-3 h-3" />
                                    MAX
                                </button>
                            )}
                        </div>
                        <input
                            type="number"
                            step="any"
                            placeholder="0.00"
                            className={cn(
                                "w-full bg-[var(--input-bg-default)] border rounded-xl p-3 text-white font-mono tabular-nums outline-none transition-all",
                                overMax
                                    ? "border-rose-500/50 focus:border-rose-500/70"
                                    : "border-[var(--input-border-default)] focus:border-white/20"
                            )}
                            value={qty}
                            onChange={e => setQty(e.target.value)}
                            required
                        />
                        {overMax && (
                            <p className="flex items-center gap-1.5 text-[11px] text-rose-400 font-bold">
                                <AlertTriangle className="w-3 h-3" />
                                Supera el saldo disponible
                            </p>
                        )}
                    </div>

                    <div className="space-y-3">
                        <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Fecha</label>
                        <input
                            type="datetime-local"
                            className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 text-white focus:border-white/20 outline-none transition-all"
                            value={date}
                            onChange={e => setDate(e.target.value)}
                        />
                    </div>
                </div>

                {/* Notas */}
                <div className="space-y-3">
                    <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Notas <span className="normal-case tracking-normal text-zinc-600">(opcional)</span></label>
                    <input
                        type="text"
                        placeholder="ej: Rebalanceo mensual"
                        className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 text-white outline-none focus:border-white/20 transition-all placeholder:text-zinc-700"
                        value={notes}
                        onChange={e => setNotes(e.target.value)}
                    />
                </div>

                {/* Resumen */}
                {asset && qtyNum > 0 && fromPortfolio && toPortfolio && !overMax && (
                    <div className="p-4 rounded-xl bg-black/40 border border-white/5 flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                        <div className="flex-1 text-center">
                            <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1">{fromPortfolio.name}</p>
                            <p className="text-sm font-black text-rose-400 font-mono">−{qtyNum.toLocaleString('en-US', { maximumFractionDigits: 8 })}</p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-zinc-600 flex-shrink-0" />
                        <div className="flex-1 text-center">
                            <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1">{toPortfolio.name}</p>
                            <p className="text-sm font-black text-emerald-400 font-mono">+{qtyNum.toLocaleString('en-US', { maximumFractionDigits: 8 })}</p>
                        </div>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading || overMax || !asset || !toId || !qty}
                    className="w-full py-5 bg-white text-black font-extrabold uppercase tracking-[0.3em] text-xs hover:bg-zinc-200 active:scale-[0.98] transition-all rounded-2xl disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    {loading ? 'Transfiriendo…' : 'Confirmar Transferencia'}
                </button>
            </form>
        </div>
    )
}
