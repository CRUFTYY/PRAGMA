import { createClient } from '@/lib/supabase-server'
import { formatCurrency } from '@/lib/finance'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { TransactionDeleteButton } from '@/components/dashboard/transaction-delete-button'


export default async function TransactionsPage() {
    const supabase = await createClient()

    const { data: transactions } = await supabase
        .from('transactions')
        .select(`
      *,
      portfolios (
        name
      )
    `)
        .order('executed_at', { ascending: false })

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-700">
            <div>
                <h1 className="text-3xl font-bold text-white">Historial de Transacciones</h1>
                <p className="text-zinc-500 mt-1">Registro completo de movimientos de capital.</p>
            </div>

            <div className="border border-white/5 rounded-2xl overflow-hidden bg-stone-950/20 backdrop-blur-xl">
                <table className="w-full text-left text-sm">
                    <thead className="bg-white/5 text-zinc-500 uppercase tracking-widest text-[10px] font-bold">
                        <tr>
                            <th className="p-5">Fecha</th>
                            <th className="p-5">Activo</th>
                            <th className="p-5 text-center">Tipo</th>
                            <th className="p-5 text-right">Cantidad</th>
                            <th className="p-5 text-right">Precio Unit.</th>
                            <th className="p-5 text-right">Total</th>
                            <th className="p-5">Portafolio</th>
                            <th className="p-5 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {transactions?.map((tx) => (
                            <tr key={tx.id} className="hover:bg-white/[0.03] transition-colors group">
                                <td className="p-5 text-zinc-400 font-mono text-xs">
                                    {format(new Date(tx.executed_at), 'dd MMM yyyy HH:mm', { locale: es })}
                                </td>
                                <td className="p-5">
                                    <span className="font-bold text-white uppercase">{tx.asset_symbol}</span>
                                    <span className="ml-2 text-[10px] text-zinc-600 border border-zinc-800 px-1 rounded">{tx.asset_type}</span>
                                </td>
                                <td className="p-5 text-center">
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${tx.transaction_type === 'BUY' ? 'bg-green-500/10 text-green-400' :
                                        tx.transaction_type === 'SELL' ? 'bg-red-500/10 text-red-400' :
                                            'bg-blue-500/10 text-blue-400'
                                        }`}>
                                        {tx.transaction_type}
                                    </span>
                                </td>
                                <td className="p-5 text-right font-mono text-zinc-300 tabular-nums">
                                    {tx.quantity}
                                </td>
                                <td className="p-5 text-right font-mono text-zinc-500 tabular-nums">
                                    {tx.price_per_unit ? formatCurrency(tx.price_per_unit) : '-'}
                                </td>
                                <td className="p-5 text-right font-mono text-white tabular-nums font-bold">
                                    {tx.price_per_unit ? formatCurrency(tx.quantity * tx.price_per_unit) : '-'}
                                </td>
                                <td className="p-5 text-zinc-500 text-xs">
                                    {(tx as any).portfolios?.name}
                                </td>
                                <td className="p-5 text-right">
                                    <TransactionDeleteButton id={tx.id} />
                                </td>
                            </tr>
                        ))}
                        {(!transactions || transactions.length === 0) && (
                            <tr>
                                <td colSpan={8} className="p-12 text-center text-zinc-500 italic">
                                    No se encontraron transacciones.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
