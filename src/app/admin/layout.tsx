import { createClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import Footer from '@/components/footer'
import { Shield, Home, Users, CreditCard, DollarSign, Settings as SettingsIcon, LogOut, Palette } from 'lucide-react'

export const dynamic = 'force-dynamic'

export const metadata = {
    robots: { index: false, follow: false },
}

const ADMIN_EMAIL = 'crufty01@gmail.com'

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = await createClient()
    const { data, error: authError } = await supabase.auth.getUser()
    const user = data?.user

    if (authError || !user || user.email !== ADMIN_EMAIL) {
        console.warn(`Admin access denied: ${user?.email || 'No user'}`)
        redirect('/dashboard')
    }

    const navItems = [
        { name: 'Métricas', href: '/admin', icon: Home },
        { name: 'Usuarios', href: '/admin/users', icon: Users },
        { name: 'Pagos', href: '/admin/payments', icon: CreditCard },
        { name: 'Suscripción', href: '/admin/pricing', icon: SettingsIcon },
        { name: 'Design System', href: '/admin/brand', icon: Palette },
    ]

    return (
        <div id="admin-root">
            <div className="min-h-screen bg-[var(--app-bg)] flex flex-col md:grid md:grid-cols-[280px_1fr]">
                {/* Admin Sidebar */}
                <aside className="hidden md:flex flex-col border-r border-white/10 bg-black/40 backdrop-blur-3xl p-6 h-screen sticky top-0 overflow-y-auto">
                    <div className="flex items-center gap-3 mb-10">
                        <img src="/logo.svg" alt="PRAGMA.investments" className="w-8 h-8 pointer-events-none select-none flex-shrink-0" />
                        <div className="min-w-0">
                            <p className="text-white font-black tracking-tighter text-base uppercase leading-tight truncate">PRAGMA.investments</p>
                            <p className="text-[var(--nav-text-active)] text-[10px] font-bold tracking-widest opacity-80 uppercase">ADMIN</p>
                        </div>
                    </div>

                    <nav className="flex-1 space-y-2">
                        {navItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 transition-all group"
                            >
                                <item.icon className="w-4 h-4 text-zinc-500 group-hover:text-indigo-400 transition-colors" />
                                {item.name}
                            </Link>
                        ))}
                    </nav>

                    <div className="mt-auto pt-6 border-t border-white/5 space-y-4">
                        <div className="px-4 py-3 rounded-xl bg-zinc-900/50 border border-white/5">
                            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-1">Sesión</p>
                            <p className="text-xs text-zinc-300 truncate font-medium">{user?.email || 'Admin'}</p>
                        </div>
                        <Link
                            href="/dashboard"
                            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-zinc-500 hover:text-white hover:bg-white/5 transition-all"
                        >
                            <LogOut className="w-4 h-4" />
                            Volver al sitio
                        </Link>
                    </div>
                </aside>

                {/* Mobile Header */}
                <header className="md:hidden flex items-center justify-between p-4 border-b border-white/10 bg-black/40 backdrop-blur-xl">
                    <div className="flex items-center gap-2">
                        <img src="/logo.svg" alt="PRAGMA.investments" className="w-6 h-6" />
                        <span className="text-white font-black tracking-tighter text-lg uppercase">PRAGMA.investments <span className="text-[var(--nav-text-active)] text-[8px] font-bold tracking-widest">ADMIN</span></span>
                    </div>
                    <nav className="flex gap-1 overflow-x-auto custom-scrollbar -mr-2 pr-2 pb-1">
                        {navItems.map((item) => (
                            <Link key={item.href} href={item.href} className="p-3 min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-white/5 rounded-lg transition-colors flex-shrink-0">
                                <item.icon className="w-6 h-6 text-zinc-400" />
                            </Link>
                        ))}
                    </nav>
                </header>

                {/* Main Content Area */}
                <main className="flex-1 overflow-x-hidden flex flex-col min-h-screen">
                    <div className="flex-1 max-w-7xl mx-auto p-4 md:p-8 lg:p-12 space-y-8 w-full">
                        {children}
                    </div>
                    <Footer />
                </main>
            </div>
        </div>
    )
}
