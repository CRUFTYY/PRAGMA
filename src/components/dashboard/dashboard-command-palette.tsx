'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Search, X } from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { useSettings } from '@/context/price-context'
import { AssetLogo } from '@/components/ui/asset-logo'
import {
    extractHighlightSnippet,
    matchesAllTokens,
    normalizeSearch,
    toLogoKind,
    tokenizeQuery,
} from '@/lib/dashboard-presenter'

export interface SearchableThesis {
    id: string
    symbol: string
    assetType: string
    strategy: string
    horizon: string
    conviction: number
    notes: string
    createdAt: string
}

export interface SearchableAsset {
    symbol: string
    type: string
    txCount: number
}

interface DashboardCommandPaletteProps {
    open: boolean
    onClose: () => void
    onOpenQuickAdd: () => void
    onOpenSettings: () => void
    isPro?: boolean
}

const DASH_VIEWS = [
    { href: '/dashboard', label: 'Resumen patrimonial', short: 'Resumen', keywords: 'inicio hero balance neto patrimonio' },
    { href: '/dashboard/positions', label: 'Cartera y Bonos', short: 'Cartera', keywords: 'posiciones tenencias acciones cedears' },
    { href: '/dashboard/bonds', label: 'Bonos soberanos AR', short: 'Bonos', keywords: 'al30 gd30 tir paridad renta fija' },
    { href: '/dashboard/heatmap', label: 'Mapa de calor patrimonial', short: 'Heatmap', keywords: 'distribucion pesos treemap' },
    { href: '/dashboard/exposure', label: 'Exposición y moneda', short: 'Exposición', keywords: 'dolarizacion moneda clases' },
    { href: '/dashboard/transactions', label: 'Historial de operaciones', short: 'Historial', keywords: 'movimientos ledger csv' },
    { href: '/dashboard/analysis', label: 'Deep Argentina', short: 'Deep AR', keywords: 'brecha mep ccl arbitraje cedear' },
    { href: '/dashboard/analytics', label: 'Riesgo y Simulador', short: 'Riesgo', keywords: 'sharpe alpha beta drawdown stress testing' },
    { href: '/dashboard/audit', label: 'Bitácora de tesis', short: 'Tesis', keywords: 'auditoria justificacion conviccion estrategia' },
    { href: '/dashboard/trading', label: 'Diario de trading', short: 'Trading', keywords: 'sesiones racionales' },
    { href: '/dashboard/news', label: 'Noticias de tu cartera', short: 'Noticias', keywords: 'actualidad mercado titulares' },
    { href: '/dashboard/diagnostic', label: 'Diagnóstico patrimonial', short: 'Diagnóstico', keywords: 'liquidez flujo ingresos gastos' },
    { href: '/dashboard/leak-finder', label: 'Detector de fugas', short: 'Fugas', keywords: 'gastos hormiga costo oportunidad' },
] as const

