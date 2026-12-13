import { createClient } from '@/lib/supabase-server'
import { TransactionsList } from '@/components/dashboard/transactions-list'
import { DashboardSectionTabs } from '@/components/dashboard/dashboard-section-tabs'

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
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
                        Historial de Transacciones
                    </h1>
                    <p className="text-sm text-[var(--pv2-muted)] mt-0.5">
                        Registro completo de movimientos de capital, compras, ventas e ingresos.
                    </p>
                </div>
                <DashboardSectionTabs group="cartera" />
            </div>

            <TransactionsList transactions={transactions || []} portfolios={portfolios || []} />
        </div>
    )
}
