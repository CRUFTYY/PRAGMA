'use client'

import { memo, useEffect, useState, useMemo, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Newspaper, RefreshCw, Search, Clock, ExternalLink, ShieldCheck, ChevronLeft, ChevronRight } from 'lucide-react'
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
const PAGE_SIZE = 6

/**
 * Fuentes financieras de alta confiabilidad.
 * Comparación en lowercase contra item.publisher.toLowerCase()
 */
const TRUSTED_SOURCES = new Set([
    // Internacionales tier 1
    'reuters', 'bloomberg', 'financial times', 'ft.com',
    'wall street journal', 'wsj', 'the economist',
    "barron's", 'barrons', 'marketwatch', 'cnbc', 'morningstar',
    // Internacionales tier 2
    'seeking alpha', 'the motley fool', 'motley fool',
    'benzinga', 'thestreet', 'the street', 'investing.com',
    'yahoo finance', 'forbes', 'business insider', 'fortune',
    'ap', 'associated press', 'ap finance',
    // Argentinas
    'el cronista', 'cronista', 'ámbito', 'ambito',
    'ámbito financiero', 'ambito financiero',
    'iprofesional', 'infobae', 'la nación', 'la nacion',
    'perfil', 'clarín', 'clarin',
])

/** Stripea sufijos de exchange: "AAPL.BA" → "AAPL" */
function stripExchangeSuffix(ticker: string): string {
    return ticker.split('.')[0]
}

/** Indicador de frescura — se actualiza cada minuto */
function CacheAge({ timestamp }: { timestamp: number }) {
    const [now, setNow] = useState(() => Date.now())

    useEffect(() => {
        const id = setInterval(() => setNow(Date.now()), 60_000)
        return () => clearInterval(id)
    }, [])

    const diff = Math.floor((now - timestamp) / 1000 / 60)
    if (diff < 1) return (
        <span className="flex items-center gap-1 text-micro text-emerald-400 font-mono">
            <Clock className="w-2.5 h-2.5" /> Ahora
        </span>
    )
    return (
        <span className="flex items-center gap-1 text-micro text-zinc-500 font-mono">
            <Clock className="w-2.5 h-2.5" /> hace {diff}m
        </span>
    )
}

/** Imagen de noticia con fallback React (sin innerHTML) */
function NewsImage({ src, alt }: { src: string; alt: string }) {
    const [error, setError] = useState(false)

    if (error) return (
        <div className="w-full h-full flex items-center justify-center">
            <Newspaper className="w-6 h-6 text-zinc-500" />
        </div>
    )

    return (
        <img
            src={src}
            alt={alt}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
            onError={() => setError(true)}
        />
    )
}

