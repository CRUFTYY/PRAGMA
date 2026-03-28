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
import { getLiveQuotes } from '@/lib/market'

export default async function AnalyticsPage(props: { searchParams: Promise<{ symbol?: string }> }) {
    const searchParams = await props.searchParams;
    let symbol = searchParams.symbol;
    
    // Fetch user and exchange rates once
    const supabase = await createClient();
    const { data: userData } = await supabase.auth.getUser();
    const rates = await fetchExchangeRates();
    
    let positionData = null;

    // 1. Determine default symbol if none provided
    if (!symbol && userData?.user?.id) {
        const { data: allTxs } = await supabase
            .from('transactions')
            .select('*')
            .order('executed_at', { ascending: true });

        if (allTxs && allTxs.length > 0) {
            const rawPositions = processAllPositions(allTxs as EnrichedTransaction[], rates);
            const serialized = serializePositions(rawPositions);
            
            // Filter out FIAT/Liquidity before fetching prices for sorting
            const LIQUID_SYMBOLS = ['CASH', 'USD', 'USDT', 'USDC', 'DAI', 'BUSD', 'UST', 'ARS'];
            const nonLiquid = serialized.filter(p => p.type !== 'FIAT' && !LIQUID_SYMBOLS.includes(p.symbol));
            
            // --- LIVE PRICE SORTING ---
            // Extract symbols and fetch their current market prices in batch (Yahoo API)
            const uniqueSymbols = nonLiquid.map(p => p.symbol);
            const prices = await getLiveQuotes(uniqueSymbols);
            
            // Add currentValue based on these live prices
            const enriched = nonLiquid.map(p => {
                const livePrice = prices[p.symbol] || 0;
                return {
                    ...p,
                    livePrice,
                    // Use live market price if available, otherwise fallback to cost basis for relative sorting
                    currentValue: livePrice > 0 ? (p.quantity * livePrice) : (p.totalCost || 0)
                };
            });

            // Sort by the newly calculated real market value
            const sorted = enriched.sort((a, b) => b.currentValue - a.currentValue);
            
            if (sorted.length > 0) {
                symbol = sorted[0].symbol;
                // Important: retrieve the original raw data for the winner from the 'serialized' array.
                // This ensures we have the same fields (currentValue: 0) as a manual search,
                // allowing AssetSummaryCard to calculate P&L correctly from specialized chart data.
                positionData = serialized.find(p => p.symbol === symbol) || null;
            } else if (serialized.length > 0) {
                // Fallback to total cost if prices failed or no non-liquid assets
                const backupSorted = [...serialized].sort((a, b) => (b.currentValue || b.totalCost || 0) - (a.currentValue || a.totalCost || 0));
                symbol = backupSorted[0].symbol;
                positionData = backupSorted[0];
            }
        }
    }

    // Final fallback
    symbol = symbol || 'BTC-USD'

    // 2. If we already have positionData, skip re-fetching txs for this symbol. 
    // Otherwise, if a symbol was provided, fetch its specific txs.
    if (!positionData && userData?.user?.id) {
        const { data: txs } = await supabase
            .from('transactions')
            .select('*')
            .eq('asset_symbol', symbol)
            .order('executed_at', { ascending: true });

        if (txs && txs.length > 0) {
            const rawPositions = processAllPositions(txs as EnrichedTransaction[], rates);
            const serialized = serializePositions(rawPositions);
            positionData = serialized.find(p => p.symbol === symbol) || null;
        }
    }
    
    // Fetch initial 1D data for the final symbol
    const initialData = await fetchAssetChartData(symbol, '1D')
    
    const meta = initialData.meta || {}
    const volume = meta.regularMarketVolume ? formatCompactNumber(meta.regularMarketVolume) : 'N/A'
    const marketCap = meta.marketCap ? formatCompactNumber(meta.marketCap) : 'N/A'
    
    const showDominance = symbol.includes('BTC') || symbol.includes('ETH')
    const dominance = symbol.includes('BTC') ? '52.1%' : (symbol.includes('ETH') ? '17.3%' : 'N/A')

    return (
        <div className="flex-1 w-full max-w-7xl mx-auto flex flex-col pt-8 md:pt-12 px-6 pb-24">
            <AnalyticsHeader symbol={symbol} />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-5">
                    <AssetSummaryCard symbol={symbol} initialData={initialData} positionData={positionData} />
                    <OrderVelocityCard 
                        volume={meta.regularMarketVolume} 
                        avgVolume={meta.averageDailyVolume3Month} 
                    />
                </div>

                <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-5">
                    <MainChartCard symbol={symbol} initialData={initialData} />
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        <StatCard label="24H VOLUME" value={volume} />
                        <StatCard label="MARKET CAP" value={marketCap} />
                        {showDominance ? (
                            <StatCard label="DOMINANCE" value={dominance} />
                        ) : (
                            <StatCard 
                                label="52W RANGE" 
                                value={meta.fiftyTwoWeekLow ? `${formatCurrency(meta.fiftyTwoWeekLow)} - ${formatCurrency(meta.fiftyTwoWeekHigh || 0)}` : 'N/A'} 
                            />
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
