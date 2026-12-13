'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import {
    Activity,
    BookOpen,
    Briefcase,
    Crown,
    Download,
    Home,
    Menu,
    Newspaper,
    PanelLeftClose,
    PanelLeftOpen,
    RefreshCw,
    Settings,
    Shield,
    ShieldAlert,
    TrendingDown,
    TrendingUp,
    X,
} from 'lucide-react'
import { LogoutButton } from '@/components/logout-button'
import { DolarTicker } from '@/components/dashboard/dolar-ticker'
import { useSidebar } from '@/context/sidebar-context'
import { useLivePrices, useRates, useSettings } from '@/context/price-context'
import { usePricing } from '@/hooks/use-pricing'
import { usePortfolioMetrics } from '@/hooks/use-portfolio-metrics'
import {
    buildClassBreakdown,
    fmtDashboardMoney,
    fmtSignedPct,
} from '@/lib/dashboard-presenter'

interface DashboardNavProps {
    userEmail?: string | null
    activePortfolioId?: string | null
    activePortfolioName?: string
    transactions?: any[]
    hiddenClasses?: string[]
    isPro?: boolean
    isAdmin?: boolean
}

type NavMatchFn = (pathname: string) => boolean

interface PreviewNavItem {
    id: string
    label: string
    shortLabel: string
    href: string
    icon: React.ElementType
    match: NavMatchFn
}

const PORTAFOLIO_ITEMS: PreviewNavItem[] = [
    {
        id: 'tour-nav-home',
        label: 'Resumen',
        shortLabel: 'Resumen',
        href: '/dashboard',
        icon: Home,
        match: (p) => p === '/dashboard',
    },
    {
        id: 'tour-nav-positions',
        label: 'Cartera y Bonos',
        shortLabel: 'Cartera',
        href: '/dashboard/positions',
        icon: Briefcase,
        match: (p) =>
            p.startsWith('/dashboard/positions') ||
            p.startsWith('/dashboard/bonds') ||
            p.startsWith('/dashboard/heatmap') ||
            p.startsWith('/dashboard/exposure') ||
            p.startsWith('/dashboard/transactions') ||
            p.startsWith('/dashboard/add'),
    },
    {
        id: 'tour-nav-markets',
        label: 'Deep Argentina',
        shortLabel: 'Deep AR',
        href: '/dashboard/analysis',
        icon: TrendingUp,
        match: (p) => p.startsWith('/dashboard/analysis'),
    },
]

const ANALISIS_ITEMS: PreviewNavItem[] = [
    {
        id: 'tour-nav-analytics',
        label: 'Riesgo y Simulador',
        shortLabel: 'Riesgo',
        href: '/dashboard/analytics',
        icon: ShieldAlert,
        match: (p) => p.startsWith('/dashboard/analytics'),
    },
    {
        id: 'tour-nav-audit',
        label: 'Tesis y Trading',
        shortLabel: 'Tesis',
        href: '/dashboard/audit',
        icon: BookOpen,
        match: (p) => p.startsWith('/dashboard/audit') || p.startsWith('/dashboard/trading'),
    },
    {
        id: 'tour-nav-news',
        label: 'Noticias',
        shortLabel: 'Noticias',
        href: '/dashboard/news',
        icon: Newspaper,
        match: (p) => p.startsWith('/dashboard/news'),
    },
    {
        id: 'tour-nav-diagnostic',
        label: 'Diagnóstico',
        shortLabel: 'Diagnóstico',
        href: '/dashboard/diagnostic',
        icon: Activity,
        match: (p) => p.startsWith('/dashboard/diagnostic'),
    },
    {
        id: 'tour-nav-leaks',
        label: 'Detector de Fugas',
        shortLabel: 'Fugas',
        href: '/dashboard/leak-finder',
        icon: TrendingDown,
        match: (p) => p.startsWith('/dashboard/leak-finder'),
    },
]

