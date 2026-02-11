'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Plus, Loader2, Search } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

import { useDebounce } from '@/hooks/use-debounce'
import { useEffect } from 'react'

export function CreateAlertDialog({ children, onCreated }: { children: React.ReactNode, onCreated?: () => void }) {
    const [open, setOpen] = useState(false)
    const [step, setStep] = useState<'SYMBOL' | 'CONFIG'>('SYMBOL')
    const [symbol, setSymbol] = useState('')
    const [targetPrice, setTargetPrice] = useState('')
    const [condition, setCondition] = useState<'ABOVE' | 'BELOW'>('ABOVE')
    const [loading, setLoading] = useState(false)

    // Search state
    const [query, setQuery] = useState('')
    const debouncedQuery = useDebounce(query, 500)
    const [results, setResults] = useState<any[]>([])
    const [searching, setSearching] = useState(false)

    const router = useRouter()

    useEffect(() => {
        if (!debouncedQuery) {
            setResults([])
            return
        }

        async function search() {
            setSearching(true)
            try {
                // Use API route for server-side search (FINNHUB_API_KEY is available there)
                const res = await fetch(`/api/search?q=${encodeURIComponent(debouncedQuery)}`)
                const data = await res.json()
                setResults(data)
            } catch (e) {
                console.error(e)
            } finally {
                setSearching(false)
            }
        }
        search()
    }, [debouncedQuery])

    const handleSelectSymbol = (sym: string) => {
        setSymbol(sym)
        setStep('CONFIG')
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!symbol || !targetPrice) return

        setLoading(true)
        try {
            const res = await fetch('/api/alerts', {
                method: 'POST',
                body: JSON.stringify({
                    symbol,
                    target_price: parseFloat(targetPrice),
                    condition
                })
            })

            if (!res.ok) {
                const data = await res.json().catch(() => ({}))
                throw new Error(data.error || 'Failed to create alert')
            }

            toast.success('Alerta creada correctamente')
            setOpen(false)
            setStep('SYMBOL')
            setSymbol('')
            setTargetPrice('')
            setQuery('')
            router.refresh()
            if (onCreated) onCreated()
        } catch (error: any) {
            toast.error(error.message || 'Error al crear alerta')
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="bg-zinc-950 border-zinc-800 text-white sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Crear Alerta de Precio</DialogTitle>
                </DialogHeader>

                {step === 'SYMBOL' ? (
                    <div className="space-y-4 pt-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                            <input
                                placeholder="Buscar activo (ej: BTC, AAPL)..."
                                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                autoFocus
                            />
                        </div>

                        <div className="h-[200px] overflow-y-auto space-y-1">
                            {searching ? (
                                <div className="flex justify-center py-4">
                                    <Loader2 className="w-5 h-5 animate-spin text-zinc-500" />
                                </div>
                            ) : results.length > 0 ? (
                                results.map((asset) => (
                                    <button
                                        key={asset.symbol}
                                        onClick={() => handleSelectSymbol(asset.symbol)}
                                        className="w-full flex items-center justify-between p-2 hover:bg-zinc-900 rounded-md transition-colors text-left"
                                    >
                                        <div>
                                            <div className="font-bold text-sm">{asset.symbol}</div>
                                            <div className="text-xs text-zinc-500 truncate max-w-[200px]">{asset.name}</div>
                                        </div>
                                        <div className="text-[10px] bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-400">
                                            {asset.type}
                                        </div>
                                    </button>
                                ))
                            ) : query ? (
                                <div className="text-center text-zinc-500 text-sm py-4">No se encontraron resultados</div>
                            ) : (
                                <div className="text-center text-zinc-600 text-xs py-4">Escribe para buscar...</div>
                            )}
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                        <div className="flex items-center gap-2 p-3 bg-zinc-900 rounded-lg border border-zinc-800">
                            <div className="font-bold text-lg">{symbol}</div>
                            <button
                                type="button"
                                onClick={() => setStep('SYMBOL')}
                                className="text-xs text-purple-400 hover:text-purple-300 ml-auto"
                            >
                                Cambiar
                            </button>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs text-zinc-400 font-bold uppercase">Condición</label>
                                <div className="flex bg-zinc-900 p-1 rounded-lg border border-zinc-800">
                                    <button
                                        type="button"
                                        onClick={() => setCondition('ABOVE')}
                                        className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${condition === 'ABOVE' ? 'bg-zinc-800 text-green-400' : 'text-zinc-500 hover:text-zinc-300'}`}
                                    >
                                        Mayor que
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setCondition('BELOW')}
                                        className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${condition === 'BELOW' ? 'bg-zinc-800 text-red-400' : 'text-zinc-500 hover:text-zinc-300'}`}
                                    >
                                        Menor que
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs text-zinc-400 font-bold uppercase">Precio Objetivo</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-2 text-zinc-500">$</span>
                                    <input
                                        type="number"
                                        step="any"
                                        placeholder="0.00"
                                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-6 pr-4 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        value={targetPrice}
                                        onChange={(e) => setTargetPrice(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading || !targetPrice}
                            className="w-full bg-white text-black py-2 rounded-lg font-bold hover:bg-zinc-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Plus className="w-4 h-4" /> Crear Alerta</>}
                        </button>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    )
}