export const NewsWidget = memo(function NewsWidget({ symbols }: NewsWidgetProps) {
    const cachRef = useRef<Record<string, CacheEntry>>({})

    const [renderTick, setRenderTick] = useState(0)
    const [isFetching, setIsFetching] = useState(true)
    const [isBackgroundRefresh, setIsBackgroundRefresh] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [activeTab, setActiveTab] = useState('Mercado Global')

    const [searchMode, setSearchMode] = useState(false)
    const [searchValue, setSearchValue] = useState('')
    const [searchedSymbol, setSearchedSymbol] = useState('')

    const [trustedOnly, setTrustedOnly] = useState(false)
    const [page, setPage] = useState(1)

    const router = useRouter()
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
                // _GLOBAL = noticias generales de mercado; la API busca cada término por separado
                const query = ['_GLOBAL', ...symbols.slice(0, 4)].join(',')
                url = `/api/news?symbols=${encodeURIComponent(query)}`
            } else {
                url = `/api/news?symbols=${encodeURIComponent(tab)}`
            }

            const res = await fetch(url, { signal })
            if (!res.ok) {
                setError('No se pudieron cargar las noticias actualizadas.')
                return
            }

            const data = await res.json()
            cachRef.current[tab] = { data: data.news || [], timestamp: Date.now() }
            setRenderTick(t => t + 1)
        } catch (err: any) {
            if (err.name === 'AbortError') return
            setError('No se pudieron cargar las noticias actualizadas.')
        } finally {
            setIsFetching(false)
            setIsBackgroundRefresh(false)
        }
    }, [symbols])

    useEffect(() => {
        fetchNews(activeTab)
    }, [activeTab, fetchNews])

    useEffect(() => {
        const interval = setInterval(() => fetchNews(activeTab, true), CACHE_TTL)
        return () => clearInterval(interval)
    }, [activeTab, fetchNews])

    // Resetear página al cambiar tab o filtro
    useEffect(() => { setPage(1) }, [activeTab, trustedOnly])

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

    const closeSearch = () => {
        setSearchMode(false)
        setSearchValue('')
    }

    const cacheEntry = cachRef.current[activeTab]
    const currentNews = cacheEntry?.data ?? []
    const showSkeleton = isFetching && currentNews.length === 0

    // Filtro fuentes confiables
    const filteredNews = trustedOnly
        ? currentNews.filter(item => TRUSTED_SOURCES.has(item.publisher.toLowerCase()))
        : currentNews

    // Paginación
    const totalPages = Math.max(1, Math.ceil(filteredNews.length / PAGE_SIZE))
    const safePage = Math.min(page, totalPages)
    const paginatedNews = filteredNews.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

    const openArticle = (item: typeof paginatedNews[0]) => {
        const params = new URLSearchParams({
            src: item.link,
            pub: item.publisher,
            ts:  String(item.providerPublishTime),
            t:   item.title,
            ...(item.thumbnail ? { thumb: item.thumbnail } : {}),
        })
        router.push(`/dashboard/news/${item.uuid}?${params.toString()}`)
    }

    return (
        <div className="w-full relative">
                {/* Header actions — CacheAge + Refresh */}
                <div className="absolute top-[-36px] right-2 z-10 flex items-center gap-1.5">
                    {cacheEntry && <CacheAge timestamp={cacheEntry.timestamp} />}
                    <button
                        onClick={() => fetchNews(activeTab, true)}
                        disabled={isFetching || isBackgroundRefresh}
                        className="touch-target p-1.5 text-zinc-500 hover:text-white rounded-md transition-colors disabled:opacity-50"
                        aria-label="Actualizar noticias"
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
                        {/* El tablist contiene solo las pestañas; filtro y búsqueda quedan fuera (ARIA) */}
                        <div role="tablist" aria-label="Filtrar noticias por símbolo" className="flex gap-2 items-center">
                        {tabs.map(tab => (
                            <button
                                key={tab}
                                role="tab"
                                aria-selected={activeTab === tab}
                                onClick={() => setActiveTab(tab)}
                                className={cn(
                                    "px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition duration-300 snap-start border shrink-0",
                                    activeTab === tab
                                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.15)]"
                                        : "bg-zinc-900/50 text-zinc-400 border-white/5 hover:bg-zinc-800 hover:text-zinc-200"
                                )}
                            >
                                {tab}
                            </button>
                        ))}
                        </div>

                        {/* Divisor visual */}
                        <div className="w-px h-4 bg-white/10 shrink-0 mx-1" />

                        {/* Filtro fuentes confiables */}
                        <button
                            onClick={() => setTrustedOnly(v => !v)}
                            aria-pressed={trustedOnly}
                            title="Mostrar solo fuentes confiables"
                            className={cn(
                                "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition duration-200 snap-start border shrink-0",
                                trustedOnly
                                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.15)]"
                                    : "bg-zinc-900/50 text-zinc-400 border-white/5 hover:bg-zinc-800 hover:text-zinc-200"
                            )}
                        >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Verificadas
                        </button>

                        {searchMode ? (
                            <form onSubmit={handleSearch} className="flex items-center shrink-0 animate-in fade-in slide-in-from-right-4 duration-300">
                                <input
                                    autoFocus
                                    type="text"
                                    placeholder="Ticker (ej. AAPL)"
                                    value={searchValue}
                                    onChange={e => setSearchValue(e.target.value)}
                                    onBlur={() => !searchValue && closeSearch()}
                                    onKeyDown={e => e.key === 'Escape' && closeSearch()}
                                    aria-label="Buscar noticias por ticker"
                                    className="w-32 bg-zinc-950 border border-emerald-500/50 rounded-full text-xs font-mono font-bold text-white px-3 py-1.5 outline-none focus:ring-2 focus:ring-emerald-500/20"
                                />
                            </form>
                        ) : (
                            <button
                                onClick={() => setSearchMode(true)}
                                aria-label="Buscar noticias por símbolo"
                                className="px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition duration-300 snap-start border shrink-0 bg-zinc-900/30 text-zinc-500 border-white/5 hover:bg-zinc-800 hover:text-white flex items-center gap-1.5 ml-1"
                            >
                                <Search className="w-3.5 h-3.5" />
                                Buscar...
                            </button>
                        )}
                    </div>

                    {/* Background refresh indicator */}
                    {isBackgroundRefresh && (
                        <div className="flex items-center gap-1.5 mb-2 text-micro text-zinc-500 font-mono animate-pulse">
                            <RefreshCw className="w-2.5 h-2.5 animate-spin" />
                            Actualizando...
                        </div>
                    )}

                    {/* Lista de noticias */}
                    <div className="space-y-4">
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
                        ) : filteredNews.length === 0 ? (
                            <div className="flex flex-col items-center gap-2 py-10">
                                <Newspaper className="w-8 h-8 text-zinc-500" />
                                {trustedOnly && currentNews.length > 0 ? (
                                    <div className="text-center">
                                        <p className="text-sm text-zinc-500 mb-2">
                                            Sin fuentes confiables para <span className="font-bold text-zinc-400">{activeTab}</span>.
                                        </p>
                                        <button
                                            onClick={() => setTrustedOnly(false)}
                                            className="text-xs text-emerald-500/70 hover:text-emerald-400 transition-colors underline underline-offset-2"
                                        >
                                            Ver todas las fuentes
                                        </button>
                                    </div>
                                ) : (
                                    <p className="text-sm text-zinc-500">
                                        Sin noticias recientes para <span className="font-bold text-zinc-400">{activeTab}</span>.
                                    </p>
                                )}
                            </div>
                        ) : (
                            <div className={cn(
                                "gap-3",
                                paginatedNews.length === 1
                                    ? "flex flex-col"
                                    : "grid grid-cols-1 md:grid-cols-2"
                            )}>
                                {paginatedNews.map((item) => {
                                    const ageMinutes = Math.floor((Date.now() - item.providerPublishTime * 1000) / 60000)
                                    const isFresh = ageMinutes < 60
                                    const isTrusted = TRUSTED_SOURCES.has(item.publisher.toLowerCase())

                                    return (
                                        <div
                                            key={item.uuid}
                                            role="article"
                                            onClick={() => openArticle(item)}
                                            className="group flex gap-4 p-3 rounded-xl bg-white/[0.01] border border-white/5 hover:border-zinc-700 hover:bg-white/[0.03] transition duration-300 hover:shadow-lg hover:shadow-black/50 cursor-pointer"
                                        >
                                            {item.thumbnail ? (
                                                <div className="w-20 h-20 shrink-0 overflow-hidden rounded-lg bg-zinc-900 border border-white/5">
                                                    <NewsImage src={item.thumbnail} alt={item.title} />
                                                </div>
                                            ) : (
                                                <div className="w-20 h-20 shrink-0 rounded-lg bg-zinc-900/50 flex items-center justify-center border border-white/5 group-hover:bg-zinc-800 transition-colors">
                                                    <Newspaper className="w-6 h-6 text-zinc-500 group-hover:text-emerald-500/50 transition-colors" />
                                                </div>
                                            )}

                                            <div className="flex flex-col flex-1 min-w-0 justify-between py-0.5">
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="flex items-start gap-1.5 min-w-0">
                                                        {isFresh && (
                                                            <span className="mt-1 shrink-0 w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                                        )}
                                                        <h4 className="text-sm font-bold text-zinc-300 group-hover:text-emerald-400 transition-colors line-clamp-2 leading-snug">
                                                            {item.title}
                                                        </h4>
                                                    </div>
                                                    <ExternalLink
                                                        className="w-3 h-3 shrink-0 mt-0.5 text-zinc-500 opacity-0 group-hover:opacity-100 group-hover:text-zinc-400 transition duration-200"
                                                        aria-hidden
                                                    />
                                                </div>

                                                <div className="flex items-center justify-between mt-2">
                                                    <div className="flex items-center gap-1.5 text-xs text-zinc-500 font-medium">
                                                        {isTrusted && (
                                                            <ShieldCheck className="w-3 h-3 text-emerald-500/60 shrink-0" aria-label="Fuente confiable" />
                                                        )}
                                                        <span className="truncate max-w-[90px] text-zinc-400">{item.publisher}</span>
                                                        <span>•</span>
                                                        <span className="capitalize whitespace-nowrap">
                                                            {formatDistanceToNow(new Date(item.providerPublishTime * 1000), { addSuffix: true, locale: es })}
                                                        </span>
                                                    </div>
                                                    <div className="flex gap-1.5 overflow-hidden">
                                                        {item.relatedTickers
                                                            ?.map(stripExchangeSuffix)
                                                            .filter((t, i, arr) => arr.indexOf(t) === i)
                                                            .filter(t => t !== activeTab)
                                                            .slice(0, 3)
                                                            .map(ticker => (
                                                                <button
                                                                    key={ticker}
                                                                    onClick={e => { e.stopPropagation(); setActiveTab(ticker) }}
                                                                    aria-label={`Ver noticias de ${ticker}`}
                                                                    className="text-micro font-bold px-1.5 py-0.5 rounded bg-zinc-800/80 text-zinc-400 hover:bg-zinc-700 hover:text-white transition-colors"
                                                                >
                                                                    {ticker}
                                                                </button>
                                                            ))
                                                        }
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </div>

                    {/* Paginación */}
                    {!showSkeleton && !error && filteredNews.length > PAGE_SIZE && (
                        <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/[0.04]">
                            <button
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={safePage <= 1}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-500 hover:text-white hover:bg-white/5 transition disabled:opacity-25 disabled:cursor-not-allowed"
                                aria-label="Página anterior"
                            >
                                <ChevronLeft className="w-3.5 h-3.5" />
                                Anterior
                            </button>

                            <div className="flex items-center gap-1.5">
                                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                                    <button
                                        key={p}
                                        onClick={() => setPage(p)}
                                        aria-label={`Página ${p}`}
                                        aria-current={p === safePage ? 'page' : undefined}
                                        className={cn(
                                            "w-6 h-6 rounded-md text-micro font-bold transition",
                                            p === safePage
                                                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                                : "text-zinc-500 hover:text-zinc-300 hover:bg-white/5"
                                        )}
                                    >
                                        {p}
                                    </button>
                                ))}
                            </div>

                            <button
                                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                disabled={safePage >= totalPages}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-500 hover:text-white hover:bg-white/5 transition disabled:opacity-25 disabled:cursor-not-allowed"
                                aria-label="Página siguiente"
                            >
                                Siguiente
                                <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    )}
                </div>
            </div>
    )
})
