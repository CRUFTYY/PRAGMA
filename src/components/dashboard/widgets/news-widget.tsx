'use client'

import { memo, useEffect, useState, useMemo, useRef, useCallback } from 'react'
import { Newspaper, RefreshCw } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'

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
    const [news, setNews] = useState<NewsItem[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    // Non-reactive guard for the news fetch
    const lastFetchRef = useRef<{time: number, sig: string}>({ time: 0, sig: '' })
    const symbolsRef = useRef(symbols)
    symbolsRef.current = symbols

    const fetchNews = useCallback(async (isManual = false) => {
        const currentSymbols = symbolsRef.current
        const sig = [...currentSymbols].sort().join(',')
        const now = Date.now()

        // 30 minute lock for news unless manual refresh
        if (!isManual && sig === lastFetchRef.current.sig && (now - lastFetchRef.current.time < 15 * 60 * 1000)) {
            return
        }

        try {
            setLoading(true)
            setError(null)
            
            const topSymbols = currentSymbols.slice(0, 5).join(',')
            const url = topSymbols ? `/api/news?symbols=${topSymbols}` : '/api/news'
            
            const res = await fetch(url)
            if (!res.ok) throw new Error('Failed to fetch')
            
            const data = await res.json()
            setNews(data.news || [])
            lastFetchRef.current = { time: now, sig: sig }
        } catch (err) {
            console.error(err)
            setError('No se pudieron cargar las noticias.')
        } finally {
            setLoading(false)
        }
    }, [])

    const symbolsKey = useMemo(() => [...symbols].sort().join(','), [symbols])

    useEffect(() => {
        fetchNews(false)
        const interval = setInterval(() => fetchNews(false), 30 * 60 * 1000)
        return () => clearInterval(interval)
    }, [symbolsKey, fetchNews])

    return (
        <div className="w-full relative">
            <div className="absolute top-[-36px] right-2 z-10">
                <button 
                    onClick={() => fetchNews(true)}
                    disabled={loading}
                    className="p-1.5 text-zinc-500 hover:text-white rounded-md transition-colors disabled:opacity-50"
                    title="Actualizar noticias"
                >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                </button>
            </div>
            
            <div className="px-4 pb-4">
                <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                    {loading && news.length === 0 ? (
                        <div className="space-y-3">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="animate-pulse flex gap-4 p-3 rounded-lg bg-zinc-900/40">
                                    <div className="w-16 h-16 bg-zinc-800 rounded-md shrink-0"></div>
                                    <div className="space-y-2 flex-1">
                                        <div className="h-4 bg-zinc-800 rounded w-3/4"></div>
                                        <div className="h-3 bg-zinc-800 rounded w-1/4"></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : error ? (
                        <div className="text-sm text-zinc-500 text-center py-8">{error}</div>
                    ) : news.length === 0 ? (
                        <div className="text-sm text-zinc-500 text-center py-8">No hay noticias recientes para tus activos.</div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {news.map((item) => (
                                <a 
                                    key={item.uuid} 
                                    href={item.link} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="group flex gap-4 p-3 rounded-xl border border-transparent hover:border-zinc-800 hover:bg-[var(--btn-bg-hover)] transition-all duration-300"
                                >
                                    {item.thumbnail ? (
                                        <div className="w-20 h-20 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
                                            <img 
                                                src={item.thumbnail} 
                                                alt={item.title} 
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                loading="lazy"
                                            />
                                        </div>
                                    ) : (
                                        <div className="w-20 h-20 shrink-0 rounded-lg bg-zinc-900 flex items-center justify-center border border-zinc-800">
                                            <Newspaper className="w-6 h-6 text-zinc-700" />
                                        </div>
                                    )}
                                    <div className="flex flex-col flex-1 min-w-0 justify-between py-0.5">
                                        <h4 className="text-sm font-bold text-zinc-200 group-hover:text-emerald-400 transition-colors line-clamp-2 leading-snug">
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
                                                    <span key={ticker} className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400">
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
