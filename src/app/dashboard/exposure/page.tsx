import { createClient } from '@/lib/supabase-server'
import { processPortfolio, serializePositions } from '@/lib/finance'
import { fetchExchangeRates } from '@/lib/exchange'
import { cookies } from 'next/headers'
import { ExposureDashboard } from '@/components/dashboard/exposure/exposure-dashboard'

export default async function ExposurePage() {
    const supabase = await createClient()
    const cookieStore = await cookies()
    const portfolioId = cookieStore.get('pragma_portfolio_id')?.value

    const isValidUUID = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
    const validPortfolioId = portfolioId && isValidUUID(portfolioId) ? portfolioId : undefined

    let query = supabase.from('transactions').select('*')
    if (validPortfolioId) {
        query = query.eq('portfolio_id', validPortfolioId)
    }

    const { data: transactions } = await query

    let portfolioName = 'Global'
    if (validPortfolioId) {
        const { data: port } = await supabase.from('portfolios').select('name').eq('id', validPortfolioId).single()
        if (port) portfolioName = port.name
    }

    const initialRates = await fetchExchangeRates()
    const positions = processPortfolio(transactions || [], initialRates)
    const serializedPositions = serializePositions(positions)

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col gap-1">
                <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
                    Análisis de Exposición
                    {validPortfolioId && (
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                            {portfolioName}
                        </span>
                    )}
                </h1>
                <p className="text-zinc-500 text-sm">
                    Visualiza cómo se distribuye tu capital por divisas y sectores industriales.
                </p>
            </div>

            <ExposureDashboard 
                positions={serializedPositions} 
                rates={initialRates} 
            />
        </div>
    )
}
