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

    // Obtención fuerte con modelo nativo prisma
        const expenses = await (prisma as any).expenses.findMany({
        where: { user_id: user.id },
        orderBy: { executed_at: 'desc' }
    })

    return (
        <div className="w-full mx-auto max-w-[var(--content-max-width)] fade-in">
            <DiagnosticView expenses={expenses} />
        </div>
    )
}
