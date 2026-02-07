import { createClient } from '@/lib/supabase-server'
import { processPortfolio, serializePositions } from '@/lib/finance'
import { fetchExchangeRates } from '@/lib/exchange'
import { DashboardLiveView } from '@/components/dashboard/dashboard-live-view'

export default async function DashboardPage() {
    const supabase = await createClient()

    const { data: transactions } = await supabase
        .from('transactions')
        .select('*')

    // Fetch dynamic exchange rates
    const initialRates = await fetchExchangeRates()

    // Initial Server-Side Calculation
    const positions = processPortfolio(transactions || [], initialRates)
    const serializedPositions = serializePositions(positions)

    return (
        <DashboardLiveView initialPositions={serializedPositions} transactions={transactions || []} />
    )
}
