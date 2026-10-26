import type { Metadata } from 'next'
import Link from 'next/link'
import { DashboardNav } from '@/components/dashboard/dashboard-nav'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'

export const metadata: Metadata = {
    robots: { index: false, follow: false },
}
import { PriceProvider } from '@/context/price-context'
import { SidebarProvider } from '@/context/sidebar-context'
import { AlertManager } from '@/components/dashboard/alerts/alert-manager'
import Footer from '@/components/footer'

import { fetchExchangeRates } from '@/lib/exchange'
import { getBulkPrices } from '@/lib/prices'

export default async function DashmockLayout({
    children,
}: {
    children: React.ReactNode
}) {
    // Finnhub requires 'BINANCE:XXXUSDT' for accurate crypto pricing.
    const symbols = ['BINANCE:BTCUSDT', 'BINANCE:ETHUSDT', 'BINANCE:SOLUSDT', 'NVDA', 'SPY', 'MSFT', 'AAPL']

    // Fetch real rates and prices
    const initialRates = await fetchExchangeRates()
    const rawPrices = await getBulkPrices(symbols)

    // Map the BINANCE symbols back to standard tickers for the UI
    const initialPrices: Record<string, number> = {
        'BTC': rawPrices['BINANCE:BTCUSDT'] || 95000,
        'ETH': rawPrices['BINANCE:ETHUSDT'] || 3500,
        'SOL': rawPrices['BINANCE:SOLUSDT'] || 180,
        'NVDA': rawPrices['NVDA'] || 140,
        'SPY': rawPrices['SPY'] || 560,
        'MSFT': rawPrices['MSFT'] || 420,
        'AAPL': rawPrices['AAPL'] || 225,
        'USD': 1
    }

    return (
        <SidebarProvider>
        <PriceProvider
            initialPrices={initialPrices}
            initialRates={initialRates}
            symbols={symbols}
            initialPrivacyMode={false}
        >
            <DashboardShell>
                {/* Navigation */}
                <DashboardNav userEmail="investor@pragma.dev" activePortfolioId={null} isPro />

                {/* Main Content */}
                <main className="flex-1 flex flex-col min-w-0">
                    <AlertManager />
                    {/* Aviso de demo: deja claro que los datos son de ejemplo y ofrece el siguiente paso */}
                    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2 text-sm text-zinc-300 bg-emerald-500/10 border-b border-emerald-500/20">
                        <span>Estás viendo una <strong className="text-white">demo con datos de ejemplo</strong>.</span>
                        <Link href="/auth" className="font-semibold text-emerald-400 underline underline-offset-4 hover:text-emerald-300">
                            Crear cuenta gratis
                        </Link>
                    </div>
                    {/* min-h: el footer arranca fuera de pantalla y no salta cuando cargan los widgets (CLS) */}
                    <div className="flex-1 min-h-[100svh] p-4 md:p-8 space-y-8">
                        <div className="max-w-7xl mx-auto">
                            {children}
                        </div>
                    </div>
                    <Footer />
                </main>
            </DashboardShell>
        </PriceProvider>
        </SidebarProvider>
    )
}
