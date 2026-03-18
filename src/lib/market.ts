export type MarketAsset = {
    symbol: string;
    name: string;
    type: 'STOCK' | 'CRYPTO' | 'BOND';
    exchange?: string;
}

// Cache for crypto symbols
let globalCryptoCache: MarketAsset[] | null = null;
let lastCacheUpdate = 0;
const CACHE_DURATION = 1000 * 60 * 60; // 1 hour

import { ARGENTINE_SOVEREIGN_BONDS, getBondBySymbol } from './bonds';


async function getCryptoSymbols(apiKey: string): Promise<MarketAsset[]> {
    // Return cache if valid
    if (globalCryptoCache && (Date.now() - lastCacheUpdate < CACHE_DURATION)) {
        return globalCryptoCache;
    }

    try {
        console.log("Fetching full crypto list from Finnhub (Binance)...");
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000); // 8s timeout for large list

        const res = await fetch(`https://finnhub.io/api/v1/crypto/symbol?exchange=binance&token=${apiKey}`, { signal: controller.signal });
        clearTimeout(timeoutId);

        if (!res.ok) throw new Error("Failed to fetch crypto symbols");

        const data = await res.json();
        if (!Array.isArray(data)) return [];

        // Map and filter for useful pairs (e.g., primarily USDT pairs for standardized pricing)
        // We include all, but prioritization in search is key.
        const assets: MarketAsset[] = data.map((item: any) => ({
            symbol: item.symbol, // e.g. BINANCE:BTCUSDT
            name: item.description, // e.g. Binance BTC/USDT
            type: 'CRYPTO' as const,
            exchange: 'Binance'
        }));

        globalCryptoCache = assets;
        lastCacheUpdate = Date.now();
        return assets;
    } catch (error) {
        console.error("Error fetching crypto symbols:", error);
        return globalCryptoCache || []; // Return stale cache if available, else empty
    }
}

