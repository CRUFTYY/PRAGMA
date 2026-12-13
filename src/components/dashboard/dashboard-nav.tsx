'use client'

import React, { useState } from 'react'
import { Home, History, Menu, X, TrendingUp, RefreshCw, Settings, Shield, Crown, PieChart, ScrollText, BarChart2, LayoutGrid, Briefcase, Activity, BookOpen, ChevronsLeft, ChevronsRight, ChartCandlestick, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { LogoutButton } from '@/components/logout-button'
import { DolarTicker } from '@/components/dashboard/dolar-ticker'
import { useSidebar } from '@/context/sidebar-context'
import { usePricing } from '@/hooks/use-pricing'

import { switchPortfolio } from '@/app/actions'

interface DashboardNavProps {
    userEmail?: string | null
    activePortfolioId?: string | null
    isPro?: boolean
    isAdmin?: boolean
}

type NavItem = {
    label: string
    href?: string
    icon: React.ElementType
    action?: () => void
    onClick?: () => void
    id: string
    isProItem?: boolean
}
type NavGroup = { section: string; items: NavItem[] }

function buildNavGroups(basePath: string, isPro?: boolean): NavGroup[] {
    return [
        {
            section: 'Portafolio',
            items: [
                { label: 'Resumen', href: basePath, icon: Home, action: () => switchPortfolio(null), id: 'tour-nav-home' },
                { label: 'Posiciones', href: `${basePath}/positions`, icon: Briefcase, id: 'tour-nav-positions' },
                { label: 'Historial', href: `${basePath}/transactions`, icon: History, id: 'tour-nav-history' },
            ]
        },
        {
            section: 'Análisis',
            items: [
                { label: 'Analítica', href: `${basePath}/analytics`, icon: BarChart2, id: 'tour-nav-analytics' },
                { label: 'Exposición', href: `${basePath}/exposure`, icon: PieChart, id: 'tour-nav-exposure' },
                { label: 'Mapa de calor', href: `${basePath}/heatmap`, icon: LayoutGrid, id: 'tour-nav-heatmap' },
                { label: 'Bonos', href: `${basePath}/bonds`, icon: ScrollText, id: 'tour-nav-bonds' },
            ]
        },
        {
            section: 'Herramientas',
            items: [
                { label: 'Deep Argentina', href: `${basePath}/analysis`, icon: TrendingUp, id: 'tour-nav-markets' },
                { label: 'Diagnóstico', href: `${basePath}/diagnostic`, icon: Activity, id: 'tour-nav-diagnostic' },
                { label: 'Bitácora', href: `${basePath}/audit`, icon: BookOpen, id: 'tour-nav-audit' },
                { label: 'Diario de trading', href: `${basePath}/trading`, icon: ChartCandlestick, id: 'tour-nav-trading' },
                { label: 'PRO Hub', href: isPro ? `${basePath}/pro` : `/pricing`, icon: Sparkles, id: 'tour-nav-pro', isProItem: true },
            ]
        },
        {
            section: 'Sistema',
            items: [
                // El demo (/dashmock) no monta TopHeader, que es quien escucha el evento del modal: ahí se navega a una vista propia
                basePath === '/dashmock'
                    ? { label: 'Configuración', href: `${basePath}/settings`, icon: Settings, id: 'tour-nav-settings' }
                    : { label: 'Configuración', icon: Settings, onClick: () => window.dispatchEvent(new Event('open-settings-modal')), id: 'tour-nav-settings' },
            ]
        },
    ]
}

/** Label shown beside the icon rail when the sidebar is collapsed — on hover AND keyboard focus. */
function RailTooltip({ children }: { children: React.ReactNode }) {
    return (
        <span
            aria-hidden="true"
            className="absolute left-full top-1/2 -translate-y-1/2 ml-2 px-2.5 py-1 bg-zinc-900 border border-white/10 rounded-md text-micro text-zinc-200 font-medium whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 z-50 shadow-[var(--shadow-lg)]"
        >
            {children}
        </span>
    )
}

interface NavContentProps {
    isCollapsed: boolean
    /** Mobile drawer: larger 44px rows and a close button */
    isDrawer?: boolean
    onNavigate?: () => void
    navGroups: NavGroup[]
    pathname: string | null
    basePath: string
    userEmail?: string | null
    isPro?: boolean
    isAdmin?: boolean
    priceMonthlyUsd: number | string
    onToggleCollapse: () => void
}

// Declared at module level (not inside DashboardNav) so React keeps the same
// component identity between renders: no remounts, no lost focus, no replayed animations.
function NavContent({ isCollapsed, isDrawer = false, onNavigate, navGroups, pathname, basePath, userEmail, isPro, isAdmin, priceMonthlyUsd, onToggleCollapse }: NavContentProps) {
    const isActive = (href?: string) => {
        if (!href || !pathname) return false
        if (href === basePath) return pathname === basePath
        return pathname === href || pathname.startsWith(`${href}/`)
    }

    const rowHeight = isDrawer ? 'min-h-11' : 'min-h-9'
    const itemBase = `flex items-center rounded-lg w-full ${rowHeight} transition-colors duration-150 focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)]`
    const itemLayout = isCollapsed ? 'justify-center px-0' : 'gap-2.5 px-3 text-sm font-medium'

    return (
        <div className={`flex flex-col h-full bg-[#090c0b] border-r border-[var(--pv2-line)] overflow-hidden ${isCollapsed ? 'w-16' : isDrawer ? 'w-full' : 'w-64'}`}>
            {/* Header */}
            <div className={`pt-4 pb-1 ${isCollapsed ? 'px-2' : 'px-5'} ${isDrawer ? 'pt-[max(1rem,env(safe-area-inset-top))]' : ''}`}>
                <div className="flex items-center justify-between mb-0.5">
                    <Link href="/" onClick={onNavigate} className={`flex items-center gap-3 shrink-0 rounded-md group/logo ${isCollapsed ? 'mx-auto' : ''}`} aria-label="PRAGMA.investments — inicio">
                        <img src="/logo.svg" alt="" width={28} height={28} className="w-7 h-7 pointer-events-none select-none shrink-0" draggable={false} />
                        {!isCollapsed && (
                            <span className="text-[15px] font-semibold tracking-tight text-[var(--pv2-ink-strong)] flex items-baseline gap-0.5 whitespace-nowrap group-hover/logo:opacity-80 transition-opacity">
                                PRAGMA<span className="text-xs lowercase text-[var(--pv2-muted)] font-normal tracking-normal">.investments</span>
                            </span>
                        )}
                    </Link>

                    {isDrawer ? (
                        <DialogPrimitive.Close
                            className="flex items-center justify-center w-11 h-11 -mr-2 rounded-lg text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] hover:bg-white/10 transition-colors"
                            aria-label="Cerrar menú"
                        >
                            <X className="w-5 h-5" />
                        </DialogPrimitive.Close>
                    ) : (
                        <button
                            onClick={onToggleCollapse}
                            className={`touch-target flex items-center justify-center rounded-md text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] hover:bg-white/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 shrink-0 ${isCollapsed ? 'w-8 h-8 mt-2 mx-auto' : 'w-8 h-8'}`}
                            aria-label={isCollapsed ? 'Expandir panel' : 'Contraer panel'}
                            aria-expanded={!isCollapsed}
                            title={isCollapsed ? 'Expandir panel' : 'Contraer panel'}
                        >
                            {isCollapsed ? <ChevronsRight className="w-4 h-4" /> : <ChevronsLeft className="w-4 h-4" />}
                        </button>
                    )}
                </div>
                {!isCollapsed && (
                    <p className="text-[10px] pv2-mono text-[var(--pv2-faint)] uppercase tracking-[0.14em] pl-10 mt-1">Gobernanza de capital</p>
                )}
            </div>

            {/* Nav items */}
            <nav aria-label="Navegación principal" className={`flex-1 mt-1 overflow-y-auto space-y-1 ${isCollapsed ? 'px-1.5' : 'px-3'}`}>
                {navGroups.map((group, groupIdx) => (
                    <div key={group.section} role="group" aria-label={group.section}>
                        {groupIdx > 0 && !isCollapsed && (
                            <p aria-hidden="true" className="text-micro uppercase tracking-widest text-zinc-500 font-medium px-3 pb-1 pt-3">
                                {group.section}
                            </p>
                        )}
                        {groupIdx > 0 && isCollapsed && (
                            <div className="mx-2 my-1.5 border-t border-white/5" />
                        )}
                        <ul className="space-y-0.5">
                            {group.items.map((item) => {
                                const Icon = item.icon
                                const active = isActive(item.href)
                                const stateClass = active
                                    ? 'bg-[var(--nav-bg-active)] text-[var(--nav-text-active)] shadow-[var(--nav-shadow-active)]'
                                    : 'text-[var(--nav-text-default)] hover:bg-[var(--nav-bg-hover)] hover:text-[var(--btn-text-hover)]'
                                const className = `${itemBase} ${itemLayout} ${stateClass}`
                                const showPremium = item.isProItem && !isPro

                                const content = (
                                    <span className="flex items-center justify-between w-full">
                                        <span className="flex items-center gap-2.5">
                                            <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                                            {!isCollapsed && <span>{item.label}</span>}
                                        </span>
                                        {!isCollapsed && showPremium && (
                                            <span className="text-micro font-bold tracking-wide text-premium bg-premium/10 border border-premium/30 px-1.5 py-0.5 rounded">
                                                PREMIUM
                                            </span>
                                        )}
                                    </span>
                                )

                                const a11yLabel = isCollapsed ? item.label + (showPremium ? ' (Premium)' : '') : undefined

                                return (
                                    <li key={item.id} className="relative group">
                                        {item.onClick ? (
                                            <button
                                                id={item.id}
                                                type="button"
                                                onClick={() => { item.onClick?.(); onNavigate?.() }}
                                                className={className}
                                                aria-label={a11yLabel}
                                            >
                                                {content}
                                            </button>
                                        ) : (
                                            <Link
                                                id={item.id}
                                                href={item.href!}
                                                prefetch={true}
                                                onClick={async () => {
                                                    onNavigate?.()
                                                    if (item.action) await item.action()
                                                }}
                                                className={className}
                                                aria-label={a11yLabel}
                                                aria-current={active ? 'page' : undefined}
                                            >
                                                {content}
                                            </Link>
                                        )}
                                        {isCollapsed && <RailTooltip>{item.label}</RailTooltip>}
                                    </li>
                                )
                            })}
                        </ul>
                    </div>
                ))}

                {isAdmin && (
                    <div className="relative group pt-2 border-t border-white/5 mt-2">
                        <Link
                            href="/admin"
                            prefetch={true}
                            onClick={onNavigate}
                            aria-label={isCollapsed ? 'Panel Admin' : undefined}
                            className={`${itemBase} font-bold ${isCollapsed ? 'justify-center px-0' : 'gap-2.5 px-3 text-sm'} ${pathname?.startsWith('/admin')
                                ? 'bg-[var(--nav-bg-active)] text-[var(--nav-text-active)]'
                                : 'text-[var(--nav-text-default)] hover:bg-[var(--nav-bg-hover)] hover:text-[var(--btn-text-hover)]'
                                }`}
                        >
                            <Shield className="w-4 h-4 shrink-0" aria-hidden="true" />
                            {!isCollapsed && <span>Panel Admin</span>}
                        </Link>
                        {isCollapsed && <RailTooltip>Panel Admin</RailTooltip>}
                    </div>
                )}
            </nav>

            {/* Upgrade banner */}
            {!isPro && (
                <div className={`relative group ${isCollapsed ? 'mx-1.5 mb-1.5' : 'mx-3 mb-1.5'}`}>
                    <Link
                        href="/pricing"
                        onClick={onNavigate}
                        aria-label={isCollapsed ? `Pasar a PRO desde USD ${priceMonthlyUsd} por mes` : undefined}
                        className={`flex items-center rounded-lg bg-[#0e1712] border border-[rgba(22,193,114,0.28)] hover:border-[rgba(22,193,114,0.48)] transition-colors ${rowHeight} ${isCollapsed ? 'justify-center p-2' : 'gap-2 px-3 py-2'}`}
                    >
                        <Crown className={`${isCollapsed ? 'w-4 h-4' : 'w-3.5 h-3.5'} text-[#34d399] shrink-0`} aria-hidden="true" />
                        {!isCollapsed && (
                            <span className="text-micro font-medium text-[#d1fae5] leading-tight">
                                Pasar a PRO · USD {priceMonthlyUsd}/mes
                            </span>
                        )}
                    </Link>
                    {isCollapsed && <RailTooltip>Pasar a PRO</RailTooltip>}
                </div>
            )}

            {/* Bottom section */}
            <div className={`border-t border-[var(--pv2-line)] ${isCollapsed ? 'p-1.5 space-y-1.5' : 'p-3 space-y-2'} ${isDrawer ? 'pb-[max(0.75rem,env(safe-area-inset-bottom))]' : ''}`}>
                {!isCollapsed && (
                    <div className="px-1">
                        <h3 className="text-[10px] pv2-mono uppercase tracking-[0.14em] text-[var(--pv2-faint)] mb-1.5">Mercado argentino</h3>
                        <DolarTicker />
                    </div>
                )}

                {/* User */}
                <div className={`flex items-center ${isCollapsed ? 'justify-center py-1 relative group' : 'gap-2 px-2 py-1'}`}>
                    <div className="relative">
                        <div className={`${isCollapsed ? 'w-7 h-7' : 'w-6 h-6'} rounded-full bg-white/10 flex items-center justify-center border border-white/10 shrink-0`}>
                            <span className="text-micro font-bold text-white uppercase" aria-hidden="true">{userEmail?.[0] || 'U'}</span>
                        </div>
                        {isPro && (
                            <span className="absolute -top-1 -right-1" title="Cuenta PRO">
                                <Crown className="w-3 h-3 text-premium fill-premium" strokeWidth={1.5} aria-label="Cuenta PRO" />
                            </span>
                        )}
                    </div>
                    {isCollapsed
                        ? <RailTooltip>{userEmail}</RailTooltip>
                        : <span className="truncate text-micro font-medium text-zinc-400 min-w-0">{userEmail}</span>}
                </div>

                {/* Actions */}
                <div className={`flex items-center ${isCollapsed ? 'flex-col' : ''} gap-2`}>
                    <div className={isCollapsed ? 'w-full' : 'flex-1'}><LogoutButton collapsed={isCollapsed} /></div>
                    <button
                        id="tour-restart-button"
                        type="button"
                        onClick={() => { onNavigate?.(); window.dispatchEvent(new Event('restart-tour')) }}
                        className={`text-zinc-400 hover:text-emerald-400 transition-colors duration-150 flex items-center justify-center gap-1 text-micro focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)] rounded-md shrink-0 ${isCollapsed ? 'w-9 h-9' : 'min-h-9 px-2'}`}
                        aria-label="Reiniciar tutorial"
                        title="Reiniciar tutorial"
                    >
                        <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                        {!isCollapsed && <span>Tutorial</span>}
                    </button>
                </div>
            </div>
        </div>
    )
}

export function DashboardNav({ userEmail, isPro, isAdmin }: DashboardNavProps) {
    const [isOpen, setIsOpen] = useState(false)
    const pathname = usePathname()
    const { collapsed, toggle } = useSidebar()
    const { pricing } = usePricing()

    const isMock = pathname?.startsWith('/dashmock')
    const basePath = isMock ? '/dashmock' : '/dashboard'
    const navGroups = buildNavGroups(basePath, isPro)

    const shared = {
        navGroups,
        pathname,
        basePath,
        userEmail,
        isPro,
        isAdmin,
        priceMonthlyUsd: pricing.priceMonthlyUsd,
        onToggleCollapse: toggle,
    }

    return (
        <>
            {/* Desktop sidebar — width switches instantly (no per-frame layout animation) */}
            <aside id="tour-sidebar-nav" aria-label="Barra lateral" className={`hidden md:flex flex-col sticky top-0 h-[100dvh] shrink-0 z-30 ${collapsed ? 'w-16' : 'w-64'}`}>
                <NavContent isCollapsed={collapsed} {...shared} />
            </aside>

            {/* Mobile header + drawer (Radix Dialog: focus trap, Escape, focus return, scroll lock) */}
            <DialogPrimitive.Root open={isOpen} onOpenChange={setIsOpen}>
                <header className="md:hidden flex items-center justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] bg-[#080a09]/95 backdrop-blur-md border-b border-[var(--pv2-line)] sticky top-0 z-40">
                    <Link href="/" className="flex items-center gap-3 rounded-md hover:opacity-80 transition-opacity" aria-label="PRAGMA.investments — inicio">
                        <img src="/logo.svg" alt="" width={32} height={32} className="w-8 h-8 pointer-events-none select-none" draggable={false} />
                        <span className="text-base font-semibold text-[var(--pv2-ink-strong)] leading-tight tracking-tight flex items-baseline gap-0.5 whitespace-nowrap">
                            PRAGMA<span className="text-xs lowercase text-[var(--pv2-muted)] font-normal">.investments</span>
                        </span>
                    </Link>
                    <DialogPrimitive.Trigger
                        className="min-w-11 min-h-11 flex items-center justify-center text-[var(--pv2-ink)] hover:text-[var(--pv2-ink-strong)] transition-colors border border-[var(--pv2-line-strong)] rounded-lg bg-white/[0.03] hover:bg-white/[0.06] focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)] active:scale-95"
                        aria-label="Abrir menú"
                    >
                        <Menu className="w-6 h-6" aria-hidden="true" />
                    </DialogPrimitive.Trigger>
                </header>

                <DialogPrimitive.Portal>
                    <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/70 md:hidden data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0" />
                    <DialogPrimitive.Content
                        className="fixed inset-y-0 left-0 z-50 w-[85vw] max-w-[300px] md:hidden pl-safe shadow-[var(--shadow-xl)] outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:slide-in-from-left data-[state=closed]:slide-out-to-left duration-200"
                        aria-describedby={undefined}
                    >
                        <DialogPrimitive.Title className="sr-only">Menú de navegación</DialogPrimitive.Title>
                        <NavContent isCollapsed={false} isDrawer onNavigate={() => setIsOpen(false)} {...shared} />
                    </DialogPrimitive.Content>
                </DialogPrimitive.Portal>
            </DialogPrimitive.Root>
        </>
    )
}
