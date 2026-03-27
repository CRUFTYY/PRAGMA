'use client'

import { useState } from 'react'
import { Home, PlusCircle, History, LogOut, Menu, X, TrendingUp, RefreshCw, Settings, Shield, Crown, PieChart, ScrollText, BarChart2, LayoutGrid, Briefcase, Search } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { LogoutButton } from '@/components/logout-button'
import { DolarTicker } from '@/components/dashboard/dolar-ticker'
import { SidebarPortfolios } from '@/components/dashboard/sidebar-portfolios'

import { switchPortfolio } from '@/app/actions'

interface DashboardNavProps {
    userEmail?: string | null
    activePortfolioId?: string | null
    isPro?: boolean
}

export function DashboardNav({ userEmail, activePortfolioId, isPro }: DashboardNavProps) {
    const [isOpen, setIsOpen] = useState(false)
    const pathname = usePathname()

    const isMock = pathname?.startsWith('/dashmock')
    const basePath = isMock ? '/dashmock' : '/dashboard'

    const navItems = [
        { label: 'Resumen', href: basePath, icon: Home, action: () => switchPortfolio(null), id: 'tour-nav-home' },
        { label: 'Registrar Operación', href: `${basePath}/transactions/add`, icon: PlusCircle, id: 'tour-nav-add' },
        { label: 'Posiciones', href: `${basePath}/positions`, icon: Briefcase, id: 'tour-nav-positions' },
        { label: 'Historial', href: `${basePath}/transactions`, icon: History, id: 'tour-nav-history' },
        { label: 'Bonos', href: `${basePath}/bonds`, icon: ScrollText, id: 'tour-nav-bonds' },
        { label: 'Analytics', href: `${basePath}/analytics`, icon: BarChart2, id: 'tour-nav-analytics' },
        { label: 'Leak Finder', href: `${basePath}/leak-finder`, icon: Search, id: 'tour-nav-leak' },
        { label: 'Mercados', href: `${basePath}/analysis`, icon: TrendingUp, id: 'tour-nav-markets' },
        { label: 'Mapa de Calor', href: `${basePath}/heatmap`, icon: LayoutGrid, id: 'tour-nav-heatmap' },
        { label: 'Exposición', href: `${basePath}/exposure`, icon: PieChart, id: 'tour-nav-exposure' },
        { label: 'Configuración', href: `${basePath}/settings`, icon: Settings, id: 'tour-nav-settings' },
    ]

    const isAdmin = userEmail === 'crufty01@gmail.com'

    const NavContent = () => (
        <div className="flex flex-col h-full bg-[#050505] border-r border-white/[0.08] overflow-hidden shadow-[1px_0_20px_-4px_rgba(0,0,0,0.5)] w-64 min-w-[256px]">
            <div className="px-6 pt-6 pb-2">
                <div className="flex items-center gap-3 mb-1">
                    <img src="/logo.svg" alt="PRAGMA.investments" className="w-8 h-8 pointer-events-none select-none" draggable={false} onContextMenu={(e) => e.preventDefault()} />
                    <h2 className="text-lg font-bold tracking-tighter bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent flex items-baseline gap-0.5 whitespace-nowrap overflow-hidden pr-2">
                        PRAGMA<span className="text-[14px] lowercase opacity-70 font-medium tracking-normal">.investments</span>
                    </h2>
                </div>
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest pl-11">Capital Governance</p>
            </div>

            <nav className="flex-1 px-4 space-y-2 mt-1 overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent">
                {navItems.map((item) => {
                    const Icon = item.icon
                    const isActive = pathname === item.href && (item.href !== '/dashboard' || !activePortfolioId)

                    // Special case for Resumen to show active only if no portfolio selected? 
                    // Actually, if we are on /dashboard and HAVE a portfolio, it is still the same route.
                    // But visually, if we click Resumen, we want to go to Global.

                    return (
                        <motion.div key={item.href} whileHover={{ x: 4 }} whileTap={{ scale: 0.95 }}>
                            <Link
                                id={item.id}
                                href={item.href}
                                prefetch={true}
                                onClick={async (e) => {
                                    setIsOpen(false)
                                    if (item.action) {
                                        await item.action()
                                    }
                                }}
                                className={`flex items-center gap-3 px-4 py-2 text-sm font-medium rounded-xl transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)] ${isActive
                                    ? 'bg-[var(--nav-bg-active)] text-[var(--nav-text-active)] shadow-[var(--nav-shadow-active)]'
                                    : 'text-[var(--nav-text-default)] hover:bg-[var(--nav-bg-hover)] hover:text-[var(--btn-text-hover)]'
                                    }`}
                            >
                                <Icon className="w-5 h-5 shrink-0" />
                                {item.label}
                            </Link>
                        </motion.div>
                    )
                })}

                {isAdmin && (
                    <motion.div whileHover={{ x: 4 }} whileTap={{ scale: 0.95 }} className="pt-2 border-t border-white/5 mt-2">
                        <Link
                            href="/admin"
                            prefetch={true}
                            className={`flex items-center gap-3 px-4 py-2 text-sm font-bold rounded-xl transition-all duration-300 ${
                                pathname === '/admin'
                                    ? 'bg-zinc-800 text-white border-l-2 border-emerald-500 rounded-l-none'
                                    : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
                            }`}
                        >
                            <Shield className="w-5 h-5 shrink-0" />
                            Panel Admin
                        </Link>
                    </motion.div>
                )}

                <div className="pt-8 border-t border-white/5 mt-8">
                    <SidebarPortfolios initialActiveId={activePortfolioId} />
                </div>
            </nav>

            <div className="p-4 border-t border-white/5 space-y-4">
                <div className="px-2">
                    <h3 className="text-[9px] uppercase tracking-widest text-zinc-400 font-bold mb-2">Mercado Argentino</h3>
                    <DolarTicker />
                </div>

                <div className="flex items-center gap-3 px-4 py-2 text-sm text-zinc-500">
                    <div className="relative">
                        <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center border border-white/10">
                            <span className="text-xs font-bold text-white uppercase">{userEmail?.[0] || 'U'}</span>
                        </div>
                        {isPro && (
                            <div className="absolute -top-1.5 -right-1.5 drop-shadow-[0_0_8px_rgba(234,179,8,0.5)]">
                                <Crown className="w-4 h-4 text-yellow-500 fill-yellow-500" strokeWidth={1.5} />
                            </div>
                        )}
                    </div>
                    <span className="truncate text-xs font-medium text-zinc-300 min-w-0">{userEmail}</span>
                </div>

                <LogoutButton />

                <motion.button
                    id="tour-restart-button"
                    onClick={() => window.dispatchEvent(new Event('restart-tour'))}
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-full text-xs text-zinc-400 hover:text-emerald-400 transition-colors duration-[var(--transition-base)] text-left flex items-center gap-2 mt-2 pt-2 border-t border-white/5 focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)] rounded-md"
                    aria-label="Reiniciar tutorial"
                >
                    <RefreshCw className="w-3 h-3" />
                    Reiniciar Tutorial
                </motion.button>
            </div>
        </div>
    )

    return (
        <>
            {/* Desktop Sidebar */}
            <aside id="tour-sidebar-nav" className="w-64 hidden md:flex flex-col sticky top-0 h-screen shrink-0 z-30">
                <NavContent />
            </aside>

            {/* Mobile Header */}
            <header className="md:hidden flex items-center justify-between p-4 bg-[#050505] border-b border-white/5 sticky top-0 z-40">
                <div className="flex items-center gap-3">
                    <img src="/logo.svg" alt="PRAGMA.investments" className="w-8 h-8 pointer-events-none select-none" draggable={false} onContextMenu={(e) => e.preventDefault()} />
                    <div className="text-base font-bold text-white/80 leading-tight uppercase tracking-tighter mt-1 flex items-baseline gap-0.5 whitespace-nowrap overflow-hidden pr-2">
                        PRAGMA<span className="text-[12px] lowercase opacity-60 font-medium">.investments</span>
                    </div>
                </div>
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="p-2 text-zinc-400 hover:text-white transition-all duration-[var(--transition-base)] border border-[var(--btn-border-default)] rounded-lg bg-[var(--btn-bg-default)] hover:bg-[var(--btn-bg-hover)] hover:border-[var(--btn-border-hover)] focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)] active:scale-95"
                    aria-label={isOpen ? "Cerrar menú" : "Abrir menú"}
                >
                    {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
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
                            <NavContent />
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
