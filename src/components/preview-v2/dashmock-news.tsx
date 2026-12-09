'use client'

import { useMemo, useState } from 'react'
import {
    ChevronLeft,
    ChevronRight,
    Clock,
    Newspaper,
    RefreshCw,
    Search,
    ShieldCheck,
    X,
} from 'lucide-react'
import { AssetLogo } from '@/components/ui/asset-logo'
import { DEMO_NEWS, type DemoNewsArticle, type DemoThesis } from './demo-data'

const PAGE_SIZE = 6

interface DashMockNewsViewProps {
    portfolioSymbols: string[]
    theses: DemoThesis[]
    onOpenThesis: (thesisId: string) => void
    articles?: DemoNewsArticle[]
}

interface DashMockNewsPreviewStripProps {
    onOpenAll: () => void
    onOpenThesis: (thesisId: string) => void
    theses: DemoThesis[]
    articles?: DemoNewsArticle[]
}

function ArticleReaderModal({
    article,
    matchedThesis,
    onClose,
    onOpenThesis,
}: {
    article: DemoNewsArticle
    matchedThesis?: DemoThesis
    onClose: () => void
    onOpenThesis: (thesisId: string) => void
}) {
    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pv2-news-modal-title"
            className="pv2-modal-backdrop fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={onClose}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="pv2-sheet-panel sm:pv2-modal-sheet pv2-dash-panel w-full max-w-2xl rounded-t-[24px] sm:rounded-2xl p-5 sm:p-8 space-y-5 max-h-[90dvh] overflow-y-auto pv2-safe-bottom bg-[#0f1311]"
            >
                <div aria-hidden="true" className="w-10 h-1 rounded-full bg-white/20 mx-auto -mt-1 sm:hidden" />
                <div className="flex items-start justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-[var(--pv2-ink)]">
                            {article.category}
                        </span>
                        <span title={article.publisher} className="inline-flex items-center gap-1.5 min-w-0 max-w-[210px] sm:max-w-xs text-xs font-medium text-[var(--pv2-muted)] truncate">
                            {article.isTrusted && (
                                <ShieldCheck className="w-3.5 h-3.5 text-[var(--pv2-accent)] shrink-0" aria-label="Fuente verificada" />
                            )}
                            <span className="truncate">{article.publisher}</span>
                        </span>
                        <span className="pv2-mono text-xs text-[var(--pv2-faint)] shrink-0">{article.publishedAgo}</span>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Cerrar noticia"
                        className="w-10 h-10 sm:w-8 sm:h-8 rounded-full bg-white/[0.06] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] flex items-center justify-center shrink-0 cursor-pointer"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <h2
                    id="pv2-news-modal-title"
                    className="pv2-heading text-xl sm:text-2xl text-[var(--pv2-ink-strong)]"
                >
                    {article.title}
                </h2>

                <p className="text-sm sm:text-base text-[var(--pv2-ink)] leading-relaxed [overflow-wrap:anywhere]">
                    {article.summary}
                </p>

                <div className="space-y-2 pt-2">
                    <p className="text-xs font-medium text-[var(--pv2-faint)]">Puntos clave</p>
                    <ul className="space-y-2">
                        {article.takeaways.map((point) => (
                            <li
                                key={point}
                                className="flex items-start gap-2.5 text-xs sm:text-sm text-[var(--pv2-muted)] leading-relaxed"
                            >
                                <span className="w-1.5 h-1.5 rounded-full bg-[var(--pv2-accent)] shrink-0 mt-1.5" />
                                <span>{point}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="p-4 rounded-2xl bg-[var(--pv2-accent-soft)] border border-[var(--pv2-accent-border)] space-y-1.5">
                    <span className="text-xs font-medium text-[var(--pv2-accent)] block">
                        Lectura sobre tu cartera demo
                    </span>
                    <p className="text-xs sm:text-sm text-[var(--pv2-ink-strong)] leading-relaxed [overflow-wrap:anywhere]">
                        {article.impactNote}
                    </p>
                </div>

                <div className="pt-3 border-t border-[var(--pv2-line)] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                        {article.relatedTickers.map((sym) => (
                            <span
                                key={sym}
                                className="pv2-mono text-xs px-2.5 py-1 rounded-full bg-black/40 border border-white/10 text-[var(--pv2-ink-strong)]"
                            >
                                {sym}
                            </span>
                        ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                        {matchedThesis && (
                            <button
                                type="button"
                                onClick={() => {
                                    onClose()
                                    onOpenThesis(matchedThesis.id)
                                }}
                                className="pv2-btn-glass flex-1 sm:flex-none min-h-[44px] sm:min-h-0 px-4 py-2.5 sm:py-2 rounded-full text-xs font-medium cursor-pointer"
                            >
                                Ver tesis {matchedThesis.symbol}
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={onClose}
                            className="pv2-btn-white flex-1 sm:flex-none min-h-[44px] sm:min-h-0 px-4 py-2.5 sm:py-2 rounded-lg text-xs font-semibold cursor-pointer"
                        >
                            Cerrar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export function DashMockNewsView({
    portfolioSymbols,
    theses,
    onOpenThesis,
    articles = DEMO_NEWS,
}: DashMockNewsViewProps) {
    const [activeTab, setActiveTab] = useState('Mercado Global')
    const [trustedOnly, setTrustedOnly] = useState(false)
    const [searchMode, setSearchMode] = useState(false)
    const [searchValue, setSearchValue] = useState('')
    const [searchedSymbol, setSearchedSymbol] = useState('')
    const [page, setPage] = useState(1)
    const [refreshing, setRefreshing] = useState(false)
    const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null)

    const tabs = useMemo(() => {
        const cleanPortfolio = portfolioSymbols
            .filter((s) => s !== 'USD' && s !== 'ARS' && s !== 'USDT')
            .sort()
        const base = ['Mercado Global', ...cleanPortfolio]
        if (searchedSymbol && !base.includes(searchedSymbol)) base.push(searchedSymbol)
        return base
    }, [portfolioSymbols, searchedSymbol])

    const filteredNews = useMemo(() => {
        const bySymbol =
            activeTab === 'Mercado Global'
                ? articles
                : articles.filter((item) => item.relatedTickers.includes(activeTab))

        return trustedOnly ? bySymbol.filter((item) => item.isTrusted) : bySymbol
    }, [activeTab, trustedOnly, articles])

    const totalPages = Math.max(1, Math.ceil(filteredNews.length / PAGE_SIZE))
    const safePage = Math.min(page, totalPages)
    const paginatedNews = filteredNews.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

    const leadArticle = safePage === 1 && paginatedNews.length > 0 ? paginatedNews[0] : null
    const gridArticles = leadArticle ? paginatedNews.slice(1) : paginatedNews

    const selectedArticle = articles.find((a) => a.id === selectedArticleId) ?? null
    const matchedThesisForModal = selectedArticle
        ? theses.find((t) => selectedArticle.relatedTickers.includes(t.symbol))
        : undefined

    const handleTabSelect = (tab: string) => {
        setActiveTab(tab)
        setPage(1)
    }

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        const clean = searchValue.trim().toUpperCase()
        if (!clean) return
        setSearchedSymbol(clean)
        setActiveTab(clean)
        setPage(1)
        setSearchMode(false)
        setSearchValue('')
    }

    const triggerRefresh = () => {
        setRefreshing(true)
        window.setTimeout(() => setRefreshing(false), 450)
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
                        Noticias de mercado
                    </h1>
                    <p className="text-sm text-[var(--pv2-muted)] mt-0.5">
                        Titulares filtrados por los activos y sectores de tu cartera.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 pv2-mono text-[11px] text-[var(--pv2-muted)] px-2.5 py-1 rounded-lg bg-white/[0.03] border border-[var(--pv2-line)]">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        Feed ilustrativo, ahora
                    </span>
                    <button
                        type="button"
                        onClick={triggerRefresh}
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

            {/* Barra de filtros por símbolo, fuentes verificadas y buscador */}
            <div className="space-y-2.5 sm:space-y-0 sm:flex sm:flex-wrap sm:items-center sm:gap-2">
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
                                onClick={() => handleTabSelect(tab)}
                                className={`shrink-0 min-h-[38px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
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

                <div className="hidden sm:block w-px h-5 bg-[var(--pv2-line)] mx-1" />

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => {
                            setTrustedOnly((v) => !v)
                            setPage(1)
                        }}
                        aria-pressed={trustedOnly}
                        className={`inline-flex items-center gap-1.5 min-h-[38px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                            trustedOnly
                                ? 'bg-[var(--pv2-accent-soft)] border-[var(--pv2-accent-border)] text-[var(--pv2-accent)] font-semibold'
                                : 'bg-white/[0.03] border-[var(--pv2-line)] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                        }`}
                    >
                        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        Verificadas
                    </button>

                    {searchMode ? (
                        <form onSubmit={handleSearchSubmit} className="flex items-center gap-1.5">
                            <input
                                autoFocus
                                type="text"
                                placeholder="Ticker (ej. AL30)"
                                value={searchValue}
                                onChange={(e) => setSearchValue(e.target.value)}
                                onBlur={() => !searchValue && setSearchMode(false)}
                                onKeyDown={(e) => e.key === 'Escape' && setSearchMode(false)}
                                aria-label="Buscar noticias por ticker"
                                className="w-40 min-h-[38px] sm:min-h-0 rounded-lg bg-black/50 border border-[var(--pv2-accent)] px-3 py-1.5 pv2-mono text-base sm:text-xs text-[var(--pv2-ink-strong)] focus:outline-none"
                            />
                        </form>
                    ) : (
                        <button
                            type="button"
                            onClick={() => setSearchMode(true)}
                            className="inline-flex items-center gap-1.5 min-h-[38px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs border border-[var(--pv2-line)] bg-white/[0.03] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] transition-colors cursor-pointer"
                        >
                            <Search className="w-3.5 h-3.5" aria-hidden="true" />
                            Buscar ticker...
                        </button>
                    )}
                </div>
            </div>

            {filteredNews.length === 0 ? (
                <div className="pv2-dash-panel p-10 text-center space-y-3">
                    <Newspaper className="w-8 h-8 text-[var(--pv2-faint)] mx-auto" aria-hidden="true" />
                    <p className="text-sm text-[var(--pv2-muted)]">
                        {articles.length === 0 ? (
                            'Todavía no hay titulares disponibles para esta cartera.'
                        ) : (
                            <>
                                No hay titulares recientes para{' '}
                                <strong className="text-[var(--pv2-ink-strong)]">{activeTab}</strong>
                                {trustedOnly ? ' con el filtro de fuentes verificadas activo.' : '.'}
                            </>
                        )}
                    </p>
                    {(trustedOnly || activeTab !== 'Mercado Global') && (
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
                                    onClick={() => handleTabSelect('Mercado Global')}
                                    className="bg-[#f8faf8] text-[#080a09] px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                                >
                                    Volver a Mercado Global
                                </button>
                            )}
                        </div>
                    )}
                </div>
            ) : (
                <div className="space-y-5">
                    {/* Nota destacada principal */}
                    {leadArticle && (
                        <div className="pv2-dash-panel p-6 space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-white/[0.06] text-[var(--pv2-ink)]">
                                        {leadArticle.category}
                                    </span>
                                    <span
                                        title={leadArticle.publisher}
                                        className="inline-flex items-center gap-1.5 text-xs text-[var(--pv2-ink)] font-medium min-w-0 max-w-[200px] sm:max-w-xs truncate"
                                    >
                                        {leadArticle.isTrusted && (
                                            <ShieldCheck className="w-3.5 h-3.5 text-[var(--pv2-accent)] shrink-0" aria-label="Fuente verificada" />
                                        )}
                                        <span className="truncate">{leadArticle.publisher}</span>
                                    </span>
                                    <span className="pv2-mono text-xs text-[var(--pv2-faint)]">
                                        {leadArticle.publishedAgo}
                                    </span>
                                </div>

                                <div className="flex flex-wrap gap-1.5">
                                    {leadArticle.relatedTickers.map((sym) => (
                                        <button
                                            key={sym}
                                            type="button"
                                            onClick={() => handleTabSelect(sym)}
                                            className="pv2-mono text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-white/[0.04] border border-white/10 text-[var(--pv2-ink-strong)] hover:border-[var(--pv2-accent)] transition-colors cursor-pointer"
                                        >
                                            {sym}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                                <div className="lg:col-span-8 space-y-2.5">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedArticleId(leadArticle.id)}
                                        className="text-left group cursor-pointer"
                                    >
                                        <h2 className="pv2-heading text-lg sm:text-xl text-[var(--pv2-ink-strong)] group-hover:text-[var(--pv2-accent)] transition-colors">
                                            {leadArticle.title}
                                        </h2>
                                    </button>
                                    <p className="text-sm text-[var(--pv2-muted)] leading-relaxed [overflow-wrap:anywhere]">
                                        {leadArticle.summary}
                                    </p>
                                </div>

                                <div className="lg:col-span-4 flex flex-col justify-between gap-3 border-t lg:border-t-0 lg:border-l border-[var(--pv2-line)] pt-4 lg:pt-0 lg:pl-6 min-w-0">
                                    <p className="text-xs text-[var(--pv2-ink)] leading-relaxed [overflow-wrap:anywhere]">
                                        {leadArticle.impactNote}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => setSelectedArticleId(leadArticle.id)}
                                        className="text-xs font-medium text-[var(--pv2-accent)] text-left hover:underline cursor-pointer"
                                    >
                                        Leer resumen e impacto
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Grilla de 2 columnas */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {gridArticles.map((item) => {
                            const primarySym = item.relatedTickers[0] ?? 'SPY'
                            const thesis = theses.find((t) => item.relatedTickers.includes(t.symbol))
                            return (
                                <div
                                    key={item.id}
                                    className="pv2-dash-panel p-5 flex flex-col justify-between space-y-4"
                                >
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between gap-3">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <AssetLogo symbol={primarySym} type={item.logoType} className="w-6 h-6 shrink-0" />
                                                <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--pv2-ink)] truncate">
                                                    {item.isTrusted && (
                                                        <ShieldCheck className="w-3.5 h-3.5 text-[var(--pv2-accent)] shrink-0" aria-label="Fuente verificada" />
                                                    )}
                                                    {item.publisher}
                                                </span>
                                                <span className="pv2-mono text-[11px] text-[var(--pv2-faint)] whitespace-nowrap">
                                                    {item.publishedAgo}
                                                </span>
                                            </div>
                                            {item.isFresh && (
                                                <span className="w-2 h-2 rounded-full bg-[var(--pv2-accent)] shrink-0" title="Reciente" />
                                            )}
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setSelectedArticleId(item.id)}
                                            className="text-left group cursor-pointer"
                                        >
                                            <h3 className="text-base font-semibold text-[var(--pv2-ink-strong)] group-hover:text-[var(--pv2-accent)] transition-colors leading-snug">
                                                {item.title}
                                            </h3>
                                        </button>

                                        <p className="text-xs sm:text-sm text-[var(--pv2-muted)] leading-relaxed line-clamp-2">
                                            {item.summary}
                                        </p>
                                    </div>

                                    <div className="pt-3 border-t border-[var(--pv2-line)] flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex flex-wrap gap-1.5">
                                            {item.relatedTickers.map((sym) => (
                                                <button
                                                    key={sym}
                                                    type="button"
                                                    onClick={() => handleTabSelect(sym)}
                                                    className="pv2-mono text-[0.6875rem] font-semibold px-2 py-0.5 rounded bg-white/[0.04] border border-white/10 text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] hover:border-white/25 transition-colors cursor-pointer"
                                                >
                                                    {sym}
                                                </button>
                                            ))}
                                        </div>
                                        <div className="flex items-center gap-3">
                                            {thesis && (
                                                <button
                                                    type="button"
                                                    onClick={() => onOpenThesis(thesis.id)}
                                                    className="text-xs text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] cursor-pointer"
                                                >
                                                    Tesis {thesis.symbol}
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => setSelectedArticleId(item.id)}
                                                className="text-xs font-medium text-[var(--pv2-accent)] hover:underline cursor-pointer"
                                            >
                                                Abrir
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>

                    {/* Paginación */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-between pt-2">
                            <button
                                type="button"
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                disabled={safePage <= 1}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--pv2-line)] bg-white/[0.03] text-xs disabled:opacity-35 cursor-pointer"
                            >
                                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                                Anterior
                            </button>

                            <div className="flex items-center gap-1.5">
                                {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                                    <button
                                        key={num}
                                        type="button"
                                        onClick={() => setPage(num)}
                                        aria-current={num === safePage ? 'page' : undefined}
                                        className={`w-7 h-7 rounded-lg pv2-mono text-xs transition-colors cursor-pointer ${
                                            num === safePage
                                                ? 'bg-[#f8faf8] text-[#080a09] font-semibold'
                                                : 'text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                        }`}
                                    >
                                        {num}
                                    </button>
                                ))}
                            </div>

                            <button
                                type="button"
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                disabled={safePage >= totalPages}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--pv2-line)] bg-white/[0.03] text-xs disabled:opacity-35 cursor-pointer"
                            >
                                Siguiente
                                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                        </div>
                    )}
                </div>
            )}

            {selectedArticle && (
                <ArticleReaderModal
                    article={selectedArticle}
                    matchedThesis={matchedThesisForModal}
                    onClose={() => setSelectedArticleId(null)}
                    onOpenThesis={onOpenThesis}
                />
            )}
        </div>
    )
}

export function DashMockNewsPreviewStrip({
    onOpenAll,
    onOpenThesis,
    theses,
    articles = DEMO_NEWS,
}: DashMockNewsPreviewStripProps) {
    const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null)
    const topThree = articles.slice(0, 3)
    const selectedArticle = articles.find((a) => a.id === selectedArticleId) ?? null
    const matchedThesis = selectedArticle
        ? theses.find((t) => selectedArticle.relatedTickers.includes(t.symbol))
        : undefined

    return (
        <>
            <div className="pv2-dash-panel h-full flex flex-col justify-between p-4 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                            Últimas noticias de cartera
                        </h2>
                        <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                            Titulares recientes vinculados a los activos en cartera
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onOpenAll}
                        className="text-xs font-medium text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] transition-colors cursor-pointer"
                    >
                        Ver todas las noticias
                    </button>
                </div>

                {topThree.length === 0 ? (
                    <div className="border-t border-[var(--pv2-line)] pt-4">
                        <p className="text-xs text-[var(--pv2-muted)]">
                            Sin titulares recientes vinculados a la cartera actual.
                        </p>
                    </div>
                ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 border-t border-[var(--pv2-line)] divide-y md:divide-y-0 md:divide-x divide-[var(--pv2-line)]">
                    {topThree.map((item) => {
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setSelectedArticleId(item.id)}
                                className="group py-4 first:pt-4 md:py-4 md:px-4 md:first:pl-0 md:last:pr-0 text-left hover:bg-white/[0.025] transition-colors flex flex-col justify-between space-y-3 cursor-pointer"
                            >
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="inline-flex items-center gap-1.5 text-[0.6875rem] font-medium text-[var(--pv2-muted)] min-w-0">
                                            <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-white/[0.06] pv2-mono text-[0.6875rem] font-semibold text-[var(--pv2-ink-strong)] shrink-0">
                                                {Array.from(item.publisher.trim()).slice(0, 2).join('').toUpperCase()}
                                            </span>
                                            {item.isTrusted && (
                                                <ShieldCheck className="w-3 h-3 text-[var(--pv2-ink)] shrink-0" aria-hidden="true" />
                                            )}
                                            <span title={item.publisher} className="truncate">{item.publisher}</span>
                                        </span>
                                        <span className="pv2-mono text-[0.6875rem] text-[var(--pv2-faint)] shrink-0">
                                            {item.publishedAgo}
                                        </span>
                                    </div>
                                    <p className="text-xs sm:text-[13px] font-semibold text-[var(--pv2-ink-strong)] group-hover:text-[var(--pv2-accent)] transition-colors leading-snug line-clamp-2">
                                        {item.title}
                                    </p>
                                </div>
                                <div className="flex items-center justify-between gap-2 pt-1">
                                    <div className="flex gap-1">
                                        {item.relatedTickers.slice(0, 2).map((sym) => (
                                            <span
                                                key={sym}
                                                className="pv2-mono text-[0.6875rem] px-1.5 py-0.5 rounded bg-white/[0.05] text-[var(--pv2-muted)]"
                                            >
                                                {sym}
                                            </span>
                                        ))}
                                    </div>
                                    <span className="text-[11px] font-medium text-[var(--pv2-muted)] group-hover:text-[var(--pv2-ink-strong)] transition-colors">
                                        Leer
                                    </span>
                                </div>
                            </button>
                        )
                    })}
                </div>
                )}
            </div>

            {selectedArticle && (
                <ArticleReaderModal
                    article={selectedArticle}
                    matchedThesis={matchedThesis}
                    onClose={() => setSelectedArticleId(null)}
                    onOpenThesis={onOpenThesis}
                />
            )}
        </>
    )
}
