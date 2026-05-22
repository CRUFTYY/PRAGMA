import { createClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import { checkIsPro } from '@/lib/pricing'
import prisma from '@/lib/prisma'
import { ProDashboardClient } from '@/components/dashboard/pro/pro-dashboard-client'

export const metadata = {
    title: 'PRO Hub — PRAGMA.investments',
    description: 'Herramientas exclusivas de inversión: Live P&L, Seguimiento de Objetivos, Calculadora What-If y Alertas Avanzadas.',
    robots: { index: false, follow: false },
}

export default async function ProDashboardPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/')

    // Verify PRO status server-side — prevents direct URL access
    const isPro = await checkIsPro(user.id)
    if (!isPro) redirect('/dashboard?upgrade=true')

    // Fetch PRO-only data in parallel
    const { data: goalsData } = await supabase
        .from('goals')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .order('created_at', { ascending: false })

    const goals = goalsData || []

    return <ProDashboardClient goals={goals} userId={user.id} />
}
