'use client'

import { useState, useEffect, useRef } from 'react'
import { Search, Loader2, TrendingUp } from 'lucide-react'
import { useDebounce } from '@/hooks/use-debounce'
import { AssetLogo } from '@/components/ui/asset-logo'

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
    const formatSymbolDisplay = (sym: string, type?: string) => {
        if (type === 'CRYPTO' && sym.startsWith('BINANCE:')) {
            const pair = sym.replace('BINANCE:', '');
            if (pair.endsWith('USDT')) return pair.replace('USDT', '/USDT');
            if (pair.endsWith('USD')) return pair.replace('USD', '/USD');
            return pair;
        }
        return sym;
    }

    const [query, setQuery] = useState(formatSymbolDisplay(defaultValue, filterType))
    const [results, setResults] = useState<MarketAsset[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [isOpen, setIsOpen] = useState(false)
    const debouncedQuery = useDebounce(query, 300)
    const dropdownRef = useRef<HTMLDivElement>(null)
    const isInitialMount = useRef(true) // To prevent auto-opening on page load

    useEffect(() => {
        const fetchResults = async () => {
            if (!debouncedQuery || debouncedQuery.length < 1) {
                setResults([])
                setIsOpen(false)
                return
            }

            // If it's the initial load with the default value, don't fetch or open
            if (isInitialMount.current && debouncedQuery === formatSymbolDisplay(defaultValue, filterType)) {
                isInitialMount.current = false
                return
            }

            setIsLoading(true)
            try {
                const typeParam = filterType && filterType !== 'FIAT' ? `&type=${filterType}` : '';
                const res = await fetch(`/api/market/search?q=${encodeURIComponent(debouncedQuery)}${typeParam}`)
                const data = await res.json()
                setResults(data)
                
                // Only open if the user has actually interacted or typed
                if (!isInitialMount.current) {
                    setIsOpen(true)
                }
            } catch (error) {
                console.error("Search fetch error:", error)
            } finally {
                setIsLoading(false)
                isInitialMount.current = false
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
                    className="w-full bg-[var(--btn-bg-disabled)] border border-[var(--btn-border-default)] rounded-xl p-[var(--space-3)] pl-[var(--space-10)] text-white uppercase font-mono tracking-widest focus:border-blue-500/50 outline-none transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--btn-focus-ring)]"
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value)
                        // This allows subsequent results (e.g., when the user types) to open the dropdown
                        isInitialMount.current = false 
                    }}
                    onFocus={() => {
                        if (query.length >= 1) {
                            setIsOpen(true)
                        }
                    }}
                />
                <div className="absolute left-[var(--space-3)] top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]">
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin text-blue-400" /> : <Search className="w-4 h-4" />}
                </div>
            </div>

            {isOpen && results.length > 0 && (
                <div className="absolute z-50 w-full mt-2 bg-[var(--widget-bg)] border border-[var(--widget-border)] rounded-xl shadow-[var(--shadow-xl)] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                    <div className="max-h-60 overflow-y-auto divide-y divide-[var(--widget-border)]">
                        {results.map((asset, index) => (
                            <button
                                key={`${asset.symbol}-${asset.type}-${index}`}
                                type="button"
                                className="w-full flex items-center justify-between p-[var(--space-4)] hover:bg-[var(--btn-bg-hover)] transition-colors duration-[var(--transition-base)] text-left group focus-visible:bg-[var(--btn-bg-hover)] focus-visible:outline-none"
                                onClick={() => {
                                    onSelect(asset)
                                    setQuery(formatSymbolDisplay(asset.symbol, asset.type))
                                    setIsOpen(false)
                                }}
                            >
                                <div className="flex items-center gap-3">
                                    <AssetLogo symbol={asset.symbol} type={asset.type} className="w-8 h-8 flex-shrink-0" />
                                    <div>
                                        <div className="font-bold text-white group-hover:text-blue-400 transition-colors">{asset.symbol}</div>
                                        <div className="text-xs text-[var(--text-tertiary)] line-clamp-1">{asset.name}</div>
                                    </div>
                                </div>
                                <div className="text-[10px] font-bold text-[var(--text-tertiary)] border border-[var(--widget-border)] px-1.5 py-0.5 rounded group-hover:border-blue-500/30 group-hover:text-blue-400 transition-all duration-[var(--transition-base)]">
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
