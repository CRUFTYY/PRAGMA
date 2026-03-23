'use server'

export type TimeRange = '1H' | '1D' | '1W' | '1M' | 'ALL'

interface ChartDataResponse {
    timestamps: number[];
    prices: number[];
    meta: {
        symbol: string;
        regularMarketPrice: number;
        previousClose: number;
        regularMarketVolume: number;
        currency: string;
        marketCap?: number;
        shortName?: string;
        longName?: string;
        averageDailyVolume3Month?: number;
        fiftyTwoWeekLow?: number;
        fiftyTwoWeekHigh?: number;
    };
    error?: string;
}

/**
 * Sanitizes symbols for Yahoo Finance.
 */
function sanitizeSymbolForYahoo(symbol: string): string {
    let s = symbol.toUpperCase();
    if (s.startsWith('BINANCE:')) s = s.replace('BINANCE:', '');
    if (s.endsWith('USDT')) s = s.replace('USDT', '-USD');
    else if (s.endsWith('USDC')) s = s.replace('USDC', '-USD');
    
    // Explicit crypto list for -USD suffix
    const commonCryptos = ['BTC', 'ETH', 'SOL', 'BNB', 'XRP', 'ADA', 'DOGE', 'AVAX', 'DOT', 'MATIC'];
    if (commonCryptos.includes(s)) s = `${s}-USD`;
    
    return s;
}

export async function fetchAssetChartData(symbol: string, range: TimeRange): Promise<ChartDataResponse> {
    const yfHeaders = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
        'Accept': '*/*',
        'Referer': 'https://finance.yahoo.com/',
        'Origin': 'https://finance.yahoo.com'
    };

    let yfRange = '1d';
    let yfInterval = '5m';

    switch (range) {
        case '1H': yfRange = '1d'; yfInterval = '1m'; break;
        case '1D': yfRange = '1d'; yfInterval = '5m'; break;
        case '1W': yfRange = '5d'; yfInterval = '15m'; break;
        case '1M': yfRange = '1mo'; yfInterval = '1d'; break;
        case 'ALL': yfRange = 'max'; yfInterval = '1mo'; break;
    }

    const fetchSymbol = sanitizeSymbolForYahoo(symbol);

    try {
        // Parallel fetch for Chart and Quote
        // Using query2 for quote as it sometimes includes more technical fields for certain markets
        const [chartRes, quoteRes] = await Promise.all([
            fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${fetchSymbol}?interval=${yfInterval}&range=${yfRange}`, { 
                headers: yfHeaders,
                next: { revalidate: 60 } 
            }),
            fetch(`https://query2.finance.yahoo.com/v7/finance/quote?symbols=${fetchSymbol}`, { 
                headers: yfHeaders,
                next: { revalidate: 60 } 
            })
        ]);

        if (!chartRes.ok) throw new Error(`Chart fetch failed: ${chartRes.status}`);

        const chartData = await chartRes.json();
        const result = chartData.chart?.result?.[0];
        if (!result) throw new Error("No chart result");

        let quoteData: any = null;
        if (quoteRes.ok) {
            quoteData = await quoteRes.json();
        } else {
            // Internal fallback to query1 for quote if query2 is throttled or down
            const fallbackQuoteRes = await fetch(`https://query1.finance.yahoo.com/v7/finance/quote?symbols=${fetchSymbol}`, { headers: yfHeaders });
            if (fallbackQuoteRes.ok) quoteData = await fallbackQuoteRes.json();
        }

        const quote = quoteData?.quoteResponse?.result?.[0] || {};
        const meta = result.meta || {};
        const timestamps = result.timestamp || [];
        const prices = result.indicators?.quote?.[0]?.close || [];

        // Clean data loop
        const cleanTimestamps: number[] = [];
        const cleanPrices: number[] = [];
        let lastValidPrice: number | null = null;
        
        prices.forEach((p: number | null, i: number) => {
            if (timestamps[i]) {
                const currentPrice = p !== null ? p : lastValidPrice;
                if (currentPrice !== null) {
                    cleanTimestamps.push(timestamps[i] * 1000);
                    cleanPrices.push(currentPrice);
                    if (p !== null) lastValidPrice = p;
                }
            }
        });

        const currentPrice = quote.regularMarketPrice || meta.regularMarketPrice || cleanPrices[cleanPrices.length - 1] || 0;

        // Exhaustive Market Cap extraction:
        // 1. Direct marketCap (Stocks/Common)
        // 2. marketStateCap (Secondary field)
        // 3. Calculation: circulatingSupply * price (Common for Crypto on Yahoo)
        let resolvedMarketCap = quote.marketCap || 
                               quote.marketStateCap || 
                               (quote.circulatingSupply ? quote.circulatingSupply * currentPrice : undefined);

        // Fallback to meta from chart result IF available in rare cases
        if (!resolvedMarketCap && meta.marketCap) resolvedMarketCap = meta.marketCap;

        return {
            timestamps: cleanTimestamps,
            prices: cleanPrices,
            meta: {
                symbol: meta.symbol || fetchSymbol,
                regularMarketPrice: currentPrice,
                previousClose: quote.regularMarketPreviousClose || meta.chartPreviousClose || cleanPrices[0] || 0,
                regularMarketVolume: quote.regularMarketVolume || meta.regularMarketVolume || 0,
                currency: meta.currency || quote.currency || 'USD',
                marketCap: resolvedMarketCap,
                shortName: quote.shortName || meta.shortName || undefined,
                longName: quote.longName || undefined,
                averageDailyVolume3Month: quote.averageDailyVolume3Month || undefined,
                fiftyTwoWeekLow: quote.fiftyTwoWeekLow || meta.fiftyTwoWeekLow || undefined,
                fiftyTwoWeekHigh: quote.fiftyTwoWeekHigh || meta.fiftyTwoWeekHigh || undefined
            }
        };

    } catch (e: any) {
        console.error("fetchAssetChartData error:", e);
        return {
            timestamps: [],
            prices: [],
            meta: {
                symbol,
                regularMarketPrice: 0,
                previousClose: 0,
                regularMarketVolume: 0,
                currency: 'USD'
            },
            error: e.message
        };
    }
}
