import { createClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import { checkIsPro } from '@/lib/pricing'
import prisma from '@/lib/prisma'
import { ProDashboardClient } from '@/components/dashboard/pro/pro-dashboard-client'
import { DashboardSectionTabs } from '@/components/dashboard/dashboard-section-tabs'

export const metadata = {
    title: 'PRO Hub — PRAGMA.investments',
    description: 'Herramientas exclusivas de inversión: Seguimiento de Objetivos, Calculadora What-If y Alertas Avanzadas.',
    robots: { index: false, follow: false },
}

export default async function ProDashboardPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/')

    // Verify PRO status server-side — prevents direct URL access
    const isPro = await checkIsPro(user.id)
    if (!isPro) redirect('/pricing')

    // Fetch PRO-only data in parallel
    const { data: goalsData } = await supabase
        .from('goals')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .order('created_at', { ascending: false })

    const goals = goalsData || []

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
                        Centro PRO
                    </h1>
                    <p className="text-sm text-[var(--pv2-muted)] mt-0.5">
                        Objetivos financieros, calculadora What-If y alertas avanzadas de mercado.
                    </p>
                </div>
                <DashboardSectionTabs group="diagnostico" />
            </div>
            <ProDashboardClient goals={goals} userId={user.id} />
        </div>
    )
}
