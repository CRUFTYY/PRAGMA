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
        <div className="flex flex-col justify-between min-h-[calc(100vh-7rem)]">
            <nav aria-label="Navegación de administración" className="space-y-1">
                {navItems.map((item) => {
                    const isActive =
                        pathname === item.href ||
                        (item.href !== '/admin' && pathname.startsWith(item.href))
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-current={isActive ? 'page' : undefined}
                            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] transition-colors ${
                                isActive
                                    ? 'bg-white/[0.075] border border-white/[0.1] text-[var(--pv2-ink-strong)] font-medium'
                                    : 'border border-transparent text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] hover:bg-white/[0.04]'
                            }`}
                        >
                            <item.icon
                                className={`w-4 h-4 shrink-0 ${
                                    isActive ? 'text-[var(--pv2-accent)]' : ''
                                }`}
                                strokeWidth={isActive ? 2 : 1.7}
                                aria-hidden="true"
                            />
                            <span className="truncate">{item.name}</span>
                        </Link>
                    )
                })}
            </nav>

            <div className="pt-4 border-t border-[var(--pv2-line)] space-y-2.5">
                <div className="px-3 py-2.5 rounded-xl bg-white/[0.025] border border-[var(--pv2-line)]">
                    <p className="pv2-mono text-[10px] text-[var(--pv2-faint)] uppercase tracking-widest mb-0.5">Sesión Admin</p>
                    <p className="text-xs text-[var(--pv2-ink)] truncate font-medium">{userEmail}</p>
                </div>
                <Link
                    href="/dashboard"
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] hover:bg-white/[0.04] transition-colors"
                >
                    <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Volver al Dashboard</span>
                </Link>
            </div>
        </div>
    )
}

export function AdminMobileNav() {
    const pathname = usePathname()

    return (
        <nav aria-label="Navegación rápida admin" className="pv2-no-scrollbar flex gap-1 overflow-x-auto">
            {navItems.map((item) => {
                const isActive =
                    pathname === item.href ||
                    (item.href !== '/admin' && pathname.startsWith(item.href))
                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        aria-current={isActive ? 'page' : undefined}
                        className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
                            isActive
                                ? 'bg-[#f8faf8] text-[#080a09] font-semibold'
                                : 'bg-white/[0.03] text-[var(--pv2-muted)] hover:text-white'
                        }`}
                    >
                        <item.icon className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{item.name}</span>
                    </Link>
                )
            })}
        </nav>
    )
}
