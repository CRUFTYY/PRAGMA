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
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
        'Accept-Language': 'en-US,en;q=0.9',
        'Cache-Control': 'max-age=0'
    };

    let yfRange = '1d';
    let yfInterval = '5m';

    switch (range) {
        case '1H':
            yfRange = '1d'; // YF min range is 1d, we'll slice client side or just show 1d with 1m interval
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

    // Default formatting for Yahoo requests (US vs Crypto vs AR)
    let fetchSymbol = symbol.toUpperCase()

    try {
        const [chartRes, quoteRes] = await Promise.all([
            fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${fetchSymbol}?interval=${yfInterval}&range=${yfRange}`, { 
                headers: yfHeaders,
                next: { revalidate: 60 } // cache for 60s
            }),
            fetch(`https://query2.finance.yahoo.com/v7/finance/quote?symbols=${fetchSymbol}`, { 
                headers: yfHeaders,
                next: { revalidate: 60 } 
            })
        ]);

        if (!chartRes.ok) {
            throw new Error(`Failed to fetch chart data: ${chartRes.status}`);
        }

        const data = await chartRes.json();
        const result = data.chart?.result?.[0];

        if (!result) throw new Error("No chart result");

        let marketCap: number | undefined = undefined;
        let shortName: string | undefined = undefined;
        let longName: string | undefined = undefined;
        let avgVol: number | undefined = undefined;
        let low52: number | undefined = undefined;
        let high52: number | undefined = undefined;

        if (quoteRes.ok) {
            const quoteData = await quoteRes.json();
            const quote = quoteData.quoteResponse?.result?.[0] || {};
            marketCap = quote.marketCap || undefined;
            shortName = quote.shortName || undefined;
            longName = quote.longName || undefined;
            avgVol = quote.averageDailyVolume3Month || undefined;
            low52 = quote.fiftyTwoWeekLow || undefined;
            high52 = quote.fiftyTwoWeekHigh || undefined;
        }

        const meta = result.meta;
        const timestamps = result.timestamp || [];
        const prices = result.indicators?.quote?.[0]?.close || [];

        // Clean nulls with Interpolation
        const cleanTimestamps: number[] = [];
        const cleanPrices: number[] = [];
        let lastValidPrice: number | null = null;
        
        prices.forEach((p: number | null, i: number) => {
            if (timestamps[i]) {
                const currentPrice = p !== null ? p : lastValidPrice;
                if (currentPrice !== null) {
                    cleanTimestamps.push(timestamps[i] * 1000); // ms
                    cleanPrices.push(currentPrice);
                    if (p !== null) lastValidPrice = p;
                }
            }
        });

        return {
            timestamps: cleanTimestamps,
            prices: cleanPrices,
            meta: {
                symbol: meta.symbol,
                regularMarketPrice: meta.regularMarketPrice || cleanPrices[cleanPrices.length - 1] || 0,
                previousClose: meta.chartPreviousClose || cleanPrices[0] || 0,
                regularMarketVolume: meta.regularMarketVolume || 0,
                currency: meta.currency || 'USD',
                marketCap: marketCap || meta.marketCap || undefined,
                shortName: shortName || meta.shortName || undefined,
                longName: longName || meta.longName || undefined,
                averageDailyVolume3Month: avgVol || undefined,
                fiftyTwoWeekLow: low52 || undefined,
                fiftyTwoWeekHigh: high52 || undefined
            }
        };

    } catch (e: any) {
        console.error("YF fetch error:", e);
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