const MOBILE_TABS: PreviewNavItem[] = [
    PORTAFOLIO_ITEMS[0], // Resumen
    PORTAFOLIO_ITEMS[1], // Cartera
    ANALISIS_ITEMS[0],   // Riesgo
    ANALISIS_ITEMS[1],   // Tesis
    ANALISIS_ITEMS[2],   // Noticias
]

export function DashboardNav({
    userEmail,
    activePortfolioId,
    activePortfolioName = 'Patrimonio personal',
    transactions = [],
    hiddenClasses = [],
    isPro = false,
    isAdmin = false,
}: DashboardNavProps) {
    const pathname = usePathname() || '/dashboard'
    const { collapsed, toggle } = useSidebar()
    const { pricing } = usePricing()
    const { prices } = useLivePrices()
    const { exchangeRates, dolarRates } = useRates()
    const { displayCurrency, preferredFx, privacyMode } = useSettings()
    const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)

    // Listen for custom open trigger from TopHeader mobile menu button
    useEffect(() => {
        const handler = () => setMobileDrawerOpen(true)
        window.addEventListener('open-mobile-account-drawer', handler)
        return () => window.removeEventListener('open-mobile-account-drawer', handler)
    }, [])

    // Scoped transactions for active portfolio if selected
    const scopedTransactions = useMemo(() => {
        if (!activePortfolioId) return transactions
        return transactions.filter((t: any) => t.portfolio_id === activePortfolioId)
    }, [transactions, activePortfolioId])

    const { netWorth, globalROI, valuedPositions } = usePortfolioMetrics({
        transactions: scopedTransactions,
        exchangeRates,
        prices,
        dolarRates,
        currency: displayCurrency,
        simActive: false,
        adjustments: {},
        preferredFx,
        hiddenClasses,
    })

    const classBreakdown = useMemo(
        () => buildClassBreakdown(valuedPositions, displayCurrency),
        [valuedPositions, displayCurrency],
    )

    const netWorthNum = netWorth.toNumber()
    const groups = [
        { section: 'Portafolio', items: PORTAFOLIO_ITEMS },
        { section: 'Análisis', items: ANALISIS_ITEMS },
    ]

    return (
        <>
            {/* Desktop Sidebar (exact Preview v2 structure + real account footer) */}
            <aside
                id="tour-sidebar-nav"
                aria-label="Navegación del dashboard"
                data-privacy={privacyMode ? 'true' : 'false'}
                className={`hidden lg:flex flex-col justify-between sticky top-0 h-screen shrink-0 z-30 border-r border-[var(--pv2-line)] bg-[#090c0b] transition-[width] duration-200 ease-[var(--pv2-ease-out)] ${
                    collapsed ? 'w-[68px]' : 'w-[240px]'
                }`}
            >
                <div className="flex-1 min-h-0 overflow-y-auto pv2-no-scrollbar">
                    <div
                        className={`h-14 border-b border-[var(--pv2-line)] flex items-center ${
                            collapsed ? 'justify-center px-2' : 'justify-between px-4'
                        }`}
                    >
                        {!collapsed && (
                            <Link href="/" className="flex items-center gap-2.5 overflow-hidden group/logo">
                                <Image
                                    src="/logo.svg"
                                    alt=""
                                    width={26}
                                    height={26}
                                    className="w-6 h-6 rounded-md shrink-0 group-hover/logo:opacity-85 transition-opacity"
                                />
                                <div className="leading-tight min-w-0">
                                    <span className="text-sm font-semibold tracking-tight text-[var(--pv2-ink-strong)] block">
                                        PRAGMA
                                    </span>
                                    <span className="text-[11px] text-[var(--pv2-faint)] block truncate max-w-[130px]">
                                        {activePortfolioName}
                                    </span>
                                </div>
                            </Link>
                        )}
                        <button
                            type="button"
                            onClick={toggle}
                            aria-label={collapsed ? 'Expandir barra lateral' : 'Contraer barra lateral'}
                            title={collapsed ? 'Expandir barra lateral' : 'Contraer barra lateral'}
                            className="flex items-center justify-center w-8 h-8 rounded-lg border border-white/10 bg-white/[0.03] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] hover:bg-white/[0.08] transition-colors shrink-0 cursor-pointer"
                        >
                            {collapsed ? (
                                <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
                            ) : (
                                <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
                            )}
                        </button>
                    </div>

                    <nav
                        aria-label="Navegación principal del dashboard"
                        className={`py-4 space-y-5 ${collapsed ? 'px-2.5' : 'px-3'}`}
                    >
                        {groups.map((group) => (
                            <div key={group.section} role="group" aria-label={group.section} className="space-y-1">
                                {!collapsed && (
                                    <p className="text-[11px] font-medium text-[var(--pv2-faint)] px-3 pb-1">
                                        {group.section}
                                    </p>
                                )}
                                {group.items.map((item) => {
                                    const active = item.match(pathname)
                                    const Icon = item.icon
                                    return (
                                        <Link
                                            key={item.id}
                                            id={item.id}
                                            href={item.href}
                                            aria-current={active ? 'page' : undefined}
                                            aria-label={item.label}
                                            title={collapsed ? item.label : undefined}
                                            className={`group relative w-full flex items-center rounded-xl text-left transition-[color,background-color,border-color] duration-150 ${
                                                collapsed ? 'justify-center h-9 px-0' : 'gap-2.5 px-3 py-2'
                                            } ${
                                                active
                                                    ? 'bg-white/[0.075] border border-white/[0.1] text-[var(--pv2-ink-strong)] font-medium'
                                                    : 'border border-transparent text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] hover:bg-white/[0.04]'
                                            }`}
                                        >
                                            <Icon
                                                className={`w-4 h-4 shrink-0 transition-transform duration-150 ease-[var(--pv2-ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 ${
                                                    active ? 'text-[var(--pv2-accent)]' : ''
                                                }`}
                                                strokeWidth={active ? 2 : 1.7}
                                                aria-hidden="true"
                                            />
                                            {!collapsed && (
                                                <span className="text-[13px] truncate">{item.label}</span>
                                            )}
                                            {collapsed && (
                                                <span
                                                    role="tooltip"
                                                    className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 px-2.5 py-1.5 rounded-lg bg-[#161a18] border border-white/15 text-[#f8faf8] text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 z-50 shadow-xl"
                                                >
                                                    {item.label}
                                                </span>
                                            )}
                                        </Link>
                                    )
                                })}
                            </div>
                        ))}

                        {/* Sistema / Cuenta */}
                        <div role="group" aria-label="Cuenta y herramientas" className="space-y-1">
                            {!collapsed && (
                                <p className="text-[11px] font-medium text-[var(--pv2-faint)] px-3 pb-1">
                                    Cuenta
                                </p>
                            )}
                            <Link
                                id="tour-nav-pro"
                                href={isPro ? '/dashboard/pro' : '/pricing'}
                                aria-current={pathname.startsWith('/dashboard/pro') ? 'page' : undefined}
                                title={collapsed ? (isPro ? 'PRO Hub' : 'Pasar a PRO') : undefined}
                                className={`group relative w-full flex items-center rounded-xl text-left transition-[color,background-color,border-color] duration-150 ${
                                    collapsed ? 'justify-center h-9 px-0' : 'gap-2.5 px-3 py-2'
                                } ${
                                    pathname.startsWith('/dashboard/pro')
                                        ? 'bg-white/[0.075] border border-white/[0.1] text-[var(--pv2-ink-strong)] font-medium'
                                        : 'border border-transparent text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] hover:bg-white/[0.04]'
                                }`}
                            >
                                <Crown
                                    className={`w-4 h-4 shrink-0 ${
                                        isPro ? 'text-[var(--pv2-champagne)]' : 'text-[var(--pv2-accent)]'
                                    }`}
                                    strokeWidth={1.7}
                                    aria-hidden="true"
                                />
                                {!collapsed && (
                                    <span className="text-[13px] truncate">
                                        {isPro ? 'PRO Hub' : `Pasar a PRO · US$${pricing.priceMonthlyUsd}`}
                                    </span>
                                )}
                                {collapsed && (
                                    <span
                                        role="tooltip"
                                        className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 px-2.5 py-1.5 rounded-lg bg-[#161a18] border border-white/15 text-[#f8faf8] text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-50 shadow-xl"
                                    >
                                        {isPro ? 'PRO Hub' : 'Pasar a PRO'}
                                    </span>
                                )}
                            </Link>

                            {isAdmin && (
                                <Link
                                    href="/admin"
                                    title={collapsed ? 'Panel Admin' : undefined}
                                    className={`group relative w-full flex items-center rounded-xl text-left transition-[color,background-color] duration-150 ${
                                        collapsed ? 'justify-center h-9 px-0' : 'gap-2.5 px-3 py-2'
                                    } text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] hover:bg-white/[0.04]`}
                                >
                                    <Shield className="w-4 h-4 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                                    {!collapsed && <span className="text-[13px] truncate">Admin</span>}
                                </Link>
                            )}

                            <Link
                                id="tour-nav-settings"
                                href="/dashboard/settings"
                                aria-current={pathname.startsWith('/dashboard/settings') ? 'page' : undefined}
                                title={collapsed ? 'Configuración' : undefined}
                                className={`group relative w-full flex items-center rounded-xl text-left transition-[color,background-color,border-color] duration-150 ${
                                    collapsed ? 'justify-center h-9 px-0' : 'gap-2.5 px-3 py-2'
                                } ${
                                    pathname.startsWith('/dashboard/settings')
                                        ? 'bg-white/[0.075] border border-white/[0.1] text-[var(--pv2-ink-strong)] font-medium'
                                        : 'border border-transparent text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] hover:bg-white/[0.04]'
                                }`}
                            >
                                <Settings
                                    className={`w-4 h-4 shrink-0 ${pathname.startsWith('/dashboard/settings') ? 'text-[var(--pv2-accent)]' : ''}`}
                                    strokeWidth={pathname.startsWith('/dashboard/settings') ? 2 : 1.7}
                                    aria-hidden="true"
                                />
                                {!collapsed && <span className="text-[13px] truncate">Configuración</span>}
                                {collapsed && (
                                    <span
                                        role="tooltip"
                                        className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 px-2.5 py-1.5 rounded-lg bg-[#161a18] border border-white/15 text-[#f8faf8] text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 z-50 shadow-xl"
                                    >
                                        Configuración
                                    </span>
                                )}
                            </Link>
                        </div>
                    </nav>
                </div>

                {/* Footer Patrimonio Real + Acciones de sesión */}
                {!collapsed ? (
                    <div className="p-3.5 border-t border-[var(--pv2-line)] space-y-3">
                        <div className="py-1 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-medium text-[var(--pv2-muted)]">
                                    Patrimonio neto
                                </span>
                                <span
                                    className={`pv2-mono text-[11px] font-semibold ${
                                        globalROI >= 0 ? 'text-[var(--pv2-positive)]' : 'text-[var(--pv2-negative)]'
                                    }`}
                                >
                                    {fmtSignedPct(globalROI)}
                                </span>
                            </div>
                            <p className="pv2-sensitive pv2-mono text-base font-semibold text-[var(--pv2-ink-strong)] tracking-tight tabular-nums">
                                {fmtDashboardMoney(netWorthNum, displayCurrency)}
                            </p>
                            <div
                                role="img"
                                className="h-1.5 rounded-full overflow-hidden flex gap-0.5 bg-white/[0.05]"
                                aria-label="Composición resumida por clase de activo"
                            >
                                {classBreakdown.items.map((item) => (
                                    <span
                                        key={item.cls}
                                        style={{
                                            width: `${Math.max(item.pct, 2)}%`,
                                            backgroundColor: item.color,
                                        }}
                                        className="h-full"
                                    />
                                ))}
                            </div>
                        </div>

                        <div className="pt-2 border-t border-[var(--pv2-line)] space-y-2">
                            <div className="flex items-center justify-between gap-2 px-1">
                                <div className="flex items-center gap-2 min-w-0">
                                    <div className="relative w-6 h-6 rounded-full bg-white/10 border border-white/10 flex items-center justify-center shrink-0">
                                        <span className="text-[10px] font-bold text-white uppercase" aria-hidden="true">
                                            {userEmail?.[0] || 'U'}
                                        </span>
                                    </div>
                                    <span className="truncate text-[11px] text-[var(--pv2-muted)] min-w-0">
                                        {userEmail}
                                    </span>
                                </div>
                                <button
                                    id="tour-restart-button"
                                    type="button"
                                    onClick={() => window.dispatchEvent(new Event('restart-tour'))}
                                    aria-label="Reiniciar tutorial"
                                    title="Reiniciar tutorial"
                                    className="p-1.5 rounded-lg text-[var(--pv2-faint)] hover:text-[var(--pv2-accent)] hover:bg-white/[0.04] transition-colors shrink-0 cursor-pointer"
                                >
                                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                            </div>
                            <LogoutButton collapsed={false} />
                        </div>
                    </div>
                ) : (
                    <div className="p-2 border-t border-[var(--pv2-line)] flex flex-col items-center gap-1.5">
                        <button
                            id="tour-restart-button"
                            type="button"
                            onClick={() => window.dispatchEvent(new Event('restart-tour'))}
                            aria-label="Reiniciar tutorial"
                            title="Reiniciar tutorial"
                            className="w-9 h-9 rounded-lg flex items-center justify-center text-[var(--pv2-muted)] hover:text-[var(--pv2-accent)] hover:bg-white/[0.04] transition-colors cursor-pointer"
                        >
                            <RefreshCw className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <LogoutButton collapsed />
                    </div>
                )}
            </aside>

            {/* Mobile Fixed Bottom Navigation Bar (5 tabs, exact Preview v2 layout) */}
            <nav
                aria-label="Navegación móvil del dashboard"
                className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#090c0b]/92 backdrop-blur-xl backdrop-saturate-150 border-t border-[var(--pv2-line)] pv2-safe-bottom-nav"
            >
                <div className="grid grid-cols-5 h-16">
                    {MOBILE_TABS.map((item) => {
                        const active = item.match(pathname)
                        const Icon = item.icon
                        return (
                            <Link
                                key={item.id}
                                href={item.href}
                                aria-current={active ? 'page' : undefined}
                                className={`relative flex flex-col items-center justify-center gap-1 text-xs transition-colors ${
                                    active
                                        ? 'text-[var(--pv2-ink-strong)] font-semibold'
                                        : 'text-[var(--pv2-muted)]'
                                }`}
                            >
                                {active && (
                                    <span
                                        aria-hidden="true"
                                        className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2px] rounded-full bg-[var(--pv2-accent)]"
                                    />
                                )}
                                <Icon
                                    className={`w-[18px] h-[18px] ${active ? 'text-[var(--pv2-accent)]' : ''}`}
                                    strokeWidth={active ? 2.1 : 1.7}
                                    aria-hidden="true"
                                />
                                <span>{item.shortLabel}</span>
                            </Link>
                        )
                    })}
                </div>
            </nav>

            {/* Mobile Account & Secondary Views Sheet (Deep AR, Diagnóstico, PRO, Dólar, Config, Logout) */}
            <DialogPrimitive.Root open={mobileDrawerOpen} onOpenChange={setMobileDrawerOpen}>
                <DialogPrimitive.Portal>
                    <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm lg:hidden" />
                    <DialogPrimitive.Content
                        className="fixed inset-y-0 right-0 z-50 w-[86vw] max-w-[330px] bg-[#090c0b] border-l border-[var(--pv2-line)] p-5 flex flex-col justify-between lg:hidden outline-none overflow-y-auto"
                        aria-describedby={undefined}
                    >
                        <div className="space-y-5">
                            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--pv2-line)]">
                                <DialogPrimitive.Title className="text-sm font-semibold text-[var(--pv2-ink-strong)]">
                                    Cuenta y herramientas
                                </DialogPrimitive.Title>
                                <DialogPrimitive.Close
                                    aria-label="Cerrar menú de cuenta"
                                    className="w-10 h-10 rounded-xl border border-[var(--pv2-line-strong)] bg-white/[0.03] text-[var(--pv2-muted)] hover:text-white flex items-center justify-center cursor-pointer"
                                >
                                    <X className="w-4 h-4" />
                                </DialogPrimitive.Close>
                            </div>

                            <div className="space-y-1">
                                <p className="text-[11px] font-medium text-[var(--pv2-faint)] px-2 pb-1">
                                    Vistas adicionales
                                </p>
                                {[
                                    { label: 'Deep Argentina', href: '/dashboard/analysis', icon: TrendingUp },
                                    { label: 'Diagnóstico', href: '/dashboard/diagnostic', icon: Activity },
                                    { label: 'Bonos Soberanos AR', href: '/dashboard/bonds', icon: Briefcase },
                                    { label: 'Detector de fugas', href: '/dashboard/leak-finder', icon: ShieldAlert },
                                    { label: 'Historial de operaciones', href: '/dashboard/transactions', icon: Download },
                                ].map((entry) => {
                                    const Icon = entry.icon
                                    return (
                                        <Link
                                            key={entry.href}
                                            href={entry.href}
                                            onClick={() => setMobileDrawerOpen(false)}
                                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-[var(--pv2-ink)] hover:text-white hover:bg-white/[0.05] transition-colors"
                                        >
                                            <Icon className="w-4 h-4 text-[var(--pv2-muted)]" aria-hidden="true" />
                                            <span>{entry.label}</span>
                                        </Link>
                                    )
                                })}
                            </div>

                            <div className="space-y-1 pt-2 border-t border-[var(--pv2-line)]">
                                <Link
                                    href={isPro ? '/dashboard/pro' : '/pricing'}
                                    onClick={() => setMobileDrawerOpen(false)}
                                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-[#d1fae5] bg-[#0e1712] border border-[rgba(22,193,114,0.28)]"
                                >
                                    <Crown className="w-4 h-4 text-[#34d399]" aria-hidden="true" />
                                    <span>{isPro ? 'PRO Hub' : `Pasar a PRO · US$${pricing.priceMonthlyUsd}/mes`}</span>
                                </Link>

                                {isAdmin && (
                                    <Link
                                        href="/admin"
                                        onClick={() => setMobileDrawerOpen(false)}
                                        className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-[var(--pv2-ink)] hover:bg-white/[0.05]"
                                    >
                                        <Shield className="w-4 h-4 text-[var(--pv2-muted)]" aria-hidden="true" />
                                        <span>Panel Admin</span>
                                    </Link>
                                )}

                                <Link
                                    href="/dashboard/settings"
                                    onClick={() => setMobileDrawerOpen(false)}
                                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-[var(--pv2-ink)] hover:bg-white/[0.05] text-left"
                                >
                                    <Settings className="w-4 h-4 text-[var(--pv2-muted)]" aria-hidden="true" />
                                    <span>Configuración</span>
                                </Link>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setMobileDrawerOpen(false)
                                        window.dispatchEvent(new Event('restart-tour'))
                                    }}
                                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-[var(--pv2-ink)] hover:bg-white/[0.05] text-left cursor-pointer"
                                >
                                    <RefreshCw className="w-4 h-4 text-[var(--pv2-muted)]" aria-hidden="true" />
                                    <span>Reiniciar tutorial guiado</span>
                                </button>
                            </div>

                            <div className="pt-2 border-t border-[var(--pv2-line)]">
                                <p className="text-[10px] pv2-mono uppercase tracking-[0.14em] text-[var(--pv2-faint)] mb-2">
                                    Mercado argentino
                                </p>
                                <DolarTicker />
                            </div>
                        </div>

                        <div className="pt-4 border-t border-[var(--pv2-line)] space-y-2 pb-safe">
                            {userEmail && (
                                <p className="text-xs text-[var(--pv2-muted)] truncate px-1">{userEmail}</p>
                            )}
                            <LogoutButton collapsed={false} />
                        </div>
                    </DialogPrimitive.Content>
                </DialogPrimitive.Portal>
            </DialogPrimitive.Root>
        </>
    )
}
