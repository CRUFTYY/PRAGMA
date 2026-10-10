'use client'

import { useState, useEffect, useRef } from 'react'
import { X, ArrowRight, Zap, BookOpen, Clock, Search, Loader2, Check, ChevronLeft, ArrowDown, ArrowUp, TrendingDown, TrendingUp, Plus, Trash2, Layers } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { Database } from '@/lib/database.types'
import { AssetLogo } from '@/components/ui/asset-logo'
import { useDebounce } from '@/hooks/use-debounce'
import { sileo as toast } from 'sileo'
import { useDialogA11y } from '@/hooks/use-dialog-a11y'

type Portfolio = Database['public']['Tables']['portfolios']['Row']

type MarketAsset = {
    symbol: string;
    name: string;
    type: 'STOCK' | 'CRYPTO';
    exchange?: string;
}

interface QuickAddModalProps {
    isOpen: boolean
    onClose: () => void
    activePortfolioId: string | null
}

export function QuickAddModal({ isOpen, onClose, activePortfolioId }: QuickAddModalProps) {
    const router = useRouter()
    const supabase = createClient()

    // ── View state ───────────────────────────────────
    const [view, setView] = useState<'menu' | 'quick'>('menu')

    // ── Quick form state ─────────────────────────────
    const [portfolios, setPortfolios] = useState<Portfolio[]>([])
    const [portfolioId, setPortfolioId] = useState<string>('')
    const [txType, setTxType] = useState<'BUY' | 'SELL'>('BUY')
    const [isShort, setIsShort] = useState(false)
    const [selectedAsset, setSelectedAsset] = useState<MarketAsset | null>(null)
    const [qty, setQty] = useState('')
    const [price, setPrice] = useState('')
    const [loading, setLoading] = useState(false)

    // ── Batch mode ───────────────────────────────────
    type Lot = { id: string; qty: string; price: string }
    const [batchMode, setBatchMode] = useState(false)
    const [lots, setLots] = useState<Lot[]>([{ id: '1', qty: '', price: '' }])

    // ── Search state ─────────────────────────────────
    const [searchQuery, setSearchQuery] = useState('')
    const debouncedQuery = useDebounce(searchQuery, 300)
    const [searchResults, setSearchResults] = useState<MarketAsset[]>([])
    const [isSearching, setIsSearching] = useState(false)
    const [isSearchOpen, setIsSearchOpen] = useState(false)
    const searchRef = useRef<HTMLDivElement>(null)

    // ── Load portfolios once ─────────────────────────
    useEffect(() => {
        if (!isOpen) return
        supabase.from('portfolios').select('*').order('created_at', { ascending: true }).then(({ data }) => {
            if (data && data.length > 0) {
                setPortfolios(data)
                // Prefer the active portfolio if available
                if (activePortfolioId && data.some(p => p.id === activePortfolioId)) {
                    setPortfolioId(activePortfolioId)
                } else {
                    setPortfolioId(data[0].id)
                }
            }
        })
    }, [isOpen])

    // ── Search API ───────────────────────────────────
    useEffect(() => {
        if (!debouncedQuery || debouncedQuery.length < 1) {
            setSearchResults([])
            return
        }
        setIsSearching(true)
        fetch(`/api/market/search?q=${encodeURIComponent(debouncedQuery)}`)
            .then(r => r.json())
            .then(data => {
                setSearchResults(data)
                setIsSearchOpen(true)
            })
            .catch(() => setSearchResults([]))
            .finally(() => setIsSearching(false))
    }, [debouncedQuery])

    // ── Click outside search ─────────────────────────
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
                setIsSearchOpen(false)
            }
        }
        document.addEventListener('mousedown', handler)
        return () => document.removeEventListener('mousedown', handler)
    }, [])

    // ── Force Driver.js Repaint ──────────────────────
    useEffect(() => {
        // When the dropdown opens/closes, the DOM height changes.
        // We dispatch a resize event to force Driver.js to recalculate the hole size
        // and push the popover to the bottom.
        let timeout1: NodeJS.Timeout
        let timeout2: NodeJS.Timeout
        if (isSearchOpen) {
            timeout1 = setTimeout(() => window.dispatchEvent(new Event('resize')), 50)
            timeout2 = setTimeout(() => window.dispatchEvent(new Event('resize')), 150)
        }
        return () => {
            clearTimeout(timeout1)
            clearTimeout(timeout2)
        }
    }, [isSearchOpen])

    // ── Batch helpers ────────────────────────────────
    const toggleBatchMode = () => {
        if (!batchMode) {
            // Activating: seed first lot from current single inputs
            setLots([
                { id: '1', qty: qty || '', price: price || '' },
                { id: '2', qty: '', price: '' },
            ])
        } else {
            // Deactivating: restore single inputs from first lot
            setQty(lots[0]?.qty || '')
            setPrice(lots[0]?.price || '')
        }
        setBatchMode(prev => !prev)
    }

    const updateLot = (id: string, field: 'qty' | 'price', value: string) => {
        setLots(prev => prev.map(l => l.id === id ? { ...l, [field]: value } : l))
    }

    const addLot = () => {
        setLots(prev => [...prev, { id: String(Date.now()), qty: '', price: '' }])
    }

    const removeLot = (id: string) => {
        setLots(prev => prev.length > 1 ? prev.filter(l => l.id !== id) : prev)
    }

    const batchTotal = lots.reduce((sum, l) => {
        const q = parseFloat(l.qty)
        const p = parseFloat(l.price)
        return sum + (isNaN(q) || isNaN(p) ? 0 : q * p)
    }, 0)

    const batchQtyTotal = lots.reduce((sum, l) => {
        const q = parseFloat(l.qty)
        return sum + (isNaN(q) ? 0 : q)
    }, 0)

    // ── Reset on close ───────────────────────────────
    useEffect(() => {
        if (!isOpen) {
            // Reset after animation
            setTimeout(() => {
                setView('menu')
                setSelectedAsset(null)
                setSearchQuery('')
                setQty('')
                setPrice('')
                setTxType('BUY')
                setIsShort(false)
                setBatchMode(false)
                setLots([{ id: '1', qty: '', price: '' }])
                setLoading(false)
            }, 200)
        }
    }, [isOpen])

    // ── Fetch current market price ───────────────────
    const fetchCurrentPrice = async (symbol: string): Promise<number | null> => {
        try {
            const res = await fetch(`/api/market/extended?symbols=${encodeURIComponent(symbol)}`)
            const data = await res.json()
            return data?.[symbol]?.regularMarketPrice ?? null
        } catch {
            return null
        }
    }

    // ── Submit handler ───────────────────────────────
    const handleQuickSubmit = async () => {
        if (!selectedAsset) {
            toast.error({ title: 'Seleccioná un activo primero' })
            return
        }
        if (!portfolioId) {
            toast.error({ title: 'Sin portafolios disponibles' })
            return
        }

        if (batchMode) {
            const validLots = lots.filter(l => parseFloat(l.qty) > 0)
            if (validLots.length === 0) {
                toast.error({ title: 'Ingresá al menos un lote con cantidad válida' })
                return
            }
            setLoading(true)
            try {
                const { data: { user } } = await supabase.auth.getUser()
                if (!user) throw new Error('No auth')

                const needsMarketPrice = validLots.some(l => !parseFloat(l.price))
                const marketPrice = needsMarketPrice ? await fetchCurrentPrice(selectedAsset.symbol) : null
                
                if (needsMarketPrice && (!marketPrice || marketPrice <= 0)) {
                    toast.error({ title: 'No se pudo obtener la cotización de mercado. Por favor ingresá los precios manualmente.' })
                    setLoading(false)
                    return
                }

                const now = new Date()

                const rows = validLots.map((l, i) => {
                    const finalPrice = parseFloat(l.price) > 0 ? parseFloat(l.price) : marketPrice
                    // Stagger timestamps by 1 second so order is preserved
                    const ts = new Date(now.getTime() + i * 1000).toISOString()
                    return {
                        user_id: user.id,
                        portfolio_id: portfolioId,
                        asset_symbol: selectedAsset.symbol.toUpperCase(),
                        asset_type: selectedAsset.type,
                        transaction_type: txType,
                        quantity: parseFloat(l.qty),
                        price_per_unit: finalPrice,
                        currency: 'USD',
                        executed_at: ts,
                        notes: null,
                        deduct_from_cash: txType === 'BUY' && !isShort,
                        is_short: isShort,
                    }
                })

                const { error } = await supabase.from('transactions').insert(rows)
                if (error) throw error

                toast.success({ title: `${validLots.length} lotes de ${selectedAsset.symbol} registrados` })
                onClose()
                router.refresh()
            } catch (err: any) {
                toast.error({ title: 'Error al registrar lotes' + (err?.message ? `: ${err.message}` : '') })
            } finally {
                setLoading(false)
            }
            return
        }

        // Single mode
        const parsedQty = parseFloat(qty)
        if (!parsedQty || parsedQty <= 0) {
            toast.error({ title: 'Ingresá una cantidad válida' })
            return
        }

        setLoading(true)
        try {
            let finalPrice = price ? parseFloat(price) : null
            if (!finalPrice || finalPrice <= 0) {
                finalPrice = await fetchCurrentPrice(selectedAsset.symbol)
            }

            if (!finalPrice || finalPrice <= 0) {
                toast.error({ title: 'No se pudo obtener la cotización de mercado. Por favor ingresá un precio manualmente.' })
                setLoading(false)
                return
            }

            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('No auth')

            const { error } = await supabase.from('transactions').insert({
                user_id: user.id,
                portfolio_id: portfolioId,
                asset_symbol: selectedAsset.symbol.toUpperCase(),
                asset_type: selectedAsset.type,
                transaction_type: txType,
                quantity: parsedQty,
                price_per_unit: finalPrice,
                currency: 'USD',
                executed_at: new Date().toISOString(),
                notes: null,
                deduct_from_cash: txType === 'BUY' && !isShort,
                is_short: isShort,
            })

            if (error) throw error

            const actionWord = txType === 'BUY' ? 'comprados exitosamente' : 'vendidos exitosamente'
            toast.success({ title: `${parsedQty} ${selectedAsset.symbol} ${actionWord}` })
            onClose()
            router.refresh()
        } catch (err: any) {
            toast.error({ title: 'Error al registrar la operación' + (err?.message ? `: ${err.message}` : '') })
        } finally {
            setLoading(false)
        }
    }

    const estimatedTotal = qty && price ? (parseFloat(qty) * parseFloat(price)).toFixed(2) : null

    const dialogRef = useDialogA11y<HTMLDivElement>(isOpen, onClose)

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/80 backdrop-blur-md"
                aria-hidden="true"
                onClick={onClose}
            />

            <motion.div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-label="Nueva operación"
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-md bg-surface border border-white/10 rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
            >
                <AnimatePresence mode="wait" initial={false}>
                    {view === 'menu' ? (
                        <motion.div
                            key="menu"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.2 }}
                            className="p-6"
                        >
                            {/* Header */}
                            <div className="flex justify-between items-center mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.15)]">
                                        <Zap className="w-5 h-5 text-emerald-400" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-black text-white tracking-tight leading-none">Nueva operación</h2>
                                        <p className="text-xs text-zinc-500 font-medium">Carga un activo al instante</p>
                                    </div>
                                </div>
                                <button aria-label="Cerrar" onClick={onClose} className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-zinc-400 hover:text-white transition-colors">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Options */}
                            <div className="flex flex-col gap-3">
                                <Link
                                    id="tour-advanced-add-btn"
                                    href="/dashboard/transactions/add"
                                    onClick={onClose}
                                    className="group relative w-full flex items-center gap-4 bg-surface-2 border border-white/5 p-4 rounded-xl hover:border-emerald-500/30 transition duration-300 shadow-sm"
                                >
                                    <div className="w-10 h-10 rounded-lg bg-zinc-800/50 flex items-center justify-center shrink-0 border border-white/5 group-hover:bg-emerald-500/10 group-hover:border-emerald-500/20 group-hover:text-emerald-400 text-zinc-400 transition-colors">
                                        <BookOpen className="w-5 h-5" />
                                    </div>
                                    <div className="flex flex-col items-start flex-1 text-left">
                                        <span className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">Vista Completa Avanzada</span>
                                        <span className="text-xs text-zinc-500 line-clamp-1">Formulario completo con tesis</span>
                                    </div>
                                    <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-emerald-400 transition-colors shrink-0" />
                                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/0 via-emerald-500/0 to-emerald-500/5 opacity-0 group-hover:opacity-100 rounded-xl transition-opacity pointer-events-none" />
                                </Link>

                                <button
                                    id="tour-quick-add-btn"
                                    onClick={() => setView('quick')}
                                    className="group relative w-full flex items-center gap-4 bg-surface-2 border border-white/5 p-4 rounded-xl hover:border-sky-500/30 transition duration-300 shadow-sm"
                                >
                                    <div className="w-10 h-10 rounded-lg bg-zinc-800/50 flex items-center justify-center shrink-0 border border-white/5 group-hover:bg-sky-500/10 group-hover:border-sky-500/20 group-hover:text-sky-400 text-zinc-400 transition-colors">
                                        <Clock className="w-5 h-5" />
                                    </div>
                                    <div className="flex flex-col items-start flex-1 text-left">
                                        <span className="text-sm font-bold text-white group-hover:text-sky-400 transition-colors">Carga Rápida</span>
                                        <span className="text-xs text-zinc-500 line-clamp-1">Solo ticker y monto</span>
                                    </div>
                                    <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-sky-400 transition-colors shrink-0" />
                                    <div className="absolute inset-0 bg-gradient-to-r from-sky-500/0 via-sky-500/0 to-sky-500/5 opacity-0 group-hover:opacity-100 rounded-xl transition-opacity pointer-events-none" />
                                </button>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="quick"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            transition={{ duration: 0.2 }}
                            className="p-6 overflow-y-auto flex-1"
                        >
                            {/* Quick Form Header */}
                            <div className="flex items-center gap-3 mb-6">
                                <button aria-label="Volver"
                                    onClick={() => setView('menu')}
                                    className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </button>
                                <div className="flex items-center gap-3 flex-1">
                                    <div className="w-10 h-10 rounded-xl bg-sky-500/10 flex items-center justify-center border border-sky-500/20 shadow-[0_0_15px_rgba(56,189,248,0.15)]">
                                        <Zap className="w-5 h-5 text-sky-400" />
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-black text-white tracking-tight leading-none">Carga Rápida</h2>
                                        <p className="text-micro text-zinc-500 font-medium">Registrá una operación en segundos</p>
                                    </div>
                                </div>
                                <button aria-label="Cerrar" onClick={onClose} className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-zinc-400 hover:text-white transition-colors">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* ── ASSET SEARCH ── */}
                            <div className="mb-4" ref={searchRef}>
                                <label className="text-micro uppercase tracking-[0.2em] font-bold text-zinc-500 mb-2 block">
                                    {selectedAsset ? selectedAsset.symbol : 'Buscar activo (ej: AAPL, BTC...)'}
                                </label>

                                {selectedAsset ? (
                                    <div className="flex items-center gap-3 p-3 bg-surface-2 border border-white/10 rounded-xl">
                                        <AssetLogo symbol={selectedAsset.symbol} type={selectedAsset.type} className="w-9 h-9 rounded-lg" />
                                        <div className="flex-1 min-w-0">
                                            <div className="text-sm font-bold text-white truncate">{selectedAsset.symbol}</div>
                                            <div className="text-micro text-zinc-500 truncate">{selectedAsset.name}</div>
                                        </div>
                                        <button
                                            onClick={() => { setSelectedAsset(null); setSearchQuery('') }}
                                            className="text-micro font-bold text-sky-400 hover:text-sky-300 transition-colors px-2 py-1 rounded-md hover:bg-sky-500/10"
                                        >
                                            Cambiar
                                        </button>
                                    </div>
                                ) : (
                                    <div id="tour-asset-search" className="relative transition duration-300">
                                        <input
                                            type="text"
                                            placeholder="Buscar activo (ej: AAPL, BTC...)"
                                            className="w-full bg-surface-2 border border-white/10 rounded-xl p-3 pl-10 text-white text-sm font-mono uppercase tracking-wider focus:border-sky-500/50 outline-none transition-colors placeholder:text-zinc-500 placeholder:normal-case placeholder:tracking-normal placeholder:font-sans"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            onFocus={() => { if (searchResults.length > 0) setIsSearchOpen(true) }}
                                            autoFocus
                                        />
                                        <div className="absolute left-3 top-6 -translate-y-1/2">
                                            {isSearching ? <Loader2 className="w-4 h-4 text-sky-400 animate-spin" /> : <Search className="w-4 h-4 text-zinc-500" />}
                                        </div>

                                        {/* Search Results Dropdown */}
                                        <AnimatePresence>
                                            {isSearchOpen && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: -4 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: -4 }}
                                                    className="mt-2 w-full bg-[#0F0F10] border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50 max-h-48 overflow-y-auto"
                                                >
                                                    {searchResults.length === 0 ? (
                                                        <div className="p-4 text-center text-xs text-zinc-500">
                                                            {searchQuery.length > 0 ? 'Sin resultados' : 'Escribí para buscar…'}
                                                        </div>
                                                    ) : (
                                                        searchResults.map((asset, i) => (
                                                            <button
                                                                key={`${asset.symbol}-${i}`}
                                                                type="button"
                                                                className="w-full flex items-center gap-3 p-3 hover:bg-white/5 transition-colors text-left group"
                                                                onClick={() => {
                                                                    setSelectedAsset(asset)
                                                                    setSearchQuery('')
                                                                    setIsSearchOpen(false)
                                                                }}
                                                            >
                                                                <AssetLogo symbol={asset.symbol} type={asset.type} className="w-7 h-7 rounded-md" />
                                                                <div className="flex-1 min-w-0">
                                                                    <div className="text-xs font-bold text-white group-hover:text-sky-400 transition-colors">{asset.symbol}</div>
                                                                    <div className="text-micro text-zinc-500 truncate">{asset.name}</div>
                                                                </div>
                                                                <span className="text-micro font-bold text-zinc-500 border border-zinc-800 px-1.5 py-0.5 rounded group-hover:border-sky-500/30 group-hover:text-sky-400 transition">{asset.type}</span>
                                                            </button>
                                                        ))
                                                    )}
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                )}
                            </div>

                            {/* ── PORTFOLIO + TYPE ROW ── */}
                            <div className="grid grid-cols-2 gap-3 mb-4">
                                <div>
                                    <label className="text-micro uppercase tracking-[0.2em] font-bold text-zinc-500 mb-1.5 block">Portafolio</label>
                                    <select
                                        className="w-full bg-surface-2 border border-white/10 rounded-xl p-2.5 text-xs text-white focus:border-sky-500/50 outline-none transition-colors"
                                        value={portfolioId}
                                        onChange={e => setPortfolioId(e.target.value)}
                                    >
                                        {portfolios.map(p => (
                                            <option key={p.id} value={p.id} className="bg-zinc-950 text-white">{p.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-micro uppercase tracking-[0.2em] font-bold text-zinc-500 mb-1.5 block">Tipo</label>
                                    <div id="tour-transaction-type" className="flex rounded-xl overflow-hidden border border-white/10">
                                        <button
                                            type="button"
                                            onClick={() => setTxType('BUY')}
                                            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold transition ${
                                                txType === 'BUY'
                                                    ? 'bg-emerald-500/15 text-emerald-400 border-r border-emerald-500/20'
                                                    : 'bg-surface-2 text-zinc-500 hover:text-zinc-300 border-r border-white/10'
                                            }`}
                                        >
                                            <ArrowDown className="w-3 h-3" />
                                            Compra
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setTxType('SELL')}
                                            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold transition ${
                                                txType === 'SELL'
                                                    ? 'bg-red-500/15 text-red-400'
                                                    : 'bg-surface-2 text-zinc-500 hover:text-zinc-300'
                                            }`}
                                        >
                                            <ArrowUp className="w-3 h-3" />
                                            Venta
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* ── SHORT TOGGLE ── */}
                            <div className="mb-4 flex items-center gap-2">
                                <div className="flex rounded-xl overflow-hidden border border-white/10 flex-1">
                                    <button
                                        type="button"
                                        onClick={() => setIsShort(false)}
                                        className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-micro font-bold transition ${
                                            !isShort
                                                ? 'bg-emerald-500/15 text-emerald-400 border-r border-emerald-500/20'
                                                : 'bg-surface-2 text-zinc-500 hover:text-zinc-300 border-r border-white/10'
                                        }`}
                                    >
                                        <TrendingUp className="w-3 h-3" />
                                        Long
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setIsShort(true)}
                                        className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-micro font-bold transition ${
                                            isShort
                                                ? 'bg-red-500/15 text-red-400'
                                                : 'bg-surface-2 text-zinc-500 hover:text-zinc-300'
                                        }`}
                                    >
                                        <TrendingDown className="w-3 h-3" />
                                        Short
                                    </button>
                                </div>
                            </div>

                            {/* ── CANTIDAD + PRECIO (single o batch) ── */}
                            <div className="mb-1">
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex gap-1.5">
                                        <span className="text-micro uppercase tracking-[0.2em] font-bold text-zinc-500">
                                            {batchMode ? 'Lotes' : 'Cantidad / Precio'}
                                        </span>
                                    </div>
                                    {/* Toggle batch mode */}
                                    <button
                                        type="button"
                                        onClick={toggleBatchMode}
                                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-micro font-bold transition ${
                                            batchMode
                                                ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                                                : 'bg-white/5 text-zinc-500 border border-white/10 hover:text-zinc-300 hover:bg-white/10'
                                        }`}
                                    >
                                        <Layers className="w-3 h-3" />
                                        {batchMode ? 'Modo simple' : 'Múltiples lotes'}
                                    </button>
                                </div>

                                <AnimatePresence mode="wait">
                                    {batchMode ? (
                                        <motion.div
                                            key="batch"
                                            initial={{ opacity: 0, y: -4 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -4 }}
                                            transition={{ duration: 0.15 }}
                                            className="space-y-2"
                                        >
                                            {/* Header labels */}
                                            <div className="grid grid-cols-[1fr_1fr_28px] gap-2 px-0.5">
                                                <span className="text-micro uppercase tracking-widest text-zinc-500 font-bold">Cantidad</span>
                                                <span className="text-micro uppercase tracking-widest text-zinc-500 font-bold">Precio unit.</span>
                                                <span />
                                            </div>

                                            {/* Scrollable lot list */}
                                            <div className="space-y-1.5 max-h-44 overflow-y-auto pr-0.5">
                                                <AnimatePresence initial={false}>
                                                    {lots.map((lot, idx) => (
                                                        <motion.div
                                                            key={lot.id}
                                                            initial={{ opacity: 0, height: 0 }}
                                                            animate={{ opacity: 1, height: 'auto' }}
                                                            exit={{ opacity: 0, height: 0 }}
                                                            transition={{ duration: 0.12 }}
                                                            className="grid grid-cols-[1fr_1fr_28px] gap-2 items-center"
                                                        >
                                                            <input
                                                                type="number"
                                                                step="any"
                                                                placeholder="0.00"
                                                                autoFocus={idx === lots.length - 1 && idx > 0}
                                                                className="w-full bg-surface-2 border border-white/10 rounded-lg p-2 text-white text-xs font-mono tabular-nums outline-none focus:border-sky-500/50 transition-colors"
                                                                value={lot.qty}
                                                                onChange={e => updateLot(lot.id, 'qty', e.target.value)}
                                                            />
                                                            <input
                                                                type="number"
                                                                step="any"
                                                                placeholder="Mercado"
                                                                className="w-full bg-surface-2 border border-white/10 rounded-lg p-2 text-white text-xs font-mono tabular-nums outline-none focus:border-sky-500/50 transition-colors placeholder:text-zinc-500 placeholder:font-sans placeholder:text-micro"
                                                                value={lot.price}
                                                                onChange={e => updateLot(lot.id, 'price', e.target.value)}
                                                            />
                                                            <button aria-label="Quitar"
                                                                type="button"
                                                                onClick={() => removeLot(lot.id)}
                                                                disabled={lots.length === 1}
                                                                className="touch-target w-7 h-7 flex items-center justify-center rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition disabled:opacity-20 disabled:cursor-not-allowed"
                                                            >
                                                                <Trash2 className="w-3 h-3" />
                                                            </button>
                                                        </motion.div>
                                                    ))}
                                                </AnimatePresence>
                                            </div>

                                            {/* Add lot + totals */}
                                            <div className="flex items-center justify-between pt-1">
                                                <button
                                                    type="button"
                                                    onClick={addLot}
                                                    className="flex items-center gap-1.5 text-micro font-bold text-sky-400 hover:text-sky-300 transition-colors px-2 py-1 rounded-lg hover:bg-sky-500/10"
                                                >
                                                    <Plus className="w-3 h-3" />
                                                    Agregar lote
                                                </button>
                                                {batchTotal > 0 && (
                                                    <div className="text-right">
                                                        <div className={`text-xs font-mono font-black tabular-nums ${txType === 'BUY' ? 'text-emerald-400' : 'text-red-400'}`}>
                                                            ${batchTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                        </div>
                                                        <div className="text-micro text-zinc-500 font-mono">
                                                            {batchQtyTotal > 0 && `${batchQtyTotal.toLocaleString('en-US', { maximumFractionDigits: 6 })} unid. · `}
                                                            {lots.filter(l => parseFloat(l.qty) > 0).length} lotes
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </motion.div>
                                    ) : (
                                        <motion.div
                                            key="single"
                                            initial={{ opacity: 0, y: 4 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: 4 }}
                                            transition={{ duration: 0.15 }}
                                        >
                                            <div id="tour-quantity-price" className="grid grid-cols-2 gap-3">
                                                <input
                                                    type="number"
                                                    step="any"
                                                    placeholder="Cantidad"
                                                    className="w-full bg-surface-2 border border-white/10 rounded-xl p-2.5 text-white text-sm font-mono tabular-nums outline-none focus:border-sky-500/50 transition-colors placeholder:font-sans placeholder:text-zinc-500"
                                                    value={qty}
                                                    onChange={e => setQty(e.target.value)}
                                                />
                                                <input
                                                    type="number"
                                                    step="any"
                                                    placeholder="Precio (vacío=mercado)"
                                                    className="w-full bg-surface-2 border border-white/10 rounded-xl p-2.5 text-white text-sm font-mono tabular-nums outline-none focus:border-sky-500/50 transition-colors placeholder:text-micro placeholder:font-sans placeholder:text-zinc-500"
                                                    value={price}
                                                    onChange={e => setPrice(e.target.value)}
                                                />
                                            </div>
                                            {estimatedTotal && (
                                                <div className="mt-3 p-2.5 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
                                                    <span className="text-micro uppercase tracking-widest text-zinc-500 font-bold">Total estimado</span>
                                                    <span className={`text-sm font-mono font-bold ${txType === 'BUY' ? 'text-emerald-400' : 'text-red-400'}`}>
                                                        ${parseFloat(estimatedTotal).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                    </span>
                                                </div>
                                            )}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            <div className="text-micro text-zinc-500 my-3 flex items-center gap-1.5">
                                <div className="w-1 h-1 rounded-full bg-sky-500/50" />
                                Precio vacío = cotización de mercado actual
                            </div>

                            {/* ── SUBMIT ── */}
                            {(() => {
                                const isDisabled = loading || !selectedAsset || (batchMode
                                    ? lots.every(l => !parseFloat(l.qty))
                                    : !qty)
                                const lotCount = batchMode ? lots.filter(l => parseFloat(l.qty) > 0).length : 0
                                return (
                                    <button
                                        id="tour-add-transaction-submit"
                                        onClick={handleQuickSubmit}
                                        disabled={isDisabled}
                                        className={`w-full py-3.5 rounded-xl font-bold text-xs uppercase tracking-[0.25em] transition active:scale-[0.98] ${
                                            isDisabled
                                                ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                                                : txType === 'BUY'
                                                    ? 'bg-emerald-500 text-black hover:bg-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
                                                    : 'bg-red-500 text-white hover:bg-red-400 shadow-[0_0_20px_rgba(248,113,113,0.2)]'
                                        }`}
                                    >
                                        {loading ? (
                                            <span className="flex items-center justify-center gap-2">
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                Procesando...
                                            </span>
                                        ) : (
                                            <span className="flex items-center justify-center gap-2">
                                                <Check className="w-4 h-4" />
                                                {batchMode && lotCount > 1
                                                    ? `Ejecutar ${lotCount} lotes`
                                                    : 'Ejecutar Operación'}
                                            </span>
                                        )}
                                    </button>
                                )
                            })()}
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    )
}
