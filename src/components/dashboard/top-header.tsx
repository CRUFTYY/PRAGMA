'use client'

import { createClient } from '@/lib/supabase'
import { useEffect, useState, useRef, useMemo, useCallback } from 'react'
import {
    Plus, ChevronDown, Check, Eye, EyeOff, Bell, Download, Settings,
    FileSpreadsheet, FileJson, FileText, Wallet, Loader2, Search, UserCircle2,
} from 'lucide-react'
import { PrivacyMask } from '@/components/ui/privacy-mask'
import Link from 'next/link'
import { Database } from '@/lib/database.types'
import { usePathname } from 'next/navigation'
import { switchPortfolio, setHiddenClasses } from '@/app/actions'
import { m, AnimatePresence } from 'framer-motion'
import { useSettings, useLivePrices, useRates } from '@/context/price-context'
import { processPortfolio, serializePositions } from '@/lib/finance'
import { sileo as toast } from 'sileo'
import dynamic from 'next/dynamic'
const QuickAddModal = dynamic(() => import('@/components/dashboard/transactions/quick-add-modal').then(m => m.QuickAddModal), { ssr: false })
const GlobalSettingsModal = dynamic(() => import('@/components/dashboard/settings-modal').then(m => m.GlobalSettingsModal), { ssr: false })
const DashboardCommandPalette = dynamic(() => import('@/components/dashboard/dashboard-command-palette').then(m => m.DashboardCommandPalette), { ssr: false })
import { fetchExportData, downloadJSON, downloadCSV } from '@/lib/data-management'
import { fmtDashboardMoney } from '@/lib/dashboard-presenter'

const ROUTE_SHORT_LABELS: Array<{ prefix: string; label: string }> = [
    { prefix: '/dashboard/positions', label: 'Cartera' },
    { prefix: '/dashboard/bonds', label: 'Bonos AR' },
    { prefix: '/dashboard/heatmap', label: 'Mapa calor' },
    { prefix: '/dashboard/exposure', label: 'Exposición' },
    { prefix: '/dashboard/transactions', label: 'Operaciones' },
    { prefix: '/dashboard/analysis', label: 'Deep AR' },
    { prefix: '/dashboard/analytics', label: 'Riesgo' },
    { prefix: '/dashboard/audit', label: 'Tesis' },
    { prefix: '/dashboard/trading', label: 'Trading' },
    { prefix: '/dashboard/news', label: 'Noticias' },
    { prefix: '/dashboard/diagnostic', label: 'Diagnóstico' },
    { prefix: '/dashboard/leak-finder', label: 'Fugas' },
    { prefix: '/dashboard/pro', label: 'Centro PRO' },
]

type Portfolio = Database['public']['Tables']['portfolios']['Row']

// ─── Toggle Switch Component ─────────────────────────────────────
function ToggleSwitch({ enabled, onChange, label }: { enabled: boolean; onChange: () => void; label: string }) {
    return (
        <button
            onClick={(e) => { e.stopPropagation(); onChange() }}
            className={`relative inline-flex h-[22px] w-[40px] shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black ${enabled ? 'bg-emerald-500' : 'bg-zinc-700'}`}
            role="switch"
            aria-checked={enabled}
            aria-label={label}
        >
            <span
                className={`pointer-events-none inline-block h-[18px] w-[18px] transform rounded-full bg-white shadow-lg ring-0 transition-transform duration-200 ease-in-out ${enabled ? 'translate-x-[18px]' : 'translate-x-0'}`}
            />
        </button>
    )
}

// ─── Asset Class Config ──────────────────────────────────────────
const ASSET_CLASS_CONFIG = [
    { key: 'STOCK', label: 'Acciones' },
    { key: 'ETF', label: 'ETFs' },
    { key: 'CRYPTO', label: 'Cripto' },
    { key: 'FIAT', label: 'Liquidez' },
] as const

interface TopHeaderProps {
    initialActiveId?: string | null
    initialAssetClass?: string | null
    initialHiddenClasses?: string[]
    profile?: any
}

