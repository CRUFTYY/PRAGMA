'use client'

import { useState, useEffect, useRef } from 'react'
import { Search, Loader2, Stock, Bitcoin } from 'lucide-react'
import { useDebounce } from '@/hooks/use-debounce'

export type MarketAsset = {
    symbol: string;
    name: string;
    type: 'STOCK' | 'CRYPTO';
    exchange?: string;
}

interface SmartSearchProps {
    onSelect: (asset: MarketAsset) => void;
    defaultValue?: string;
    filterType?: string;
}

export function SmartSearch({ onSelect, defaultValue = '', filterType }: SmartSearchProps) {
    const [query, setQuery] = useState(defaultValue)
    const [results, setResults] = useState<MarketAsset[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [isOpen, setIsOpen] = useState(false)
    const debouncedQuery = useDebounce(query, 300)
    const dropdownRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const fetchResults = async () => {
            if (!debouncedQuery || debouncedQuery.length < 2) {
                setResults([])
                return
            }

            setIsLoading(true)
            try {
                const typeParam = filterType && filterType !== 'FIAT' ? `&type=${filterType}` : '';
                const res = await fetch(`/api/market/search?q=${encodeURIComponent(debouncedQuery)}${typeParam}`)
                const data = await res.json()
                setResults(data)
                setIsOpen(true)
            } catch (error) {
                console.error("Search fetch error:", error)
            } finally {
                setIsLoading(false)
            }
        }

        fetchResults()
    }, [debouncedQuery])

    // Close dropdown on click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    return (
        <div className="relative w-full" ref={dropdownRef}>
            <div className="relative">
                <input
                    type="text"
                    placeholder="Busca un activo (ej: Apple, Bitcoin, CVX...)"
                    className="w-full bg-black border border-zinc-800 rounded-xl p-3 pl-10 text-white uppercase font-mono tracking-widest focus:border-blue-500/50 outline-none transition-all"
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value)
                        setIsOpen(true)
                    }}
                    onFocus={() => query.length >= 2 && setIsOpen(true)}
                />
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500">
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin text-blue-400" /> : <Search className="w-4 h-4" />}
                </div>
            </div>

            {isOpen && results.length > 0 && (
                <div className="absolute z-50 w-full mt-2 bg-stone-900 border border-white/10 rounded-xl shadow-2xl overflow-hidden backdrop-blur-xl animate-in fade-in zoom-in-95 duration-200">
                    <div className="max-h-60 overflow-y-auto divide-y divide-white/5">
                        {results.map((asset) => (
                            <button
                                key={`${asset.symbol}-${asset.type}`}
                                type="button"
                                className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors text-left group"
                                onClick={() => {
                                    onSelect(asset)
                                    setQuery(asset.symbol)
                                    setIsOpen(false)
                                }}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-zinc-400 group-hover:text-white transition-colors">
                                        {asset.type === 'CRYPTO' ? <span className="text-[10px] font-bold">₿</span> : <span className="text-[10px] font-bold">$</span>}
                                    </div>
                                    <div>
                                        <div className="font-bold text-white group-hover:text-blue-400 transition-colors">{asset.symbol}</div>
                                        <div className="text-xs text-zinc-500 line-clamp-1">{asset.name}</div>
                                    </div>
                                </div>
                                <div className="text-[10px] font-bold text-zinc-600 border border-zinc-800 px-1.5 py-0.5 rounded group-hover:border-blue-500/30 group-hover:text-blue-400 transition-all">
                                    {asset.type}
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
