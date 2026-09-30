'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Users, CreditCard, Settings as SettingsIcon, LogOut, Palette, Ticket } from 'lucide-react'

const navItems = [
    { name: 'Métricas', href: '/admin', icon: Home },
    { name: 'Usuarios', href: '/admin/users', icon: Users },
    { name: 'Pagos', href: '/admin/payments', icon: CreditCard },
    { name: 'Suscripción', href: '/admin/pricing', icon: SettingsIcon },
    { name: 'Invitaciones', href: '/admin/invitations', icon: Ticket },
    { name: 'Design System', href: '/admin/brand', icon: Palette },
]

export function AdminNav({ userEmail }: { userEmail: string }) {
    const pathname = usePathname()

    return (
        <>
            <nav className="flex-1 space-y-2">
                {navItems.map((item) => {
                    const isActive = pathname === item.href ||
                        (item.href !== '/admin' && pathname.startsWith(item.href))
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all group ${
                                isActive
                                    ? 'bg-white/10 text-white border border-white/10'
                                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                            }`}
                        >
                            <item.icon className={`w-4 h-4 transition-colors ${
                                isActive ? 'text-indigo-400' : 'text-zinc-400 group-hover:text-indigo-400'
                            }`} />
                            {item.name}
                        </Link>
                    )
                })}
            </nav>

            <div className="mt-auto pt-6 border-t border-white/5 space-y-4">
                <div className="px-4 py-3 rounded-xl bg-zinc-900/50 border border-white/5">
                    <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold mb-1">Sesión</p>
                    <p className="text-xs text-zinc-300 truncate font-medium">{userEmail}</p>
                </div>
                <Link
                    href="/dashboard"
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 transition-all"
                >
                    <LogOut className="w-4 h-4" />
                    Volver al sitio
                </Link>
            </div>
        </>
    )
}

export function AdminMobileNav() {
    const pathname = usePathname()

    return (
        <nav className="flex gap-1 overflow-x-auto -mr-2 pr-2 pb-1">
            {navItems.map((item) => {
                const isActive = pathname === item.href ||
                    (item.href !== '/admin' && pathname.startsWith(item.href))
                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={`flex flex-col items-center justify-center gap-0.5 min-w-[52px] min-h-[44px] px-2 py-1.5 rounded-lg transition-colors flex-shrink-0 ${
                            isActive ? 'bg-white/10 text-white' : 'hover:bg-white/5 text-zinc-400'
                        }`}
                    >
                        <item.icon className={`w-5 h-5 ${isActive ? 'text-indigo-400' : 'text-zinc-400'}`} />
                        <span className="text-[9px] font-bold truncate">{item.name}</span>
                    </Link>
                )
            })}
        </nav>
    )
}