export function TopHeader({ initialActiveId = null, initialAssetClass = null, initialHiddenClasses = [], profile }: TopHeaderProps) {
    const [portfolios, setPortfolios] = useState<Portfolio[]>([])
    const [allTransactions, setAllTransactions] = useState<any[]>([])
    const [activeId, setActiveId] = useState<string | null>(initialActiveId)
    const [assetClass, setAssetClass] = useState<string | null>(initialAssetClass)
    
    const [isDropdownOpen, setIsDropdownOpen] = useState(false)
    const [isNotifOpen, setIsNotifOpen] = useState(false)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [isSettingsOpen, setIsSettingsOpen] = useState(false)
    const [isExportOpen, setIsExportOpen] = useState(false)
    const [isExportingPDF, setIsExportingPDF] = useState(false)
    const [cmdOpen, setCmdOpen] = useState(false)
    const [isMac, setIsMac] = useState(false)
    const [isDesktopViewport, setIsDesktopViewport] = useState(true)

    const [notifications, setNotifications] = useState<any[]>([])
    const [unreadCount, setUnreadCount] = useState(0)

    // Asset class visibility toggles (independent of each other)
    const [classVisibility, setClassVisibility] = useState<Record<string, boolean>>(() => {
        // Init from hidden classes: if a class is in hiddenClasses, it's OFF
        if (initialHiddenClasses.length > 0) {
            return {
                STOCK: !initialHiddenClasses.includes('STOCK'),
                ETF: !initialHiddenClasses.includes('ETF'),
                CRYPTO: !initialHiddenClasses.includes('CRYPTO'),
                FIAT: !initialHiddenClasses.includes('FIAT'),
            }
        }
        // Legacy: init from single active class
        if (initialAssetClass) {
            return {
                STOCK: initialAssetClass === 'STOCK',
                ETF: initialAssetClass === 'ETF',
                CRYPTO: initialAssetClass === 'CRYPTO',
                FIAT: initialAssetClass === 'FIAT',
            }
        }
        return { STOCK: true, ETF: true, CRYPTO: true, FIAT: true }
    })
    
    const { privacyMode, togglePrivacyMode, displayCurrency, setDisplayCurrency } = useSettings()
    const { prices } = useLivePrices()
    const { exchangeRates, dolarRates } = useRates()
    const supabase = createClient()
    const pathname = usePathname()
    const dropdownRef = useRef<HTMLDivElement>(null)
    const desktopDropdownBtnRef = useRef<HTMLButtonElement>(null)
    const mobileDropdownBtnRef = useRef<HTMLButtonElement>(null)
    const notifRef = useRef<HTMLDivElement>(null)
    const exportRef = useRef<HTMLDivElement>(null)

    useEffect(() => setActiveId(initialActiveId), [initialActiveId])
    useEffect(() => setAssetClass(initialAssetClass), [initialAssetClass])

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            const target = e.target as Node
            const clickedPortfolioTrigger =
                (desktopDropdownBtnRef.current && desktopDropdownBtnRef.current.contains(target)) ||
                (mobileDropdownBtnRef.current && mobileDropdownBtnRef.current.contains(target))
            if (dropdownRef.current && !dropdownRef.current.contains(target) && !clickedPortfolioTrigger) {
                setIsDropdownOpen(false)
            }
            if (notifRef.current && !notifRef.current.contains(target)) {
                setIsNotifOpen(false)
            }
            if (exportRef.current && !exportRef.current.contains(target)) {
                setIsExportOpen(false)
            }
        }
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key !== 'Escape') return
            setIsDropdownOpen(false)
            setIsNotifOpen(false)
            setIsExportOpen(false)
        }
        document.addEventListener('mousedown', handleClickOutside)
        document.addEventListener('keydown', handleEscape)
        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
            document.removeEventListener('keydown', handleEscape)
        }
    }, [])

    const handleSwitch = async (id: string | null) => {
        setActiveId(id)
        setIsDropdownOpen(false)
        await switchPortfolio(id)
    }

    const handleClassToggle = async (classKey: string) => {
        const newVisibility = { ...classVisibility, [classKey]: !classVisibility[classKey] }
        
        // Prevent turning off ALL classes — at least one must stay on
        const enabledCount = Object.values(newVisibility).filter(Boolean).length
        if (enabledCount === 0) return
        
        setClassVisibility(newVisibility)

        // Calculate hidden classes (the ones that are OFF)
        const hidden = Object.entries(newVisibility)
            .filter(([, visible]) => !visible)
            .map(([key]) => key)

        await setHiddenClasses(hidden)
    }

    // Escuchar eventos globales para abrir Settings, Quick Add o Command Palette (Ctrl/⌘ + K)
    useEffect(() => {
        setIsMac(typeof navigator !== 'undefined' && /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent))
        const mq = window.matchMedia('(min-width: 1024px)')
        setIsDesktopViewport(mq.matches)
        const onMqChange = (ev: MediaQueryListEvent) => setIsDesktopViewport(ev.matches)
        mq.addEventListener('change', onMqChange)

        const openSettings = () => setIsSettingsOpen(true)
        const openQuickAdd = () => setIsModalOpen(true)
        const openSearch = () => setCmdOpen(true)
        const onKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault()
                setCmdOpen((prev) => !prev)
            }
        }
        window.addEventListener('open-settings-modal', openSettings)
        window.addEventListener('open-quick-add-modal', openQuickAdd)
        window.addEventListener('open-command-palette', openSearch)
        document.addEventListener('keydown', onKeyDown)
        return () => {
            mq.removeEventListener('change', onMqChange)
            window.removeEventListener('open-settings-modal', openSettings)
            window.removeEventListener('open-quick-add-modal', openQuickAdd)
            window.removeEventListener('open-command-palette', openSearch)
            document.removeEventListener('keydown', onKeyDown)
        }
    }, [])

    // Fetch de notificaciones al montar
    useEffect(() => {
        const fetchNotifications = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return
            const { data } = await supabase
                .from('notifications')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false })
                .limit(15)
            if (!data) return
            setNotifications(data)
            const lastViewed = localStorage.getItem('pragma_notif_last_viewed')
            const since = lastViewed ? new Date(lastViewed) : new Date(0)
            setUnreadCount(data.filter((n: any) => new Date(n.created_at) > since).length)
        }
        fetchNotifications()
    }, [supabase])

    const handleBellClick = useCallback(() => {
        const opening = !isNotifOpen
        setIsNotifOpen(opening)
        if (opening) {
            localStorage.setItem('pragma_notif_last_viewed', new Date().toISOString())
            setUnreadCount(0)
        }
    }, [isNotifOpen])

    useEffect(() => {
        if (pathname?.startsWith('/dashmock')) {
            setPortfolios([
                { id: 'mock1', name: 'Portafolio Principal', currency: 'USD', user_id: 'mock', created_at: '2025-01-01', description: null },
                { id: 'mock2', name: 'Fondo de Retiro', currency: 'USD', user_id: 'mock', created_at: '2025-01-01', description: null },
                { id: 'mock3', name: 'Especulativo', currency: 'USD', user_id: 'mock', created_at: '2025-01-01', description: null }
            ])
            return
        }

        const fetchPortfolios = async () => {
            const [portfoliosRes, txRes] = await Promise.all([
                supabase.from('portfolios').select('*').order('created_at', { ascending: true }),
                supabase.from('transactions').select('*')
            ])
            if (portfoliosRes.data) setPortfolios(portfoliosRes.data)
            if (txRes.data) setAllTransactions(txRes.data)
        }
        fetchPortfolios()
    }, [supabase, pathname])

    // Paso 1: expensive — solo re-corre cuando cambian transacciones o tasas (no en cada tick de precio)
    const portfolioPositions = useMemo(() => {
        if (portfolios.length === 0 || allTransactions.length === 0) return {} as Record<string, ReturnType<typeof serializePositions>>
        const result: Record<string, ReturnType<typeof serializePositions>> = {}
        for (const portfolio of portfolios) {
            const txs = allTransactions.filter(tx => tx.portfolio_id === portfolio.id)
            result[portfolio.id] = txs.length > 0 ? serializePositions(processPortfolio(txs, exchangeRates)) : []
        }
        return result
    }, [portfolios, allTransactions, exchangeRates])

    // Paso 2: cheap — solo multiplica qty × precio en vivo (re-corre en cada tick, O(N) sin Decimal)
    const PORTFOLIO_STABLECOINS = new Set(['CASH', 'USD', 'USDT', 'USDC', 'DAI', 'BUSD', 'UST'])
    const portfolioTotals = useMemo(() => {
        const totals: Record<string, number> = {}
        for (const [id, positions] of Object.entries(portfolioPositions)) {
            let total = 0
            for (const pos of positions) {
                if (pos.symbol === '_HIST_PROFIT_') continue
                const isStable = PORTFOLIO_STABLECOINS.has(pos.symbol.toUpperCase())
                total += pos.quantity * (isStable ? 1 : (prices[pos.symbol] || pos.averageCost || 0))
            }
            totals[id] = total
        }
        return totals
    }, [portfolioPositions, prices])

    const handleExportJSON = async () => {
        setIsExportOpen(false)
        try {
            await toast.promise((async () => {
                const data = await fetchExportData()
                downloadJSON(data, `pragma_export_${new Date().toISOString().split('T')[0]}.json`)
            })(), {
                loading: { title: 'Generando JSON…' },
                success: { title: 'Exportación completada' },
                error: { title: 'Error exportando JSON' }
            })
        } catch (e) { }
    }

    const handleExportPDF = async () => {
        setIsExportOpen(false)
        setIsExportingPDF(true)
        try {
            const { generateDashboardPDF } = await import('@/lib/pdf-generator')
            await toast.promise(generateDashboardPDF({
                elementId: 'pdf-report-payload',
                filenamePrefix: `PRAGMA_${activePortfolioName.replace(/\s+/g, '_')}`,
                theme: 'dark'
            }), {
                loading: { title: 'Generando reporte PDF…' },
                success: { title: 'Reporte descargado correctamente' },
                error: { title: 'Error al generar el reporte' }
            })
        } catch (e) {
        } finally {
            setIsExportingPDF(false)
        }
    }

    const handleExportCSV = async () => {
        setIsExportOpen(false)
        try {
            await toast.promise((async () => {
                const data = await fetchExportData()
                downloadCSV(data, `pragma_export_${new Date().toISOString().split('T')[0]}.csv`)
            })(), {
                loading: { title: 'Generando CSV…' },
                success: { title: 'Exportación completada' },
                error: { title: 'Error exportando CSV' }
            })
        } catch (e) { }
    }

    const activePortfolioName = activeId ? portfolios.find(p => p.id === activeId)?.name || 'Cargando…' : 'Todas las cuentas'
    const currentViewLabel = useMemo(() => {
        if (!pathname) return 'Resumen'
        const match = ROUTE_SHORT_LABELS.find(r => pathname.startsWith(r.prefix))
        return match ? match.label : 'Resumen'
    }, [pathname])

    const mepRate = dolarRates?.bolsa?.venta || dolarRates?.mep?.venta || 1185
    const formatValue = useCallback((valUSD: number) => {
        const scaled = displayCurrency === 'ARS' ? valUSD * mepRate : valUSD
        return fmtDashboardMoney(scaled, displayCurrency)
    }, [displayCurrency, mepRate])

    // Total across all portfolios
    const globalTotal = useMemo(() => {
        return Object.values(portfolioTotals).reduce((sum, v) => sum + v, 0)
    }, [portfolioTotals])

    const oficialVenta = dolarRates?.oficial?.venta
    const mepVenta = dolarRates?.bolsa?.venta ?? dolarRates?.mep?.venta
    const cclVenta = dolarRates?.contadoconliqui?.venta ?? dolarRates?.ccl?.venta
    const blueVenta = dolarRates?.blue?.venta
    const shortcutLabel = isMac ? '⌘K' : 'Ctrl K'

    return (
        <>
            <header className="sticky top-0 z-40 relative bg-[#080a09]/88 backdrop-blur-xl backdrop-saturate-150 border-b border-[var(--pv2-line)] w-full">
                {/* ── Mobile compact bar (< lg) matching DashMockV2 ── */}
                <div className="lg:hidden h-16 px-2.5 flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5 min-w-0 flex-1">
                        <button
                            type="button"
                            onClick={() => window.dispatchEvent(new CustomEvent('open-mobile-account-drawer'))}
                            aria-label="Abrir menú de cuenta y herramientas"
                            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 hover:bg-white/[0.04] transition-colors cursor-pointer"
                        >
                            <span className="w-8 h-8 rounded-lg border border-white/[0.08] bg-white/[0.03] flex items-center justify-center">
                                <UserCircle2 className="w-4 h-4 text-[var(--pv2-accent)]" aria-hidden="true" />
                            </span>
                        </button>
                        <button
                            ref={mobileDropdownBtnRef}
                            type="button"
                            onClick={() => setIsDropdownOpen((v) => !v)}
                            className="min-w-0 text-left leading-tight rounded-lg px-1 py-1 hover:bg-white/[0.03] transition-colors cursor-pointer"
                            aria-expanded={isDropdownOpen}
                            aria-haspopup="true"
                        >
                            <p className="text-[13px] font-semibold text-[var(--pv2-ink-strong)] whitespace-nowrap truncate flex items-center gap-1">
                                <span className="truncate">{activeId ? activePortfolioName : currentViewLabel}</span>
                                <ChevronDown className={`w-3 h-3 text-[var(--pv2-muted)] shrink-0 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                            </p>
                            <p className="hidden min-[375px]:block pv2-mono text-[0.6875rem] text-[var(--pv2-muted)] whitespace-nowrap truncate">
                                {mepVenta ? `MEP $${Math.round(mepVenta).toLocaleString('es-AR')}` : activePortfolioName}
                            </p>
                        </button>
                    </div>

                    <div className="flex items-center gap-1 min-[375px]:gap-1.5 shrink-0">
                        <div className="inline-flex h-11 items-center rounded-xl bg-black/45 p-1 border border-[var(--pv2-line)]">
                            {(['USD', 'ARS'] as const).map((c) => (
                                <button
                                    key={c}
                                    type="button"
                                    onClick={() => setDisplayCurrency(c)}
                                    className={`h-9 px-1.5 min-[375px]:px-2 rounded-lg pv2-mono text-[0.6875rem] transition-colors cursor-pointer ${
                                        displayCurrency === c
                                            ? 'bg-[#f8faf8] text-[#080a09] font-semibold'
                                            : 'text-[var(--pv2-ink)]'
                                    }`}
                                >
                                    {c}
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={togglePrivacyMode}
                            aria-pressed={privacyMode}
                            aria-label={privacyMode ? 'Mostrar montos' : 'Ocultar montos (Modo privacidad)'}
                            className={`inline-flex w-11 h-11 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                                privacyMode
                                    ? 'bg-[var(--pv2-accent-soft)] border-[var(--pv2-accent-border)] text-[var(--pv2-accent)]'
                                    : 'bg-white/[0.03] border-[var(--pv2-line-strong)] text-[var(--pv2-muted)]'
                            }`}
                        >
                            {privacyMode ? (
                                <EyeOff className="w-4 h-4" aria-hidden="true" />
                            ) : (
                                <Eye className="w-4 h-4" aria-hidden="true" />
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={() => setCmdOpen(true)}
                            aria-label="Abrir buscador rápido (Ctrl+K o ⌘K)"
                            title="Buscar activos, tesis, noticias o vistas"
                            className="inline-flex w-10 h-11 items-center justify-center rounded-xl border border-[var(--pv2-line-strong)] bg-white/[0.03] text-[var(--pv2-muted)] cursor-pointer"
                        >
                            <Search className="w-4 h-4" aria-hidden="true" />
                        </button>

                        <button
                            id={!isDesktopViewport ? 'tour-add-transaction' : undefined}
                            type="button"
                            onClick={() => setIsModalOpen(true)}
                            aria-label="Nueva operación"
                            className="inline-flex w-11 h-11 items-center justify-center rounded-full bg-[#f8faf8] text-[#080a09] font-semibold cursor-pointer active:scale-[0.97]"
                        >
                            <Plus className="w-4 h-4" aria-hidden="true" />
                        </button>
                    </div>
                </div>

                {/* ── Desktop operational bar (>= lg) matching DashMockV2 ── */}
                <div className="hidden lg:flex h-14 px-6 xl:px-8 items-center justify-between gap-4 relative">
                    {/* Left: Portfolio selector + Live Argentine Dollar Strip */}
                    <div className="flex items-center gap-4 min-w-0">
                        <div className="relative">
                            <button
                                ref={desktopDropdownBtnRef}
                                type="button"
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                aria-expanded={isDropdownOpen}
                                aria-haspopup="true"
                                className="inline-flex h-8 items-center gap-2 px-2.5 rounded-lg border border-[var(--pv2-line)] bg-white/[0.025] hover:bg-white/[0.06] transition-colors cursor-pointer max-w-[230px]"
                            >
                                <Wallet className="w-3.5 h-3.5 text-[var(--pv2-accent)] shrink-0" aria-hidden="true" />
                                <span className="text-xs font-medium text-[var(--pv2-ink-strong)] truncate">
                                    {activePortfolioName}
                                </span>
                                {assetClass && (
                                    <span className="text-[10px] pv2-mono uppercase text-[var(--pv2-faint)]">({assetClass})</span>
                                )}
                                <ChevronDown className={`w-3.5 h-3.5 text-[var(--pv2-muted)] shrink-0 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                            </button>
                        </div>

                        {(oficialVenta || mepVenta || cclVenta || blueVenta) && (
                            <div className="hidden xl:flex items-center gap-3.5 text-xs tabular-nums whitespace-nowrap">
                                {oficialVenta ? (
                                    <span className="text-[var(--pv2-muted)]">
                                        Oficial <strong className="pv2-mono font-semibold text-[var(--pv2-ink-strong)]">${Math.round(oficialVenta).toLocaleString('es-AR')}</strong>
                                    </span>
                                ) : null}
                                {mepVenta ? (
                                    <span className="text-[var(--pv2-muted)]">
                                        MEP <strong className="pv2-mono font-semibold text-[var(--pv2-ink-strong)]">${Math.round(mepVenta).toLocaleString('es-AR')}</strong>
                                    </span>
                                ) : null}
                                {cclVenta ? (
                                    <span className="text-[var(--pv2-muted)]">
                                        CCL <strong className="pv2-mono font-semibold text-[var(--pv2-ink-strong)]">${Math.round(cclVenta).toLocaleString('es-AR')}</strong>
                                    </span>
                                ) : null}
                                {blueVenta ? (
                                    <span className="text-[var(--pv2-muted)]">
                                        Blue <strong className="pv2-mono font-semibold text-[var(--pv2-ink-strong)]">${Math.round(blueVenta).toLocaleString('es-AR')}</strong>
                                    </span>
                                ) : null}
                                <span className="text-[11px] text-[var(--pv2-faint)]">Dólar en vivo</span>
                            </div>
                        )}
                    </div>

                    {/* Right: Command Palette, Currency Switch, Privacy, Notifications, Export, Settings, CTA */}
                    <div className="flex items-center gap-2 relative shrink-0">
                        <button
                            type="button"
                            onClick={() => setCmdOpen(true)}
                            aria-label="Abrir buscador rápido (Ctrl+K o ⌘K)"
                            title="Buscar activos, tesis, noticias o vistas"
                            className="inline-flex h-8 items-center gap-2 px-2.5 rounded-lg border border-[var(--pv2-line)] bg-white/[0.025] hover:bg-white/[0.06] text-xs text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] transition-colors cursor-pointer"
                        >
                            <Search className="w-3.5 h-3.5" aria-hidden="true" />
                            <span className="hidden 2xl:inline">Buscar…</span>
                            <kbd className="pv2-mono text-[0.6875rem] px-1.5 py-0.5 rounded bg-black/50 border border-white/[0.08] text-[var(--pv2-faint)] whitespace-nowrap">
                                {shortcutLabel}
                            </kbd>
                        </button>

                        <div className="inline-flex h-8 rounded-lg bg-black/45 p-0.5 border border-[var(--pv2-line)]">
                            {(['USD', 'ARS'] as const).map((c) => (
                                <button
                                    key={c}
                                    type="button"
                                    onClick={() => setDisplayCurrency(c)}
                                    className={`px-2.5 rounded-md pv2-mono text-xs transition-colors cursor-pointer ${
                                        displayCurrency === c
                                            ? 'bg-[#f8faf8] text-[#080a09] font-semibold'
                                            : 'text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                    }`}
                                >
                                    {c}
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={togglePrivacyMode}
                            aria-pressed={privacyMode}
                            aria-label={privacyMode ? 'Mostrar montos' : 'Ocultar montos'}
                            className={`inline-flex h-8 items-center gap-1.5 px-2.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                privacyMode
                                    ? 'bg-[var(--pv2-accent-soft)] border-[var(--pv2-accent-border)] text-[var(--pv2-accent)]'
                                    : 'bg-white/[0.03] border-[var(--pv2-line-strong)] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                            }`}
                        >
                            {privacyMode ? (
                                <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                            ) : (
                                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            <span className="hidden xl:inline">Privacidad</span>
                        </button>

                        {/* Notification button */}
                        <div className="relative" ref={notifRef}>
                            <button
                                type="button"
                                onClick={handleBellClick}
                                aria-expanded={isNotifOpen}
                                aria-label={unreadCount > 0 ? `Notificaciones (${unreadCount} sin leer)` : 'Notificaciones'}
                                className={`relative inline-flex w-8 h-8 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                                    isNotifOpen
                                        ? 'bg-white/[0.08] border-[var(--pv2-line-strong)] text-[var(--pv2-ink-strong)]'
                                        : 'bg-white/[0.03] border-[var(--pv2-line)] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                }`}
                            >
                                <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                                {unreadCount > 0 && (
                                    <span aria-hidden="true" className="absolute -top-1 -right-1 min-w-4 h-4 bg-[#16c172] rounded-full text-[10px] font-bold text-[#080a09] flex items-center justify-center px-0.5 leading-none pointer-events-none">
                                        {unreadCount > 9 ? '9+' : unreadCount}
                                    </span>
                                )}
                            </button>

                            <AnimatePresence>
                                {isNotifOpen && (
                                    <m.div
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                        transition={{ duration: 0.15 }}
                                        className="absolute right-0 top-[calc(100%+8px)] w-80 bg-[#101312] border border-[var(--pv2-line-strong)] rounded-xl shadow-[0_24px_80px_-12px_rgba(0,0,0,0.8)] overflow-hidden z-50 flex flex-col"
                                    >
                                        <div className="px-4 py-3 border-b border-[var(--pv2-line)] flex items-center justify-between">
                                            <h4 className="text-[10px] pv2-mono uppercase tracking-[0.15em] text-[var(--pv2-faint)]">Notificaciones</h4>
                                            {notifications.length > 0 && (
                                                <span className="text-[11px] pv2-mono text-[var(--pv2-muted)]">{notifications.length} total</span>
                                            )}
                                        </div>

                                        {notifications.length === 0 ? (
                                            <div className="flex flex-col items-center justify-center p-8 text-center">
                                                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center mb-3">
                                                    <Bell className="w-4 h-4 text-[var(--pv2-muted)]" />
                                                </div>
                                                <p className="text-sm font-semibold text-[var(--pv2-ink-strong)]">Sin notificaciones</p>
                                                <p className="text-xs text-[var(--pv2-muted)] mt-1 max-w-[180px]">Aquí aparecerán tus alertas de precio cuando se disparen.</p>
                                            </div>
                                        ) : (
                                            <div className="max-h-72 overflow-y-auto divide-y divide-[var(--pv2-line)]">
                                                {notifications.map((n: any) => {
                                                    const isNew = !localStorage.getItem('pragma_notif_last_viewed') ||
                                                        new Date(n.created_at) > new Date(localStorage.getItem('pragma_notif_last_viewed')!)
                                                    const ts = new Date(n.created_at)
                                                    const diffMin = Math.floor((Date.now() - ts.getTime()) / 60000)
                                                    const timeLabel = diffMin < 60
                                                        ? `hace ${diffMin}m`
                                                        : diffMin < 1440
                                                            ? `hace ${Math.floor(diffMin / 60)}h`
                                                            : ts.toLocaleDateString('es-AR', { day: '2-digit', month: 'short' })

                                                    return (
                                                        <div key={n.id} className={`flex gap-3 px-4 py-3 transition-colors hover:bg-white/[0.02] ${isNew ? 'bg-emerald-500/[0.04]' : ''}`}>
                                                            <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0 mt-0.5">
                                                                <Bell className="w-3.5 h-3.5 text-amber-400" />
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <div className="flex items-start justify-between gap-2">
                                                                    <p className="text-xs font-semibold text-[var(--pv2-ink-strong)] leading-tight">{n.title}</p>
                                                                    <span className="text-[11px] pv2-mono text-[var(--pv2-faint)] shrink-0 mt-0.5">{timeLabel}</span>
                                                                </div>
                                                                <p className="text-xs text-[var(--pv2-muted)] mt-0.5 leading-snug line-clamp-2">{n.message}</p>
                                                            </div>
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                        )}
                                    </m.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Export dropdown trigger */}
                        <div className="relative" ref={exportRef}>
                            <button
                                type="button"
                                onClick={() => setIsExportOpen(!isExportOpen)}
                                aria-expanded={isExportOpen}
                                aria-label="Exportar datos (PDF, CSV, JSON)"
                                title="Exportar datos (PDF, CSV, JSON)"
                                className={`inline-flex h-8 items-center gap-1.5 px-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                                    isExportOpen
                                        ? 'bg-white/[0.08] border-[var(--pv2-line-strong)] text-[var(--pv2-ink-strong)]'
                                        : 'bg-white/[0.03] border-[var(--pv2-line-strong)] text-[var(--pv2-ink)] hover:bg-white/[0.07]'
                                }`}
                            >
                                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                                <span className="hidden xl:inline">Exportar</span>
                            </button>

                            <AnimatePresence>
                                {isExportOpen && (
                                    <m.div
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                        transition={{ duration: 0.15 }}
                                        className="absolute right-0 top-[calc(100%+8px)] w-52 bg-[#101312] border border-[var(--pv2-line-strong)] rounded-xl shadow-[0_20px_40px_rgba(0,0,0,0.65)] overflow-hidden z-50 flex flex-col p-2"
                                    >
                                        <h4 className="text-[10px] pv2-mono uppercase tracking-[0.15em] text-[var(--pv2-faint)] mb-1.5 px-2 mt-1">Exportar datos</h4>

                                        <button
                                            type="button"
                                            onClick={handleExportPDF}
                                            disabled={isExportingPDF}
                                            className="w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-white/5 transition-colors group text-left disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                        >
                                            <div className="w-8 h-8 rounded-lg bg-white/[0.05] flex items-center justify-center shrink-0 border border-white/10">
                                                {isExportingPDF
                                                    ? <Loader2 className="w-4 h-4 text-[var(--pv2-ink-strong)] animate-spin" />
                                                    : <FileText className="w-4 h-4 text-[var(--pv2-ink)]" />
                                                }
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-xs font-semibold text-[var(--pv2-ink-strong)]">Reporte PDF</span>
                                                <span className="text-[11px] text-[var(--pv2-muted)] leading-tight">Snapshot patrimonial</span>
                                            </div>
                                        </button>

                                        <div className="my-1 mx-2 h-px bg-[var(--pv2-line)]" />

                                        <button
                                            type="button"
                                            onClick={handleExportCSV}
                                            className="w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-white/5 transition-colors group text-left cursor-pointer"
                                        >
                                            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0 border border-emerald-500/20">
                                                <FileSpreadsheet className="w-4 h-4 text-[#34d399]" />
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-xs font-semibold text-[var(--pv2-ink-strong)]">Formato CSV</span>
                                                <span className="text-[11px] text-[var(--pv2-muted)] leading-tight">Planilla compatible Excel</span>
                                            </div>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={handleExportJSON}
                                            className="w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-white/5 transition-colors group text-left mt-0.5 cursor-pointer"
                                        >
                                            <div className="w-8 h-8 rounded-lg bg-sky-500/10 flex items-center justify-center shrink-0 border border-sky-500/20">
                                                <FileJson className="w-4 h-4 text-sky-400" />
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-xs font-semibold text-[var(--pv2-ink-strong)]">Formato JSON</span>
                                                <span className="text-[11px] text-[var(--pv2-muted)] leading-tight">Respaldo completo</span>
                                            </div>
                                        </button>
                                    </m.div>
                                )}
                            </AnimatePresence>
                        </div>

                        <button
                            type="button"
                            onClick={() => setIsSettingsOpen(true)}
                            aria-label="Configuración"
                            title="Configuración de cuenta y suscripción"
                            className="inline-flex w-8 h-8 items-center justify-center rounded-lg border border-[var(--pv2-line)] bg-white/[0.03] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] transition-colors cursor-pointer"
                        >
                            <Settings className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>

                        <button
                            id={isDesktopViewport ? 'tour-add-transaction' : undefined}
                            type="button"
                            onClick={() => setIsModalOpen(true)}
                            aria-label="Registrar operación"
                            className="inline-flex h-8 items-center gap-1.5 px-3.5 rounded-lg bg-[#f8faf8] hover:bg-white text-[#080a09] text-xs font-semibold transition-colors cursor-pointer"
                        >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Registrar operación</span>
                        </button>
                    </div>
                </div>

                {/* Unified Portfolio & Asset-Class Dropdown (accessible on both mobile & desktop) */}
                <AnimatePresence>
                    {isDropdownOpen && (
                        <m.div
                            ref={dropdownRef}
                            initial={{ opacity: 0, y: 8, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 8, scale: 0.96 }}
                            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                            className="absolute left-3 lg:left-6 xl:left-8 top-[calc(100%+4px)] w-72 max-w-[calc(100vw-24px)] bg-[#101312] border border-[var(--pv2-line-strong)] rounded-2xl shadow-[0_24px_80px_-12px_rgba(0,0,0,0.85)] overflow-hidden z-50 flex flex-col"
                        >
                            <div className="px-4 pt-4 pb-1">
                                <h4 className="text-[10px] pv2-mono uppercase tracking-[0.15em] text-[var(--pv2-faint)]">Seleccionar portafolio</h4>
                            </div>

                            <div className="px-2 pb-2 space-y-0.5 max-h-60 overflow-y-auto">
                                <m.button
                                    type="button"
                                    onClick={() => handleSwitch(null)}
                                    aria-pressed={!activeId}
                                    whileTap={{ scale: 0.97 }}
                                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition duration-150 group cursor-pointer ${!activeId ? 'bg-white/[0.05]' : 'hover:bg-white/[0.03]'}`}
                                >
                                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition duration-200 ${!activeId ? 'border-[#16c172] bg-[#16c172]' : 'border-zinc-700 group-hover:border-zinc-500'}`}>
                                        {!activeId && <Check className="w-3 h-3 text-[#080a09]" strokeWidth={3} />}
                                    </div>
                                    <div className="flex flex-col items-start min-w-0 flex-1">
                                        <span className={`text-sm font-semibold text-left transition-colors ${!activeId ? 'text-[var(--pv2-ink-strong)]' : 'text-[var(--pv2-ink)] group-hover:text-[var(--pv2-ink-strong)]'}`}>
                                            Todas las cuentas
                                        </span>
                                        <span className={`text-xs pv2-mono tabular-nums transition-colors ${!activeId ? 'text-[#34d399]' : 'text-[var(--pv2-muted)]'}`}>
                                            <PrivacyMask value={formatValue(globalTotal)} />
                                        </span>
                                    </div>
                                </m.button>

                                {portfolios.map(p => {
                                    const isActive = activeId === p.id
                                    const total = portfolioTotals[p.id] || 0
                                    return (
                                        <m.button
                                            type="button"
                                            key={p.id}
                                            onClick={() => handleSwitch(p.id)}
                                            aria-pressed={isActive}
                                            whileTap={{ scale: 0.97 }}
                                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition duration-150 group cursor-pointer ${isActive ? 'bg-white/[0.05]' : 'hover:bg-white/[0.03]'}`}
                                        >
                                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition duration-200 ${isActive ? 'border-[#16c172] bg-[#16c172]' : 'border-zinc-700 group-hover:border-zinc-500'}`}>
                                                {isActive && <Check className="w-3 h-3 text-[#080a09]" strokeWidth={3} />}
                                            </div>
                                            <div className="flex flex-col items-start min-w-0 flex-1">
                                                <span className={`text-sm font-semibold truncate w-full text-left transition-colors ${isActive ? 'text-[var(--pv2-ink-strong)]' : 'text-[var(--pv2-ink)] group-hover:text-[var(--pv2-ink-strong)]'}`}>
                                                    {p.name}
                                                </span>
                                                <span className={`text-xs pv2-mono tabular-nums transition-colors ${isActive ? 'text-[#34d399]' : 'text-[var(--pv2-muted)]'}`}>
                                                    <PrivacyMask value={formatValue(total)} />
                                                </span>
                                            </div>
                                        </m.button>
                                    )
                                })}
                            </div>

                            <div className="border-t border-[var(--pv2-line)]">
                                <div className="px-4 pt-3 pb-1">
                                    <h4 className="text-[10px] pv2-mono uppercase tracking-[0.15em] text-[var(--pv2-faint)]">Visibilidad de clases</h4>
                                </div>

                                <div className="px-2 pb-2">
                                    {ASSET_CLASS_CONFIG.map(({ key, label }) => (
                                        <div
                                            key={key}
                                            className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-white/[0.03] transition-colors"
                                        >
                                            <span className={`text-[13px] ${classVisibility[key] ? 'text-[var(--pv2-ink-strong)]' : 'text-[var(--pv2-muted)]'} transition-colors`}>
                                                {label}
                                            </span>
                                            <ToggleSwitch
                                                enabled={classVisibility[key]}
                                                onChange={() => handleClassToggle(key)}
                                                label={`Mostrar ${label}`}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="border-t border-[var(--pv2-line)]">
                                <Link
                                    href="/dashboard/portfolios/new"
                                    onClick={() => setIsDropdownOpen(false)}
                                    className="flex items-center justify-center gap-2 px-4 min-h-11 text-[11px] pv2-mono uppercase tracking-[0.12em] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] transition-colors"
                                >
                                    Gestionar portafolios
                                </Link>
                            </div>
                        </m.div>
                    )}
                </AnimatePresence>
            </header>

            {/* Quick Add Transaction Modal */}
            <QuickAddModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                activePortfolioId={activeId}
            />

            {/* Global Settings Modal */}
            <GlobalSettingsModal
                isOpen={isSettingsOpen}
                onClose={() => setIsSettingsOpen(false)}
                profile={profile}
            />

            {/* Intelligent Command Palette (Ctrl+K / ⌘K) */}
            <DashboardCommandPalette
                open={cmdOpen}
                onClose={() => setCmdOpen(false)}
                onOpenQuickAdd={() => setIsModalOpen(true)}
                onOpenSettings={() => setIsSettingsOpen(true)}
                isPro={Boolean(profile?.is_pro)}
            />
        </>
    )
}