export async function searchAssets(query: string, typeFilter?: 'STOCK' | 'CRYPTO' | 'BOND'): Promise<MarketAsset[]> {
    if (!query || query.length < 1) return [];

    const apiKey = process.env.FINNHUB_API_KEY;
    if (!apiKey) {
        // Mock fallback...
        return [];
    }

    // 1. Advanced Crypto Search (Cached Full List)
    if (typeFilter === 'CRYPTO') {
        const allCryptos = await getCryptoSymbols(apiKey);
        const lowerQuery = query.toLowerCase();

        return allCryptos
            .filter(c => {
                // Remove 'BINANCE:' and 'USDT' for cleaner matching
                const cleanSymbol = c.symbol.replace('BINANCE:', '').replace('USDT', '').toLowerCase();
                const cleanName = c.name.toLowerCase();

                // Exact match priority (starts with)
                return cleanSymbol.includes(lowerQuery) || cleanName.includes(lowerQuery);
            })
            // Sort by relevance: shortest symbol match first (e.g. "BTC" should come before "BTCUP")
            .sort((a, b) => {
                const aSym = a.symbol.replace('BINANCE:', '').replace('USDT', '');
                const bSym = b.symbol.replace('BINANCE:', '').replace('USDT', '');

                // Exact matches to top
                if (aSym === query.toUpperCase()) return -1;
                if (bSym === query.toUpperCase()) return 1;

                return aSym.length - bSym.length;
            })
            .slice(0, 50); // increased limit for crypto exploration
    }

    // 2. Bond Hybrid Search via Yahoo Finance (Search + Dynamic .BA Check)
    // Completely un-hardcoded. Uses Yahoo for US bonds and dynamically checks for Argentine counterparts.
    if (typeFilter === 'BOND') {
        const queryUpper = query.toUpperCase();
        const results: MarketAsset[] = [];
        const yfHeaders = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'application/json'
        };

        // 0. Internal Metadata Search (Highest Priority)
        const matchedBonds = ARGENTINE_SOVEREIGN_BONDS.filter(b => 
            b.symbol.includes(queryUpper) || b.name.toUpperCase().includes(queryUpper)
        ).map(b => ({
            symbol: b.symbol + (b.currency === 'USD' ? 'D.BA' : '.BA'),
            name: b.name,
            type: 'BOND' as const,
            exchange: 'BCBA'
        }));
        results.push(...matchedBonds);

        try {
            // First: Standard Yahoo Finance Search
            const yfSearchRes = await fetch(`https://query2.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(query)}&quotesCount=10&newsCount=0`, { headers: yfHeaders });
            if (yfSearchRes.ok) {
                const yfSearchData = await yfSearchRes.json();
                if (yfSearchData.quotes && Array.isArray(yfSearchData.quotes)) {
                    yfSearchData.quotes.forEach((q: any) => {
                        if (q.quoteType === 'ETF' || q.quoteType === 'MUTUALFUND' || q.typeDisp?.toLowerCase().includes('bond')) {
                            results.push({
                                symbol: q.symbol,
                                name: q.shortname || q.longname || q.symbol,
                                type: 'BOND' as const,
                                exchange: q.exchange
                            });
                        }
                    });
                }
            }
        } catch (e) {
            console.error("Yahoo Search API error:", e);
        }

        try {
            // Second: Dynamic Argentine Bond Check (.BA)
            const baSymbol = `${queryUpper}.BA`;
            const yfChartRes = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${baSymbol}?interval=1d`, { headers: yfHeaders });
            if (yfChartRes.ok) {
                const yfChartData = await yfChartRes.json();
                if (yfChartData.chart?.result?.[0]?.meta) {
                    const meta = yfChartData.chart.result[0].meta;
                    if (!results.find(r => r.symbol === baSymbol)) {
                        results.unshift({
                            symbol: baSymbol,
                            name: meta.shortName || meta.longName || baSymbol,
                            type: 'BOND' as const,
                            exchange: meta.exchangeName || 'BCBA'
                        });
                    }
                }
            }
        } catch (e) {
            console.error("Yahoo Chart API error (.BA):", e);
        }

        try {
            // Also check for 'D' suffix (USD equivalent)
            if (!queryUpper.endsWith('D')) {
                const baDSymbol = `${queryUpper}D.BA`;
                const yfDChartRes = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${baDSymbol}?interval=1d`, { headers: yfHeaders });
                if (yfDChartRes.ok) {
                    const yfDChartData = await yfDChartRes.json();
                    if (yfDChartData.chart?.result?.[0]?.meta) {
                        const metaD = yfDChartData.chart.result[0].meta;
                        if (!results.find(r => r.symbol === baDSymbol)) {
                            results.push({
                                symbol: baDSymbol,
                                name: metaD.shortName || metaD.longName || baDSymbol,
                                type: 'BOND' as const,
                                exchange: metaD.exchangeName || 'BCBA'
                            });
                        }
                    }
                }
            }
        } catch (e) {
            console.error("Yahoo Chart API error (D.BA):", e);
        }

        return results.slice(0, 15);
    }

    // 3. Stock Search (Finnhub Live API)
    try {
        const urlSafeQuery = encodeURIComponent(query);
        const res = await fetch(`https://finnhub.io/api/v1/search?q=${urlSafeQuery}&token=${apiKey}`);
        const data = await res.json();

        return (data.result || [])
            .map((item: any) => {
                let assetType: 'STOCK' | 'CRYPTO' | 'BOND' = 'STOCK';

                if (item.type && (item.type.toLowerCase().includes('crypto') || item.type.toLowerCase().includes('digital currency'))) {
                    assetType = 'CRYPTO';
                }

                return {
                    symbol: item.symbol,
                    name: item.description,
                    type: assetType,
                    exchange: item.displaySymbol
                };
            })
            .filter((asset: MarketAsset) => typeFilter ? asset.type === typeFilter : true)
            .slice(0, 15);
    } catch (error) {
        console.error("Market Search Error:", error);
        return [];
    }
}

export async function getLiveQuote(symbol: string): Promise<number> {
    const apiKey = process.env.FINNHUB_API_KEY;
    if (!apiKey) return 0;

    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000); // 5s timeout

        const res = await fetch(`https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${apiKey}`, {
            signal: controller.signal,
            next: { revalidate: 60 }
        });
        clearTimeout(timeoutId);

        if (!res.ok) return 0;
        const data = await res.json();
        return data.c || 0;
    } catch (error) {
        return 0;
    }
}

// Alias for getLiveQuote to satisfy other consumers
export const getCurrentPrice = getLiveQuote;

export async function getStockMetrics(symbol: string): Promise<{ dividendPerShareAnnual: number }> {
    const apiKey = process.env.FINNHUB_API_KEY;
    if (!apiKey) return { dividendPerShareAnnual: 0 };

    try {
        const res = await fetch(`https://finnhub.io/api/v1/stock/metric?symbol=${symbol}&metric=all&token=${apiKey}`, { next: { revalidate: 86400 } }); // Cache 24h
        if (!res.ok) return { dividendPerShareAnnual: 0 };
        const data = await res.json();
        return {
            dividendPerShareAnnual: data.metric?.dividendPerShareAnnual || 0
        };
    } catch (error) {
        console.error("Error fetching metrics:", error);
        return { dividendPerShareAnnual: 0 };
    }
}
