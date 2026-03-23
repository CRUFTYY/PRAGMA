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

export async function fetchAssetChartData(symbol: string, range: TimeRange): Promise<ChartDataResponse> {
    const yfHeaders = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept': '*/*',
        'Referer': 'https://finance.yahoo.com/',
        'Origin': 'https://finance.yahoo.com'
    };

    let yfRange = '1d';
    let yfInterval = '5m';

    switch (range) {
        case '1H':
            yfRange = '1d';
            yfInterval = '1m';
            break;
        case '1D':
            yfRange = '1d';
            yfInterval = '5m';
            break;
        case '1W':
            yfRange = '5d';
            yfInterval = '15m';
            break;
        case '1M':
            yfRange = '1mo';
            yfInterval = '1d';
            break;
        case 'ALL':
            yfRange = 'max';
            yfInterval = '1mo';
            break;
    }

    const fetchSymbol = symbol.toUpperCase()

    try {
        // Fetch chart and quote in parallel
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
            // Fallback for quote if query2 is down
            const fallbackQuoteRes = await fetch(`https://query1.finance.yahoo.com/v7/finance/quote?symbols=${fetchSymbol}`, { headers: yfHeaders });
            if (fallbackQuoteRes.ok) quoteData = await fallbackQuoteRes.json();
        }

        const quote = quoteData?.quoteResponse?.result?.[0] || {};
        const meta = result.meta;
        const timestamps = result.timestamp || [];
        const prices = result.indicators?.quote?.[0]?.close || [];

        // Clean data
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

        // Use quote data primarily, then fallback to chart meta
        return {
            timestamps: cleanTimestamps,
            prices: cleanPrices,
            meta: {
                symbol: meta.symbol,
                regularMarketPrice: quote.regularMarketPrice || meta.regularMarketPrice || cleanPrices[cleanPrices.length - 1] || 0,
                previousClose: quote.regularMarketPreviousClose || meta.chartPreviousClose || cleanPrices[0] || 0,
                regularMarketVolume: quote.regularMarketVolume || meta.regularMarketVolume || 0,
                currency: meta.currency || 'USD',
                marketCap: quote.marketCap || undefined,
                shortName: quote.shortName || meta.shortName || undefined,
                longName: quote.longName || undefined,
                averageDailyVolume3Month: quote.averageDailyVolume3Month || undefined,
                fiftyTwoWeekLow: quote.fiftyTwoWeekLow || undefined,
                fiftyTwoWeekHigh: quote.fiftyTwoWeekHigh || undefined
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
