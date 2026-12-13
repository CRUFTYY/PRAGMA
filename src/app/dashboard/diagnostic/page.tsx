import { createClient } from '@/lib/supabase-server'
import prisma from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { DiagnosticView } from '@/components/dashboard/diagnostic/diagnostic-components'
import { DashboardSectionTabs } from '@/components/dashboard/dashboard-section-tabs'

export const metadata = { title: 'Diagnóstico Financiero | PRAGMA.investments' }


export default async function DiagnosticPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/')
    }

    const expensesPromise = (prisma as any).expenses.findMany({
        where: { user_id: user.id },
        orderBy: { executed_at: 'desc' }
    })
    
    const productsPromise = (prisma as any).commercial_products.findMany({
        where: { user_id: user.id },
        orderBy: { created_at: 'asc' }
    })

    const walletsPromise = (prisma as any).diagnostic_wallets.findMany({
        where: { user_id: user.id },
        orderBy: { created_at: 'asc' }
    })

    const profilePromise = (prisma as any).profiles.findUnique({
        where: { id: user.id },
        select: { diagnostic_sync: true }
    })

    const [expenses, products, diagnosticWallets, profile] = await Promise.all([expensesPromise, productsPromise, walletsPromise, profilePromise])

    // Prisma devuelve Decimal (no serializable por React) para columnas NUMERIC/DECIMAL.
    // JSON.parse(JSON.stringify()) los convierte a number vía el .toJSON() de Decimal.
    const safeExpenses = JSON.parse(JSON.stringify(expenses ?? []))
    const safeProducts = JSON.parse(JSON.stringify(products ?? []))
    const safeWallets = JSON.parse(JSON.stringify(diagnosticWallets ?? []))

    return (
        <div className="w-full space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
                        Diagnóstico Financiero
                    </h1>
                    <p className="text-sm text-[var(--pv2-muted)] mt-0.5">
                        Flujo mensual, billeteras operativas y capacidad real de ahorro.
                    </p>
                </div>
                <DashboardSectionTabs group="diagnostico" />
            </div>
            <DiagnosticView expenses={safeExpenses} initialProducts={safeProducts} initialWallets={safeWallets} initialSyncEnabled={profile?.diagnostic_sync ?? false} />
        </div>
    )
}