export function DashboardCommandPalette({
    open,
    onClose,
    onOpenQuickAdd,
    onOpenSettings,
    isPro = false,
}: DashboardCommandPaletteProps) {
    const router = useRouter()
    const { displayCurrency, setDisplayCurrency, privacyMode, togglePrivacyMode } = useSettings()
    const [query, setQuery] = useState('')
    const [activeIdx, setActiveIdx] = useState(0)
    const [theses, setTheses] = useState<SearchableThesis[]>([])
    const [assets, setAssets] = useState<SearchableAsset[]>([])
    const [loading, setLoading] = useState(false)
    const loadedRef = useRef(false)

    // Lazy load user's real theses and assets when palette opens (RLS-protected)
    useEffect(() => {
        if (!open || loadedRef.current) return
        let cancelled = false
        setLoading(true)

        const load = async () => {
            try {
                const supabase = createClient()
                const [thesesRes, txRes] = await Promise.allSettled([
                    supabase
                        .from('investment_theses')
                        .select('id, strategy, horizon, conviction, thesis_notes, created_at, transactions!inner(asset_symbol, asset_type)')
                        .order('created_at', { ascending: false })
                        .limit(80),
                    supabase
                        .from('transactions')
                        .select('asset_symbol, asset_type, transaction_type, quantity')
                        .order('executed_at', { ascending: false })
                        .limit(500),
                ])

                if (cancelled) return

                if (thesesRes.status === 'fulfilled' && Array.isArray(thesesRes.value?.data)) {
                    const mapped: SearchableThesis[] = (thesesRes.value.data as Record<string, unknown>[]).map((row) => {
                        const txList = row.transactions as Record<string, unknown> | Record<string, unknown>[] | undefined
                        const tx = Array.isArray(txList) ? txList[0] : txList
                        return {
                            id: String(row.id || ''),
                            symbol: String(tx?.asset_symbol || 'N/A').toUpperCase(),
                            assetType: String(tx?.asset_type || 'STOCK'),
                            strategy: String(row.strategy || 'Core'),
                            horizon: String(row.horizon || 'Mediano'),
                            conviction: Number(row.conviction) || 3,
                            notes: String(row.thesis_notes || ''),
                            createdAt: String(row.created_at || ''),
                        }
                    })
                    setTheses(mapped)
                }

                if (txRes.status === 'fulfilled' && Array.isArray(txRes.value?.data)) {
                    const map = new Map<string, SearchableAsset>()
                    for (const row of txRes.value.data as Record<string, unknown>[]) {
                        const sym = String(row.asset_symbol || '').toUpperCase()
                        if (!sym) continue
                        const prev = map.get(sym)
                        if (prev) {
                            prev.txCount += 1
                        } else {
                            map.set(sym, { symbol: sym, type: String(row.asset_type || 'STOCK'), txCount: 1 })
                        }
                    }
                    setAssets(Array.from(map.values()))
                }
                loadedRef.current = true
            } catch {
                // ignore transient network errors
            } finally {
                if (!cancelled) setLoading(false)
            }
        }

        void load()
        return () => {
            cancelled = true
        }
    }, [open])

    useEffect(() => {
        if (!open) {
            setQuery('')
            setActiveIdx(0)
        }
    }, [open])

    const goTo = useCallback(
        (href: string) => {
            onClose()
            router.push(href)
        },
        [onClose, router],
    )

    const { matchedTheses, matchedAssets, matchedViews, quickActions, flatActions, phraseNorm } = useMemo(() => {
        const tokens = tokenizeQuery(query)
        const phrase = normalizeSearch(query).trim()

        const mTheses = phrase
            ? theses
                  .filter((th) =>
                      matchesAllTokens(`${th.symbol} ${th.strategy} ${th.horizon} ${th.notes}`, tokens),
                  )
                  .slice(0, 8)
                  .map((th) => {
                      const bodyText = th.notes || `${th.strategy} · Horizonte ${th.horizon}`
                      const snippet = extractHighlightSnippet(bodyText, query, tokens) ?? {
                          prefix: bodyText.slice(0, 96) + (bodyText.length > 96 ? '…' : ''),
                          match: '',
                          suffix: '',
                      }
                      return { th, snippet }
                  })
            : []

        const mAssets = assets
            .filter((a) => matchesAllTokens(`${a.symbol} ${a.type}`, tokens))
            .slice(0, 6)

        const mViews = [
            ...DASH_VIEWS,
            ...(isPro
                ? [{ href: '/dashboard/pro', label: 'PRO Hub', short: 'PRO', keywords: 'objetivos herramientas exclusivas' }]
                : [{ href: '/pricing', label: 'Actualizar a PRO', short: 'PRO', keywords: 'planes suscripcion pro mercado pago' }]),
        ]
            .filter((v) => matchesAllTokens(`${v.label} ${v.keywords}`, tokens))
            .slice(0, 7)

        const actions = [
            {
                id: 'act-op',
                label: 'Registrar nueva operación',
                keywords: 'comprar vender agregar operacion alta',
                badge: 'Acción',
                run: () => {
                    onClose()
                    onOpenQuickAdd()
                },
            },
            {
                id: 'act-privacy',
                label: privacyMode ? 'Desactivar Modo privacidad' : 'Activar Modo privacidad',
                keywords: 'ocultar montos privacidad blur',
                badge: privacyMode ? 'Activo' : 'Off',
                run: () => {
                    togglePrivacyMode()
                    onClose()
                },
            },
            {
                id: 'act-currency',
                label: `Cambiar visualización a ${displayCurrency === 'USD' ? 'ARS' : 'USD'}`,
                keywords: 'divisa moneda pesos dolares mep usd ars',
                badge: displayCurrency === 'USD' ? 'ARS' : 'USD',
                run: () => {
                    setDisplayCurrency(displayCurrency === 'USD' ? 'ARS' : 'USD')
                    onClose()
                },
            },
            {
                id: 'act-settings',
                label: 'Abrir Configuración y exportación',
                keywords: 'ajustes cuenta suscripcion backup csv json eliminar',
                badge: 'Ajustes',
                run: () => {
                    onClose()
                    onOpenSettings()
                },
            },
        ].filter((a) => matchesAllTokens(`${a.label} ${a.keywords}`, tokens))

        const runs: Array<() => void> = []
        mTheses.forEach(({ th }) => runs.push(() => goTo(`/dashboard/audit?q=${encodeURIComponent(th.symbol)}`)))
        mAssets.forEach((a) => runs.push(() => goTo(`/dashboard/positions?symbol=${encodeURIComponent(a.symbol)}`)))
        mViews.forEach((v) => runs.push(() => goTo(v.href)))
        actions.forEach((a) => runs.push(a.run))

        return {
            matchedTheses: mTheses,
            matchedAssets: mAssets,
            matchedViews: mViews,
            quickActions: actions,
            flatActions: runs,
            phraseNorm: phrase,
        }
    }, [query, theses, assets, isPro, displayCurrency, privacyMode, onClose, onOpenQuickAdd, onOpenSettings, setDisplayCurrency, togglePrivacyMode, goTo])

    if (!open) return null

    const safeActiveIdx = flatActions.length > 0 ? Math.min(activeIdx, flatActions.length - 1) : 0
    let cursorIdx = 0

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Buscador inteligente de PRAGMA"
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-start justify-center pt-3 sm:pt-[11vh] p-3 sm:p-4"
            onClick={onClose}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="pv2-dash-panel bg-[#0e1210] w-full max-w-xl overflow-hidden shadow-2xl"
            >
                <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--pv2-line)]">
                    <Search className="w-4 h-4 text-[var(--pv2-muted)] shrink-0" aria-hidden="true" />
                    <input
                        type="text"
                        autoFocus
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value)
                            setActiveIdx(0)
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Escape') {
                                e.preventDefault()
                                onClose()
                            } else if (e.key === 'ArrowDown' && flatActions.length > 0) {
                                e.preventDefault()
                                setActiveIdx((prev) => (prev + 1) % flatActions.length)
                            } else if (e.key === 'ArrowUp' && flatActions.length > 0) {
                                e.preventDefault()
                                setActiveIdx((prev) => (prev - 1 + flatActions.length) % flatActions.length)
                            } else if (e.key === 'Enter' && flatActions[safeActiveIdx]) {
                                e.preventDefault()
                                flatActions[safeActiveIdx]()
                            }
                        }}
                        aria-label="Buscar activo, texto dentro de tus tesis, vista o acción"
                        placeholder="Buscar activo, texto dentro de tus tesis, vista o acción…"
                        className="flex-1 bg-transparent text-base sm:text-sm text-[var(--pv2-ink-strong)] placeholder:text-[var(--pv2-faint)] focus:outline-none"
                    />
                    <kbd className="hidden sm:inline pv2-mono text-[0.6875rem] px-1.5 py-0.5 rounded bg-white/[0.06] text-[var(--pv2-faint)]">
                        ESC
                    </kbd>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Cerrar buscador"
                        className="sm:hidden w-11 h-11 rounded-xl bg-white/[0.06] text-[var(--pv2-muted)] flex items-center justify-center shrink-0 cursor-pointer"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <div className="max-h-[62dvh] sm:max-h-[54vh] overflow-y-auto p-2 space-y-3">
                    {matchedTheses.length > 0 && (
                        <div>
                            <p className="text-xs font-medium text-[var(--pv2-faint)] px-2.5 py-1">
                                Tesis y bitácora
                            </p>
                            <div className="space-y-0.5">
                                {matchedTheses.map(({ th, snippet }) => {
                                    const itemIndex = cursorIdx++
                                    const active = itemIndex === safeActiveIdx
                                    return (
                                        <button
                                            key={th.id}
                                            type="button"
                                            onMouseEnter={() => setActiveIdx(itemIndex)}
                                            onClick={() => goTo(`/dashboard/audit?q=${encodeURIComponent(th.symbol)}`)}
                                            className={`w-full min-h-[48px] px-2.5 py-2 rounded-lg text-left space-y-1 transition-colors cursor-pointer ${
                                                active ? 'bg-white/[0.08]' : 'hover:bg-white/[0.05]'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="flex items-center gap-2 min-w-0">
                                                    <AssetLogo
                                                        symbol={th.symbol}
                                                        type={toLogoKind(th.assetType, th.symbol)}
                                                        className="w-5 h-5 shrink-0"
                                                    />
                                                    <span className="pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)] truncate">
                                                        {th.symbol}
                                                    </span>
                                                    <span className="text-[0.6875rem] text-[var(--pv2-faint)] truncate">
                                                        {th.strategy} · {th.horizon}
                                                    </span>
                                                </span>
                                                <span className="pv2-mono text-[0.6875rem] px-2 py-0.5 rounded bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)] shrink-0">
                                                    {th.conviction}/5
                                                </span>
                                            </div>
                                            <p className="text-xs text-[var(--pv2-muted)] leading-snug line-clamp-2 [overflow-wrap:anywhere]">
                                                {snippet.prefix}
                                                {snippet.match && (
                                                    <mark className="bg-[var(--pv2-accent-soft)] text-[var(--pv2-accent)] px-0.5 rounded font-medium">
                                                        {snippet.match}
                                                    </mark>
                                                )}
                                                {snippet.suffix}
                                            </p>
                                        </button>
                                    )
                                })}
                            </div>
                        </div>
                    )}

                    {matchedAssets.length > 0 && (
                        <div>
                            <p className="text-xs font-medium text-[var(--pv2-faint)] px-2.5 py-1">
                                Activos en tu cuenta
                            </p>
                            <div className="space-y-0.5">
                                {matchedAssets.map((a) => {
                                    const itemIndex = cursorIdx++
                                    const active = itemIndex === safeActiveIdx
                                    return (
                                        <button
                                            key={a.symbol}
                                            type="button"
                                            onMouseEnter={() => setActiveIdx(itemIndex)}
                                            onClick={() => goTo('/dashboard/positions')}
                                            className={`w-full min-h-[44px] px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                                                active ? 'bg-white/[0.08]' : 'hover:bg-white/[0.05]'
                                            }`}
                                        >
                                            <span className="flex items-center gap-2.5 min-w-0">
                                                <AssetLogo
                                                    symbol={a.symbol}
                                                    type={toLogoKind(a.type, a.symbol)}
                                                    className="w-6 h-6 shrink-0"
                                                />
                                                <span className="pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)]">
                                                    {a.symbol}
                                                </span>
                                            </span>
                                            <span className="pv2-mono text-[0.6875rem] text-[var(--pv2-faint)]">
                                                {a.txCount} {a.txCount === 1 ? 'operación' : 'operaciones'}
                                            </span>
                                        </button>
                                    )
                                })}
                            </div>
                        </div>
                    )}

                    {matchedViews.length > 0 && (
                        <div>
                            <p className="text-xs font-medium text-[var(--pv2-faint)] px-2.5 py-1">
                                Vistas del dashboard
                            </p>
                            <div className="space-y-0.5">
                                {matchedViews.map((v) => {
                                    const itemIndex = cursorIdx++
                                    const active = itemIndex === safeActiveIdx
                                    return (
                                        <button
                                            key={v.href}
                                            type="button"
                                            onMouseEnter={() => setActiveIdx(itemIndex)}
                                            onClick={() => goTo(v.href)}
                                            className={`w-full min-h-[44px] px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 text-left text-xs transition-colors cursor-pointer ${
                                                active
                                                    ? 'bg-white/[0.08] text-[var(--pv2-ink-strong)]'
                                                    : 'text-[var(--pv2-ink)] hover:bg-white/[0.05]'
                                            }`}
                                        >
                                            <span>{v.label}</span>
                                            <ArrowRight className="w-3.5 h-3.5 text-[var(--pv2-faint)]" aria-hidden="true" />
                                        </button>
                                    )
                                })}
                            </div>
                        </div>
                    )}

                    {quickActions.length > 0 && (
                        <div>
                            <p className="text-xs font-medium text-[var(--pv2-faint)] px-2.5 py-1">
                                Acciones rápidas
                            </p>
                            <div className="space-y-0.5">
                                {quickActions.map((act) => {
                                    const itemIndex = cursorIdx++
                                    const active = itemIndex === safeActiveIdx
                                    return (
                                        <button
                                            key={act.id}
                                            type="button"
                                            onMouseEnter={() => setActiveIdx(itemIndex)}
                                            onClick={act.run}
                                            className={`w-full min-h-[44px] px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 text-left text-xs transition-colors cursor-pointer ${
                                                active
                                                    ? 'bg-white/[0.08] text-[var(--pv2-ink-strong)]'
                                                    : 'text-[var(--pv2-ink)] hover:bg-white/[0.05]'
                                            }`}
                                        >
                                            <span>{act.label}</span>
                                            <span className="pv2-mono text-[0.6875rem] px-1.5 py-0.5 rounded bg-white/[0.06] text-[var(--pv2-faint)]">
                                                {act.badge}
                                            </span>
                                        </button>
                                    )
                                })}
                            </div>
                        </div>
                    )}

                    {loading && (
                        <p className="text-xs text-[var(--pv2-faint)] px-2.5 py-2">
                            Indexando tus tesis y posiciones…
                        </p>
                    )}

                    {!loading && flatActions.length === 0 && phraseNorm && (
                        <p className="text-xs text-[var(--pv2-muted)] px-2.5 py-6 text-center">
                            Sin resultados para &ldquo;{query}&rdquo;. Probá con un ticker o palabra de tus tesis.
                        </p>
                    )}
                </div>
            </div>
        </div>
    )
}
