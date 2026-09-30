import { createClient } from '@/lib/supabase-server'
import { TransactionsList } from '@/components/dashboard/transactions-list'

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

    const { data: portfolios } = await supabase
        .from('portfolios')
        .select('id, name')
        .order('name')

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-700">
            <div>
                <h1 className="text-3xl font-bold text-white">Historial de Transacciones</h1>
                <p className="text-zinc-400 mt-1">Registro completo de movimientos de capital.</p>
            </div>

            <TransactionsList transactions={transactions || []} portfolios={portfolios || []} />
        </div>
    )
}
