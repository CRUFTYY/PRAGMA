import { getPayments } from '../actions'
import { Search, Filter, CreditCard, Clock, CheckCircle2, XCircle } from 'lucide-react'

export default async function AdminPaymentsPage({
    searchParams
}: {
    searchParams: { s?: 'PAID' | 'PENDING' }
}) {
    const status = searchParams.s
    const payments = await getPayments(status)

    const tabs = [
        { name: 'TODOS', value: undefined },
        { name: 'PENDIENTES', value: 'PENDING' },
        { name: 'PAGADOS', value: 'PAID' },
    ]

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight mb-2">Registro de Pagos</h1>
                    <p className="text-zinc-500 text-sm">Historial completo de suscripciones y transacciones.</p>
                </div>

                <div className="relative group w-full md:w-80">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 group-focus-within:text-indigo-400 transition-colors" />
                    <input
                        placeholder="Buscar por usuario o referencia..."
                        className="w-full bg-zinc-900/50 border border-white/5 rounded-2xl py-3 pl-12 pr-4 text-sm text-white placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/40 transition-all font-medium"
                    />
                </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex border-b border-white/5 gap-8 overflow-x-auto no-scrollbar">
                {tabs.map((tab) => (
                    <a
                        key={tab.name}
                        href={tab.value ? `/admin/payments?s=${tab.value}` : '/admin/payments'}
                        className={`pb-4 text-[10px] font-black uppercase tracking-[0.2em] transition-all relative ${(status === tab.value)
                                ? 'text-white'
                                : 'text-zinc-600 hover:text-zinc-400'
                            }`}
                    >
                        {tab.name}
                        {(status === tab.value) && (
                            <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full" />
                        )}
                    </a>
                ))}
            </div>

            <div className="bg-zinc-950/40 border border-white/5 rounded-3xl overflow-hidden backdrop-blur-md">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-white/5 bg-white/[0.02]">
                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-zinc-500 uppercase">Fecha</th>
                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-zinc-500 uppercase">Usuario</th>
                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-zinc-500 uppercase">Estado</th>
                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-zinc-500 uppercase">Monto</th>
                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-zinc-500 uppercase">Billetera / Método</th>
                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-zinc-500 uppercase text-right">Referencia</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {payments.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-20 text-center text-zinc-600 text-sm italic">
                                        No se encontraron registros de pagos.
                                    </td>
                                </tr>
                            ) : (
                                payments.map((payment) => (
                                    <tr key={payment.id} className="group hover:bg-white/[0.01] transition-colors">
                                        <td className="px-6 py-5">
                                            <span className="text-xs text-zinc-400 font-medium">
                                                {new Date(payment.created_at).toLocaleDateString('es-AR')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-bold text-white leading-none mb-1 group-hover:text-indigo-300 transition-colors uppercase tracking-tight">
                                                    Usuario {payment.user_id.slice(0, 8)}...
                                                </span>
                                                <span className="text-[10px] text-zinc-600 font-medium font-mono">{payment.user_id}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            {payment.status === 'PAID' ? (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-black uppercase tracking-widest text-emerald-500">
                                                    PAGADO
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-[10px] font-black uppercase tracking-widest text-amber-500">
                                                    PENDIENTE
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className="text-sm font-black text-white tracking-widest">
                                                {payment.amount.toLocaleString()} {payment.currency}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className="text-xs text-zinc-500 font-medium">
                                                {payment.method}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5 text-right">
                                            <span className="text-[10px] font-mono text-zinc-600 bg-white/5 py-1 px-2 rounded-md">
                                                {payment.external_id || '---'}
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
