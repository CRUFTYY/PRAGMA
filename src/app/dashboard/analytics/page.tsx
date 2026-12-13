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
import { EmptyState } from '@/components/shared/empty-state'
import { LineChart } from 'lucide-react'

export default async function AnalyticsPage(props: { searchParams: Promise<{ symbol?: string }> }) {
    const searchParams = await props.searchParams;
    let symbol = searchParams.symbol;

    const supabase = await createClient();
    const cookieStore = await cookies();
    const portfolioId = cookieStore.get('pragma_portfolio_id')?.value;

    const { data: userData } = await supabase.auth.getUser();

    // Paralelizar todas las fetches independientes del usuario en una sola ronda
    const [ratesResult, portfoliosResult, txsResult] = await Promise.allSettled([
        fetchExchangeRates(),  // cache globalThis → hit inmediato en casi todos los casos
        supabase.from('portfolios').select('id, name').eq('user_id', userData.user?.id || ''),
        supabase.from('transactions').select('*').order('executed_at', { ascending: false }),
    ])

    const rates = ratesResult.status === 'fulfilled' ? ratesResult.value : {}
    const userPortfolios = portfoliosResult.status === 'fulfilled' ? portfoliosResult.value.data : []
    const allTxs = txsResult.status === 'fulfilled' ? txsResult.value.data : []

    // 0. Resolve Working Portfolio
    const firstPortfolioId = userPortfolios && userPortfolios.length > 0 ? userPortfolios[0].id : undefined;
    const workingPortfolioId = (portfolioId && portfolioId !== 'global' && portfolioId) ? portfolioId : (firstPortfolioId || 'global');

    // 1. Process positions (filter out FIAT for the navigator)
    const rawPositions = processAllPositions((allTxs as EnrichedTransaction[]) || [], rates);
    const activePositionsRaw = rawPositions.filter(p => p.type !== 'FIAT' && !p.quantity.isZero());
    const serializedPositions = serializePositions(activePositionsRaw);

    // 2. Determine default symbol if none provided
    if (!symbol && serializedPositions.length > 0) {
        const defaultSorted = [...serializedPositions].sort((a, b) => b.totalCost - a.totalCost);
        symbol = defaultSorted[0].symbol;
    }
    symbol = symbol || 'BTC-USD';

    // 3. Get current position and filtered transactions for the selected symbol
    const currentPosition = serializedPositions.find(p => p.symbol === symbol) || undefined;
    const symbolTxs = (allTxs || []).filter((tx: any) => tx.asset_symbol === symbol);

    // 4. Batch-fetch live prices y chart data EN PARALELO — son independientes entre sí
    const symbolsToFetch = serializedPositions.map(p => p.symbol);
    if (!symbolsToFetch.includes(symbol)) symbolsToFetch.push(symbol);

    const [livePrices, initialData] = await Promise.all([
        getLiveQuotes(symbolsToFetch),
        fetchAssetChartData(symbol, '1D'),
    ])

    const currentLivePrice = livePrices[symbol]?.price || 0;
    const meta = initialData?.meta || {};
    
    // Use chart API price as fallback when batch quote fails
    const effectiveLivePrice = currentLivePrice > 0 ? currentLivePrice : (meta.regularMarketPrice || 0);

    // 7. Build enriched positions for the navigator sidebar
    const navigatorPositions = serializedPositions.map(p => {
        const isCurrentAsset = p.symbol === symbol;
        const marketData = livePrices[p.symbol];
        const rawBatchPrice = marketData?.price || 0;
        const price = (rawBatchPrice > 0) ? rawBatchPrice : (isCurrentAsset ? effectiveLivePrice : 0);

        const isShort   = p.isShort === true;
        const leverage  = (p.leverage && p.leverage > 1) ? p.leverage : 1;
        const absQty    = Math.abs(p.quantity);
        const absCost   = Math.abs(p.totalCost);
        const margin    = leverage > 1 ? absCost / leverage : absCost;

        let pnl: number;
        let displayValue: number;

        if (isShort) {
            // Short: profit when price falls (openNocional > currentNocional)
            const openNocional    = absCost;
            const currentNocional = absQty * price;
            pnl = price > 0 ? openNocional - currentNocional : 0;
            displayValue = price > 0
                ? (leverage > 1 ? Math.max(margin + pnl, 0) : currentNocional)
                : absCost;
        } else {
            // Long
            pnl = price > 0 ? p.quantity * price - p.totalCost : 0;
            displayValue = price > 0
                ? (leverage > 1 ? Math.max(margin + pnl, 0) : p.quantity * price)
                : (leverage > 1 ? margin : p.totalCost);
        }

        const pnlPct = price > 0 && margin > 0 ? (pnl / margin) * 100 : 0;

        return {
            ...p,
            shortName: marketData?.shortName,
            currentValue: displayValue,
            unrealizedPL: pnl,
            unrealizedPLPercent: pnlPct
        };
    }).sort((a, b) => Math.abs(b.currentValue) - Math.abs(a.currentValue));


    return (
        // Negative margin matching Obsidian DashboardLayout padding (px-4 sm:px-6 lg:px-8 py-5 sm:py-7)
        <div className="-mx-4 sm:-mx-6 lg:-mx-8 -my-5 sm:-my-7 flex h-[calc(100vh-3.5rem)] overflow-hidden bg-[var(--pv2-bg)]">
            {/* LEFT SIDEBAR: Position Navigator */}
            <aside className="w-72 xl:w-80 h-full hidden lg:flex flex-col border-r border-[var(--pv2-line)] bg-[#0b0e0d] flex-shrink-0">
                <PositionNavigator positions={navigatorPositions} currentSymbol={symbol} />
            </aside>

            {/* MAIN CONTENT — flex column so toolbar can be sticky at bottom */}
            <main className="flex-1 h-full flex flex-col overflow-hidden relative">
                {/* Scrollable content area */}
                <div className="flex-1 overflow-y-auto">
                    <div className="max-w-6xl mx-auto px-5 lg:px-8 py-6 lg:py-8">
                        {/* DIGITAL HEADER */}
                        <AnalyticsHeader 
                            symbol={symbol} 
                            meta={meta} 
                            assetType={currentPosition?.type}
                        />

                        {serializedPositions.length === 0 && !searchParams.symbol ? (
                            <EmptyState
                                icon={LineChart}
                                title="Sin Datos Analíticos"
                                description="No hay activos en tu portafolio para analizar. Busca un símbolo en la terminal o registra una transacción."
                                actionLabel="Registrar Operación"
                                actionHref="/dashboard/transactions"
                                className="mt-8"
                            />
                        ) : (
                            <>
                                {/* INTELLIGENCE GRID */}
                                <UnifiedStatsGrid 
                                    position={currentPosition} 
                                    livePrice={effectiveLivePrice} 
                                    meta={meta}
                                />

                                {/* CHART + HISTORY */}
                                <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 mt-8">
                                    <div className="xl:col-span-2">
                                        <MainChartCard 
                                            symbol={symbol} 
                                            initialData={initialData} 
                                            averageCost={currentPosition?.averageCost} 
                                        />
                                    </div>
                                    <div className="xl:col-span-1">
                                        <TransactionHistory transactions={symbolTxs} />
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {/* STICKY OPERATION TOOLBAR — always visible */}
                <div className="flex-shrink-0 border-t border-[var(--pv2-line)] bg-[#0b0e0d]/95 backdrop-blur-md px-5 lg:px-8">
                    <div className="max-w-6xl mx-auto">
                        <OperationToolbar 
                            symbol={symbol} 
                            position={currentPosition} 
                            portfolioId={workingPortfolioId} 
                        />
                    </div>
                </div>
            </main>
        </div>
    );
}
