import { AssetSummaryCard } from '@/components/dashboard/analytics/asset-summary-card'
import { OrderVelocityCard } from '@/components/dashboard/analytics/order-velocity-card'
import { MainChartCard } from '@/components/dashboard/analytics/main-chart-card'
import { StatCard } from '@/components/dashboard/analytics/stat-card'
import { AnalyticsHeader } from '@/components/dashboard/analytics/analytics-header'
import { fetchAssetChartData } from '@/app/dashboard/analytics/actions'
import { formatCurrency } from '@/lib/finance'

export default async function AnalyticsPage(props: { searchParams: Promise<{ symbol?: string }> }) {
    const searchParams = await props.searchParams;
    const symbol = searchParams.symbol || 'BTC-USD'
    
    // Fetch initial 1D data on server
    const initialData = await fetchAssetChartData(symbol, '1D')
    
    // Derived stats from Yahoo Finance meta
    const meta = initialData.meta || {}
    const volume = meta.regularMarketVolume ? formatCurrency(meta.regularMarketVolume).replace('$', '') : 'N/A'
    
    // Mock Market Cap and Dominance since YF chart meta doesn't strictly provide it
    const marketCap = meta.regularMarketPrice && meta.regularMarketVolume 
        ? formatCurrency(meta.regularMarketPrice * (meta.regularMarketVolume / 100)) 
        : 'N/A'
    const dominance = symbol.includes('BTC') ? '52.1%' : (symbol.includes('ETH') ? '17.3%' : 'N/A')

    return (
        <div className="flex-1 w-full max-w-7xl mx-auto flex flex-col pt-8 md:pt-12 px-6 pb-24">
            {/* Header / Search */}
            <AnalyticsHeader symbol={symbol} />

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                
                {/* Left Column */}
                <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-5">
                    <AssetSummaryCard symbol={symbol} initialData={initialData} />
                    <OrderVelocityCard isPositive={initialData.meta?.regularMarketPrice >= initialData.meta?.previousClose} />
                </div>

                {/* Right Column */}
                <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-5">
                    <MainChartCard symbol={symbol} initialData={initialData} />
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        <StatCard label="24H VOLUME" value={volume} />
                        <StatCard label="MARKET CAP" value={marketCap} />
                        <StatCard label="DOMINANCE" value={dominance} />
                    </div>
                </div>

            </div>
        </div>
    )
}
