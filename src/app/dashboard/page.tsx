import { createClient } from '@/lib/supabase-server'
import { processPortfolio, serializePositions } from '@/lib/finance'
import { getBulkPrices } from '@/lib/prices'
import { fetchExchangeRates } from '@/lib/exchange'
import { PriceProvider } from '@/context/price-context'
import { DashboardLiveView } from '@/components/dashboard/dashboard-live-view'

export default async function DashboardPage() {
    const supabase = await createClient()
    const apiKey = process.env.FINNHUB_API_KEY || ''

    const { data: transactions } = await supabase
        .from('transactions')
        .select('*')

    // Fetch dynamic exchange rates
    const initialRates = await fetchExchangeRates()

    // Initial Server-Side Calculation
    const positions = processPortfolio(transactions || [], initialRates)
    const serializedPositions = serializePositions(positions)
    const symbols = positions.map(p => p.symbol)
    const initialPrices = await getBulkPrices(symbols)

    return (
        <PriceProvider
            initialPrices={initialPrices}
            initialRates={initialRates}
            symbols={symbols}
            apiKey={apiKey}
        >
            <DashboardLiveView initialPositions={serializedPositions} transactions={transactions || []} />
        </PriceProvider>
    )
}
