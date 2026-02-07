import { createClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import { DashboardNav } from '@/components/dashboard/dashboard-nav'
import { PriceProvider } from '@/context/price-context'
import { fetchExchangeRates } from '@/lib/exchange'
import { processPortfolio } from '@/lib/finance'
import { getBulkPrices } from '@/lib/prices'

import Footer from '@/components/footer'

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = await createClient()

    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
        redirect('/')
    }

    // Fetch data for PriceProvider at Layout level
    const apiKey = process.env.FINNHUB_API_KEY || ''

    // Fetch transactions to know which symbols to track
    const { data: transactions } = await supabase
        .from('transactions')
        .select('*')

    // Initial fetch of external data
    const initialRates = await fetchExchangeRates()

    // Calculate symbols from portfolio
    const positions = processPortfolio(transactions || [], initialRates)
    const symbols = positions.map(p => p.symbol)
    const initialPrices = await getBulkPrices(symbols)

    return (
        <PriceProvider
            initialPrices={initialPrices}
            initialRates={initialRates}
            symbols={symbols}
            apiKey={apiKey}
        >
            <div className="flex flex-col md:flex-row h-screen bg-background overflow-hidden">
                {/* Navigation (Desktop Sidebar + Mobile Header/Menu) */}
                <DashboardNav userEmail={session.user.email} />

                {/* Main Content */}
                <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
                    <div className="flex-1 overflow-y-auto">
                        <div className="p-4 md:p-8 min-h-[calc(100vh-4rem)]">
                            <div className="max-w-7xl mx-auto">
                                {children}
                            </div>
                        </div>
                        <Footer />
                    </div>
                </main>
            </div>
        </PriceProvider>
    )
}
