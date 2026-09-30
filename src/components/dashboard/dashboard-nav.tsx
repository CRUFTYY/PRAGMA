'use client'

import { isAdminEmail } from '@/lib/admin'
import React, { useState } from 'react'
import { Home, History, Menu, X, TrendingUp, RefreshCw, Settings, Shield, Crown, PieChart, ScrollText, BarChart2, LayoutGrid, Briefcase, Search, Activity, BookOpen, ChevronsLeft, ChevronsRight, ChartCandlestick, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { LogoutButton } from '@/components/logout-button'
import { DolarTicker } from '@/components/dashboard/dolar-ticker'
import { useSidebar } from '@/context/sidebar-context'
import { usePricing } from '@/hooks/use-pricing'

import { switchPortfolio } from '@/app/actions'

interface DashboardNavProps {
    userEmail?: string | null
    activePortfolioId?: string | null
    isPro?: boolean
}

export function DashboardNav({ userEmail, activePortfolioId, isPro }: DashboardNavProps) {
    const [isOpen, setIsOpen] = useState(false)
    const pathname = usePathname()
    const { collapsed, toggle } = useSidebar()
    const { pricing } = usePricing()

    const isMock = pathname?.startsWith('/dashmock')
    const basePath = isMock ? '/dashmock' : '/dashboard'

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

    const navGroups: NavGroup[] = [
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
                { label: 'Analytics', href: `${basePath}/analytics`, icon: BarChart2, id: 'tour-nav-analytics' },
                { label: 'Exposición', href: `${basePath}/exposure`, icon: PieChart, id: 'tour-nav-exposure' },
                { label: 'Mapa de Calor', href: `${basePath}/heatmap`, icon: LayoutGrid, id: 'tour-nav-heatmap' },
                { label: 'Bonos', href: `${basePath}/bonds`, icon: ScrollText, id: 'tour-nav-bonds' },
            ]
        },
        {
            section: 'Herramientas',
            items: [
                { label: 'Deep Argentina', href: `${basePath}/analysis`, icon: TrendingUp, id: 'tour-nav-markets' },
                { label: 'Diagnóstico', href: `${basePath}/diagnostic`, icon: Activity, id: 'tour-nav-diagnostic' },
                { label: 'Bitácora', href: `${basePath}/audit`, icon: BookOpen, id: 'tour-nav-audit' },
                { label: 'Trading Journal', href: `${basePath}/trading`, icon: ChartCandlestick, id: 'tour-nav-trading' },
                { label: 'PRO Hub', href: isPro ? `${basePath}/pro` : `/pricing`, icon: Sparkles, id: 'tour-nav-pro', isProItem: true },
            ]
        },
        {
            section: 'Sistema',
            items: [
                { label: 'Configuración', icon: Settings, onClick: () => window.dispatchEvent(new Event('open-settings-modal')), id: 'tour-nav-settings' },
            ]
        },
    ]

    const isAdmin = isAdminEmail(userEmail)

    const NavContent = ({ isCollapsed = false, onClose }: { isCollapsed?: boolean; onClose?: () => void }) => (
        <div className={`flex flex-col h-full bg-[#050505] border-r border-white/[0.08] overflow-hidden shadow-[1px_0_20px_-4px_rgba(0,0,0,0.5)] transition-[width,min-width] duration-300 ease-in-out ${isCollapsed ? 'w-16 min-w-[64px]' : 'w-64 min-w-[256px]'}`}>
            {/* Header */}
            <div className={`pt-4 pb-1 transition-all duration-300 ${isCollapsed ? 'px-2' : 'px-5'}`}>
                <div className={`flex items-center justify-between mb-0.5`}>
                    <Link href="/" className={`flex items-center gap-3 shrink-0 group/logo ${isCollapsed ? 'mx-auto' : ''}`}>
                        <img src="/logo.svg" alt="PRAGMA.investments" className="w-7 h-7 pointer-events-none select-none shrink-0" draggable={false} onContextMenu={(e) => e.preventDefault()} />
                        {!isCollapsed && (
                            <h2 className="flex-1 text-base font-bold tracking-tighter bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent flex items-baseline gap-0.5 whitespace-nowrap group-hover/logo:opacity-80 transition-opacity">
                                PRAGMA<span className="text-[12px] lowercase opacity-70 font-medium tracking-normal">.investments</span>
                            </h2>
                        )}
                    </Link>
                    
                    {onClose ? (
                        <button
                            onClick={onClose}
                            className="md:hidden flex items-center justify-center w-10 h-10 -mr-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-all duration-200"
                            aria-label="Cerrar menú"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    ) : (
                        <button
                            onClick={toggle}
                            className={`hidden md:flex items-center justify-center rounded-md text-zinc-400 hover:text-white hover:bg-white/10 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 group shrink-0 ${isCollapsed ? 'w-7 h-7 mt-2 mx-auto' : 'w-6 h-6'}`}
                            aria-label={isCollapsed ? 'Expandir panel' : 'Contraer panel'}
                            title={isCollapsed ? 'Expandir panel' : 'Contraer panel'}
                        >
                            {isCollapsed
                                ? <ChevronsRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                                : <ChevronsLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                            }
                        </button>
                    )}
                </div>
                {!isCollapsed && (
                    <p className="text-[9px] text-zinc-400 uppercase tracking-widest pl-10 mt-1">Capital Governance</p>
                )}
            </div>

            {/* Nav items */}
            <nav className={`flex-1 mt-1 overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent space-y-1 transition-all duration-300 ${isCollapsed ? 'px-1.5' : 'px-3'}`}>
                {navGroups.map((group, groupIdx) => (
                    <div key={group.section}>
                        {groupIdx > 0 && !isCollapsed && (
                            <p className="text-[9px] uppercase tracking-widest text-zinc-400 font-medium px-3 pb-0.5 pt-2">
                                {group.section}
                            </p>
                        )}
                        {groupIdx > 0 && isCollapsed && (
                            <div className="mx-2 my-1.5 border-t border-white/5" />
                        )}
                        <div className="space-y-0.5">
                            {group.items.map((item) => {
                                const Icon = item.icon
                                const isActive = item.href ? pathname === item.href : false

                                const baseClass = `flex items-center rounded-lg transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)] w-full ${isActive
                                    ? 'bg-[var(--nav-bg-active)] text-[var(--nav-text-active)] shadow-[var(--nav-shadow-active)]'
                                    : 'text-[var(--nav-text-default)] hover:bg-[var(--nav-bg-hover)] hover:text-[var(--btn-text-hover)]'
                                }`

                                const layoutClass = isCollapsed
                                    ? 'justify-center px-0 py-2'
                                    : 'gap-2.5 px-3 py-1.5 text-xs font-medium'

                                const sharedClass = `${baseClass} ${layoutClass}`

                                const content = (
                                    <div className="flex items-center justify-between w-full">
                                        <div className="flex items-center gap-2.5">
                                            <Icon className="w-4 h-4 shrink-0" />
                                            {!isCollapsed && <span>{item.label}</span>}
                                        </div>
                                        {!isCollapsed && item.isProItem && !isPro && (
                                            <span className="text-[9px] font-bold tracking-widest text-[#FFD700] bg-[#FFD700]/10 border border-[#FFD700]/30 px-1.5 py-0.5 rounded shadow-[0_0_12px_rgba(255,215,0,0.5)]">
                                                PREMIUM
                                            </span>
                                        )}
                                    </div>
                                )

                                const wrapper = (child: React.ReactNode) => (
                                    <div key={item.id} className="relative group">
                                        <motion.div whileHover={isCollapsed ? undefined : { x: 4 }} whileTap={{ scale: 0.95 }}>
                                            {child}
                                        </motion.div>
                                        {isCollapsed && (
                                            <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 px-2.5 py-1 bg-zinc-900 border border-white/10 rounded-md text-[11px] text-zinc-200 font-medium whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50 shadow-xl">
                                                {item.label}
                                            </div>
                                        )}
                                    </div>
                                )

                                if (!item.href) {
                                    return wrapper(
                                        <button
                                            id={item.id}
                                            onClick={() => {
                                                setIsOpen(false)
                                                item.onClick?.()
                                            }}
                                            className={sharedClass}
                                        >
                                            {content}
                                        </button>
                                    )
                                }

                                return wrapper(
                                    <Link
                                        id={item.id}
                                        href={item.href}
                                        prefetch={true}
                                        onClick={async () => {
                                            setIsOpen(false)
                                            if (item.action) await item.action()
                                        }}
                                        className={sharedClass}
                                    >
                                        {content}
                                    </Link>
                                )
                            })}
                        </div>
                    </div>
                ))}

                {isAdmin && (
                    <div className="relative group">
                        <motion.div whileHover={isCollapsed ? undefined : { x: 4 }} whileTap={{ scale: 0.95 }} className="pt-2 border-t border-white/5 mt-2">
                            <Link
                                href="/admin"
                                prefetch={true}
                                className={`flex items-center transition-all duration-[var(--transition-base)] font-bold rounded-lg ${isCollapsed ? 'justify-center px-0 py-2' : 'gap-2.5 px-3 py-1.5 text-xs'} ${
                                    pathname === '/admin'
                                        ? 'bg-[var(--nav-bg-active)] text-[var(--nav-text-active)] shadow-[var(--nav-shadow-active)]'
                                        : 'text-[var(--nav-text-default)] hover:bg-[var(--nav-bg-hover)] hover:text-[var(--btn-text-hover)]'
                                }`}
                            >
                                <Shield className="w-5 h-5 shrink-0" />
                                {!isCollapsed && 'Panel Admin'}
                            </Link>
                        </motion.div>
                        {isCollapsed && (
                            <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 px-2.5 py-1 bg-zinc-900 border border-white/10 rounded-md text-[11px] text-zinc-200 font-medium whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50 shadow-xl">
                                Panel Admin
                            </div>
                        )}
                    </div>
                )}
            </nav>

            {/* Upgrade banner */}
            {!isPro && !isCollapsed && (
                <div className="mx-3 mb-1.5">
                    <motion.a
                        href="/pricing"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-950/50 border border-emerald-500/20 hover:border-emerald-500/40 transition-colors group cursor-pointer"
                    >
                        <Crown className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <div className="min-w-0">
                            <p className="text-[10px] font-semibold text-emerald-300 group-hover:text-emerald-200 transition-colors leading-tight">
                                Upgrade a PRO · desde USD {pricing.priceMonthlyUsd}/mes
                            </p>
                        </div>
                    </motion.a>
                </div>
            )}
            {!isPro && isCollapsed && (
                <div className="mx-1.5 mb-1.5 relative group">
                    <motion.a
                        href="/pricing"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="flex items-center justify-center p-2 rounded-lg bg-emerald-950/50 border border-emerald-500/20 hover:border-emerald-500/40 transition-colors cursor-pointer"
                    >
                        <Crown className="w-4 h-4 text-emerald-400" />
                    </motion.a>
                    <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 px-2.5 py-1 bg-zinc-900 border border-white/10 rounded-md text-[11px] text-zinc-200 font-medium whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50 shadow-xl">
                        Upgrade a PRO
                    </div>
                </div>
            )}

            {/* Bottom section */}
            <div className={`border-t border-white/5 transition-all duration-300 ${isCollapsed ? 'p-1.5 space-y-1.5' : 'p-3 space-y-2'}`}>
                {/* Dólar ticker — only when expanded */}
                {!isCollapsed && (
                    <div className="px-1">
                        <h3 className="text-[9px] uppercase tracking-widest text-zinc-400 font-bold mb-1.5">Mercado Argentino</h3>
                        <DolarTicker />
                    </div>
                )}

                {/* User avatar */}
                {!isCollapsed ? (
                    <div className="flex items-center gap-2 px-2 py-1">
                        <div className="relative">
                            <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center border border-white/10 shrink-0">
                                <span className="text-[9px] font-bold text-white uppercase">{userEmail?.[0] || 'U'}</span>
                            </div>
                            {isPro && (
                                <div className="absolute -top-1 -right-1 drop-shadow-[0_0_8px_rgba(234,179,8,0.5)]">
                                    <Crown className="w-3 h-3 text-yellow-500 fill-yellow-500" strokeWidth={1.5} />
                                </div>
                            )}
                        </div>
                        <span className="truncate text-[10px] font-medium text-zinc-400 min-w-0">{userEmail}</span>
                    </div>
                ) : (
                    <div className="flex justify-center py-1 relative group">
                        <div className="relative">
                            <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center border border-white/10">
                                <span className="text-[10px] font-bold text-white uppercase">{userEmail?.[0] || 'U'}</span>
                            </div>
                            {isPro && (
                                <div className="absolute -top-1 -right-1 drop-shadow-[0_0_8px_rgba(234,179,8,0.5)]">
                                    <Crown className="w-3 h-3 text-yellow-500 fill-yellow-500" strokeWidth={1.5} />
                                </div>
                            )}
                        </div>
                        <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 px-2.5 py-1 bg-zinc-900 border border-white/10 rounded-md text-[11px] text-zinc-200 font-medium whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50 shadow-xl">
                            {userEmail}
                        </div>
                    </div>
                )}

                {/* Actions */}
                <div className={`flex items-center ${isCollapsed ? 'flex-col' : ''} gap-2`}>
                    <div className={isCollapsed ? 'w-full' : 'flex-1'}><LogoutButton collapsed={isCollapsed} /></div>
                    <motion.button
                        id="tour-restart-button"
                        onClick={() => window.dispatchEvent(new Event('restart-tour'))}
                        whileHover={{ x: isCollapsed ? 0 : 2 }}
                        whileTap={{ scale: 0.95 }}
                        className={`text-zinc-400 hover:text-emerald-400 transition-colors duration-[var(--transition-base)] flex items-center gap-1 focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)] rounded-md shrink-0 ${
                            isCollapsed
                                ? 'text-[8px] p-1'
                                : 'text-[10px] px-1'
                        }`}
                        aria-label="Reiniciar tutorial"
                        title="Reiniciar Tutorial"
                    >
                        <RefreshCw className={isCollapsed ? 'w-3 h-3' : 'w-3 h-3'} />
                        {!isCollapsed && <span>Reiniciar</span>}
                    </motion.button>
                </div>

            </div>
        </div>
    )

    return (
        <>
            {/* Desktop Sidebar */}
            <aside id="tour-sidebar-nav" className={`hidden md:flex flex-col sticky top-0 h-[100dvh] shrink-0 z-30 transition-[width] duration-300 ease-in-out ${collapsed ? 'w-16' : 'w-64'}`}>
                <NavContent isCollapsed={collapsed} />
            </aside>

            {/* Mobile Header */}
            <header className="md:hidden flex items-center justify-between p-4 bg-[#050505] border-b border-white/5 sticky top-0 z-40 h-[64px]">
                <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                    <img src="/logo.svg" alt="PRAGMA.investments" className="w-8 h-8 pointer-events-none select-none" draggable={false} onContextMenu={(e) => e.preventDefault()} />
                    <div className="text-base font-bold text-white/80 leading-tight uppercase tracking-tighter mt-1 flex items-baseline gap-0.5 whitespace-nowrap">
                        PRAGMA<span className="text-[12px] lowercase opacity-60 font-medium">.investments</span>
                    </div>
                </Link>
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-zinc-400 hover:text-white transition-all duration-[var(--transition-base)] border border-[var(--btn-border-default)] rounded-lg bg-[var(--btn-bg-default)] hover:bg-[var(--btn-bg-hover)] hover:border-[var(--btn-border-hover)] focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)] active:scale-95"
                    aria-label={isOpen ? "Cerrar menú" : "Abrir menú"}
                >
                    {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
            </header>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ x: '-100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '-100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed inset-0 z-50 md:hidden overflow-hidden flex"
                    >
                        <div className="w-full max-w-[280px] h-full shadow-lg">
                            <NavContent isCollapsed={false} onClose={() => setIsOpen(false)} />
                        </div>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsOpen(false)}
                            className="flex-1 bg-black/60"
                        />
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    )
}
