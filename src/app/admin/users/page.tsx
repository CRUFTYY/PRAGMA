import { toggleUserProAction } from '../actions'
import { getUsers } from '../queries'
import { Card } from '@/components/ui/card'

const ONLINE_WINDOW_MS = 15 * 60 * 1000
/** Server Component: se evalúa en cada request, no en el render del cliente */
function isOnline(lastSeen: string | Date | null | undefined) {
    return !!lastSeen && Date.now() - new Date(lastSeen).getTime() < ONLINE_WINDOW_MS
}
import { Search, UserPlus, MoreVertical, Shield, ShieldAlert, History, Calendar, ArrowUpDown, ChevronUp, ChevronDown } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import Link from 'next/link'
import { AdminAnimations } from '../components/admin-animations'

export const dynamic = 'force-dynamic'

type SortSearchParams = { q?: string, s?: string, o?: 'asc' | 'desc' }

function toggleOrder(field: string, sortBy: string, order: 'asc' | 'desc') {
    if (sortBy === field) return order === 'asc' ? 'desc' : 'asc'
    return 'asc'
}

function SortHeader({ field, label, sp, sortBy, order }: { field: string, label: string, sp: SortSearchParams, sortBy: string, order: 'asc' | 'desc' }) {
    return (
        <th className="px-6 py-5 text-micro font-black uppercase tracking-widest text-zinc-500">
            <Link
                href={`/admin/users?${new URLSearchParams({ ...sp as any, s: field, o: toggleOrder(field, sortBy, order) }).toString()}`}
                className="flex items-center gap-2 hover:text-white transition-colors group"
            >
                {label}
                <div className="flex flex-col">
                    <ChevronUp className={`w-2.5 h-2.5 -mb-1 ${sortBy === field && order === 'asc' ? 'text-info-400' : 'text-zinc-500'}`} />
                    <ChevronDown className={`w-2.5 h-2.5 ${sortBy === field && order === 'desc' ? 'text-info-400' : 'text-zinc-500'}`} />
                </div>
            </Link>
        </th>
    )
}


export default async function AdminUsersPage({
    searchParams
}: {
    searchParams: Promise<{ q?: string, s?: string, o?: 'asc' | 'desc' }>
}) {
    const sp = await searchParams
    const query = sp.q
    const sortBy = sp.s || 'joined'
    const order = sp.o || 'desc'
    const users = await getUsers(query, sortBy, order)

    const sortProps = { sp, sortBy, order }

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight mb-2">Gestión de Usuarios</h1>
                    <p className="text-zinc-500 text-sm">Monitorea y administra la base de usuarios de PRAGMA.investments.</p>
                </div>

                <form action="/admin/users" className="relative group w-full md:w-80">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-info-400 transition-colors" />
                    <input
                        name="q"
                        defaultValue={query}
                        placeholder="Buscar por nombre o email…"
                        className="w-full bg-zinc-900/50 border border-white/5 rounded-2xl py-3 pl-12 pr-4 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-info-500/20 focus:border-info-500/40 transition"
                    />
                </form>
            </div>

            <div className="bg-zinc-950/40 border border-white/5 rounded-3xl overflow-hidden backdrop-blur-md">
                <div className="scroll-fade-x">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-white/5 bg-white/[0.02]">
                                <SortHeader {...sortProps} field="name" label="Usuario" />
                                <SortHeader {...sortProps} field="status" label="Estado" />
                                <SortHeader {...sortProps} field="entries" label="Entradas" />
                                <SortHeader {...sortProps} field="activity" label="Actividad" />
                                <SortHeader {...sortProps} field="last_seen" label="Última Vez" />
                                <SortHeader {...sortProps} field="joined" label="Unido" />
                                <th className="px-6 py-5 text-micro font-black uppercase tracking-widest text-zinc-500 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {users.map((user: any) => (
                                <tr key={user.id} className="group hover:bg-white/[0.01] transition-colors">
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-9 w-9 border border-white/10">
                                                <AvatarImage src={user.avatar_url || ''} />
                                                <AvatarFallback className="bg-zinc-900 text-zinc-500 text-xs">{user.username?.[0]?.toUpperCase() || 'U'}</AvatarFallback>
                                            </Avatar>
                                            <div className="flex flex-col">
                                                <span className="text-sm font-bold text-white group-hover:text-info-300 transition-colors">
                                                    {user.full_name || (user.email ? user.email.split('@')[0] : (user.username || 'Usuario sin nombre'))}
                                                </span>
                                                <span className="text-micro text-zinc-500 font-medium">
                                                    {user.email || user.username || 'S/E'}
                                                </span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        {user.is_pro ? (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-micro font-black uppercase tracking-widest text-amber-500">
                                                PRO
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-500/10 border border-white/5 text-micro font-black uppercase tracking-widest text-zinc-500">
                                                FREE
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-5">
                                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold tabular-nums ${
                                            user.entry_count > 0
                                                ? 'bg-info-500/10 border border-info-500/20 text-info-300'
                                                : 'bg-zinc-800/50 border border-white/5 text-zinc-500'
                                        }`}>
                                            {user.entry_count}
                                        </span>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-1.5">
                                            <div className={`w-1.5 h-1.5 rounded-full ${isOnline(user.last_seen) ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-800'}`} />
                                            <span className="text-xs text-zinc-400 font-medium">
                                                {isOnline(user.last_seen) ? 'En línea' : 'Inactivo'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-2 text-zinc-500">
                                            <History className="w-3.5 h-3.5" />
                                            <span className="text-xs font-medium">
                                                {user.last_seen ? new Date(user.last_seen).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }) : 'Nunca'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-2 text-zinc-500">
                                            <Calendar className="w-3.5 h-3.5" />
                                            <span className="text-xs font-medium">
                                                {user.updated_at ? new Date(user.updated_at).toLocaleDateString('es-AR') : 'S/D'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5 text-right">
                                        <form action={toggleUserProAction.bind(null, user.id, !!user.is_pro)}>
                                            <button
                                                className={`px-4 py-2 rounded-xl text-micro font-black uppercase tracking-widest transition ${user.is_pro
                                                    ? 'bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500/20'
                                                    : 'bg-info-500/10 text-info-400 border border-info-500/20 hover:bg-info-500/20'}`}
                                            >
                                                {user.is_pro ? 'Revocar PRO' : 'Hacer PRO'}
                                            </button>
                                        </form>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* GSAP Client Component for entry animations */}
            <AdminAnimations selector="tr.group" animation={{ y: 20, opacity: 0, duration: 0.6, stagger: 0.05, ease: 'power2.out' }} />
        </div>
    )
}
