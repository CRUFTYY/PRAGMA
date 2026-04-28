'use server'

import { sanitizeSymbolForYahoo } from '@/lib/market'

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


/** Fetches Finnhub price as fallback for stocks when Yahoo returns $0. */
async function getFinnhubPriceFallback(symbol: string): Promise<number> {
    const apiKey = process.env.FINNHUB_API_KEY;
    if (!apiKey) return 0;
    // Only for plain stock tickers (no colon, no .BA suffix)
    if (symbol.includes(':') || symbol.includes('.')) return 0;
    try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 4000);
        const res = await fetch(
            `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${apiKey}`,
            { signal: ctrl.signal, next: { revalidate: 60 } }
        );
        clearTimeout(t);
        if (!res.ok) return 0;
        const data = await res.json();
        return typeof data.c === 'number' && data.c > 0 ? data.c : 0;
    } catch {
        return 0;
    }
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
        const timestamps: number[] = result.timestamp || [];
        const rawPrices: (number | null)[] = result.indicators?.quote?.[0]?.close || [];

        // Clean data loop — forward-fill nulls with last valid price
        const cleanTimestamps: number[] = [];
        const cleanPrices: number[] = [];
        let lastValidPrice: number | null = null;
        
        rawPrices.forEach((p: number | null, i: number) => {
            if (timestamps[i]) {
                const currentPrice = p !== null ? p : lastValidPrice;
                if (currentPrice !== null) {
                    cleanTimestamps.push(timestamps[i] * 1000);
                    cleanPrices.push(currentPrice);
                    if (p !== null) lastValidPrice = p;
                }
            }
        });

        let currentPrice: number =
            (typeof quote.regularMarketPrice === 'number' && quote.regularMarketPrice > 0)
                ? quote.regularMarketPrice
                : (typeof meta.regularMarketPrice === 'number' && meta.regularMarketPrice > 0)
                    ? meta.regularMarketPrice
                    : (cleanPrices.length > 0 ? cleanPrices[cleanPrices.length - 1] : 0);

        // Finnhub fallback: if Yahoo returns $0 for a plain stock ticker, fetch from Finnhub
        if (currentPrice === 0) {
            const finnhubPrice = await getFinnhubPriceFallback(symbol);
            if (finnhubPrice > 0) currentPrice = finnhubPrice;
        }

        // Exhaustive Market Cap extraction:
        // 1. Direct marketCap (Stocks/Common)
        // 2. marketStateCap (Secondary field)
        // 3. Calculation: circulatingSupply * price (Common for Crypto on Yahoo)
        let resolvedMarketCap: number | undefined =
            quote.marketCap ||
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
        // Last-resort Finnhub fallback: return empty chart but with a live price
        const fallbackPrice = await getFinnhubPriceFallback(symbol).catch(() => 0);
        return {
            timestamps: [],
            prices: [],
            meta: {
                symbol,
                regularMarketPrice: fallbackPrice,
                previousClose: 0,
                regularMarketVolume: 0,
                currency: 'USD'
            },
            error: e.message
        };
    }
}
