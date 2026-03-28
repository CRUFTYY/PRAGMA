import { AnalyticsHeader } from '@/components/dashboard/analytics/analytics-header'
import { MainChartCard } from '@/components/dashboard/analytics/main-chart-card'
import { PositionNavigator } from '@/components/dashboard/analytics/position-navigator'
import { UnifiedStatsGrid } from '@/components/dashboard/analytics/unified-stats-grid'
import { OperationToolbar } from '@/components/dashboard/analytics/operation-toolbar'
import { TransactionHistory } from '@/components/dashboard/analytics/transaction-history'
import { fetchAssetChartData } from '@/app/dashboard/analytics/actions'
import { processAllPositions, serializePositions, EnrichedTransaction } from '@/lib/finance'
import { createClient } from '@/lib/supabase-server'
import { fetchExchangeRates } from '@/lib/exchange'
import { getLiveQuotes } from '@/lib/market'
import { cookies } from 'next/headers'

export default async function AnalyticsPage(props: { searchParams: Promise<{ symbol?: string }> }) {
    const searchParams = await props.searchParams;
    let symbol = searchParams.symbol;
    
    const supabase = await createClient();
    const cookieStore = await cookies();
    const portfolioId = cookieStore.get('pragma_portfolio_id')?.value;
    
    const { data: userData } = await supabase.auth.getUser();
    const rates = await fetchExchangeRates();
    
    // 1. Fetch ALL transactions for the Terminal
    const { data: allTxs } = await supabase
        .from('transactions')
        .select('*')
        .order('executed_at', { ascending: false });

    // 2. Process positions (filter out FIAT for the navigator)
    const rawPositions = processAllPositions((allTxs as EnrichedTransaction[]) || [], rates);
    const activePositionsRaw = rawPositions.filter(p => p.type !== 'FIAT' && !p.quantity.isZero());
    const serializedPositions = serializePositions(activePositionsRaw);

    // 3. Determine default symbol if none provided
    if (!symbol && serializedPositions.length > 0) {
        const defaultSorted = [...serializedPositions].sort((a, b) => b.totalCost - a.totalCost);
        symbol = defaultSorted[0].symbol;
    }
    symbol = symbol || 'BTC-USD';

    // 4. Get current position and filtered transactions for the selected symbol
    const currentPosition = serializedPositions.find(p => p.symbol === symbol) || undefined;
    const symbolTxs = (allTxs || []).filter((tx: any) => tx.asset_symbol === symbol);
    
    // 5. Batch-fetch live prices for ALL symbols + current
    const symbolsToFetch = serializedPositions.map(p => p.symbol);
    if (!symbolsToFetch.includes(symbol)) symbolsToFetch.push(symbol);
    
    const livePrices = await getLiveQuotes(symbolsToFetch);
    const currentLivePrice = livePrices[symbol] || 0;

    // 6. Build enriched positions for the navigator sidebar
    const navigatorPositions = serializedPositions.map(p => ({
        ...p,
        currentValue: p.quantity * (livePrices[p.symbol] || 0),
        unrealizedPL: (p.quantity * (livePrices[p.symbol] || 0)) - p.totalCost,
        unrealizedPLPercent: p.totalCost > 0 
            ? (((p.quantity * (livePrices[p.symbol] || 0)) - p.totalCost) / p.totalCost) * 100 
            : 0
    })).sort((a, b) => b.currentValue - a.currentValue);

    // 7. Fetch chart data + meta for the selected symbol
    const initialData = await fetchAssetChartData(symbol, '1D');
    const meta = initialData?.meta || {};

    return (
        // Negative margin to break out of the dashboard layout's padding and max-width
        <div className="-m-4 md:-m-[var(--space-8)] flex h-[calc(100vh-64px)] overflow-hidden bg-[#050505]">
            {/* LEFT SIDEBAR: Position Navigator */}
            <aside className="w-72 xl:w-80 h-full hidden lg:flex flex-col border-r border-white/[0.04] bg-[#0A0A0B] flex-shrink-0">
                <PositionNavigator positions={navigatorPositions} currentSymbol={symbol} />
            </aside>

            {/* MAIN CONTENT */}
            <main className="flex-1 h-full overflow-y-auto custom-scrollbar relative">
                <div className="max-w-6xl mx-auto px-5 lg:px-8 py-6 lg:py-8 pb-32">
                    {/* DIGITAL HEADER */}
                    <AnalyticsHeader 
                        symbol={symbol} 
                        meta={meta} 
                        assetType={currentPosition?.type}
                    />

                    {/* INTELLIGENCE GRID */}
                    <UnifiedStatsGrid 
                        position={currentPosition} 
                        livePrice={currentLivePrice} 
                        meta={meta}
                    />

                    {/* CHART + HISTORY */}
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 mb-8">
                        <div className="xl:col-span-2">
                            <MainChartCard symbol={symbol} initialData={initialData} />
                        </div>
                        <div className="xl:col-span-1">
                            <TransactionHistory transactions={symbolTxs} />
                        </div>
                    </div>

                    {/* OPERATION TOOLBAR */}
                    <OperationToolbar 
                        symbol={symbol} 
                        position={currentPosition} 
                        portfolioId={portfolioId} 
                    />
                </div>
            </main>
        </div>
    );
}
