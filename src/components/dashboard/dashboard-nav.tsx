'use client'

import { useState } from 'react'
import { Home, PlusCircle, History, LogOut, Menu, X, TrendingUp } from 'lucide-react'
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
}

export function DashboardNav({ userEmail, activePortfolioId }: DashboardNavProps) {
    const [isOpen, setIsOpen] = useState(false)
    const pathname = usePathname()

    const navItems = [
        { label: 'Resumen', href: '/dashboard', icon: Home, action: () => switchPortfolio(null) },
        { label: 'Registrar Operación', href: '/dashboard/transactions/add', icon: PlusCircle },
        { label: 'Historial', href: '/dashboard/transactions', icon: History },
        { label: 'Mercados', href: '/dashboard/analysis', icon: TrendingUp },

    ]

    const NavContent = () => (
        <div className="flex flex-col h-full bg-stone-950/40 backdrop-blur-xl border-r border-white/5 overflow-hidden">
            <div className="p-6">
                <div className="flex items-center gap-3 mb-1">
                    <img src="/logo.svg" alt="PRAGMA" className="w-8 h-8" />
                    <h2 className="text-xl font-bold tracking-tight text-white/80">PRAGMA</h2>
                </div>
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest pl-11">Capital Governance</p>
            </div>

            <nav className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent">
                {navItems.map((item) => {
                    const Icon = item.icon
                    const isActive = pathname === item.href && (item.href !== '/dashboard' || !activePortfolioId)

                    // Special case for Resumen to show active only if no portfolio selected? 
                    // Actually, if we are on /dashboard and HAVE a portfolio, it is still the same route.
                    // But visually, if we click Resumen, we want to go to Global.

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={async (e) => {
                                setIsOpen(false)
                                if (item.action) {
                                    // If we are already on dashboard but filtered, we want to trigger the action.
                                    // If we are NOT on dashboard, we want to navigate AND trigger?
                                    // Server Action switchPortfolio revalidates path.
                                    // If we just call action, we might need to prevent default if we want to stay on same page?
                                    // Actually, next/link handles navigation.
                                    // If we click Resumen, we want to go to /dashboard AND clear cookie.
                                    await item.action()
                                }
                            }}
                            className={`flex items-center gap-3 px-4 py-2 text-sm font-medium rounded-xl transition-all ${isActive
                                ? 'bg-white/10 text-white shadow-[0_0_15px_rgba(255,255,255,0.05)]'
                                : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                                }`}
                        >
                            <Icon className="w-4 h-4" />
                            {item.label}
                        </Link>
                    )
                })}

                <div className="pt-4 border-t border-white/5 mt-4">
                    <SidebarPortfolios initialActiveId={activePortfolioId} />
                </div>
            </nav>

            <div className="p-4 border-t border-white/5 space-y-4">
                <div className="px-2">
                    <h3 className="text-[9px] uppercase tracking-widest text-zinc-600 font-bold mb-2">Mercado Argentino</h3>
                    <DolarTicker />
                </div>

                <div className="flex items-center gap-3 px-4 py-2 text-sm text-zinc-500">
                    <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center border border-white/10">
                        <span className="text-xs font-bold text-white uppercase">{userEmail?.[0] || 'U'}</span>
                    </div>
                    <div className="flex flex-col min-w-0">
                        <span className="truncate text-xs font-medium text-zinc-300">{userEmail}</span>
                        <span className="text-[9px] text-zinc-600 uppercase tracking-widest font-bold">Operador</span>
                    </div>
                </div>

                <button
                    onClick={() => {
                        document.body.classList.toggle('theme-retro')
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-zinc-500 hover:text-green-500 transition-colors group"
                >
                    <div className="w-4 h-4 rounded border border-zinc-700 flex items-center justify-center group-hover:border-green-500">
                        <div className="w-2 h-0.5 bg-current"></div>
                    </div>
                    <span className="font-mono text-xs uppercase tracking-widest">Terminal Mode</span>
                </button>

                <LogoutButton />
            </div>
        </div>
    )

    return (
        <>
            {/* Desktop Sidebar */}
            <aside className="w-64 hidden md:flex flex-col sticky top-0 h-screen shrink-0 z-30">
                <NavContent />
            </aside>

            {/* Mobile Header */}
            <header className="md:hidden flex items-center justify-between p-4 bg-stone-950/40 border-b border-white/5 backdrop-blur-xl sticky top-0 z-40">
                <div className="flex items-center gap-3">
                    <img src="/logo.svg" alt="PRAGMA" className="w-8 h-8" />
                    <div className="flex flex-col">
                        <h1 className="text-lg font-bold text-white/80 leading-tight">PRAGMA</h1>
                        <div className="md:hidden">
                            <DolarTicker />
                        </div>
                    </div>
                </div>
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="p-2 text-zinc-400 hover:text-white transition-colors border border-white/5 rounded-lg bg-white/5"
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
                        <div className="w-full max-w-[280px] h-full shadow-2xl">
                            <NavContent />
                        </div>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsOpen(false)}
                            className="flex-1 bg-black/60 backdrop-blur-sm"
                        />
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    )
}
