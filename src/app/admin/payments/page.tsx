import { getPayments } from '../queries'
import { ChevronDown, ChevronUp, Search } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

type PaymentSearchParams = { s?: 'PAID' | 'PENDING'; sort?: string; order?: 'asc' | 'desc'; q?: string }

export default async function AdminPaymentsPage({
    searchParams,
}: {
    searchParams: Promise<PaymentSearchParams>
}) {
    const sp = await searchParams
    const status = sp.s
    const sortBy = sp.sort || 'date'
    const order = sp.order || 'desc'
    const query = sp.q
    const payments = await getPayments(status, sortBy, order, query)

    const tabs = [
        { name: 'Todos', value: undefined },
        { name: 'Pendientes', value: 'PENDING' },
        { name: 'Pagados', value: 'PAID' },
    ] as const

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
                        Registro de Pagos
                    </h1>
                    <p className="text-sm text-[var(--pv2-muted)] mt-0.5">
                        Historial completo de suscripciones y transacciones procesadas.
                    </p>
                </div>

                <form action="/admin/payments" className="relative w-full sm:w-80">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--pv2-faint)]" aria-hidden="true" />
                    <input
                        name="q"
                        defaultValue={query}
                        placeholder="Buscar por usuario o referencia…"
                        className="w-full h-10 bg-[#101312] border border-[var(--pv2-line-strong)] rounded-xl pl-10 pr-4 text-xs sm:text-sm text-[var(--pv2-ink-strong)] placeholder:text-[var(--pv2-faint)] focus:outline-none focus:border-[var(--pv2-accent)]"
                    />
                </form>
            </div>

            <div className="inline-flex rounded-xl bg-[#101312] p-1 border border-[var(--pv2-line)]">
                {tabs.map((tab) => {
                    const isActive = status === tab.value
                    return (
                        <Link
                            key={tab.name}
                            href={tab.value ? `/admin/payments?s=${tab.value}` : '/admin/payments'}
                            className={`px-3.5 py-1.5 rounded-lg text-xs transition-colors ${
                                isActive
                                    ? 'bg-[#f8faf8] text-[#080a09] font-semibold'
                                    : 'text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                            }`}
                        >
                            {tab.name}
                        </Link>
                    )
                })}
            </div>

            <div className="pv2-dash-panel overflow-hidden">
                <div className="scroll-fade-x">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-[var(--pv2-line)] bg-white/[0.02]">
                                <SortHeader field="date" label="Fecha" searchParams={sp} sortBy={sortBy} order={order} />
                                <SortHeader field="user" label="Usuario" searchParams={sp} sortBy={sortBy} order={order} />
                                <SortHeader field="status" label="Estado" searchParams={sp} sortBy={sortBy} order={order} />
                                <SortHeader field="amount" label="Monto" searchParams={sp} sortBy={sortBy} order={order} />
                                <SortHeader field="method" label="Método" searchParams={sp} sortBy={sortBy} order={order} />
                                <th className="px-5 py-4 text-[11px] pv2-mono font-medium uppercase tracking-wider text-[var(--pv2-faint)] text-right">
                                    Referencia
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--pv2-line-soft)]">
                            {payments.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-5 py-14 text-center text-[var(--pv2-muted)] text-xs">
                                        No se encontraron registros de pagos.
                                    </td>
                                </tr>
                            ) : (
                                payments.map((payment: {
                                    id: string
                                    created_at: string | Date
                                    user_id: string
                                    status: string
                                    amount: number
                                    currency: string
                                    method: string
                                    external_id?: string | null
                                    profile?: { full_name?: string | null; email?: string | null } | null
                                }) => (
                                    <tr key={payment.id} className="hover:bg-white/[0.02] transition-colors">
                                        <td className="px-5 py-4 pv2-mono text-xs text-[var(--pv2-muted)]">
                                            {new Date(payment.created_at).toLocaleDateString('es-AR')}
                                        </td>
                                        <td className="px-5 py-4">
                                            <p className="text-sm font-medium text-[var(--pv2-ink-strong)]">
                                                {payment.profile?.full_name || `Usuario ${payment.user_id.slice(0, 8)}`}
                                            </p>
                                            <p className="text-xs text-[var(--pv2-muted)]">
                                                {payment.profile?.email || payment.user_id}
                                            </p>
                                        </td>
                                        <td className="px-5 py-4">
                                            {payment.status === 'PAID' ? (
                                                <span className="pv2-mono text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]">
                                                    PAGADO
                                                </span>
                                            ) : (
                                                <span className="pv2-mono text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--pv2-warning-soft)] text-[var(--pv2-warning)]">
                                                    PENDIENTE
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-5 py-4 pv2-mono text-sm font-semibold text-[var(--pv2-ink-strong)]">
                                            {payment.amount.toLocaleString('es-AR')} {payment.currency}
                                        </td>
                                        <td className="px-5 py-4 text-xs text-[var(--pv2-muted)]">
                                            {payment.method}
                                        </td>
                                        <td className="px-5 py-4 text-right">
                                            <span className="pv2-mono text-[11px] text-[var(--pv2-faint)] bg-white/[0.04] px-2 py-1 rounded-md">
                                                {payment.external_id || '—'}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

function SortHeader({
    field,
    label,
    searchParams,
    sortBy,
    order,
}: {
    field: string
    label: string
    searchParams: PaymentSearchParams
    sortBy: string
    order: 'asc' | 'desc'
}) {
    const params = new URLSearchParams()
    if (searchParams.s) params.set('s', searchParams.s)
    if (searchParams.q) params.set('q', searchParams.q)
    params.set('sort', field)
    params.set('order', sortBy === field && order === 'asc' ? 'desc' : 'asc')

    return (
        <th className="px-5 py-4 text-[11px] pv2-mono font-medium uppercase tracking-wider text-[var(--pv2-faint)]">
            <Link
                href={`/admin/payments?${params.toString()}`}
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
