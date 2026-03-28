'use client'

import { useState, useEffect, useRef } from 'react'
import { X, ArrowRight, Zap, BookOpen, Clock, Search, Loader2, Check, ChevronLeft, ArrowDown, ArrowUp } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { Database } from '@/lib/database.types'
import { AssetLogo } from '@/components/ui/asset-logo'
import { useDebounce } from '@/hooks/use-debounce'
import { sileo as toast } from 'sileo'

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
    const [selectedAsset, setSelectedAsset] = useState<MarketAsset | null>(null)
    const [qty, setQty] = useState('')
    const [price, setPrice] = useState('')
    const [loading, setLoading] = useState(false)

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
                setLoading(false)
            }, 200)
        }
    }, [isOpen])

    // ── Fetch current market price ───────────────────
    const fetchCurrentPrice = async (symbol: string): Promise<number | null> => {
        try {
            const res = await fetch(`/api/market/quote?symbol=${encodeURIComponent(symbol)}`)
            const data = await res.json()
            return data?.price ?? data?.regularMarketPrice ?? null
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
        const parsedQty = parseFloat(qty)
        if (!parsedQty || parsedQty <= 0) {
            toast.error({ title: 'Ingresá una cantidad válida' })
            return
        }
        if (!portfolioId) {
            toast.error({ title: 'Sin portafolios disponibles' })
            return
        }

        setLoading(true)

        try {
            // Determine price: user-provided or fetched from market
            let finalPrice = price ? parseFloat(price) : null
            if (!finalPrice || finalPrice <= 0) {
                finalPrice = await fetchCurrentPrice(selectedAsset.symbol)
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
                deduct_from_cash: txType === 'BUY'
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

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/80 backdrop-blur-md"
                onClick={onClose}
            />

            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-sm bg-[#0A0A0B] border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
            >
                <AnimatePresence mode="wait">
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
                                        <h2 className="text-xl font-black text-white tracking-tight leading-none">Nva. Operación</h2>
                                        <p className="text-xs text-zinc-500 font-medium">Carga un activo al instante</p>
                                    </div>
                                </div>
                                <button onClick={onClose} className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-zinc-400 hover:text-white transition-colors">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Options */}
                            <div className="flex flex-col gap-3">
                                <Link
                                    href="/dashboard/transactions/add"
                                    onClick={onClose}
                                    className="group relative w-full flex items-center gap-4 bg-[#121212] border border-white/5 p-4 rounded-xl hover:border-emerald-500/30 transition-all duration-300 shadow-sm"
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
                                    onClick={() => setView('quick')}
                                    className="group relative w-full flex items-center gap-4 bg-[#121212] border border-white/5 p-4 rounded-xl hover:border-sky-500/30 transition-all duration-300 shadow-sm"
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
                            className="p-6"
                        >
                            {/* Quick Form Header */}
                            <div className="flex items-center gap-3 mb-6">
                                <button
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
                                        <p className="text-[11px] text-zinc-500 font-medium">Registrá una operación en segundos</p>
                                    </div>
                                </div>
                                <button onClick={onClose} className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-zinc-400 hover:text-white transition-colors">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* ── ASSET SEARCH ── */}
                            <div className="mb-4" ref={searchRef}>
                                <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-zinc-500 mb-2 block">
                                    {selectedAsset ? selectedAsset.symbol : 'Buscar activo (ej: AAPL, BTC...)'}
                                </label>

                                {selectedAsset ? (
                                    <div className="flex items-center gap-3 p-3 bg-[#121212] border border-white/10 rounded-xl">
                                        <AssetLogo symbol={selectedAsset.symbol} type={selectedAsset.type} className="w-9 h-9 rounded-lg" />
                                        <div className="flex-1 min-w-0">
                                            <div className="text-sm font-bold text-white truncate">{selectedAsset.symbol}</div>
                                            <div className="text-[11px] text-zinc-500 truncate">{selectedAsset.name}</div>
                                        </div>
                                        <button
                                            onClick={() => { setSelectedAsset(null); setSearchQuery('') }}
                                            className="text-[10px] font-bold text-sky-400 hover:text-sky-300 transition-colors px-2 py-1 rounded-md hover:bg-sky-500/10"
                                        >
                                            Cambiar
                                        </button>
                                    </div>
                                ) : (
                                    <div className="relative">
                                        <input
                                            type="text"
                                            placeholder="Buscar activo (ej: AAPL, BTC...)"
                                            className="w-full bg-[#121212] border border-white/10 rounded-xl p-3 pl-10 text-white text-sm font-mono uppercase tracking-wider focus:border-sky-500/50 outline-none transition-colors placeholder:text-zinc-600 placeholder:normal-case placeholder:tracking-normal placeholder:font-sans"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            onFocus={() => { if (searchResults.length > 0) setIsSearchOpen(true) }}
                                            autoFocus
                                        />
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2">
                                            {isSearching ? <Loader2 className="w-4 h-4 text-sky-400 animate-spin" /> : <Search className="w-4 h-4 text-zinc-500" />}
                                        </div>

                                        {/* Search Results Dropdown */}
                                        <AnimatePresence>
                                            {isSearchOpen && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: -4 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: -4 }}
                                                    className="absolute top-[calc(100%+6px)] left-0 right-0 bg-[#0F0F10] border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50 max-h-48 overflow-y-auto"
                                                >
                                                    {searchResults.length === 0 ? (
                                                        <div className="p-4 text-center text-xs text-zinc-500">
                                                            {searchQuery.length > 0 ? 'Sin resultados' : 'Escribí para buscar...'}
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
                                                                    <div className="text-[10px] text-zinc-500 truncate">{asset.name}</div>
                                                                </div>
                                                                <span className="text-[9px] font-bold text-zinc-600 border border-zinc-800 px-1.5 py-0.5 rounded group-hover:border-sky-500/30 group-hover:text-sky-400 transition-all">{asset.type}</span>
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
                                    <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-zinc-500 mb-1.5 block">Portafolio</label>
                                    <select
                                        className="w-full bg-[#121212] border border-white/10 rounded-xl p-2.5 text-xs text-white focus:border-sky-500/50 outline-none transition-colors"
                                        value={portfolioId}
                                        onChange={e => setPortfolioId(e.target.value)}
                                    >
                                        {portfolios.map(p => (
                                            <option key={p.id} value={p.id} className="bg-zinc-950 text-white">{p.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-zinc-500 mb-1.5 block">Tipo</label>
                                    <div className="flex rounded-xl overflow-hidden border border-white/10">
                                        <button
                                            type="button"
                                            onClick={() => setTxType('BUY')}
                                            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold transition-all ${
                                                txType === 'BUY'
                                                    ? 'bg-emerald-500/15 text-emerald-400 border-r border-emerald-500/20'
                                                    : 'bg-[#121212] text-zinc-500 hover:text-zinc-300 border-r border-white/10'
                                            }`}
                                        >
                                            <ArrowDown className="w-3 h-3" />
                                            Compra
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setTxType('SELL')}
                                            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold transition-all ${
                                                txType === 'SELL'
                                                    ? 'bg-rose-500/15 text-rose-400'
                                                    : 'bg-[#121212] text-zinc-500 hover:text-zinc-300'
                                            }`}
                                        >
                                            <ArrowUp className="w-3 h-3" />
                                            Venta
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* ── QUANTITY + PRICE ROW ── */}
                            <div className="grid grid-cols-2 gap-3 mb-4">
                                <div>
                                    <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-zinc-500 mb-1.5 block">Cantidad</label>
                                    <input
                                        type="number"
                                        step="any"
                                        placeholder="0.00"
                                        className="w-full bg-[#121212] border border-white/10 rounded-xl p-2.5 text-white text-sm font-mono tabular-nums outline-none focus:border-sky-500/50 transition-colors"
                                        value={qty}
                                        onChange={e => setQty(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-zinc-500 mb-1.5 block">Precio unitario</label>
                                    <input
                                        type="number"
                                        step="any"
                                        placeholder="Precio por unidad"
                                        className="w-full bg-[#121212] border border-white/10 rounded-xl p-2.5 text-white text-sm font-mono tabular-nums outline-none focus:border-sky-500/50 transition-colors placeholder:text-[10px] placeholder:font-sans"
                                        value={price}
                                        onChange={e => setPrice(e.target.value)}
                                    />
                                </div>
                            </div>

                            {/* ── AUTO PRICE HINT ── */}
                            <div className="text-[10px] text-zinc-600 mb-4 flex items-center gap-1.5">
                                <div className="w-1 h-1 rounded-full bg-sky-500/50" />
                                Dejar vacío = precio de mercado actual
                            </div>

                            {/* ── ESTIMATED TOTAL ── */}
                            <AnimatePresence>
                                {estimatedTotal && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="mb-4 overflow-hidden"
                                    >
                                        <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
                                            <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">Total estimado</span>
                                            <span className={`text-sm font-mono font-bold ${txType === 'BUY' ? 'text-emerald-400' : 'text-rose-400'}`}>
                                                ${parseFloat(estimatedTotal).toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                                            </span>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* ── SUBMIT ── */}
                            <button
                                onClick={handleQuickSubmit}
                                disabled={loading || !selectedAsset || !qty}
                                className={`w-full py-3.5 rounded-xl font-bold text-xs uppercase tracking-[0.25em] transition-all active:scale-[0.98] ${
                                    loading || !selectedAsset || !qty
                                        ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                                        : txType === 'BUY'
                                            ? 'bg-emerald-500 text-black hover:bg-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
                                            : 'bg-rose-500 text-white hover:bg-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.2)]'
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
                                        Ejecutar Operación
                                    </span>
                                )}
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    )
}
