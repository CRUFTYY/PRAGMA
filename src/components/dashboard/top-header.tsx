'use client'

import { createClient } from '@/lib/supabase'
import { useEffect, useState, useRef, useMemo, useCallback } from 'react'
import { Plus, ChevronDown, Check, Briefcase, Eye, EyeOff, Bell, Download, Settings, FileSpreadsheet, FileJson, FileText, Wallet, Loader2 } from 'lucide-react'
import { PrivacyMask } from '@/components/ui/privacy-mask'
import { LimelightNav } from '@/components/ui/limelight-nav'
import Link from 'next/link'
import { Database } from '@/lib/database.types'
import { useRouter, usePathname } from 'next/navigation'
import { switchPortfolio, switchAssetClass, setHiddenClasses } from '@/app/actions'
import { m, AnimatePresence } from 'framer-motion'
import { useSettings, useLivePrices, useRates } from '@/context/price-context'
import { processPortfolio, serializePositions } from '@/lib/finance'
import { sileo as toast } from 'sileo'
import dynamic from 'next/dynamic'
const QuickAddModal = dynamic(() => import('@/components/dashboard/transactions/quick-add-modal').then(m => m.QuickAddModal), { ssr: false })
const GlobalSettingsModal = dynamic(() => import('@/components/dashboard/settings-modal').then(m => m.GlobalSettingsModal), { ssr: false })
import { fetchExportData, downloadJSON, downloadCSV } from '@/lib/data-management'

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
    
    const { privacyMode, togglePrivacyMode } = useSettings()
    const { prices } = useLivePrices()
    const { exchangeRates, dolarRates } = useRates()
    const supabase = createClient()
    const pathname = usePathname()
    const dropdownRef = useRef<HTMLDivElement>(null)
    const notifRef = useRef<HTMLDivElement>(null)
    const exportRef = useRef<HTMLDivElement>(null)

    useEffect(() => setActiveId(initialActiveId), [initialActiveId])
    useEffect(() => setAssetClass(initialAssetClass), [initialAssetClass])

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setIsDropdownOpen(false)
            }
            if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
                setIsNotifOpen(false)
            }
            if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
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

    // Escuchar evento del sidebar para abrir Settings desde ahí
    useEffect(() => {
        const handler = () => setIsSettingsOpen(true)
        window.addEventListener('open-settings-modal', handler)
        return () => window.removeEventListener('open-settings-modal', handler)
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

    const formatValue = useCallback((val: number) => {
        const absVal = Math.max(0, val)
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: absVal >= 1000 ? 0 : 2,
            maximumFractionDigits: absVal >= 1000 ? 0 : 2,
        }).format(absVal)
    }, [])

    // Total across all portfolios
    const globalTotal = useMemo(() => {
        return Object.values(portfolioTotals).reduce((sum, v) => sum + v, 0)
    }, [portfolioTotals])

    const mepVenta = dolarRates?.bolsa?.venta ?? dolarRates?.mep?.venta
    const cclVenta = dolarRates?.contadoconliqui?.venta ?? dolarRates?.ccl?.venta
    const blueVenta = dolarRates?.blue?.venta

    return (
        <>
            <div className="sticky top-0 z-40 bg-[#080a09]/88 backdrop-blur-lg border-b border-[var(--pv2-line)] px-4 md:px-8 py-3 w-full flex items-center justify-between gap-4">
                {/* Left: Portfolio Dropdown */}
                <div className="relative" ref={dropdownRef}>
                    <button 
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        aria-expanded={isDropdownOpen}
                        aria-haspopup="true"
                        className="flex items-center gap-2.5 px-3 py-1.5 min-h-[44px] focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)] rounded-lg hover:bg-white/[0.03] transition-colors border border-transparent hover:border-[var(--pv2-line)] active:scale-[0.98]"
                    >
                        <div className="w-8 h-8 rounded-lg bg-[#0e1712] text-[#34d399] flex items-center justify-center shrink-0 border border-[rgba(22,193,114,0.24)]">
                            <Wallet className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col items-start gap-0.5 min-w-0 max-w-[150px] md:max-w-xs">
                            <span className="text-sm font-semibold text-[var(--pv2-ink-strong)] tracking-tight truncate w-full flex items-center gap-1.5">
                                {activePortfolioName}
                                <ChevronDown className={`w-3.5 h-3.5 text-[var(--pv2-muted)] shrink-0 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
                            </span>
                            {assetClass && (
                                <span className="text-[10px] pv2-mono uppercase text-[var(--pv2-faint)] tracking-wider">Filtrado: {assetClass}</span>
                            )}
                        </div>
                    </button>

                    <AnimatePresence>
                        {isDropdownOpen && (
                            <m.div 
                                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                                className="absolute left-0 top-[calc(100%+8px)] w-72 bg-[#101312] border border-[var(--pv2-line-strong)] rounded-2xl shadow-[0_24px_80px_-12px_rgba(0,0,0,0.85)] overflow-hidden z-50 flex flex-col"
                            >
                                {/* ── SELECT PORTFOLIO ─────────────────── */}
                                <div className="px-4 pt-4 pb-1">
                                    <h4 className="text-[10px] pv2-mono uppercase tracking-[0.15em] text-[var(--pv2-faint)]">Seleccionar portafolio</h4>
                                </div>

                                <div className="px-2 pb-2 space-y-0.5">
                                    {/* Todas las cuentas (Global) */}
                                    <m.button
                                        onClick={() => handleSwitch(null)}
                                        aria-pressed={!activeId}
                                        whileTap={{ scale: 0.97 }}
                                        className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition duration-150 group ${!activeId ? 'bg-white/[0.05]' : 'hover:bg-white/[0.03]'}`}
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
                                                key={p.id}
                                                onClick={() => handleSwitch(p.id)}
                                                aria-pressed={isActive}
                                                whileTap={{ scale: 0.97 }}
                                                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition duration-150 group ${isActive ? 'bg-white/[0.05]' : 'hover:bg-white/[0.03]'}`}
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

                                {/* ── ASSET CLASSES VISIBILITY ────────── */}
                                <div className="border-t border-white/[0.06]">
                                    <div className="px-4 pt-3 pb-1">
                                        <h4 className="text-micro font-bold uppercase tracking-[0.15em] text-zinc-500">Visibilidad de clases</h4>
                                    </div>

                                    <div className="px-2 pb-2">
                                        {ASSET_CLASS_CONFIG.map(({ key, label }) => (
                                            <div
                                                key={key}
                                                className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-white/[0.03] transition-colors"
                                            >
                                                <span className={`text-[13px] ${classVisibility[key] ? 'text-zinc-300' : 'text-zinc-500'} transition-colors`}>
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

                                {/* ── MANAGE ALL PORTFOLIOS ──────────── */}
                                <div className="border-t border-white/[0.06]">
                                    <Link
                                        href="/dashboard/portfolios/new"
                                        onClick={() => setIsDropdownOpen(false)}
                                        className="flex items-center justify-center gap-2 px-4 min-h-11 text-micro font-bold uppercase tracking-[0.12em] text-zinc-400 hover:text-white transition-colors"
                                    >
                                        Gestionar portafolios
                                    </Link>
                                </div>
                            </m.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Center: Live Argentine Dollar Strip */}
                {(mepVenta || cclVenta || blueVenta) && (
                    <div className="hidden xl:flex items-center gap-4 text-[11px] pv2-mono text-[var(--pv2-faint)] tabular-nums">
                        {mepVenta ? <span>MEP <strong className="text-[var(--pv2-ink)] font-medium">${Math.round(mepVenta).toLocaleString('es-AR')}</strong></span> : null}
                        {cclVenta ? <span>CCL <strong className="text-[var(--pv2-ink)] font-medium">${Math.round(cclVenta).toLocaleString('es-AR')}</strong></span> : null}
                        {blueVenta ? <span>Blue <strong className="text-[var(--pv2-ink)] font-medium">${Math.round(blueVenta).toLocaleString('es-AR')}</strong></span> : null}
                    </div>
                )}

                {/* Right: Actions */}
                <div className="flex items-center md:gap-3 relative">
                    
                    <LimelightNav
                        items={[
                            { id: 'privacy', label: privacyMode ? 'Mostrar montos' : 'Ocultar montos', pressed: privacyMode, icon: privacyMode ? <EyeOff /> : <Eye />, onClick: togglePrivacyMode },
                            {
                                id: 'notifications',
                                label: unreadCount > 0 ? `Notificaciones (${unreadCount} sin leer)` : 'Notificaciones',
                                expanded: isNotifOpen,
                                icon: (
                                    <span className="relative inline-flex items-center justify-center">
                                        <Bell className="w-4 h-4" />
                                        {unreadCount > 0 && (
                                            <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 min-w-4 h-4 bg-emerald-500 rounded-full text-micro font-bold text-black flex items-center justify-center px-0.5 leading-none pointer-events-none">
                                                {unreadCount > 9 ? '9+' : unreadCount}
                                            </span>
                                        )}
                                    </span>
                                ),
                                onClick: handleBellClick
                            },
                            { id: 'export', label: 'Exportar datos', expanded: isExportOpen, icon: <Download />, onClick: () => setIsExportOpen(!isExportOpen) },
                            { id: 'settings', label: 'Configuración', icon: <Settings />, onClick: () => setIsSettingsOpen(true) },
                        ]}
                        activeIndex={isNotifOpen ? 1 : isExportOpen ? 2 : isSettingsOpen ? 3 : -1}
                    />

                    {/* Notification Dropdown */}
                    <AnimatePresence>
                        {isNotifOpen && (
                            <m.div
                                ref={notifRef}
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                transition={{ duration: 0.15 }}
                                className="absolute right-12 md:right-28 top-[calc(100%+8px)] w-80 bg-surface border border-white/[0.08] rounded-xl shadow-[0_24px_80px_-12px_rgba(0,0,0,0.8)] overflow-hidden z-50 flex flex-col"
                            >
                                <div className="px-4 py-3 border-b border-white/[0.06] flex items-center justify-between">
                                    <h4 className="text-micro font-bold uppercase tracking-[0.15em] text-zinc-500">Notificaciones</h4>
                                    {notifications.length > 0 && (
                                        <span className="text-micro text-zinc-500">{notifications.length} total</span>
                                    )}
                                </div>

                                {notifications.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center p-8 text-center">
                                        <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center mb-3">
                                            <Bell className="w-4 h-4 text-zinc-500" />
                                        </div>
                                        <p className="text-sm font-semibold text-zinc-400">Sin notificaciones</p>
                                        <p className="text-xs text-zinc-500 mt-1 max-w-[180px]">Aquí aparecerán tus alertas de precio cuando se disparen.</p>
                                    </div>
                                ) : (
                                    <div className="max-h-72 overflow-y-auto divide-y divide-white/[0.04]">
                                        {notifications.map((n: any) => {
                                            const isNew = !localStorage.getItem('pragma_notif_last_viewed') ||
                                                new Date(n.created_at) > new Date(localStorage.getItem('pragma_notif_last_viewed')!)
                                            const ts = new Date(n.created_at)
                                            const now = new Date()
                                            const diffMs = now.getTime() - ts.getTime()
                                            const diffMin = Math.floor(diffMs / 60000)
                                            const timeLabel = diffMin < 60
                                                ? `hace ${diffMin}m`
                                                : diffMin < 1440
                                                    ? `hace ${Math.floor(diffMin / 60)}h`
                                                    : ts.toLocaleDateString('es-AR', { day: '2-digit', month: 'short' })

                                            return (
                                                <div key={n.id} className={`flex gap-3 px-4 py-3 transition-colors hover:bg-white/[0.02] ${isNew ? 'bg-emerald-500/[0.03]' : ''}`}>
                                                    <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0 mt-0.5">
                                                        <Bell className="w-3.5 h-3.5 text-amber-400" />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-start justify-between gap-2">
                                                            <p className="text-xs font-semibold text-zinc-200 leading-tight">{n.title}</p>
                                                            <span className="text-micro text-zinc-500 shrink-0 mt-0.5">{timeLabel}</span>
                                                        </div>
                                                        <p className="text-micro text-zinc-500 mt-0.5 leading-snug line-clamp-2">{n.message}</p>
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                )}
                            </m.div>
                        )}
                    </AnimatePresence>

                    {/* Export Dropdown */}
                    <AnimatePresence>
                        {isExportOpen && (
                            <m.div 
                                ref={exportRef}
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                transition={{ duration: 0.15 }}
                                className="absolute right-8 md:right-20 top-[calc(100%+8px)] w-48 bg-surface-2 border border-white/10 rounded-xl shadow-[0_20px_40px_rgba(0,0,0,0.5)] overflow-hidden z-50 flex flex-col p-2"
                            >
                                <h4 className="text-micro font-bold uppercase tracking-widest text-zinc-500 mb-2 px-2 mt-1">Exportar datos</h4>

                                <button
                                    onClick={handleExportPDF}
                                    disabled={isExportingPDF}
                                    className="w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-white/5 transition-colors group text-left disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center shrink-0 border border-violet-500/20">
                                        {isExportingPDF
                                            ? <Loader2 className="w-4 h-4 text-violet-400 animate-spin" />
                                            : <FileText className="w-4 h-4 text-violet-400 group-hover:scale-110 transition-transform" />
                                        }
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-xs font-bold text-zinc-300 group-hover:text-white">Reporte PDF</span>
                                        <span className="text-micro text-zinc-500 leading-tight">Snapshot del portafolio</span>
                                    </div>
                                </button>

                                <div className="my-1.5 mx-2 h-[1px] bg-white/[0.06]" />

                                <button
                                    onClick={handleExportCSV}
                                    className="w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-white/5 transition-colors group text-left"
                                >
                                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0 border border-emerald-500/20">
                                        <FileSpreadsheet className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-xs font-bold text-zinc-300 group-hover:text-white">Formato CSV</span>
                                        <span className="text-micro text-zinc-500 leading-tight">Para Excel</span>
                                    </div>
                                </button>

                                <button
                                    onClick={handleExportJSON}
                                    className="w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-white/5 transition-colors group text-left mt-1"
                                >
                                    <div className="w-8 h-8 rounded-lg bg-sky-500/10 flex items-center justify-center shrink-0 border border-sky-500/20">
                                        <FileJson className="w-4 h-4 text-sky-400 group-hover:scale-110 transition-transform" />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-xs font-bold text-zinc-300 group-hover:text-white">Formato JSON</span>
                                        <span className="text-micro text-zinc-500 leading-tight">Datos estructurados</span>
                                    </div>
                                </button>
                            </m.div>
                        )}
                    </AnimatePresence>

                    <div className="w-[1px] h-6 bg-white/10 mx-1 md:mx-2 hidden md:block" />

                    {/* Quick Operation Button */}
                    <button
                        id="tour-add-transaction"
                        onClick={() => setIsModalOpen(true)}
                        aria-label="Nueva operación"
                        className="flex items-center gap-2 bg-[#f8faf8] text-[#080a09] px-3.5 md:px-4 min-h-11 min-w-11 justify-center rounded-full font-semibold text-xs md:text-sm hover:bg-[#e7ece9] active:scale-[0.98] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                    >
                        <Plus className="w-4 h-4 md:w-5 md:h-5" aria-hidden="true" />
                        <span className="hidden sm:inline">Operación</span>
                    </button>

                </div>
            </div>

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
        </>
    )
}
