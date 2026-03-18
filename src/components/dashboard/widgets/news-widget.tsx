'use client'

import { memo, useEffect, useState, useMemo, useCallback } from 'react'
import { Newspaper, RefreshCw, Search } from 'lucide-react'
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

interface NewsWidgetProps {
    symbols: string[]
}

export const NewsWidget = memo(function NewsWidget({ symbols }: NewsWidgetProps) {
    // Cache stores data per tab to allow instant switching
    const [newsCache, setNewsCache] = useState<Record<string, { data: NewsItem[], timestamp: number }>>({})
    const [isFetching, setIsFetching] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [activeTab, setActiveTab] = useState('Mercado Global')
    
    // Manual search state
    const [searchMode, setSearchMode] = useState(false)
    const [searchValue, setSearchValue] = useState('')
    const [searchedSymbol, setSearchedSymbol] = useState('')

    // Dynamic tabs based on user's portfolio and active search
    const tabs = useMemo(() => {
        const base = ['Mercado Global', ...[...symbols].sort()]
        if (searchedSymbol && !base.includes(searchedSymbol)) {
            base.push(searchedSymbol)
        }
        return base
    }, [symbols, searchedSymbol])

    const fetchNews = useCallback(async (tab: string, force = false) => {
        const cached = newsCache[tab]
        const now = Date.now()
        
        // Cache valid for 15 minutes unless forced refresh
        if (!force && cached && (now - cached.timestamp < 15 * 60 * 1000)) {
            return;
        }

        try {
            // Only show hard loading skeleton if we have NO cached data for this tab at all
            if (!cached?.data?.length) setIsFetching(true)
            setError(null)
            
            let url = '/api/news'
            if (tab === 'Mercado Global') {
                const topSymbols = symbols.slice(0, 5).join(',')
                url = topSymbols ? `/api/news?symbols=${topSymbols}` : '/api/news'
            } else {
                // Specific symbol tab
                url = `/api/news?symbols=${tab}`
            }
            
            const res = await fetch(url)
            if (!res.ok) throw new Error('Failed to fetch')
            
            const data = await res.json()
            setNewsCache(prev => ({
                ...prev,
                [tab]: { data: data.news || [], timestamp: now }
            }))
        } catch (err) {
            console.error(err)
            setError('No se pudieron cargar las noticias.')
        } finally {
            setIsFetching(false)
        }
    }, [symbols, newsCache])

    // Trigger fetch on tab change (cache handling inside fetchNews)
    useEffect(() => {
        fetchNews(activeTab)
    }, [activeTab, fetchNews])

    // Background refresh for active tab every 15 mins
    useEffect(() => {
        const interval = setInterval(() => fetchNews(activeTab, true), 15 * 60 * 1000)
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

    const currentNews = newsCache[activeTab]?.data || []
    const showSkeleton = isFetching && currentNews.length === 0

    return (
        <div className="w-full relative">
            <div className="absolute top-[-36px] right-2 z-10">
                <button 
                    onClick={() => fetchNews(activeTab, true)}
                    disabled={isFetching}
                    className="p-1.5 text-zinc-500 hover:text-white rounded-md transition-colors disabled:opacity-50"
                    title="Actualizar noticias actuales"
                >
                    <RefreshCw className={cn("w-3.5 h-3.5", isFetching && "animate-spin text-emerald-400")} />
                </button>
            </div>
            
            <div className="px-4 pb-4">
                {/* TradingView-style symbol tabs */}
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
                    
                    {/* Search Field for arbitrary tickers */}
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
                            title="Buscar noticias por Símbolo"
                        >
                            <Search className="w-3.5 h-3.5" />
                            Buscar...
                        </button>
                    )}
                </div>

                <div className={cn("space-y-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar transition-opacity duration-300", isFetching ? "opacity-60" : "opacity-100")}>
                    {showSkeleton ? (
                        <div className="space-y-3">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="animate-pulse flex gap-4 p-3 rounded-xl bg-white/[0.02] border border-white/5">
                                    <div className="w-20 h-20 bg-zinc-800/50 rounded-lg shrink-0"></div>
                                    <div className="space-y-3 flex-1 py-1">
                                        <div className="h-4 bg-zinc-800/70 rounded w-full"></div>
                                        <div className="h-4 bg-zinc-800/70 rounded w-3/4"></div>
                                        <div className="flex justify-between mt-auto">
                                            <div className="h-3 bg-zinc-800/50 rounded w-1/4"></div>
                                            <div className="h-3 bg-zinc-800/50 rounded w-1/5"></div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : error ? (
                        <div className="text-sm text-zinc-500 text-center py-8">{error}</div>
                    ) : currentNews.length === 0 ? (
                        <div className="text-sm text-zinc-500 text-center py-8">No hay noticias recientes para {activeTab}.</div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {currentNews.map((item) => (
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
                                            />
                                        </div>
                                    ) : (
                                        <div className="w-20 h-20 shrink-0 rounded-lg bg-zinc-900/50 flex items-center justify-center border border-white/5 group-hover:bg-zinc-800 transition-colors">
                                            <Newspaper className="w-6 h-6 text-zinc-600 group-hover:text-emerald-500/50 transition-colors" />
                                        </div>
                                    )}
                                    <div className="flex flex-col flex-1 min-w-0 justify-between py-0.5">
                                        <h4 className="text-sm font-bold text-zinc-300 group-hover:text-emerald-400 transition-colors line-clamp-2 leading-snug">
                                            {item.title}
                                        </h4>
                                        <div className="flex items-center justify-between mt-2">
                                            <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-medium">
                                                <span className="truncate max-w-[100px] text-zinc-400">{item.publisher}</span>
                                                <span>•</span>
                                                <span className="capitalize">{formatDistanceToNow(new Date(item.providerPublishTime * 1000), { addSuffix: true, locale: es })}</span>
                                            </div>
                                            <div className="flex gap-1.5 overflow-hidden">
                                                {item.relatedTickers?.slice(0, 3).map(ticker => (
                                                    <span key={ticker} className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-zinc-800/80 text-zinc-400">
                                                        {ticker}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </a>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
})
