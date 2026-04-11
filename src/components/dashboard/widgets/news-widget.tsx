'use client'

import { memo, useEffect, useState, useMemo, useCallback, useRef } from 'react'
import { Newspaper, RefreshCw, Search, Clock } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import { cn } from '@/lib/utils'

interface NewsItem {
    uuid: string
    title: string
    publisher: string
    link: string
    providerPublishTime: number
    thumbnail?: string
    relatedTickers: string[]
}

interface CacheEntry {
    data: NewsItem[]
    timestamp: number
}

interface NewsWidgetProps {
    symbols: string[]
}

const CACHE_TTL = 15 * 60 * 1000 // 15 min

/** Stripea sufijos de exchange: "AAPL.BA" → "AAPL" */
function stripExchangeSuffix(ticker: string): string {
    return ticker.split('.')[0]
}

/** Indicador de frescura relativo al timestamp de caché */
function CacheAge({ timestamp }: { timestamp: number }) {
    const diff = Math.floor((Date.now() - timestamp) / 1000 / 60)
    if (diff < 1) return (
        <span className="flex items-center gap-1 text-[10px] text-emerald-500/70 font-mono">
            <Clock className="w-2.5 h-2.5" /> Ahora
        </span>
    )
    return (
        <span className="flex items-center gap-1 text-[10px] text-zinc-600 font-mono">
            <Clock className="w-2.5 h-2.5" /> hace {diff}m
        </span>
    )
}

