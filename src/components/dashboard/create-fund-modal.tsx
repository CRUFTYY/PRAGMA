'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Plus, Loader2, Search, X, PieChart, Info } from 'lucide-react'
import { sileo as toast } from 'sileo'
import { m, AnimatePresence } from 'framer-motion'
import { transitions } from '@/lib/motion'
import { useDebounce } from '@/hooks/use-debounce'
import { AssetLogo } from '@/components/ui/asset-logo'
import { useRouter } from 'next/navigation'
import { cleanSymbol } from '@/lib/utils'

export type FundAsset = {
    symbol: string
    name: string
    type: string
    weight: number
}

interface CreateFundModalProps {
    children?: React.ReactNode
    onCreated?: () => void
    open?: boolean
    onOpenChange?: (open: boolean) => void
}

export function CreateFundModal({ children, onCreated, open: controlledOpen, onOpenChange }: CreateFundModalProps) {
    const [internalOpen, setInternalOpen] = useState(false)
    const open = controlledOpen !== undefined ? controlledOpen : internalOpen
    
    const setOpen = (newOpen: boolean) => {
        setInternalOpen(newOpen)
        onOpenChange?.(newOpen)
    }

    const [fundName, setFundName] = useState('')
    const [assets, setAssets] = useState<FundAsset[]>([])
    
    // Search state
    const [query, setQuery] = useState('')
    const debouncedQuery = useDebounce(query, 300)
    const [results, setResults] = useState<any[]>([])
    const [searching, setSearching] = useState(false)
    const [loading, setLoading] = useState(false)

    const router = useRouter()

    useEffect(() => {
        if (!debouncedQuery) {
            setResults([])
            return
        }

        async function searchAssets() {
            setSearching(true)
            try {
                const res = await fetch(`/api/market/search?q=${encodeURIComponent(debouncedQuery)}`)
                const data = await res.json()
                setResults(Array.isArray(data) ? data : [])
            } catch (error) {
                console.error("Search fetch error:", error)
            } finally {
                setSearching(false)
            }
        }
        searchAssets()
    }, [debouncedQuery])

    const totalWeight = assets.reduce((sum, a) => sum + a.weight, 0)

    const addAsset = (asset: any) => {
        if (assets.find(a => a.symbol === asset.symbol)) {
            toast.error({ title: "El activo ya está en el fondo" })
            return
        }
        
        // Auto-distribute remaining weight or default to 0
        const remaining = Math.max(0, 100 - totalWeight)
        const initialWeight = remaining > 0 ? (assets.length === 0 ? 100 : Math.min(remaining, 10)) : 0

        setAssets([...assets, { 
            symbol: asset.symbol, 
            name: asset.name, 
            type: asset.type, 
            weight: initialWeight 
        }])
        setQuery('')
        setResults([])
    }

    const removeAsset = (symbol: string) => {
        setAssets(assets.filter(a => a.symbol !== symbol))
    }

    const updateWeight = (symbol: string, newWeight: number) => {
        setAssets(assets.map(a => 
            a.symbol === symbol ? { ...a, weight: Math.min(100, Math.max(0, newWeight)) } : a
        ))
    }

    const handleCreateFund = async () => {
        if (!fundName.trim()) {
            toast.error({ title: "Debes darle un nombre al fondo" })
            return
        }
        if (assets.length === 0) {
            toast.error({ title: "Agrega al menos un activo al fondo" })
            return
        }
        if (Math.abs(totalWeight - 100) > 0.1) {
            toast.error({ title: "El porcentaje total debe ser exactamente 100%" })
            return
        }

        setLoading(true)
        try {
            const res = await fetch('/api/market/funds', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: fundName.trim(),
                    description: 'Fondo de inversión personalizado',
                    assets: assets
                })
            })

            if (!res.ok) {
                const data = await res.json()
                throw new Error(data.error || 'Failed to create fund')
            }

            toast.success({ title: "Fondo creado exitosamente" })
            setOpen(false)
            
            // Reset state
            setFundName('')
            setAssets([])
            router.refresh()
            if (onCreated) onCreated()

        } catch (error: any) {
            toast.error({ title: error.message || "Error al crear el fondo" })
        } finally {
            setLoading(false)
        }
    }

    // Calcular color de la barra de progreso
    const progressColor = totalWeight === 100 ? 'bg-emerald-400' : totalWeight > 100 ? 'bg-red-500' : 'bg-blue-500'

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            {children && (
                <DialogTrigger asChild>
                    {children}
                </DialogTrigger>
            )}
            <DialogContent className="bg-zinc-950/95 backdrop-blur-xl border border-[var(--widget-border)] text-white w-full max-w-md shadow-2xl overflow-hidden sm:rounded-2xl p-0">
                <div className="p-6 border-b border-white/5 bg-white/[0.02]">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-xl font-bold">
                            <PieChart className="w-5 h-5 text-emerald-400" />
                            Crear Fondo de Inversión
                        </DialogTitle>
                    </DialogHeader>
                    <p className="text-xs text-zinc-400 mt-2">
                        Agrupa tus activos favoritos y asígnales un porcentaje.
                    </p>
                </div>

                <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
                    
                    {/* Fund Name Input */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Nombre del Fondo</label>
                        <input
                            type="text"
                            placeholder="Ej: Mi Fondo Tech, Portafolio Seguro…"
                            value={fundName}
                            onChange={(e) => setFundName(e.target.value)}
                            className="w-full bg-zinc-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition font-medium"
                        />
                    </div>

                    {/* Asset Search */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Buscar Activos</label>
                        <div className="relative">
                            <Search className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
                            <input
                                type="text"
                                placeholder="Buscar símbolo (ej: AAPL, BTC...)"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                className="w-full bg-zinc-900/50 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition"
                            />
                            
                            {/* Search Results Dropdown */}
                            <AnimatePresence>
                                {query && (
                                    <m.div 
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="absolute z-50 left-0 right-0 top-[110%] bg-zinc-900 border border-white/10 rounded-xl shadow-xl overflow-hidden max-h-48 overflow-y-auto"
                                    >
                                        {searching ? (
                                            <div className="flex justify-center py-4"><Loader2 className="w-4 h-4 animate-spin text-zinc-400" /></div>
                                        ) : results.length > 0 ? (
                                            results.map(asset => (
                                                <button
                                                    key={asset.symbol}
                                                    onClick={() => addAsset(asset)}
                                                    className="w-full text-left px-4 py-2.5 hover:bg-white/5 transition-colors flex items-center justify-between group"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <AssetLogo symbol={asset.symbol} type={asset.type as any} className="w-6 h-6 rounded-md" />
                                                        <div>
                                                            <div className="font-bold text-sm text-white group-hover:text-emerald-400 transition-colors">{cleanSymbol(asset.symbol)}</div>
                                                            <div className="text-micro text-zinc-500 truncate max-w-[150px]">{asset.name}</div>
                                                        </div>
                                                    </div>
                                                    <Plus className="w-4 h-4 text-zinc-500 group-hover:text-white transition-colors" />
                                                </button>
                                            ))
                                        ) : (
                                            <div className="text-center text-zinc-500 text-xs py-4">Sin resultados</div>
                                        )}
                                    </m.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* Assets List */}
                    {assets.length > 0 && (
                        <div className="space-y-4 pt-2">
                            <div className="flex items-center justify-between text-xs font-bold text-zinc-400 uppercase tracking-wider">
                                <span>Activos Seleccionados</span>
                                <span className={totalWeight === 100 ? 'text-emerald-400' : totalWeight > 100 ? 'text-red-400' : 'text-blue-400'}>
                                    Total: {totalWeight.toFixed(1)}%
                                </span>
                            </div>
                            
                            {/* Progress Bar */}
                            <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                                <m.div 
                                    className={`h-full ${progressColor}`}
                                    style={{ originX: 0 }}
                                    initial={{ scaleX: 0 }}
                                    animate={{ scaleX: Math.min(totalWeight, 100) / 100 }}
                                    transition={transitions.base}
                                />
                            </div>

                            <div className="space-y-2">
                                <AnimatePresence mode="popLayout">
                                    {assets.map((asset, idx) => (
                                        <m.div
                                            key={asset.symbol}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, scale: 0.95 }}
                                            className="flex items-center gap-3 bg-zinc-900/40 border border-white/5 rounded-xl p-3"
                                        >
                                            <AssetLogo symbol={asset.symbol} type={asset.type as any} className="w-8 h-8 rounded-lg shrink-0" />
                                            <div className="flex-1 min-w-0">
                                                <div className="font-bold text-sm truncate">{cleanSymbol(asset.symbol)}</div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className="relative w-20">
                                                    <input
                                                        type="number"
                                                        value={asset.weight}
                                                        onChange={(e) => updateWeight(asset.symbol, Number(e.target.value))}
                                                        className="w-full bg-black/40 border border-white/10 rounded-lg pr-6 pl-2 py-1.5 text-right text-sm font-mono focus:outline-none focus:border-emerald-500/50"
                                                        min={0}
                                                        max={100}
                                                        step={0.1}
                                                    />
                                                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 text-xs">%</span>
                                                </div>
                                                <button aria-label="Quitar activo"
                                                    onClick={() => removeAsset(asset.symbol)}
                                                    className="touch-target p-1.5 hover:bg-red-500/20 text-zinc-500 hover:text-red-400 rounded-lg transition-colors"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </m.div>
                                    ))}
                                </AnimatePresence>
                            </div>
                        </div>
                    )}

                    {/* Info Warning if Not 100% */}
                    {assets.length > 0 && totalWeight !== 100 && (
                        <m.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 flex items-start gap-3"
                        >
                            <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                            <p className="text-xs text-blue-200">
                                El peso total de los activos deber ser exactamente 100%. Te falta un <span className="font-bold">{(100 - totalWeight).toFixed(1)}%</span> por asignar.
                            </p>
                        </m.div>
                    )}
                </div>

                {/* Footer Action */}
                <div className="p-6 border-t border-white/5 bg-black/20">
                    <button
                        onClick={handleCreateFund}
                        disabled={loading || totalWeight !== 100 || !fundName.trim() || assets.length === 0}
                        className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-black py-3 rounded-xl font-bold transition disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirmar y Guardar Fondo'}
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
