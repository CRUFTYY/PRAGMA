import { MarketAsset, BondMetadata } from './types';
export type { MarketAsset, BondMetadata };


// Cache for crypto symbols
let globalCryptoCache: MarketAsset[] | null = null;
let lastCacheUpdate = 0;
const CACHE_DURATION = 1000 * 60 * 60; // 1 hour

import { ARGENTINE_SOVEREIGN_BONDS } from '@/lib/bonds_data';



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
        const matchedBonds = ARGENTINE_SOVEREIGN_BONDS.filter((b: BondMetadata) => 
            b.symbol.includes(queryUpper) || b.name.toUpperCase().includes(queryUpper)
        ).map((b: BondMetadata) => ({
            symbol: b.symbol + (b.currency === 'USD' ? 'D.BA' : '.BA'),
            name: b.name,
            type: 'BOND' as const,
            exchange: 'BCBA'
        }));
        results.push(...matchedBonds);

        // Parallelize all Yahoo Finance requests
        try {
            const [searchRes, chartRes, dChartRes] = await Promise.allSettled([
                fetch(`https://query2.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(query)}&quotesCount=10&newsCount=0`, { headers: yfHeaders }),
                fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${queryUpper}.BA?interval=1d`, { headers: yfHeaders }),
                !queryUpper.endsWith('D') ? fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${queryUpper}D.BA?interval=1d`, { headers: yfHeaders }) : Promise.resolve(null)
            ]);

            // Handle Search Results
            if (searchRes.status === 'fulfilled' && searchRes.value?.ok) {
                const yfSearchData = await searchRes.value.json();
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

            // Handle .BA Chart Results
            if (chartRes.status === 'fulfilled' && chartRes.value?.ok) {
                const yfChartData = await chartRes.value.json();
                if (yfChartData.chart?.result?.[0]?.meta) {
                    const meta = yfChartData.chart.result[0].meta;
                    const baSymbol = `${queryUpper}.BA`;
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

            // Handle D.BA Chart Results
            if (dChartRes.status === 'fulfilled' && dChartRes.value && dChartRes.value.ok) {
                const yfDChartData = await dChartRes.value.json();
                if (yfDChartData.chart?.result?.[0]?.meta) {
                    const metaD = yfDChartData.chart.result[0].meta;
                    const baDSymbol = `${queryUpper}D.BA`;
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
        } catch (e) {
            console.error("Yahoo API Parallel Error:", e);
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

// Cache for quotes
const quoteCache = new Map<string, { price: number, timestamp: number }>();
const QUOTE_CACHE_DURATION = 1000 * 30; // 30 seconds

// Cache for Bonistas data
let bonistasCache: any[] | null = null;
let lastBonistasUpdate = 0;
const BONISTAS_CACHE_DURATION = 1000 * 60 * 5; // 5 minutes

async function fetchBonistasData(): Promise<any[]> {
    if (bonistasCache && (Date.now() - lastBonistasUpdate < BONISTAS_CACHE_DURATION)) {
        return bonistasCache;
    }

    try {
        console.log("Fetching live bond data from Bonistas...");
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000); // reduced from implicit long wait to 2s
        const res = await fetch('https://bonistas.com', {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36'
            },
            signal: controller.signal,
            next: { revalidate: 300 }
        });
        clearTimeout(timeoutId);

        if (!res.ok) return bonistasCache || [];

        const html = await res.text();
        const nextDataMatch = html.match(/<script id="__NEXT_DATA__" type="application\/json">([^<]+)<\/script>/);
        
        if (nextDataMatch) {
            const nextData = JSON.parse(nextDataMatch[1]);
            const bondData = nextData.props.pageProps.bondData;
            if (Array.isArray(bondData)) {
                bonistasCache = bondData;
                lastBonistasUpdate = Date.now();
                return bondData;
            }
        }
    } catch (e) {
        console.error("Error scraping Bonistas:", e);
    }
    return bonistasCache || [];
}

export async function getLiveQuote(symbol: string): Promise<number> {
    if (!symbol) return 0;
    
    const symbolUpper = symbol.toUpperCase();

    // Check in-memory cache first
    const cached = quoteCache.get(symbolUpper);
    if (cached && (Date.now() - cached.timestamp < QUOTE_CACHE_DURATION)) {
        return cached.price;
    }

    // 1. Handle Argentine Assets via Bonistas Scraper (Priority for .BA)
    if (symbolUpper.endsWith('.BA')) {
        const ticker = symbolUpper.replace('.BA', '');
        const bonistasData = await fetchBonistasData();
        const bond = bonistasData.find(b => b.ticker === ticker);
        
        if (bond && bond.last_price > 0) {
            quoteCache.set(symbolUpper, { price: bond.last_price, timestamp: Date.now() });
            return bond.last_price;
        }

        // Fallback to Yahoo Finance if Bonistas fails or ticker not found
        try {
            const yfHeaders = {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'application/json'
            };
            const res = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${symbolUpper}?interval=1m&range=1d`, { 
                headers: yfHeaders,
                next: { revalidate: 60 } 
            });
            
            if (res.ok) {
                const data = await res.json();
                const price = data.chart?.result?.[0]?.meta?.regularMarketPrice || 0;
                if (price > 0) {
                    quoteCache.set(symbolUpper, { price, timestamp: Date.now() });
                    return price;
                }
            }
        } catch (e) {
            console.error("Yahoo Live Quote Error:", e);
        }
    }

    // 2. Fallback to Finnhub for US Stocks/Other
    const apiKey = process.env.FINNHUB_API_KEY;
    if (!apiKey) return 0;

    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3000); // 3s timeout (reduced from 5s)

        const res = await fetch(`https://finnhub.io/api/v1/quote?symbol=${symbolUpper}&token=${apiKey}`, {
            signal: controller.signal,
            next: { revalidate: 60 }
        });
        clearTimeout(timeoutId);

        if (!res.ok) return 0;
        const data = await res.json();
        const price = data.c || 0;
        
        // Update cache
        if (price > 0) {
            quoteCache.set(symbolUpper, { price, timestamp: Date.now() });
        }
        
        return price;
    } catch (error) {
        return 0;
    }
}

/**
 * Sanitizes symbols for Yahoo Finance.
 */
export function sanitizeSymbolForYahoo(symbol: string): string {
    let sym = symbol.toUpperCase().trim();
    if (sym.startsWith('BINANCE:')) sym = sym.replace('BINANCE:', '');
    if (sym.endsWith('USDT')) sym = sym.replace('USDT', '-USD');
    else if (sym.endsWith('USDC')) sym = sym.replace('USDC', '-USD');
    
    // Explicit crypto list for -USD suffix
    const commonCryptos = ['BTC', 'ETH', 'SOL', 'BNB', 'XRP', 'ADA', 'DOGE', 'AVAX', 'DOT', 'MATIC'];
    if (commonCryptos.includes(sym) && !sym.includes('-')) sym = `${sym}-USD`;
    
    return sym;
}

export type LiveMarketData = {
    price: number;
    shortName?: string;
    currency?: string;
}

export async function getLiveQuotes(symbols: string[]): Promise<Record<string, LiveMarketData>> {
    if (!symbols || symbols.length === 0) return {};

    const results: Record<string, LiveMarketData> = {};
    const symbolMap: Record<string, string> = {};
    const cleanSymbolsSet = new Set<string>();

    symbols.forEach(s => {
        const sym = sanitizeSymbolForYahoo(s);
        symbolMap[sym] = s; // Map sanitized -> original
        cleanSymbolsSet.add(sym);
    });

    const cleanSymbols = Array.from(cleanSymbolsSet);
    const yfHeaders = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
        'Accept': '*/*',
        'Referer': 'https://finance.yahoo.com/',
        'Origin': 'https://finance.yahoo.com'
    };

    const fetchBatch = async (url: string) => {
        try {
            const res = await fetch(url, { headers: yfHeaders, cache: 'no-store' });
            if (!res.ok) return null;
            const data = await res.json();
            return data.quoteResponse?.result || [];
        } catch (e) {
            return null;
        }
    };

    try {
        // 1. Primary Batch Attempt: query2
        let quotes = await fetchBatch(`https://query2.finance.yahoo.com/v7/finance/quote?symbols=${cleanSymbols.join(',')}`);
        
        // 2. Fallback Batch Attempt: query1
        if (!quotes || quotes.length === 0) {
            quotes = await fetchBatch(`https://query1.finance.yahoo.com/v7/finance/quote?symbols=${cleanSymbols.join(',')}`);
        }

        if (quotes && Array.isArray(quotes)) {
            quotes.forEach((q: any) => {
                const quoteSym = q.symbol.toUpperCase();
                const price = q.regularMarketPrice || q.postMarketPrice || q.preMarketPrice || 0;
                
                // Try reverse mapping to requested symbols
                let originalSymbol = symbolMap[quoteSym];
                if (!originalSymbol) {
                    // Fuzzy match: Yahoo sometimes appends things or we sanitized differently
                    const matchedSanitized = Object.keys(symbolMap).find(s => quoteSym === s || quoteSym.includes(s) || s.includes(quoteSym));
                    if (matchedSanitized) originalSymbol = symbolMap[matchedSanitized];
                }

                if (originalSymbol && price > 0) {
                    results[originalSymbol] = {
                        price,
                        shortName: q.shortName || q.longName,
                        currency: q.currency
                    };
                }
            });
        }
    } catch (e) {
        console.error("Batch Yahoo Quote Error:", e);
    }

    // 3. Proactive Individual Fallback:
    // If some symbols are still missing from results, fetch them individually.
    // This is slower but guarantees the "click-to-see" behavior is no longer needed.
    const missingSymbols = symbols.filter(s => !results[s]);
    if (missingSymbols.length > 0) {
        await Promise.all(missingSymbols.map(async (s) => {
            try {
                // Try our existing individual fetcher
                const price = await getLiveQuote(s);
                if (price > 0) {
                    results[s] = { price };
                } else {
                    // Final attempt: try individual Yahoo query1 for metadata too
                    const sym = sanitizeSymbolForYahoo(s);
                    const res = await fetch(`https://query1.finance.yahoo.com/v7/finance/quote?symbols=${sym}`, { headers: yfHeaders });
                    if (res.ok) {
                        const data = await res.json();
                        const q = data.quoteResponse?.result?.[0];
                        if (q) {
                            results[s] = {
                                price: q.regularMarketPrice || q.postMarketPrice || q.preMarketPrice || 0,
                                shortName: q.shortName || q.longName,
                                currency: q.currency
                            };
                        }
                    }
                }
            } catch (err) {
                // Silently skip if all fallbacks fail
            }
        }));
    }

    return results;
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
