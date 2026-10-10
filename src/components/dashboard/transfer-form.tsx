'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { AssetLogo } from '@/components/ui/asset-logo'
import { toast } from 'sonner'
import { ArrowRight, ChevronsUp, AlertTriangle, ArrowLeftRight, ChevronDown, Search, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { transferAsset } from '@/app/dashboard/transactions/transfer/actions'
import { Database } from '@/lib/database.types'
import type { HeldAsset } from '@/app/api/portfolio/holdings/route'

type Portfolio = Database['public']['Tables']['portfolios']['Row']

const TYPE_LABELS: Record<string, string> = {
    STOCK: 'Acción / ETF',
    CRYPTO: 'Cripto',
    BOND: 'Bono',
    FIAT: 'Divisa',
    FUND: 'Fondo',
}

function AssetPicker({
    assets,
    selected,
    onSelect,
    loading,
}: {
    assets: HeldAsset[]
    selected: HeldAsset | null
    onSelect: (a: HeldAsset) => void
    loading: boolean
}) {
    const [open, setOpen] = useState(false)
    const [filter, setFilter] = useState('')

    const filtered = assets.filter(a =>
        a.symbol.toLowerCase().includes(filter.toLowerCase())
    )

    const close = () => { setOpen(false); setFilter('') }

    return (
        <div className="relative">
            {/* Trigger */}
            <button
                type="button"
                onClick={() => setOpen(o => !o)}
                className={cn(
                    "w-full flex items-center gap-3 p-3 rounded-xl border text-left transition",
                    open
                        ? "border-white/20 bg-[var(--input-bg-default)]"
                        : "border-[var(--input-border-default)] bg-[var(--input-bg-default)] hover:border-zinc-600/60"
                )}
            >
                {loading ? (
                    <Loader2 className="w-4 h-4 text-zinc-500 animate-spin" />
                ) : selected ? (
                    <AssetLogo
                        symbol={selected.symbol}
                        type={selected.asset_type as 'STOCK' | 'CRYPTO'}
                        className="w-7 h-7 rounded-lg flex-shrink-0"
                    />
                ) : (
                    <div className="w-7 h-7 rounded-lg bg-zinc-800 flex-shrink-0" />
                )}

                <div className="flex-1 min-w-0">
                    {selected ? (
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-white font-mono truncate">
                                {selected.symbol.replace(/^[A-Z]+:/, '')}
                            </span>
                            <span className="text-micro font-bold text-zinc-500 bg-zinc-800/60 px-1.5 py-0.5 rounded">
                                {TYPE_LABELS[selected.asset_type] ?? selected.asset_type}
                            </span>
                        </div>
                    ) : (
                        <span className="text-sm text-zinc-500">
                            {loading ? 'Cargando posiciones…' : assets.length === 0 ? 'Sin posiciones en este portafolio' : 'Seleccioná un activo'}
                        </span>
                    )}
                </div>

                <ChevronDown className={cn("w-4 h-4 text-zinc-500 transition-transform flex-shrink-0", open && "rotate-180")} />
            </button>

            {/* Dropdown */}
            {open && (
                <>
                    <div className="fixed inset-0 z-40" onClick={close} />
                    <div className="absolute left-0 right-0 top-full mt-1 z-50 bg-zinc-950 border border-[var(--widget-border)] rounded-xl shadow-2xl overflow-hidden">
                        {/* Filter input */}
                        <div className="flex items-center gap-2 px-3 py-2 border-b border-zinc-800/60">
                            <Search className="w-3.5 h-3.5 text-zinc-500 flex-shrink-0" />
                            <input
                                autoFocus
                                type="text"
                                placeholder="Filtrar…"
                                className="flex-1 bg-transparent text-sm text-white outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 placeholder:text-zinc-500"
                                value={filter}
                                onChange={e => setFilter(e.target.value)}
                                onClick={e => e.stopPropagation()}
                            />
                        </div>

                        {filtered.length === 0 ? (
                            <div className="px-4 py-6 text-center text-sm text-zinc-500">
                                {assets.length === 0 ? 'No tenés posiciones en este portafolio' : 'Sin resultados'}
                            </div>
                        ) : (
                            <ul className="max-h-56 overflow-y-auto divide-y divide-zinc-800/40 custom-scrollbar">
                                {filtered.map(a => (
                                    <li key={a.symbol}>
                                        <button
                                            type="button"
                                            onClick={() => { onSelect(a); close() }}
                                            className={cn(
                                                "w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-zinc-800/50 transition-colors",
                                                selected?.symbol === a.symbol && "bg-zinc-800/30"
                                            )}
                                        >
                                            <AssetLogo
                                                symbol={a.symbol}
                                                type={a.asset_type as 'STOCK' | 'CRYPTO'}
                                                className="w-8 h-8 rounded-lg flex-shrink-0"
                                            />
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-bold text-white font-mono">
                                                        {a.symbol.replace(/^[A-Z]+:/, '')}
                                                    </span>
                                                    <span className="text-micro font-bold text-zinc-500 bg-zinc-800/60 px-1.5 py-0.5 rounded">
                                                        {TYPE_LABELS[a.asset_type] ?? a.asset_type}
                                                    </span>
                                                </div>
                                            </div>
                                            <span className="text-xs font-mono font-bold text-zinc-300 tabular-nums text-right flex-shrink-0">
                                                {a.qty.toLocaleString('en-US', { maximumFractionDigits: 8 })}
                                            </span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}

                        <div className="px-3 py-1.5 border-t border-zinc-800/60 text-micro text-zinc-500 font-bold uppercase tracking-widest">
                            {assets.length} activo{assets.length !== 1 ? 's' : ''} con saldo positivo
                        </div>
                    </div>
                </>
            )}
        </div>
    )
}

export default function TransferForm({ onSuccess }: { onSuccess?: () => void }) {
    const supabase = createClient()
    const router = useRouter()

    const [portfolios, setPortfolios] = useState<Portfolio[]>([])
    const [fromId, setFromId] = useState('')
    const [toId, setToId] = useState('')

    const [holdings, setHoldings] = useState<HeldAsset[]>([])
    const [holdingsLoading, setHoldingsLoading] = useState(false)
    const [selectedAsset, setSelectedAsset] = useState<HeldAsset | null>(null)

    const [qty, setQty] = useState('')
    const [date, setDate] = useState(new Date().toISOString().slice(0, 16))
    const [notes, setNotes] = useState('')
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

    // Reload holdings whenever source portfolio changes
    useEffect(() => {
        if (!fromId) return
        setHoldings([])
        setSelectedAsset(null)
        setQty('')
        setHoldingsLoading(true)
        fetch(`/api/portfolio/holdings?portfolioId=${fromId}`)
            .then(r => r.json())
            .then(data => setHoldings(Array.isArray(data) ? data : []))
            .catch(() => setHoldings([]))
            .finally(() => setHoldingsLoading(false))
    }, [fromId])

    const available = selectedAsset?.qty ?? null

    const handleMax = () => {
        if (available && available > 0) setQty(String(available))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedAsset) { toast.error('Seleccioná un activo'); return }
        if (!toId) { toast.error('Seleccioná un portafolio destino'); return }
        if (fromId === toId) { toast.error('Origen y destino no pueden ser el mismo'); return }

        const qtyNum = parseFloat(qty)
        if (!qtyNum || qtyNum <= 0) { toast.error('Ingresá una cantidad válida'); return }
        if (available !== null && qtyNum > available) {
            toast.error(`Superás el saldo disponible (${available.toLocaleString('en-US', { maximumFractionDigits: 8 })} ${selectedAsset.symbol})`)
            return
        }

        setLoading(true)
        const result = await transferAsset({
            fromPortfolioId: fromId,
            toPortfolioId: toId,
            assetSymbol: selectedAsset.symbol,
            assetType: selectedAsset.asset_type,
            quantity: qtyNum,
            currency: 'USD',
            executedAt: new Date(date).toISOString(),
            notes: notes || undefined,
        })
        setLoading(false)

        if (!result.success) { toast.error(result.error); return }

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
                <ArrowLeftRight className="w-8 h-8 text-zinc-500 mx-auto mb-4" />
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
                <p className="text-sm text-[var(--text-secondary)]">Solo aparecen los activos con saldo positivo en el portafolio origen.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">

                {/* Origen → Destino */}
                <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-4">
                    <div className="space-y-3">
                        <label className="text-micro uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Origen</label>
                        <select
                            className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 text-white focus:border-[var(--input-border-focus)] outline-none transition-colors"
                            value={fromId}
                            onChange={e => { setFromId(e.target.value); if (e.target.value === toId) setToId('') }}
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
                        <label className="text-micro uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Destino</label>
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

                {/* Selector de activo */}
                <div className="space-y-3">
                    <label className="text-micro uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">
                        Activo a Transferir
                        {!holdingsLoading && holdings.length > 0 && (
                            <span className="ml-2 normal-case tracking-normal text-zinc-500">
                                ({holdings.length} disponible{holdings.length !== 1 ? 's' : ''})
                            </span>
                        )}
                    </label>
                    <AssetPicker
                        assets={holdings}
                        selected={selectedAsset}
                        onSelect={a => { setSelectedAsset(a); setQty('') }}
                        loading={holdingsLoading}
                    />
                </div>

                {/* Cantidad + Fecha */}
                <div className="grid grid-cols-2 gap-6 p-6 border border-zinc-800/50 rounded-2xl bg-[var(--widget-header-bg)]">
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <label className="text-micro uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Cantidad</label>
                            {selectedAsset && (
                                <div className="flex items-center gap-2">
                                    <span className="text-micro font-mono text-zinc-500">
                                        máx {available?.toLocaleString('en-US', { maximumFractionDigits: 8 })}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={handleMax}
                                        className="flex items-center gap-1 px-2 py-0.5 rounded-md text-micro font-bold text-emerald-400 border border-emerald-500/25 bg-emerald-500/8 hover:bg-emerald-500/15 transition"
                                    >
                                        <ChevronsUp className="w-3 h-3" />
                                        MAX
                                    </button>
                                </div>
                            )}
                        </div>
                        <input
                            type="number"
                            step="any"
                            placeholder="0.00"
                            className={cn(
                                "w-full bg-[var(--input-bg-default)] border rounded-xl p-3 text-white font-mono tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 transition",
                                overMax
                                    ? "border-red-500/50 focus:border-red-500/70"
                                    : "border-[var(--input-border-default)] focus:border-white/20"
                            )}
                            value={qty}
                            onChange={e => setQty(e.target.value)}
                            required
                        />
                        {overMax && (
                            <p className="flex items-center gap-1.5 text-micro text-red-400 font-bold">
                                <AlertTriangle className="w-3 h-3" />
                                Supera el saldo disponible
                            </p>
                        )}
                    </div>

                    <div className="space-y-3">
                        <label className="text-micro uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Fecha</label>
                        <input
                            type="datetime-local"
                            className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 text-white focus:border-white/20 outline-none transition"
                            value={date}
                            onChange={e => setDate(e.target.value)}
                        />
                    </div>
                </div>

                {/* Notas */}
                <div className="space-y-3">
                    <label className="text-micro uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">
                        Notas <span className="normal-case tracking-normal text-zinc-500">(opcional)</span>
                    </label>
                    <input
                        type="text"
                        placeholder="ej: Rebalanceo mensual"
                        className="w-full bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-xl p-3 text-white outline-none focus:border-white/20 transition placeholder:text-zinc-500"
                        value={notes}
                        onChange={e => setNotes(e.target.value)}
                    />
                </div>

                {/* Resumen */}
                {selectedAsset && qtyNum > 0 && fromPortfolio && toPortfolio && !overMax && (
                    <div className="p-4 rounded-xl bg-black/40 border border-white/5 grid grid-cols-[1fr_auto_1fr] items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                        <div className="text-center">
                            <p className="text-micro uppercase tracking-widest text-zinc-500 font-bold mb-1">{fromPortfolio.name}</p>
                            <p className="text-sm font-black text-red-400 font-mono tabular-nums">
                                −{qtyNum.toLocaleString('en-US', { maximumFractionDigits: 8 })}
                            </p>
                            <p className="text-micro text-zinc-500 font-mono mt-0.5">
                                {selectedAsset.symbol.replace(/^[A-Z]+:/, '')}
                            </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-zinc-500 flex-shrink-0" />
                        <div className="text-center">
                            <p className="text-micro uppercase tracking-widest text-zinc-500 font-bold mb-1">{toPortfolio.name}</p>
                            <p className="text-sm font-black text-emerald-400 font-mono tabular-nums">
                                +{qtyNum.toLocaleString('en-US', { maximumFractionDigits: 8 })}
                            </p>
                            <p className="text-micro text-zinc-500 font-mono mt-0.5">
                                {selectedAsset.symbol.replace(/^[A-Z]+:/, '')}
                            </p>
                        </div>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading || overMax || !selectedAsset || !toId || !qty}
                    className="w-full py-5 bg-white text-black font-extrabold uppercase tracking-[0.3em] text-xs hover:bg-zinc-200 active:scale-[0.98] transition rounded-2xl disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    {loading ? 'Transfiriendo…' : 'Confirmar Transferencia'}
                </button>
            </form>
        </div>
    )
}
