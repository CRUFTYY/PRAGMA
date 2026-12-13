import { toggleUserProAction } from '../actions'
import { getUsers } from '../queries'
import { Calendar, ChevronDown, ChevronUp, History, Search } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

const ONLINE_WINDOW_MS = 15 * 60 * 1000
function isOnline(lastSeen: string | Date | null | undefined) {
    return !!lastSeen && Date.now() - new Date(lastSeen).getTime() < ONLINE_WINDOW_MS
}

type SortSearchParams = { q?: string; s?: string; o?: 'asc' | 'desc' }

function toggleOrder(field: string, sortBy: string, order: 'asc' | 'desc') {
    if (sortBy === field) return order === 'asc' ? 'desc' : 'asc'
    return 'asc'
}

function SortHeader({
    field,
    label,
    sp,
    sortBy,
    order,
}: {
    field: string
    label: string
    sp: SortSearchParams
    sortBy: string
    order: 'asc' | 'desc'
}) {
    const params = new URLSearchParams()
    if (sp.q) params.set('q', sp.q)
    params.set('s', field)
    params.set('o', toggleOrder(field, sortBy, order))

    return (
        <th className="px-5 py-4 text-[11px] pv2-mono font-medium uppercase tracking-wider text-[var(--pv2-faint)]">
            <Link
                href={`/admin/users?${params.toString()}`}
                className="inline-flex items-center gap-1.5 hover:text-[var(--pv2-ink-strong)] transition-colors"
            >
                <span>{label}</span>
                <span className="flex flex-col">
                    <ChevronUp className={`w-2.5 h-2.5 -mb-1 ${sortBy === field && order === 'asc' ? 'text-[var(--pv2-accent)]' : 'text-[var(--pv2-faint)]'}`} />
                    <ChevronDown className={`w-2.5 h-2.5 ${sortBy === field && order === 'desc' ? 'text-[var(--pv2-accent)]' : 'text-[var(--pv2-faint)]'}`} />
                </span>
            </Link>
        </th>
    )
}

export default async function AdminUsersPage({
    searchParams,
}: {
    searchParams: Promise<SortSearchParams>
}) {
    const sp = await searchParams
    const query = sp.q
    const sortBy = sp.s || 'joined'
    const order = sp.o || 'desc'
    const users = await getUsers(query, sortBy, order)

    const sortProps = { sp, sortBy, order }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
                        Gestión de Usuarios
                    </h1>
                    <p className="text-sm text-[var(--pv2-muted)] mt-0.5">
                        Monitoreo de actividad, estado de suscripción y administración de cuentas.
                    </p>
                </div>

                <form action="/admin/users" className="relative w-full sm:w-80">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--pv2-faint)]" aria-hidden="true" />
                    <input
                        name="q"
                        defaultValue={query}
                        placeholder="Buscar por nombre o email…"
                        className="w-full h-10 bg-[#101312] border border-[var(--pv2-line-strong)] rounded-xl pl-10 pr-4 text-xs sm:text-sm text-[var(--pv2-ink-strong)] placeholder:text-[var(--pv2-faint)] focus:outline-none focus:border-[var(--pv2-accent)]"
                    />
                </form>
            </div>

            <div className="pv2-dash-panel overflow-hidden">
                <div className="scroll-fade-x">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-[var(--pv2-line)] bg-white/[0.02]">
                                <SortHeader {...sortProps} field="name" label="Usuario" />
                                <SortHeader {...sortProps} field="status" label="Plan" />
                                <SortHeader {...sortProps} field="entries" label="Entradas" />
                                <SortHeader {...sortProps} field="activity" label="Actividad" />
                                <SortHeader {...sortProps} field="last_seen" label="Última Vez" />
                                <SortHeader {...sortProps} field="joined" label="Registro" />
                                <th className="px-5 py-4 text-[11px] pv2-mono font-medium uppercase tracking-wider text-[var(--pv2-faint)] text-right">
                                    Acción
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--pv2-line-soft)]">
                            {users.map((user: {
                                id: string
                                full_name?: string | null
                                username?: string | null
                                email?: string | null
                                avatar_url?: string | null
                                is_pro?: boolean | null
                                entry_count: number
                                last_seen?: string | Date | null
                                updated_at?: string | Date | null
                            }) => {
                                const online = isOnline(user.last_seen)
                                return (
                                    <tr key={user.id} className="hover:bg-white/[0.02] transition-colors">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <Avatar className="h-9 w-9 border border-[var(--pv2-line-strong)]">
                                                    <AvatarImage src={user.avatar_url || ''} />
                                                    <AvatarFallback className="bg-black/60 text-[var(--pv2-muted)] text-xs">
                                                        {user.username?.[0]?.toUpperCase() || 'U'}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="min-w-0">
                                                    <p className="text-sm font-medium text-[var(--pv2-ink-strong)] truncate">
                                                        {user.full_name || (user.email ? user.email.split('@')[0] : user.username || 'Usuario')}
                                                    </p>
                                                    <p className="text-xs text-[var(--pv2-muted)] truncate">
                                                        {user.email || user.username || 'Sin email'}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4">
                                            {user.is_pro ? (
                                                <span className="pv2-mono text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]">
                                                    PRO
                                                </span>
                                            ) : (
                                                <span className="pv2-mono text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-white/[0.05] text-[var(--pv2-muted)]">
                                                    FREE
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className="pv2-mono text-xs px-2.5 py-1 rounded-lg bg-white/[0.04] border border-[var(--pv2-line)] text-[var(--pv2-ink)]">
                                                {user.entry_count}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className={`inline-flex items-center gap-1.5 text-xs ${online ? 'text-[var(--pv2-positive)]' : 'text-[var(--pv2-muted)]'}`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${online ? 'bg-[var(--pv2-positive)]' : 'bg-white/20'}`} />
                                                {online ? 'En línea' : 'Inactivo'}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4 text-xs text-[var(--pv2-muted)]">
                                            <span className="inline-flex items-center gap-1.5 pv2-mono">
                                                <History className="w-3.5 h-3.5 text-[var(--pv2-faint)]" aria-hidden="true" />
                                                {user.last_seen ? new Date(user.last_seen).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }) : 'Nunca'}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4 text-xs text-[var(--pv2-muted)]">
                                            <span className="inline-flex items-center gap-1.5 pv2-mono">
                                                <Calendar className="w-3.5 h-3.5 text-[var(--pv2-faint)]" aria-hidden="true" />
                                                {user.updated_at ? new Date(user.updated_at).toLocaleDateString('es-AR') : 'S/D'}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4 text-right">
                                            <form action={toggleUserProAction.bind(null, user.id, !!user.is_pro)}>
                                                <button
                                                    type="submit"
                                                    className={`px-3.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                                                        user.is_pro
                                                            ? 'bg-red-500/10 text-red-400 border border-red-500/25 hover:bg-red-500/20'
                                                            : 'bg-[#f8faf8] text-[#080a09] hover:bg-white'
                                                    }`}
                                                >
                                                    {user.is_pro ? 'Revocar PRO' : 'Activar PRO'}
                                                </button>
                                            </form>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
