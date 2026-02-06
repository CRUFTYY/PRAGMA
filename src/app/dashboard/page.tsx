import { createClient } from '@/lib/supabase-server'
import { processPortfolio, serializePositions } from '@/lib/finance'
import { getBulkPrices } from '@/lib/prices'
import { PriceProvider } from '@/context/price-context'
import { DashboardLiveView } from '@/components/dashboard/dashboard-live-view'

export default async function DashboardPage() {
    const supabase = await createClient()
    const apiKey = process.env.FINNHUB_API_KEY || ''

    const { data: transactions } = await supabase
        .from('transactions')
        .select('*')

    // Initial Server-Side Calculation (Fast First Paint)
    const positions = processPortfolio(transactions || [])
    const serializedPositions = serializePositions(positions)
    const symbols = positions.map(p => p.symbol)
    const initialPrices = await getBulkPrices(symbols)

    // Pass data to Client Component which will take over updates
    return (
        <PriceProvider
            initialPrices={initialPrices}
            symbols={symbols}
            apiKey={apiKey}
        >
            <DashboardLiveView initialPositions={serializedPositions} />
        </PriceProvider>
    )
}
