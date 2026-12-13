'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
    BookOpen,
    Clock,
    ExternalLink,
    Newspaper,
    RefreshCw,
    Search,
    ShieldCheck,
    X,
} from 'lucide-react'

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

const TRUSTED_PUBLISHERS = [
    'bloomberg',
    'reuters',
    'wall street journal',
    'wsj',
    'financial times',
    'cnbc',
    'barron',
    'marketwatch',
    'yahoo finance',
    'seeking alpha',
    'el cronista',
    'ambito',
    'ámbito',
    'iprofesional',
    'coindesk',
    'cointelegraph',
    'associated press',
    'ap news',
]

function isTrustedPublisher(publisher?: string): boolean {
    if (!publisher) return false
    const lower = publisher.toLowerCase()
    return TRUSTED_PUBLISHERS.some((p) => lower.includes(p))
}

function buildReaderHref(art: MarketNewsArticle): string {
    const params = new URLSearchParams({
        src: art.link,
        pub: art.publisher || 'PRAGMA News',
        ts: String(art.providerPublishTime || Math.floor(Date.now() / 1000)),
        t: art.title,
    })
    if (art.thumbnail) {
        params.set('thumb', art.thumbnail)
    }
    return `/dashboard/news/${encodeURIComponent(art.uuid || 'article')}?${params.toString()}`
}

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
    const [trustedOnly, setTrustedOnly] = useState(false)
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

    const filteredArticles = useMemo(() => {
        if (!trustedOnly) return articles
        return articles.filter((a) => isTrustedPublisher(a.publisher))
    }, [articles, trustedOnly])

    const totalPages = Math.max(1, Math.ceil(filteredArticles.length / PAGE_SIZE))
    const safePage = Math.min(page, totalPages)
    const paginated = filteredArticles.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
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
                        Lectura editorial integrada con traductor al español y foco tipográfico ajustable.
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

            {/* Filtros por ticker, fuentes verificadas y búsqueda */}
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

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => {
                            setTrustedOnly((v) => !v)
                            setPage(1)
                        }}
                        aria-pressed={trustedOnly}
                        className={`inline-flex h-8 items-center gap-1.5 px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                            trustedOnly
                                ? 'bg-[var(--pv2-accent-soft)] border-[var(--pv2-accent-border)] text-[var(--pv2-accent)] font-semibold'
                                : 'bg-white/[0.03] border-[var(--pv2-line)] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                        }`}
                    >
                        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Verificadas</span>
                    </button>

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
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className={`h-44 rounded-2xl bg-[#101312] border border-[var(--pv2-line)] animate-pulse ${i === 1 ? 'md:col-span-2 lg:col-span-3 h-52' : ''}`} />
                    ))}
                </div>
            ) : filteredArticles.length === 0 ? (
                <div className="pv2-dash-panel p-10 text-center space-y-3">
                    <Newspaper className="w-7 h-7 text-[var(--pv2-faint)] mx-auto" aria-hidden="true" />
                    <p className="text-sm font-medium text-[var(--pv2-ink-strong)]">
                        Sin titulares para {activeTab}{trustedOnly ? ' bajo el filtro de fuentes verificadas' : ''}
                    </p>
                    <p className="text-xs text-[var(--pv2-muted)]">
                        Probá desactivar el filtro o cambiar a Mercado Global.
                    </p>
                    <div className="flex justify-center gap-2 pt-1">
                        {trustedOnly && (
                            <button
                                type="button"
                                onClick={() => setTrustedOnly(false)}
                                className="px-3.5 py-1.5 rounded-lg border border-[var(--pv2-line)] text-xs text-[var(--pv2-ink)] hover:bg-white/[0.06] cursor-pointer"
                            >
                                Mostrar todas las fuentes
                            </button>
                        )}
                        {activeTab !== 'Mercado Global' && (
                            <button
                                type="button"
                                onClick={() => setActiveTab('Mercado Global')}
                                className="bg-[#f8faf8] text-[#080a09] px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                            >
                                Ir a Mercado Global
                            </button>
                        )}
                    </div>
                </div>
            ) : (
                <div className="space-y-5">
                    {/* Nota Principal Editorial */}
                    {leadArticle && (
                        <article className="pv2-dash-stage overflow-hidden p-5 sm:p-7">
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                                <div className={`${leadArticle.thumbnail ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-4`}>
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div className="flex flex-wrap items-center gap-2.5 text-xs">
                                            <span className="inline-flex items-center gap-1.5 font-medium text-[var(--pv2-ink-strong)]">
                                                {isTrustedPublisher(leadArticle.publisher) && (
                                                    <ShieldCheck className="w-3.5 h-3.5 text-[var(--pv2-accent)] shrink-0" aria-label="Fuente verificada" />
                                                )}
                                                <span>{leadArticle.publisher}</span>
                                            </span>
                                            <span className="pv2-mono text-[var(--pv2-faint)]">
                                                {formatRelativeAgo(leadArticle.providerPublishTime)}
                                            </span>
                                        </div>

                                        {(leadArticle.relatedTickers || []).length > 0 && (
                                            <div className="flex flex-wrap gap-1.5">
                                                {(leadArticle.relatedTickers || []).slice(0, 5).map((t) => (
                                                    <Link
                                                        key={t}
                                                        href={`/dashboard/audit?q=${encodeURIComponent(t)}`}
                                                        className="inline-flex items-center gap-1 pv2-mono text-[11px] px-2.5 py-0.5 rounded-md bg-white/[0.05] border border-white/10 text-[var(--pv2-ink)] hover:border-[var(--pv2-accent)] hover:text-white transition-colors"
                                                    >
                                                        <BookOpen className="w-3 h-3 text-[var(--pv2-accent)]" aria-hidden="true" />
                                                        <span>{t}</span>
                                                    </Link>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <Link href={buildReaderHref(leadArticle)} className="block group">
                                        <h2 className="pv2-heading text-xl sm:text-2xl lg:text-[1.65rem] text-[var(--pv2-ink-strong)] group-hover:text-[var(--pv2-accent)] transition-colors leading-snug">
                                            {leadArticle.title}
                                        </h2>
                                    </Link>

                                    <div className="flex flex-wrap items-center gap-3 pt-1">
                                        <Link
                                            href={buildReaderHref(leadArticle)}
                                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#f8faf8] hover:bg-white text-[#080a09] text-xs font-semibold transition-colors"
                                        >
                                            <span>Leer con formato y traductor</span>
                                        </Link>
                                        <a
                                            href={leadArticle.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--pv2-line)] bg-white/[0.02] hover:bg-white/[0.06] text-xs text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] transition-colors"
                                        >
                                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                                            <span>Fuente externa</span>
                                        </a>
                                    </div>
                                </div>

                                {leadArticle.thumbnail && (
                                    <Link
                                        href={buildReaderHref(leadArticle)}
                                        className="lg:col-span-4 block overflow-hidden rounded-xl border border-[var(--pv2-line)] bg-black/40 aspect-[16/10] group"
                                    >
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src={leadArticle.thumbnail}
                                            alt={leadArticle.title}
                                            className="w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-[1.02] transition-[transform,opacity] duration-300"
                                            loading="eager"
                                        />
                                    </Link>
                                )}
                            </div>
                        </article>
                    )}

                    {/* Grilla Editorial de Notas */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {gridArticles.map((art) => (
                            <article
                                key={art.uuid}
                                className="pv2-dash-panel overflow-hidden flex flex-col justify-between hover:border-white/[0.18] transition-colors"
                            >
                                <Link href={buildReaderHref(art)} className="block group flex-1">
                                    {art.thumbnail && (
                                        <div className="w-full h-36 overflow-hidden border-b border-[var(--pv2-line)] bg-black/40">
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                                src={art.thumbnail}
                                                alt={art.title}
                                                className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-[1.03] transition-[transform,opacity] duration-300"
                                                loading="lazy"
                                            />
                                        </div>
                                    )}
                                    <div className="p-5 space-y-2.5">
                                        <div className="flex items-center justify-between gap-2 text-xs">
                                            <span className="inline-flex items-center gap-1 font-medium text-[var(--pv2-muted)] truncate">
                                                {isTrustedPublisher(art.publisher) && (
                                                    <ShieldCheck className="w-3 h-3 text-[var(--pv2-accent)] shrink-0" aria-label="Fuente verificada" />
                                                )}
                                                <span className="truncate">{art.publisher}</span>
                                            </span>
                                            <span className="pv2-mono text-[11px] text-[var(--pv2-faint)] shrink-0">
                                                {formatRelativeAgo(art.providerPublishTime)}
                                            </span>
                                        </div>
                                        <h3 className="pv2-heading text-[15px] text-[var(--pv2-ink-strong)] group-hover:text-[var(--pv2-accent)] transition-colors leading-snug line-clamp-3">
                                            {art.title}
                                        </h3>
                                    </div>
                                </Link>

                                <div className="px-5 pb-4 pt-2 border-t border-[var(--pv2-line-soft)] flex items-center justify-between gap-2">
                                    <div className="flex flex-wrap gap-1">
                                        {(art.relatedTickers || []).slice(0, 3).map((t) => (
                                            <button
                                                key={t}
                                                type="button"
                                                onClick={() => setActiveTab(t)}
                                                className="pv2-mono text-[10px] px-1.5 py-0.5 rounded bg-white/[0.05] text-[var(--pv2-accent)] hover:bg-white/[0.1] cursor-pointer"
                                            >
                                                {t}
                                            </button>
                                        ))}
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <Link
                                            href={buildReaderHref(art)}
                                            className="text-[11px] font-medium text-[var(--pv2-ink)] hover:text-white transition-colors"
                                        >
                                            Leer →
                                        </Link>
                                        <a
                                            href={art.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label="Abrir fuente externa"
                                            className="p-1 rounded text-[var(--pv2-faint)] hover:text-[var(--pv2-ink-strong)] transition-colors"
                                        >
                                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                        </a>
                                    </div>
                                </div>
                            </article>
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
