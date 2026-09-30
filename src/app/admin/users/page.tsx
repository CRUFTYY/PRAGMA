import { toggleUserProAction } from '../actions'
import { getUsers } from '../queries'
import { Card } from '@/components/ui/card'
import { Search, UserPlus, MoreVertical, Shield, ShieldAlert, History, Calendar, ArrowUpDown, ChevronUp, ChevronDown } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import Link from 'next/link'
import { AdminAnimations } from '../components/admin-animations'

export const dynamic = 'force-dynamic'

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

    const toggleOrder = (field: string) => {
        if (sortBy === field) {
            return order === 'asc' ? 'desc' : 'asc'
        }
        return 'asc'
    }

    const SortHeader = ({ field, label }: { field: string, label: string }) => (
        <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-zinc-400">
            <Link
                href={`/admin/users?${new URLSearchParams({ ...sp as any, s: field, o: toggleOrder(field) }).toString()}`}
                className="flex items-center gap-2 hover:text-white transition-colors group"
            >
                {label}
                <div className="flex flex-col">
                    <ChevronUp className={`w-2.5 h-2.5 -mb-1 ${sortBy === field && order === 'asc' ? 'text-indigo-400' : 'text-zinc-700'}`} />
                    <ChevronDown className={`w-2.5 h-2.5 ${sortBy === field && order === 'desc' ? 'text-indigo-400' : 'text-zinc-700'}`} />
                </div>
            </Link>
        </th>
    )

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight mb-2">Gestión de Usuarios</h1>
                    <p className="text-zinc-400 text-sm">Monitorea y administra la base de usuarios de PRAGMA.investments.</p>
                </div>

                <form action="/admin/users" className="relative group w-full md:w-80">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within:text-indigo-400 transition-colors" />
                    <input
                        name="q"
                        defaultValue={query}
                        placeholder="Buscar por nombre o email..."
                        className="w-full bg-zinc-900/50 border border-white/5 rounded-2xl py-3 pl-12 pr-4 text-sm text-white placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/40 transition-all"
                    />
                </form>
            </div>

            <div className="bg-zinc-950/40 border border-white/5 rounded-3xl overflow-hidden backdrop-blur-md">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-white/5 bg-white/[0.02]">
                                <SortHeader field="name" label="Usuario" />
                                <SortHeader field="status" label="Estado" />
                                <SortHeader field="entries" label="Entradas" />
                                <SortHeader field="activity" label="Actividad" />
                                <SortHeader field="last_seen" label="Última Vez" />
                                <SortHeader field="joined" label="Unido" />
                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-zinc-400 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {users.map((user: any) => (
                                <tr key={user.id} className="group hover:bg-white/[0.01] transition-colors">
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-9 w-9 border border-white/10">
                                                <AvatarImage src={user.avatar_url || ''} />
                                                <AvatarFallback className="bg-zinc-900 text-zinc-400 text-xs">{user.username?.[0]?.toUpperCase() || 'U'}</AvatarFallback>
                                            </Avatar>
                                            <div className="flex flex-col">
                                                <span className="text-sm font-bold text-white group-hover:text-indigo-300 transition-colors">
                                                    {user.full_name || (user.email ? user.email.split('@')[0] : (user.username || 'Usuario sin nombre'))}
                                                </span>
                                                <span className="text-[10px] text-zinc-400 font-medium">
                                                    {user.email || user.username || 'S/E'}
                                                </span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        {user.is_pro ? (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-[10px] font-black uppercase tracking-widest text-amber-500">
                                                PRO
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-500/10 border border-white/5 text-[10px] font-black uppercase tracking-widest text-zinc-400">
                                                FREE
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-5">
                                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold tabular-nums ${
                                            user.entry_count > 0
                                                ? 'bg-indigo-500/10 border border-indigo-500/20 text-indigo-300'
                                                : 'bg-zinc-800/50 border border-white/5 text-zinc-400'
                                        }`}>
                                            {user.entry_count}
                                        </span>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-1.5">
                                            <div className={`w-1.5 h-1.5 rounded-full ${user.last_seen && (Date.now() - new Date(user.last_seen).getTime() < 15 * 60 * 1000) ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-800'}`} />
                                            <span className="text-xs text-zinc-400 font-medium">
                                                {user.last_seen && (Date.now() - new Date(user.last_seen).getTime() < 15 * 60 * 1000) ? 'En línea' : 'Inactivo'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-2 text-zinc-400">
                                            <History className="w-3.5 h-3.5" />
                                            <span className="text-xs font-medium">
                                                {user.last_seen ? new Date(user.last_seen).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }) : 'Nunca'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-2 text-zinc-400">
                                            <Calendar className="w-3.5 h-3.5" />
                                            <span className="text-xs font-medium">
                                                {user.updated_at ? new Date(user.updated_at).toLocaleDateString('es-AR') : 'S/D'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5 text-right">
                                        <form action={toggleUserProAction.bind(null, user.id, !!user.is_pro)}>
                                            <button
                                                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${user.is_pro
                                                    ? 'bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500/20'
                                                    : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500/20'}`}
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
