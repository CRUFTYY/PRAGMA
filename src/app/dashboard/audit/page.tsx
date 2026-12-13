'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { BookOpen, Plus, Search, X } from 'lucide-react'
import { AssetLogo } from '@/components/ui/asset-logo'
import { DashboardSectionTabs } from '@/components/dashboard/dashboard-section-tabs'
import { matchesAllTokens, toLogoKind, tokenizeQuery } from '@/lib/dashboard-presenter'

interface AuditThesisRecord {
    id: string
    symbol: string
    assetType: string
    strategy: string
    horizon: string
    conviction: number
    notes: string
    createdAt: string
    priceTarget?: number | null
    stopLoss?: number | null
}

function AuditJournalContent() {
    const searchParams = useSearchParams()
    const [query, setQuery] = useState(() => searchParams.get('q') ?? '')
    const [loading, setLoading] = useState(true)
    const [theses, setTheses] = useState<AuditThesisRecord[]>([])

    useEffect(() => {
        let cancelled = false
        const supabase = createClient()

        async function loadTheses() {
            setLoading(true)
            const [itRes, legacyRes] = await Promise.allSettled([
                supabase
                    .from('investment_theses')
                    .select('id, strategy, horizon, conviction, thesis_notes, price_target, stop_loss, created_at, transactions!inner(asset_symbol, asset_type)')
                    .order('created_at', { ascending: false }),
                supabase.from('assets').select('id, name, thesis_text, created_at').order('created_at', { ascending: false }),
            ])

            const merged: AuditThesisRecord[] = []

            if (itRes.status === 'fulfilled' && Array.isArray(itRes.value.data)) {
                for (const row of itRes.value.data as Record<string, unknown>[]) {
                    const txList = row.transactions as Record<string, unknown> | Record<string, unknown>[] | undefined
                    const tx = Array.isArray(txList) ? txList[0] : txList
                    merged.push({
                        id: String(row.id),
                        symbol: String(tx?.asset_symbol || 'ACTIVO'),
                        assetType: String(tx?.asset_type || 'STOCK'),
                        strategy: String(row.strategy || 'Estrategia general'),
                        horizon: String(row.horizon || 'Mediano plazo'),
                        conviction: Number(row.conviction || 3),
                        notes: String(row.thesis_notes || ''),
                        createdAt: String(row.created_at || ''),
                        priceTarget: row.price_target ? Number(row.price_target) : null,
                        stopLoss: row.stop_loss ? Number(row.stop_loss) : null,
                    })
                }
            }

            if (legacyRes.status === 'fulfilled' && Array.isArray(legacyRes.value.data)) {
                for (const row of legacyRes.value.data as Record<string, unknown>[]) {
                    if (!row.thesis_text) continue
                    merged.push({
                        id: `legacy-${row.id}`,
                        symbol: String(row.name || 'ACTIVO'),
                        assetType: 'STOCK',
                        strategy: 'Tesis histórica',
                        horizon: 'Registro previo',
                        conviction: 3,
                        notes: String(row.thesis_text || ''),
                        createdAt: String(row.created_at || ''),
                    })
                }
            }

            if (!cancelled) {
                setTheses(merged)
                setLoading(false)
            }
        }

        loadTheses()
        return () => {
            cancelled = true
        }
    }, [])

    const tokens = useMemo(() => tokenizeQuery(query), [query])

    const filtered = useMemo(() => {
        if (tokens.length === 0) return theses
        return theses.filter((th) =>
            matchesAllTokens(`${th.symbol} ${th.strategy} ${th.horizon} ${th.notes}`, tokens),
        )
    }, [theses, tokens])

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
                        Bitácora de Tesis y Auditoría
                    </h1>
                    <p className="text-sm text-[var(--pv2-muted)] mt-0.5">
                        Revisá el fundamento original detrás de cada compra para evitar decisiones emocionales.
                    </p>
                </div>
                <DashboardSectionTabs group="gobernanza" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[240px] max-w-md">
                    <Search className="w-4 h-4 text-[var(--pv2-faint)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Buscar por ticker, texto de tesis o estrategia…"
                        className="w-full h-10 pl-10 pr-9 rounded-xl bg-[#101312] border border-[var(--pv2-line-strong)] text-xs sm:text-sm text-[var(--pv2-ink-strong)] placeholder:text-[var(--pv2-faint)] outline-none focus:border-[var(--pv2-accent)]"
                    />
                    {query && (
                        <button
                            type="button"
                            onClick={() => setQuery('')}
                            aria-label="Limpiar búsqueda"
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--pv2-faint)] hover:text-white cursor-pointer"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    )}
                </div>

                <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent('open-quick-add-modal'))}
                    className="inline-flex h-10 items-center gap-1.5 px-4 rounded-xl bg-[#f8faf8] hover:bg-white text-[#080a09] text-xs font-semibold transition-colors cursor-pointer"
                >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Nueva operación con tesis</span>
                </button>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="h-40 rounded-2xl bg-[#101312] border border-[var(--pv2-line)] animate-pulse" />
                    ))}
                </div>
            ) : filtered.length === 0 ? (
                <div className="pv2-dash-panel p-10 text-center space-y-3">
                    <BookOpen className="w-7 h-7 text-[var(--pv2-faint)] mx-auto" aria-hidden="true" />
                    <p className="text-sm font-medium text-[var(--pv2-ink-strong)]">
                        {theses.length === 0 ? 'Todavía no documentaste tesis de inversión' : 'Sin coincidencias para tu búsqueda'}
                    </p>
                    <p className="text-xs text-[var(--pv2-muted)] max-w-md mx-auto">
                        Al registrar una nueva operación podés adjuntar convicción, horizonte y fundamento para auditarla en esta bitácora.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filtered.map((th) => (
                        <article key={th.id} className="pv2-dash-panel p-5 space-y-3.5">
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                    <AssetLogo symbol={th.symbol} type={toLogoKind(th.assetType, th.symbol)} className="w-8 h-8 shrink-0" />
                                    <div className="min-w-0">
                                        <h2 className="pv2-mono text-sm font-semibold text-[var(--pv2-ink-strong)] truncate">
                                            {th.symbol}
                                        </h2>
                                        <p className="text-xs text-[var(--pv2-muted)] truncate">
                                            {th.strategy} · {th.horizon}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right shrink-0 space-y-1">
                                    <span className="inline-block pv2-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]">
                                        Convicción {th.conviction}/5
                                    </span>
                                    {th.createdAt && (
                                        <p className="pv2-mono text-[11px] text-[var(--pv2-faint)]">
                                            {new Date(th.createdAt).toLocaleDateString('es-AR')}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <p className="text-xs sm:text-sm text-[var(--pv2-ink)] leading-relaxed [overflow-wrap:anywhere]">
                                {th.notes || 'Sin anotaciones textuales registradas.'}
                            </p>

                            {(th.priceTarget || th.stopLoss) && (
                                <div className="flex flex-wrap gap-3 pt-2 border-t border-[var(--pv2-line)] pv2-mono text-[11px] text-[var(--pv2-muted)]">
                                    {th.priceTarget && <span>Objetivo: US$ {th.priceTarget.toLocaleString('es-AR')}</span>}
                                    {th.stopLoss && <span>Stop: US$ {th.stopLoss.toLocaleString('es-AR')}</span>}
                                </div>
                            )}
                        </article>
                    ))}
                </div>
            )}
        </div>
    )
}

export default function AuditPage() {
    return (
        <Suspense
            fallback={
                <div className="space-y-4">
                    <div className="h-10 w-64 rounded-xl bg-[#101312] animate-pulse" />
                    <div className="h-44 rounded-2xl bg-[#101312] animate-pulse" />
                </div>
            }
        >
            <AuditJournalContent />
        </Suspense>
    )
}
