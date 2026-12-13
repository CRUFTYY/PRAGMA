import { createClient } from '@/lib/supabase-server'
import { processPortfolio } from '@/lib/finance'
import { DEFAULT_RATES } from '@/lib/exchange'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { DashboardNewsClient } from '@/components/dashboard/news/dashboard-news-client'

export const metadata = {
    title: 'Noticias de Mercado · PRAGMA',
    description: 'Titulares financieros en tiempo real filtrados por los activos de tu portafolio.',
}

export default async function DashboardNewsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/auth')

    const cookieStore = await cookies()
    const portfolioId = cookieStore.get('pragma_portfolio_id')?.value
    const isValidUUID = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
    const validPortfolioId = portfolioId && isValidUUID(portfolioId) ? portfolioId : undefined

    let query = supabase.from('transactions').select('*')
    if (validPortfolioId) query = query.eq('portfolio_id', validPortfolioId)
    const { data: transactions } = await query

    const positions = processPortfolio(transactions || [], DEFAULT_RATES)
    const activeSymbols = Array.from(
        new Set(
            positions
                .filter((p) => !p.quantity.isZero() && p.type !== 'FIAT' && p.symbol !== 'LIQUIDEZ' && p.symbol !== 'CASH')
                .map((p) => p.symbol),
        ),
    ).slice(0, 8)

    return <DashboardNewsClient initialSymbols={activeSymbols} />
}
