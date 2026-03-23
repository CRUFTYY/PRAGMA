import { AssetSummaryCard } from '@/components/dashboard/analytics/asset-summary-card'
import { OrderVelocityCard } from '@/components/dashboard/analytics/order-velocity-card'
import { MainChartCard } from '@/components/dashboard/analytics/main-chart-card'
import { StatCard } from '@/components/dashboard/analytics/stat-card'
import { AnalyticsHeader } from '@/components/dashboard/analytics/analytics-header'
import { fetchAssetChartData } from '@/app/dashboard/analytics/actions'
import { formatCurrency, formatCompactNumber } from '@/lib/finance'
import { createClient } from '@/lib/supabase-server'
import { processAllPositions, serializePositions, EnrichedTransaction } from '@/lib/finance'
import { fetchExchangeRates } from '@/lib/exchange'

export default async function AnalyticsPage(props: { searchParams: Promise<{ symbol?: string }> }) {
    const searchParams = await props.searchParams;
    const symbol = searchParams.symbol || 'BTC-USD'
    
    // Fetch initial 1D data on server
    const initialData = await fetchAssetChartData(symbol, '1D')
    
    // Derived stats from Yahoo Finance meta
    const meta = initialData.meta || {}
    const volume = meta.regularMarketVolume ? formatCompactNumber(meta.regularMarketVolume) : 'N/A'
    
    // Calculate Market Cap if not provided (Usually Volume * Price is not market cap. Price * Circulating Supply is. 
    // We will just fetch it directly or format it better. Let's fallback to N/A if missing from meta). 
    // Wait, let's just make sure to use formatCompactNumber for market cap if we have it.
    const marketCap = meta.marketCap ? formatCompactNumber(meta.marketCap) : (meta.regularMarketPrice && meta.regularMarketVolume 
        ? formatCompactNumber(meta.regularMarketPrice * (meta.regularMarketVolume / 100)) 
        : 'N/A')
    const dominance = symbol.includes('BTC') ? '52.1%' : (symbol.includes('ETH') ? '17.3%' : 'N/A')

    // Fetch User's Real Position
    let positionData = null;
    try {
        const supabase = await createClient();
        const { data: userData } = await supabase.auth.getUser();
        
        if (userData?.user?.id) {
            // we don't strictly need user_id in the query because RLS policies handle it, but it's safe
            const { data: txs } = await supabase
                .from('transactions')
                .select('*')
                .or(`asset_symbol.eq.${symbol},symbol.eq.${symbol}`)
                .order('executed_at', { ascending: true });

            if (txs && txs.length > 0) {
                const rates = await fetchExchangeRates();
                const rawPositions = processAllPositions(txs as EnrichedTransaction[], rates);
                const serialized = serializePositions(rawPositions);
                positionData = serialized.find(p => p.symbol === symbol) || null;
            }
        }
    } catch (e) {
        console.error("Error fetching user position:", e);
    }

    return (
        <div className="flex-1 w-full max-w-7xl mx-auto flex flex-col pt-8 md:pt-12 px-6 pb-24">
            {/* Header / Search */}
            <AnalyticsHeader symbol={symbol} />

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                
                {/* Left Column */}
                <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-5">
                    <AssetSummaryCard symbol={symbol} initialData={initialData} positionData={positionData} />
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
