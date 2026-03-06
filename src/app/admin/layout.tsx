import { createClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { LayoutDashboard, Users, CreditCard, Settings, LogOut, ChevronRight, BarChart3 } from 'lucide-react'

const ADMIN_EMAIL = 'crufty01@gmail.com'

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user || user.email !== ADMIN_EMAIL) {
        redirect('/dashboard')
    }

    const navItems = [
        { name: 'Métricas', href: '/admin', icon: BarChart3 },
        { name: 'Usuarios', href: '/admin/users', icon: Users },
        { name: 'Pagos', href: '/admin/payments', icon: CreditCard },
        { name: 'Suscripción', href: '/admin/pricing', icon: Settings },
    ]

    return (
        <div className="min-h-screen bg-[var(--app-bg)] flex flex-col md:grid md:grid-cols-[280px_1fr]">
            {/* Admin Sidebar */}
            <aside className="hidden md:flex flex-col border-r border-white/10 bg-black/40 backdrop-blur-3xl p-6 h-screen sticky top-0 overflow-y-auto">
                <div className="flex items-center gap-3 px-2 mb-10">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                        <span className="text-white font-bold text-lg">A</span>
                    </div>
                    <span className="text-white font-black tracking-tighter text-xl">PRAGMA <span className="text-zinc-500 text-xs font-medium tracking-normal ml-1">ADMIN</span></span>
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
                        <p className="text-xs text-zinc-300 truncate font-medium">{user.email}</p>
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
                <span className="text-white font-black tracking-tighter text-lg">PRAGMA <span className="text-zinc-500 text-[10px] font-medium tracking-normal">ADMIN</span></span>
                <nav className="flex gap-4">
                    {navItems.map((item) => (
                        <Link key={item.href} href={item.href}>
                            <item.icon className="w-5 h-5 text-zinc-400" />
                        </Link>
                    ))}
                </nav>
            </header>

            {/* Main Content Area */}
            <main className="flex-1 overflow-x-hidden">
                <div className="max-w-7xl mx-auto p-4 md:p-8 lg:p-12 space-y-8">
                    {children}
                </div>
            </main>
        </div>
    )
}
