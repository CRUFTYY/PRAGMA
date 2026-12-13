'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, BookOpen, Clock, Newspaper, RefreshCw, Search, X } from 'lucide-react'

interface MarketNewsArticle {
    uuid: string
    title: string
    publisher: string
    link: string
    providerPublishTime: number
    thumbnail?: string | null
    relatedTickers?: string[]
}

const PAGE_SIZE = 7

function formatRelativeAgo(epochSec: number): string {
    if (!epochSec) return 'reciente'
    const diffMin = Math.max(1, Math.floor((Date.now() - epochSec * 1000) / 60000))
    if (diffMin < 60) return `hace ${diffMin}m`
    if (diffMin < 1440) return `hace ${Math.floor(diffMin / 60)}h`
    return `hace ${Math.floor(diffMin / 1440)}d`
}

export function DashboardNewsClient({ initialSymbols }: { initialSymbols: string[] }) {
    const [activeTab, setActiveTab] = useState<string>('Cartera')
    const [searchedSymbol, setSearchedSymbol] = useState<string | null>(null)
    const [searchMode, setSearchMode] = useState(false)
    const [searchInput, setSearchInput] = useState('')
    const [articles, setArticles] = useState<MarketNewsArticle[]>([])
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)
    const [page, setPage] = useState(1)

    const tabs = useMemo(() => {
        const list = ['Cartera', 'Mercado Global', ...initialSymbols]
        if (searchedSymbol && !list.includes(searchedSymbol)) {
            list.push(searchedSymbol)
        }
        return list
    }, [initialSymbols, searchedSymbol])

    const querySymbolsParam = useMemo(() => {
        if (activeTab === 'Mercado Global') return '_GLOBAL'
        if (activeTab === 'Cartera') {
            return initialSymbols.length > 0 ? initialSymbols.slice(0, 5).join(',') : '_GLOBAL'
        }
        return activeTab
    }, [activeTab, initialSymbols])

    const loadNews = useCallback(async (isManual = false) => {
        if (isManual) setRefreshing(true)
        else setLoading(true)

        try {
            const res = await fetch(`/api/news?symbols=${encodeURIComponent(querySymbolsParam)}`)
            if (!res.ok) {
                setArticles([])
                return
            }
            const data = await res.json()
            setArticles(Array.isArray(data?.news) ? data.news : [])
        } catch {
            setArticles([])
        } finally {
            setLoading(false)
            setRefreshing(false)
        }
    }, [querySymbolsParam])

    useEffect(() => {
        setPage(1)
        loadNews(false)
    }, [loadNews])

    const totalPages = Math.max(1, Math.ceil(articles.length / PAGE_SIZE))
    const safePage = Math.min(page, totalPages)
    const paginated = articles.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
    const leadArticle = safePage === 1 && paginated.length > 0 ? paginated[0] : null
    const gridArticles = leadArticle ? paginated.slice(1) : paginated

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        const clean = searchInput.trim().toUpperCase()
        if (!clean) return
        setSearchedSymbol(clean)
        setActiveTab(clean)
        setSearchInput('')
        setSearchMode(false)
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
                        Noticias de mercado
                    </h1>
                    <p className="text-sm text-[var(--pv2-muted)] mt-0.5">
                        Titulares en vivo vinculados a los activos de tu portafolio o por ticker específico.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 pv2-mono text-[11px] text-[var(--pv2-muted)] px-2.5 py-1 rounded-lg bg-white/[0.03] border border-[var(--pv2-line)]">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        Feed en vivo
                    </span>
                    <button
                        type="button"
                        onClick={() => loadNews(true)}
                        aria-label="Actualizar noticias"
                        className="w-8 h-8 rounded-lg border border-[var(--pv2-line)] bg-white/[0.03] hover:bg-white/[0.08] flex items-center justify-center transition-colors cursor-pointer"
                    >
                        <RefreshCw
                            className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-[var(--pv2-accent)]' : ''}`}
                            aria-hidden="true"
                        />
                    </button>
                </div>
            </div>

            {/* Filtros por ticker + búsqueda */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                    role="tablist"
                    aria-label="Filtrar noticias por símbolo"
                    className="pv2-no-scrollbar flex items-center gap-1.5 overflow-x-auto flex-nowrap sm:flex-wrap pb-0.5"
                >
                    {tabs.map((tab) => {
                        const isSel = activeTab === tab
                        return (
                            <button
                                key={tab}
                                type="button"
                                role="tab"
                                aria-selected={isSel}
                                onClick={() => setActiveTab(tab)}
                                className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                    isSel
                                        ? 'bg-[#f8faf8] text-[#080a09] border-[#f8faf8] font-semibold'
                                        : 'bg-white/[0.03] border-[var(--pv2-line)] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                }`}
                            >
                                {tab}
                            </button>
                        )
                    })}
                </div>

                {searchMode ? (
                    <form onSubmit={handleSearchSubmit} className="flex items-center gap-1.5">
                        <input
                            type="text"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            placeholder="Ej: NVDA, YPF, AL30"
                            autoFocus
                            className="h-8 px-3 rounded-lg bg-[#101312] border border-[var(--pv2-line-strong)] text-xs text-[var(--pv2-ink-strong)] placeholder:text-[var(--pv2-faint)] outline-none"
                        />
                        <button
                            type="submit"
                            className="h-8 px-3 rounded-lg bg-[#f8faf8] text-[#080a09] text-xs font-semibold cursor-pointer"
                        >
                            Buscar
                        </button>
                        <button
                            type="button"
                            onClick={() => setSearchMode(false)}
                            aria-label="Cancelar búsqueda"
                            className="w-8 h-8 rounded-lg border border-[var(--pv2-line)] bg-white/[0.03] text-[var(--pv2-muted)] flex items-center justify-center cursor-pointer"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    </form>
                ) : (
                    <button
                        type="button"
                        onClick={() => setSearchMode(true)}
                        className="inline-flex h-8 items-center gap-1.5 px-3 rounded-lg border border-[var(--pv2-line)] bg-white/[0.03] hover:bg-white/[0.07] text-xs text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] transition-colors cursor-pointer"
                    >
                        <Search className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Buscar ticker</span>
                    </button>
                )}
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="h-36 rounded-2xl bg-[#101312] border border-[var(--pv2-line)] animate-pulse" />
                    ))}
                </div>
            ) : articles.length === 0 ? (
                <div className="pv2-dash-panel p-10 text-center space-y-2">
                    <Newspaper className="w-7 h-7 text-[var(--pv2-faint)] mx-auto" aria-hidden="true" />
                    <p className="text-sm font-medium text-[var(--pv2-ink-strong)]">Sin titulares para {activeTab}</p>
                    <p className="text-xs text-[var(--pv2-muted)]">Probá seleccionar Mercado Global o buscar otro símbolo cotizante.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {leadArticle && (
                        <div className="pv2-dash-panel p-5 sm:p-6 flex flex-col justify-between gap-4">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                <span className="font-medium text-[var(--pv2-accent)]">{leadArticle.publisher}</span>
                                <span className="pv2-mono text-[var(--pv2-faint)]">{formatRelativeAgo(leadArticle.providerPublishTime)}</span>
                            </div>
                            <h2 className="pv2-heading text-lg sm:text-xl text-[var(--pv2-ink-strong)] leading-snug">
                                {leadArticle.title}
                            </h2>
                            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--pv2-line)]">
                                <div className="flex flex-wrap gap-1.5">
                                    {(leadArticle.relatedTickers || []).slice(0, 5).map((t) => (
                                        <Link
                                            key={t}
                                            href={`/dashboard/audit?q=${encodeURIComponent(t)}`}
                                            className="inline-flex items-center gap-1 pv2-mono text-[11px] px-2 py-0.5 rounded bg-white/[0.05] text-[var(--pv2-ink)] hover:text-white"
                                        >
                                            <BookOpen className="w-3 h-3 text-[var(--pv2-accent)]" aria-hidden="true" />
                                            <span>{t}</span>
                                        </Link>
                                    ))}
                                </div>
                                <a
                                    href={leadArticle.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#f8faf8] hover:underline"
                                >
                                    <span>Leer nota completa</span>
                                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                                </a>
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {gridArticles.map((art) => (
                            <a
                                key={art.uuid}
                                href={art.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="pv2-dash-panel group p-5 flex flex-col justify-between gap-3 hover:border-white/[0.18] transition-colors"
                            >
                                <div className="flex items-center justify-between gap-2 text-xs">
                                    <span className="font-medium text-[var(--pv2-muted)] truncate">{art.publisher}</span>
                                    <span className="pv2-mono text-[var(--pv2-faint)] shrink-0">
                                        {formatRelativeAgo(art.providerPublishTime)}
                                    </span>
                                </div>
                                <h3 className="text-sm font-semibold text-[var(--pv2-ink-strong)] group-hover:text-white leading-snug line-clamp-2">
                                    {art.title}
                                </h3>
                                <div className="flex items-center justify-between gap-2 pt-1">
                                    <div className="flex flex-wrap gap-1">
                                        {(art.relatedTickers || []).slice(0, 3).map((t) => (
                                            <span key={t} className="pv2-mono text-[10px] px-1.5 py-0.5 rounded bg-white/[0.05] text-[var(--pv2-accent)]">
                                                {t}
                                            </span>
                                        ))}
                                    </div>
                                    <ArrowUpRight className="w-3.5 h-3.5 text-[var(--pv2-faint)] group-hover:text-[var(--pv2-ink-strong)] shrink-0" aria-hidden="true" />
                                </div>
                            </a>
                        ))}
                    </div>

                    {totalPages > 1 && (
                        <div className="flex items-center justify-between pt-2">
                            <span className="pv2-mono text-xs text-[var(--pv2-muted)]">
                                Página {safePage} de {totalPages}
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={safePage <= 1}
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    className="px-3 py-1.5 rounded-lg border border-[var(--pv2-line)] bg-white/[0.03] text-xs disabled:opacity-40 cursor-pointer"
                                >
                                    Anterior
                                </button>
                                <button
                                    type="button"
                                    disabled={safePage >= totalPages}
                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                    className="px-3 py-1.5 rounded-lg border border-[var(--pv2-line)] bg-white/[0.03] text-xs disabled:opacity-40 cursor-pointer"
                                >
                                    Siguiente
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
