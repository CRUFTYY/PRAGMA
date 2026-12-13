import { createClient } from '@/lib/supabase-server'
import { processPortfolio, serializePositions } from '@/lib/finance'
import { fetchExchangeRates } from '@/lib/exchange'
import { cookies } from 'next/headers'
import { ExposureDashboard } from '@/components/dashboard/exposure/exposure-dashboard'
import { EmptyState } from '@/components/shared/empty-state'
import { Wallet } from 'lucide-react'
import { DashboardSectionTabs } from '@/components/dashboard/dashboard-section-tabs'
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
    
    // Fetch current prices server-side for stability
    const symbols = positions.map(p => {
        if (p.type === 'CRYPTO' && p.symbol.startsWith('BINANCE:')) {
            return `${p.symbol.replace('BINANCE:', '').replace(/USDT$/, '')}-USD`
        }
        return p.symbol
    }).filter(s => s !== 'CASH')

    const serverPricesInUSD: Record<string, number> = {}
    if (symbols.length > 0) {
        try {
            const { default: yahooFinance } = await import('yahoo-finance2')
            const quotes = await yahooFinance.quote(symbols)
            const quotesArray = Array.isArray(quotes) ? quotes : [quotes]
            
            quotesArray.forEach((quote: any) => {
                if (quote && quote.symbol && quote.regularMarketPrice) {
                    const originalPos = positions.find(p => {
                        const ySymCandidate = (p.type === 'CRYPTO' && p.symbol.startsWith('BINANCE:'))
                            ? `${p.symbol.replace('BINANCE:', '').replace(/USDT$/, '')}-USD`
                            : p.symbol
                        return ySymCandidate === quote.symbol
                    })
                    
                    if (originalPos) {
                        let price = quote.regularMarketPrice
                        const quoteCurrency = quote.currency || 'USD'
                        
                        // Normalize to USD if the quote is in another currency (e.g., ARS for Cedears)
                        if (quoteCurrency !== 'USD') {
                            const rate = initialRates[quoteCurrency] 
                            if (rate && rate > 0) {
                                // If rate is "How many X per 1 USD", we divide.
                                // Our rates normally are "1 USD = 1250 ARS" -> rate = 1250.
                                // So USD = Price / Rate.
                                // BUT wait, initialRates['ARS'] in exchange.ts is 0.0008 (1/1250).
                                // So USD = Price * 0.0008.
                                price = price * rate
                            }
                        }
                        
                        serverPricesInUSD[originalPos.symbol] = price
                    }
                }
            })
        } catch (error) {
            console.error('Error fetching server-side prices for exposure:', error)
        }
    }

    // Enrich positions with currentValue (all in USD)
    const enrichedPositions = positions.map(p => {
        let price = serverPricesInUSD[p.symbol] 
        
        if (!price) {
            if (p.symbol === 'CASH') {
                price = 1.0 
            } else {
                price = p.averageCost.toNumber() || 0
            }
        }
        
        return {
            ...p,
            currentValue: p.quantity.times(price).toNumber()
        }
    })

    const serializedPositions = serializePositions(positions)
    // Update the serialized objects with the calculated currentValue
    serializedPositions.forEach((sp, i) => {
        const ep = enrichedPositions.find(p => p.symbol === sp.symbol)
        if (ep) {
            sp.currentValue = ep.currentValue
        }
    })

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex flex-col gap-1">
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)] flex items-center gap-3">
                        Análisis de Exposición
                        {validPortfolioId && (
                            <span className="text-xs pv2-mono font-medium px-2.5 py-0.5 rounded-full bg-[var(--pv2-accent-soft)] text-[var(--pv2-accent)] border border-[var(--pv2-accent-border)]">
                                {portfolioName}
                            </span>
                        )}
                    </h1>
                    <p className="text-[var(--pv2-muted)] text-sm">
                        Visualiza cómo se distribuye tu capital por divisas y sectores industriales.
                    </p>
                </div>
                <DashboardSectionTabs group="cartera" />
            </div>

            {serializedPositions.length === 0 ? (
                <EmptyState
                    icon={Wallet}
                    title="Sin Exposición"
                    description="No hay posiciones activas en este portafolio para analizar la exposición."
                    actionLabel="Ir a Posiciones"
                    actionHref="/dashboard/positions"
                    className="mt-8"
                />
            ) : (
                <ExposureDashboard 
                    positions={serializedPositions} 
                />
            )}
        </div>
    )
}
