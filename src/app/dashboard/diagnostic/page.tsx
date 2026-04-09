import { createClient } from '@/lib/supabase-server'
import prisma from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { DiagnosticView } from '@/components/dashboard/diagnostic/diagnostic-components'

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
        <div className="w-full mx-auto max-w-[var(--content-max-width)] fade-in">
            <DiagnosticView expenses={safeExpenses} initialProducts={safeProducts} initialWallets={safeWallets} initialSyncEnabled={profile?.diagnostic_sync ?? false} />
        </div>
    )
}
