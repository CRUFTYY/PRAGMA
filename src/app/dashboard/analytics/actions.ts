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
    };
    error?: string;
}

export async function fetchAssetChartData(symbol: string, range: TimeRange): Promise<ChartDataResponse> {
    const yfHeaders = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json'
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
        const response = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${fetchSymbol}?interval=${yfInterval}&range=${yfRange}`, { 
            headers: yfHeaders,
            next: { revalidate: 60 } // cache for 60s
        });

        if (!response.ok) {
            throw new Error(`Failed to fetch chart data: ${response.status}`);
        }

        const data = await response.json();
        const result = data.chart?.result?.[0];

        if (!result) throw new Error("No chart result");

        const meta = result.meta;
        const timestamps = result.timestamp || [];
        const prices = result.indicators?.quote?.[0]?.close || [];

        // Clean nulls
        const cleanTimestamps: number[] = [];
        const cleanPrices: number[] = [];
        
        prices.forEach((p: number | null, i: number) => {
            if (p !== null && timestamps[i]) {
                cleanTimestamps.push(timestamps[i] * 1000); // ms
                cleanPrices.push(p);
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
                currency: meta.currency || 'USD'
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