export const NewsWidget = memo(function NewsWidget({ symbols }: NewsWidgetProps) {
    // ── Caché como ref — no causa re-renders, elimina el stale closure bug ──
    const cachRef = useRef<Record<string, CacheEntry>>({})

    const [renderTick, setRenderTick] = useState(0) // fuerza re-render cuando caché cambia
    const [isFetching, setIsFetching] = useState(true)
    const [isBackgroundRefresh, setIsBackgroundRefresh] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [activeTab, setActiveTab] = useState('Mercado Global')

    const [searchMode, setSearchMode] = useState(false)
    const [searchValue, setSearchValue] = useState('')
    const [searchedSymbol, setSearchedSymbol] = useState('')

    // AbortController ref para cancelar fetches al cambiar de tab
    const abortRef = useRef<AbortController | null>(null)

    const tabs = useMemo(() => {
        const base = ['Mercado Global', ...[...symbols].sort()]
        if (searchedSymbol && !base.includes(searchedSymbol)) base.push(searchedSymbol)
        return base
    }, [symbols, searchedSymbol])

    const fetchNews = useCallback(async (tab: string, force = false) => {
        const cached = cachRef.current[tab]
        const now = Date.now()

        if (!force && cached && now - cached.timestamp < CACHE_TTL) return

        // Cancelar fetch anterior si existe
        abortRef.current?.abort()
        abortRef.current = new AbortController()
        const signal = abortRef.current.signal

        const hasCache = Boolean(cached?.data?.length)
        if (hasCache) {
            setIsBackgroundRefresh(true)
        } else {
            setIsFetching(true)
        }
        setError(null)

        try {
            let url = '/api/news'
            if (tab === 'Mercado Global') {
                // ^MERV siempre + top portfolio symbols
                const portfolioSymbols = symbols.slice(0, 4).join(',')
                const query = portfolioSymbols ? `^MERV,${portfolioSymbols}` : '^MERV'
                url = `/api/news?symbols=${encodeURIComponent(query)}`
            } else {
                url = `/api/news?symbols=${encodeURIComponent(tab)}`
            }

            const res = await fetch(url, { signal })
            if (!res.ok) throw new Error('Failed to fetch')

            const data = await res.json()
            cachRef.current[tab] = { data: data.news || [], timestamp: Date.now() }
            setRenderTick(t => t + 1) // fuerza re-render con nuevos datos
        } catch (err: any) {
            if (err.name === 'AbortError') return // cambio de tab, ignorar
            console.error(err)
            setError('No se pudieron cargar las noticias.')
        } finally {
            setIsFetching(false)
            setIsBackgroundRefresh(false)
        }
    }, [symbols]) // ← symbols única dep, newsCache ya no está → sin stale closure

    // Fetch al cambiar de tab
    useEffect(() => {
        fetchNews(activeTab)
    }, [activeTab, fetchNews])

    // Background refresh cada 15 min — intervalo estable, sin re-crearse
    useEffect(() => {
        const interval = setInterval(() => fetchNews(activeTab, true), CACHE_TTL)
        return () => clearInterval(interval)
    }, [activeTab, fetchNews])

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault()
        if (searchValue.trim()) {
            const sym = searchValue.trim().toUpperCase()
            setSearchedSymbol(sym)
            setActiveTab(sym)
            setSearchMode(false)
            setSearchValue('')
        }
    }

    const cacheEntry = cachRef.current[activeTab]
    const currentNews = cacheEntry?.data ?? []
    const showSkeleton = isFetching && currentNews.length === 0

    return (
        <div className="w-full relative">
            {/* Header actions */}
            <div className="absolute top-[-36px] right-2 z-10 flex items-center gap-2">
                {cacheEntry && <CacheAge timestamp={cacheEntry.timestamp} />}
                <button
                    onClick={() => fetchNews(activeTab, true)}
                    disabled={isFetching || isBackgroundRefresh}
                    className="p-1.5 text-zinc-500 hover:text-white rounded-md transition-colors disabled:opacity-50"
                    title="Actualizar noticias"
                >
                    <RefreshCw className={cn(
                        "w-3.5 h-3.5",
                        (isFetching || isBackgroundRefresh) && "animate-spin text-emerald-400"
                    )} />
                </button>
            </div>

            <div className="px-4 pb-4">
                {/* Tabs */}
                <div className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-none snap-x relative mask-fade-right items-center">
                    {tabs.map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={cn(
                                "px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-300 snap-start border shrink-0",
                                activeTab === tab
                                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.15)]"
                                    : "bg-zinc-900/50 text-zinc-400 border-white/5 hover:bg-zinc-800 hover:text-zinc-200"
                            )}
                        >
                            {tab}
                        </button>
                    ))}

                    {searchMode ? (
                        <form onSubmit={handleSearch} className="flex items-center shrink-0 animate-in fade-in slide-in-from-right-4 duration-300">
                            <input
                                autoFocus
                                type="text"
                                placeholder="Ticker (ej. AAPL)"
                                value={searchValue}
                                onChange={e => setSearchValue(e.target.value)}
                                onBlur={() => !searchValue && setSearchMode(false)}
                                className="w-32 bg-zinc-950 border border-emerald-500/50 rounded-full text-xs font-mono font-bold text-white px-3 py-1.5 outline-none focus:ring-2 focus:ring-emerald-500/20"
                            />
                        </form>
                    ) : (
                        <button
                            onClick={() => setSearchMode(true)}
                            className="px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-300 snap-start border shrink-0 bg-zinc-900/30 text-zinc-500 border-white/5 hover:bg-zinc-800 hover:text-white flex items-center gap-1.5 ml-1"
                            title="Buscar noticias por símbolo"
                        >
                            <Search className="w-3.5 h-3.5" />
                            Buscar...
                        </button>
                    )}
                </div>

                {/* Background refresh: spinner sutil en lugar de opacidad global */}
                {isBackgroundRefresh && (
                    <div className="flex items-center gap-1.5 mb-2 text-[10px] text-zinc-600 font-mono animate-pulse">
                        <RefreshCw className="w-2.5 h-2.5 animate-spin" />
                        Actualizando...
                    </div>
                )}

                <div className="space-y-4 max-h-[420px] overflow-y-auto pr-2 custom-scrollbar">
                    {showSkeleton ? (
                        <div className="space-y-3">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="animate-pulse flex gap-4 p-3 rounded-xl bg-white/[0.02] border border-white/5">
                                    <div className="w-20 h-20 bg-zinc-800/50 rounded-lg shrink-0" />
                                    <div className="space-y-3 flex-1 py-1">
                                        <div className="h-4 bg-zinc-800/70 rounded w-full" />
                                        <div className="h-4 bg-zinc-800/70 rounded w-3/4" />
                                        <div className="flex justify-between mt-auto">
                                            <div className="h-3 bg-zinc-800/50 rounded w-1/4" />
                                            <div className="h-3 bg-zinc-800/50 rounded w-1/5" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : error ? (
                        <div className="text-sm text-zinc-500 text-center py-8">{error}</div>
                    ) : currentNews.length === 0 ? (
                        <div className="flex flex-col items-center gap-2 py-10">
                            <Newspaper className="w-8 h-8 text-zinc-700" />
                            <p className="text-sm text-zinc-500">Sin noticias recientes para <span className="font-bold text-zinc-400">{activeTab}</span>.</p>
                        </div>
                    ) : (
                        <div className={cn(
                            "gap-4",
                            currentNews.length === 1
                                ? "flex flex-col"
                                : "grid grid-cols-1 md:grid-cols-2"
                        )}>
                            {currentNews.map((item) => {
                                const ageMinutes = Math.floor((Date.now() - item.providerPublishTime * 1000) / 60000)
                                const isFresh = ageMinutes < 60

                                return (
                                    <a
                                        key={item.uuid}
                                        href={item.link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="group flex gap-4 p-3 rounded-xl bg-white/[0.01] border border-white/5 hover:border-zinc-700 hover:bg-white/[0.03] transition-all duration-300 hover:shadow-lg hover:shadow-black/50"
                                    >
                                        {item.thumbnail ? (
                                            <div className="w-20 h-20 shrink-0 overflow-hidden rounded-lg bg-zinc-900 border border-white/5">
                                                <img
                                                    src={item.thumbnail}
                                                    alt={item.title}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                    loading="lazy"
                                                    onError={e => {
                                                        // Fallback al placeholder si la URL está rota
                                                        const parent = (e.target as HTMLImageElement).parentElement
                                                        if (parent) {
                                                            parent.innerHTML = '<div class="w-full h-full flex items-center justify-center"><svg class="w-6 h-6 text-zinc-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 12h6m-6 4h.01" /></svg></div>'
                                                        }
                                                    }}
                                                />
                                            </div>
                                        ) : (
                                            <div className="w-20 h-20 shrink-0 rounded-lg bg-zinc-900/50 flex items-center justify-center border border-white/5 group-hover:bg-zinc-800 transition-colors">
                                                <Newspaper className="w-6 h-6 text-zinc-600 group-hover:text-emerald-500/50 transition-colors" />
                                            </div>
                                        )}

                                        <div className="flex flex-col flex-1 min-w-0 justify-between py-0.5">
                                            <div className="flex items-start gap-1.5">
                                                {isFresh && (
                                                    <span className="mt-0.5 shrink-0 w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                                )}
                                                <h4 className="text-sm font-bold text-zinc-300 group-hover:text-emerald-400 transition-colors line-clamp-2 leading-snug">
                                                    {item.title}
                                                </h4>
                                            </div>

                                            <div className="flex items-center justify-between mt-2">
                                                <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-medium">
                                                    <span className="truncate max-w-[100px] text-zinc-400">{item.publisher}</span>
                                                    <span>•</span>
                                                    <span className="capitalize">
                                                        {formatDistanceToNow(new Date(item.providerPublishTime * 1000), { addSuffix: true, locale: es })}
                                                    </span>
                                                </div>
                                                <div className="flex gap-1.5 overflow-hidden">
                                                    {item.relatedTickers
                                                        ?.map(stripExchangeSuffix)
                                                        .filter((t, i, arr) => arr.indexOf(t) === i) // dedup post-strip
                                                        .filter(t => t !== activeTab) // no mostrar el tab actual
                                                        .slice(0, 3)
                                                        .map(ticker => (
                                                            <span key={ticker} className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-zinc-800/80 text-zinc-400">
                                                                {ticker}
                                                            </span>
                                                        ))
                                                    }
                                                </div>
                                            </div>
                                        </div>
                                    </a>
                                )
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
})
