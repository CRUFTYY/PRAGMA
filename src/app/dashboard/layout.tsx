import { createClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import { DashboardNav } from '@/components/dashboard/dashboard-nav'
import { PriceProvider } from '@/context/price-context'
import { fetchExchangeRates } from '@/lib/exchange'
import { processPortfolio } from '@/lib/finance'
import { getBulkPrices } from '@/lib/prices'

import { AlertManager } from '@/components/dashboard/alerts/alert-manager'
import { OnboardingTour } from '@/components/dashboard/onboarding-tour'
import Footer from '@/components/footer'

import { cookies } from 'next/headers'

export const metadata = {
    robots: {
        index: false,
        follow: false,
    },
}

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = await createClient()
    const cookieStore = await cookies()
    const activePortfolioId = cookieStore.get('pragma_portfolio_id')?.value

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

    // Fetch user profile for settings
    const { data: profile } = await supabase
        .from('profiles')
        .select('privacy_mode')
        .eq('id', session.user.id)
        .single()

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
            initialPrivacyMode={profile?.privacy_mode || false}
        >
            <div
                className="min-h-screen bg-background"
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'var(--sidebar-width) minmax(0, 1fr)',
                    gridTemplateRows: '1fr auto',
                }}
            >
                {/* Navigation (Desktop Sidebar + Mobile Header/Menu) */}
                <DashboardNav userEmail={session.user.email} activePortfolioId={activePortfolioId} />

                {/* Main Content */}
                <main className="flex flex-col min-w-0 col-start-1 col-end-3 md:col-start-2 md:col-end-3 row-start-1 row-end-3">
                    <OnboardingTour />
                    <AlertManager />
                    <div id="tour-welcome" className="flex-1 p-4 md:p-[var(--space-8)] space-y-[var(--space-8)]">
                        <div className="max-w-[var(--content-max-width)] mx-auto">
                            {children}
                        </div>
                    </div>
                    <Footer />
                </main>
            </div>
        </PriceProvider>
    )
}
