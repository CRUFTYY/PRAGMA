import { MarketAsset, BondMetadata } from './types';
export type { MarketAsset, BondMetadata };


import { ExchangeId, EXCHANGES, sanitizeCryptoSymbolForYahoo, extractCryptoBase } from './exchanges';

// Per-exchange cache
const cryptoCacheByExchange = new Map<ExchangeId, { data: MarketAsset[]; ts: number }>();
const CACHE_DURATION = 1000 * 60 * 60; // 1 hour

import { ARGENTINE_SOVEREIGN_BONDS } from '@/lib/bonds_data';

// Commodity-backed crypto tokens — always available as fallback, never depend on Finnhub
const COMMODITY_CRYPTO_TOKENS: (MarketAsset & { aliases: string[] })[] = [
    { symbol: 'BINANCE:PAXGUSDT', name: 'PAX Gold — Oro tokenizado (1 token = 1 oz troy)', type: 'CRYPTO', exchange: 'Binance', aliases: ['xau', 'gold', 'oro', 'paxg'] },
    { symbol: 'BINANCE:XAUTUSDT', name: 'Tether Gold — Oro tokenizado (1 token = 1 oz troy)', type: 'CRYPTO', exchange: 'Binance', aliases: ['xau', 'gold', 'oro', 'xaut', 'tether gold'] },
]

// TradFi commodity ETFs — fallback when Finnhub fails or returns nothing
const COMMODITY_STOCK_TOKENS: MarketAsset[] = [
    { symbol: 'GLD',  name: 'SPDR Gold Shares ETF — Oro',            type: 'STOCK' },
    { symbol: 'IAU',  name: 'iShares Gold Trust ETF — Oro',           type: 'STOCK' },
    { symbol: 'GDX',  name: 'VanEck Gold Miners ETF — Mineras oro',   type: 'STOCK' },
    { symbol: 'GDXJ', name: 'VanEck Junior Gold Miners ETF',          type: 'STOCK' },
    { symbol: 'SLV',  name: 'iShares Silver Trust ETF — Plata',       type: 'STOCK' },
    { symbol: 'PSLV', name: 'Sprott Physical Silver Trust — Plata',   type: 'STOCK' },
    { symbol: 'USO',  name: 'United States Oil Fund — Petróleo WTI',  type: 'STOCK' },
    { symbol: 'BNO',  name: 'United States Brent Oil Fund — Brent',   type: 'STOCK' },
    { symbol: 'UNG',  name: 'United States Natural Gas Fund',         type: 'STOCK' },
    { symbol: 'URA',  name: 'Global X Uranium ETF — Uranio',          type: 'STOCK' },
    { symbol: 'URNM', name: 'Sprott Uranium Miners ETF — Uranio',     type: 'STOCK' },
    { symbol: 'NLR',  name: 'VanEck Uranium+Nuclear Energy ETF',      type: 'STOCK' },
    { symbol: 'PDBC', name: 'Invesco Optimum Yield Diversified Commodity', type: 'STOCK' },
    { symbol: 'GSG',  name: 'iShares S&P GSCI Commodity-Indexed ETF', type: 'STOCK' },
    { symbol: 'DJP',  name: 'iPath Bloomberg Commodity Index ETN',    type: 'STOCK' },
    { symbol: 'COPX', name: 'Global X Copper Miners ETF — Cobre',     type: 'STOCK' },
    { symbol: 'JJC',  name: 'iPath Bloomberg Copper Subindex ETN',    type: 'STOCK' },
    { symbol: 'WEAT', name: 'Teucrium Wheat Fund — Trigo',            type: 'STOCK' },
    { symbol: 'CORN', name: 'Teucrium Corn Fund — Maíz',              type: 'STOCK' },
    { symbol: 'SOYB', name: 'Teucrium Soybean Fund — Soja',           type: 'STOCK' },
]

// Alias map for commodity searches — maps common terms to symbols in COMMODITY_STOCK_TOKENS
const COMMODITY_ALIASES: Record<string, string[]> = {
    'xau': ['GLD', 'IAU', 'GDX', 'GDXJ'],
    'gold': ['GLD', 'IAU', 'GDX'],
    'oro': ['GLD', 'IAU', 'GDX'],
    'xag': ['SLV', 'PSLV'],
    'silver': ['SLV', 'PSLV'],
    'plata': ['SLV', 'PSLV'],
    'oil': ['USO', 'BNO'],
    'petrol': ['USO', 'BNO'],
    'petroleo': ['USO', 'BNO'],
    'crude': ['USO', 'BNO'],
    'brent': ['BNO'],
    'wti': ['USO'],
    'gas': ['UNG'],
    'uranium': ['URA', 'URNM', 'NLR'],
    'uranio': ['URA', 'URNM', 'NLR'],
    'nuclear': ['NLR', 'URA'],
    'copper': ['COPX', 'JJC'],
    'cobre': ['COPX', 'JJC'],
    'wheat': ['WEAT'],
    'trigo': ['WEAT'],
    'corn': ['CORN'],
    'maiz': ['CORN'],
    'soy': ['SOYB'],
    'soja': ['SOYB'],
    'commodity': ['GLD', 'SLV', 'USO', 'URA', 'PDBC'],
    'commodities': ['GLD', 'SLV', 'USO', 'URA', 'PDBC'],
}



const BINGX_NCCO_NAMES: Record<string, string> = {
    'NCCOGOLD2USD-USDT':        'Gold (XAU) — BingX Futures',
    'NCCOXAG2USD-USDT':         'Silver (XAG) — BingX Futures',
    'NCCO1OILWTI2USD-USDT':     'Crude Oil WTI — BingX Futures',
    'NCCO1OILBRENT2USD-USDT':   'Crude Oil Brent — BingX Futures',
    'NCCO724OILBRENT2USD-USDT': 'Crude Oil Brent 24/7 — BingX Futures',
    'NCCO7241OILWTI2USD-USDT':  'Crude Oil WTI 24/7 — BingX Futures',
    'NCCO7241OILBRENT2USD-USDT':'Crude Oil Brent 24/7 v2 — BingX Futures',
    'NCCONATURALGAS2USD-USDT':  'Natural Gas — BingX Futures',
    'NCCO7241NATGAS2USD-USDT':  'Natural Gas 24/7 — BingX Futures',
    'NCCOCOPPER2USD-USDT':      'Copper — BingX Futures',
    'NCCO724COPPER2USD-USDT':   'Copper 24/7 — BingX Futures',
    'NCCOPALLADIUM2USD-USDT':   'Palladium — BingX Futures',
    'NCCONICKEL2USD-USDT':      'Nickel — BingX Futures',
    'NCCOZINC2USD-USDT':        'Zinc — BingX Futures',
    'NCCOHEATINGOIL2USD-USDT':  'Heating Oil — BingX Futures',
    'NCCOSOYBEANS2USD-USDT':    'Soybeans — BingX Futures',
    'NCCOCOCOA2USD-USDT':       'Cocoa — BingX Futures',
    'NCCOLEAD2USD-USDT':        'Lead — BingX Futures',
    'NCCOALUMINIUM2USD-USDT':   'Aluminium — BingX Futures',
    'NCCOXPT2USD-USDT':         'Platinum (XPT) — BingX Futures',
    'NCCOWHEAT2USD-USDT':       'Wheat — BingX Futures',
    'NCCOCOTTON2USD-USDT':      'Cotton — BingX Futures',
    'NCCOSUGAR2USD-USDT':       'Sugar — BingX Futures',
    'NCCOCOFFEE2USD-USDT':      'Coffee — BingX Futures',
    'NCFXAUD2USD-USDT':         'AUD/USD — BingX FX Futures',
    'NCFXAUD2JPY-USDT':         'AUD/JPY — BingX FX Futures',
}

async function getBingXSymbols(): Promise<MarketAsset[]> {
    const cached = cryptoCacheByExchange.get('bingx');
    if (cached && Date.now() - cached.ts < CACHE_DURATION) return cached.data;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    try {
        const [spotRes, futuresRes] = await Promise.allSettled([
            fetch('https://open-api.bingx.com/openApi/spot/v1/common/symbols', { signal: controller.signal }),
            fetch('https://open-api.bingx.com/openApi/swap/v2/quote/contracts', { signal: controller.signal }),
        ]);
        clearTimeout(timeoutId);

        const assets: MarketAsset[] = [];

        if (spotRes.status === 'fulfilled' && spotRes.value.ok) {
            const json = await spotRes.value.json();
            const pairs: any[] = json?.data?.symbols ?? [];
            for (const p of pairs) {
                assets.push({
                    symbol: `BINGX:${p.symbol}`,
                    name: `${p.baseAsset} / ${p.quoteAsset}`,
                    type: 'CRYPTO' as const,
                    exchange: 'BingX Spot',
                });
            }
        }

        if (futuresRes.status === 'fulfilled' && futuresRes.value.ok) {
            const json = await futuresRes.value.json();
            const contracts: any[] = json?.data ?? [];
            for (const c of contracts) {
                const sym: string = c.symbol ?? '';
                const readableName = BINGX_NCCO_NAMES[sym] ?? `${sym} — BingX Futures`;
                assets.push({
                    symbol: `BINGX:${sym}`,
                    name: readableName,
                    type: 'CRYPTO' as const,
                    exchange: 'BingX Futures',
                });
            }
        }

        cryptoCacheByExchange.set('bingx', { data: assets, ts: Date.now() });
        return assets;
    } catch (error) {
        clearTimeout(timeoutId);
        console.error('Error fetching BingX symbols:', error);
        return cryptoCacheByExchange.get('bingx')?.data ?? [];
    }
}

// Helper para native fetchers: caché + fetch con timeout
async function fetchNativeExchangeSymbols(
    exchangeId: ExchangeId,
    fetcher: () => Promise<MarketAsset[]>
): Promise<MarketAsset[]> {
    const cached = cryptoCacheByExchange.get(exchangeId)
    if (cached && Date.now() - cached.ts < CACHE_DURATION) return cached.data
    try {
        const assets = await fetcher()
        if (assets.length > 0) cryptoCacheByExchange.set(exchangeId, { data: assets, ts: Date.now() })
        return assets
    } catch (err) {
        console.error(`Error fetching ${exchangeId} symbols natively:`, err)
        return cryptoCacheByExchange.get(exchangeId)?.data ?? []
    }
}

async function getCoinbaseSymbols(): Promise<MarketAsset[]> {
    return fetchNativeExchangeSymbols('coinbase', async () => {
        const res = await fetch('https://api.exchange.coinbase.com/products', { next: { revalidate: 3600 } })
        if (!res.ok) return []
        const data: any[] = await res.json()
        return data
            .filter(p => p.status === 'online' && !p.trading_disabled)
            .map(p => ({
                symbol: `COINBASE:${p.id}`,
                name: `${p.base_currency} / ${p.quote_currency}`,
                type: 'CRYPTO' as const,
                exchange: 'Coinbase',
            }))
    })
}

async function getKrakenSymbols(): Promise<MarketAsset[]> {
    return fetchNativeExchangeSymbols('kraken', async () => {
        const res = await fetch('https://api.kraken.com/0/public/AssetPairs', { next: { revalidate: 3600 } })
        if (!res.ok) return []
        const data = await res.json()
        const pairs: any[] = Object.values(data.result || {})
        return pairs
            .filter(p => p.altname && !p.altname.includes('.d'))
            .map(p => ({
                symbol: `KRAKEN:${p.altname}`,
                name: p.wsname || p.altname,
                type: 'CRYPTO' as const,
                exchange: 'Kraken',
            }))
    })
}

async function getBitstampSymbols(): Promise<MarketAsset[]> {
    return fetchNativeExchangeSymbols('bitstamp', async () => {
        const res = await fetch('https://www.bitstamp.net/api/v2/trading-pairs-info/', { next: { revalidate: 3600 } })
        if (!res.ok) return []
        const data: any[] = await res.json()
        return data
            .filter(p => p.trading === 'Enabled')
            .map(p => ({
                symbol: `BITSTAMP:${p.url_symbol.toUpperCase()}`,
                name: p.description,
                type: 'CRYPTO' as const,
                exchange: 'Bitstamp',
            }))
    })
}

async function getBybitSymbols(): Promise<MarketAsset[]> {
    return fetchNativeExchangeSymbols('bybit', async () => {
        const res = await fetch('https://api.bybit.com/v5/market/instruments-info?category=spot&limit=1000', { next: { revalidate: 3600 } })
        if (!res.ok) return []
        const data = await res.json()
        const instruments: any[] = data.result?.list ?? []
        return instruments
            .filter(i => i.status === 'Trading')
            .map(i => ({
                symbol: `BYBIT:${i.symbol}`,
                name: `${i.baseCoin} / ${i.quoteCoin}`,
                type: 'CRYPTO' as const,
                exchange: 'Bybit',
            }))
    })
}

async function getOKXSymbols(): Promise<MarketAsset[]> {
    return fetchNativeExchangeSymbols('okx', async () => {
        const res = await fetch('https://www.okx.com/api/v5/public/instruments?instType=SPOT', { next: { revalidate: 3600 } })
        if (!res.ok) return []
        const data = await res.json()
        const instruments: any[] = data.data ?? []
        return instruments
            .filter(i => i.state === 'live')
            .map(i => ({
                symbol: `OKX:${i.instId}`,
                name: `${i.baseCcy} / ${i.quoteCcy}`,
                type: 'CRYPTO' as const,
                exchange: 'OKX',
            }))
    })
}

// Binance vía Finnhub (necesita API key; tiene mejor cobertura de pares)
async function getBinanceSymbols(apiKey: string): Promise<MarketAsset[]> {
    const cached = cryptoCacheByExchange.get('binance')
    if (cached && Date.now() - cached.ts < CACHE_DURATION) return cached.data

    try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 8000)
        const res = await fetch(
            `https://finnhub.io/api/v1/crypto/symbol?exchange=binance&token=${apiKey}`,
            { signal: controller.signal }
        )
        clearTimeout(timeoutId)
        if (!res.ok) throw new Error('Finnhub Binance symbols failed')
        const data = await res.json()
        if (!Array.isArray(data)) return []
        const assets: MarketAsset[] = data.map((item: any) => ({
            symbol: item.symbol,
            name: item.description,
            type: 'CRYPTO' as const,
            exchange: 'Binance',
        }))
        cryptoCacheByExchange.set('binance', { data: assets, ts: Date.now() })
        return assets
    } catch (err) {
        console.error('Error fetching Binance symbols from Finnhub:', err)
        return cryptoCacheByExchange.get('binance')?.data ?? []
    }
}

const EXCHANGE_SYMBOL_FETCHERS: Partial<Record<ExchangeId, () => Promise<MarketAsset[]>>> = {
    bingx: getBingXSymbols,
    coinbase: getCoinbaseSymbols,
    kraken: getKrakenSymbols,
    bitstamp: getBitstampSymbols,
    bybit: getBybitSymbols,
    okx: getOKXSymbols,
}

async function searchDefiTokens(query: string): Promise<MarketAsset[]> {
    try {
        const res = await fetch(
            `https://api.coingecko.com/api/v3/search?query=${encodeURIComponent(query)}`,
            { next: { revalidate: 300 } }
        );
        if (!res.ok) return [];
        const data = await res.json();
        const coins: any[] = data.coins ?? [];

        return coins.slice(0, 20).map((c: any) => ({
            symbol: c.symbol.toUpperCase(),
            name: `${c.name}${c.market_cap_rank ? ` — Rank #${c.market_cap_rank}` : ''}`,
            type: 'CRYPTO' as const,
            exchange: 'DeFi / DEX',
        }));
    } catch {
        return [];
    }
}

export async function searchAssets(query: string, typeFilter?: 'STOCK' | 'CRYPTO' | 'BOND', exchangeId: ExchangeId = 'binance'): Promise<MarketAsset[]> {
    if (!query || query.length < 1) return [];

    const apiKey = process.env.FINNHUB_API_KEY;

    // STOCK sin API key — fallback local de commodities
    if (!apiKey && typeFilter === 'STOCK') {
        const lq = query.toLowerCase()
        const aliasHits = COMMODITY_ALIASES[lq] || []
        const byAlias = COMMODITY_STOCK_TOKENS.filter(t => aliasHits.includes(t.symbol))
        const bySymbol = COMMODITY_STOCK_TOKENS.filter(t =>
            t.symbol.toLowerCase().includes(lq) || t.name.toLowerCase().includes(lq)
        )
        return [...byAlias, ...bySymbol.filter(t => !aliasHits.includes(t.symbol))].slice(0, 15)
    }

    // 1. Advanced Crypto Search
    if (typeFilter === 'CRYPTO') {
        if (exchangeId === 'defi') return searchDefiTokens(query)

        const lowerQuery = query.toLowerCase()
        const config = EXCHANGES[exchangeId]
        const prefix = config.symbolPrefix

        // Local commodity tokens (exchange-agnostic, siempre disponibles)
        const localCommodityMatches: MarketAsset[] = COMMODITY_CRYPTO_TOKENS
            .filter(t => t.aliases.some(a => a.includes(lowerQuery) || lowerQuery.includes(a)))
            .map(({ aliases: _aliases, ...asset }) => ({
                ...asset,
                symbol: asset.symbol.replace('BINANCE:', prefix),
                exchange: config.name,
            }))

        // Obtener símbolos del exchange — native API (no necesita Finnhub) o Finnhub para Binance
        const nativeFetcher = EXCHANGE_SYMBOL_FETCHERS[exchangeId]
        const allCryptos = nativeFetcher
            ? await nativeFetcher()
            : apiKey ? await getBinanceSymbols(apiKey) : []
        const quoteAsset = config.quoteAsset;

        // Tokens significativos del query (filtrar quote assets comunes)
        const SKIP_TOKENS = new Set(['usdt', 'usd', 'btc', 'eth', 'bnb', 'busd', 'usdc', 'eur', 'gbp'])
        const queryNorm = lowerQuery.replace(/[\s/\-]+/g, '') // "btc usdt" → "btcusdt"
        const queryTokens = lowerQuery.split(/[\s/\-]+/).filter(t => t.length >= 2 && !SKIP_TOKENS.has(t))

        const apiMatches = allCryptos
            .filter(c => {
                const rawWithoutPrefix = c.symbol.replace(prefix, '').toLowerCase()
                const cleanSymbol = rawWithoutPrefix.replace(new RegExp(`${quoteAsset.toLowerCase()}|busd|btc|eth|bnb$`), '')
                const cleanName = c.name.toLowerCase()
                return (
                    cleanSymbol.includes(lowerQuery) ||
                    cleanName.includes(lowerQuery) ||
                    rawWithoutPrefix.includes(lowerQuery) ||
                    rawWithoutPrefix.includes(queryNorm) || // "btcusdt".includes("btcusdt") ✓
                    // Match por tokens: "XAG" matchea "nccoxag2usd-usdt" ✓
                    (queryTokens.length > 0 && queryTokens.some(t =>
                        rawWithoutPrefix.includes(t) ||
                        cleanSymbol.includes(t) ||
                        cleanName.includes(t)
                    ))
                )
            })
            .sort((a, b) => {
                const aSym = a.symbol.replace(prefix, '').replace(new RegExp(`${quoteAsset}$`), '');
                const bSym = b.symbol.replace(prefix, '').replace(new RegExp(`${quoteAsset}$`), '');
                if (aSym === query.toUpperCase()) return -1;
                if (bSym === query.toUpperCase()) return 1;
                return aSym.length - bSym.length;
            })
            .slice(0, 48);

        const localSymbols = new Set(localCommodityMatches.map(t => t.symbol));
        const merged = [...localCommodityMatches, ...apiMatches.filter(t => !localSymbols.has(t.symbol))];
        return merged.slice(0, 50);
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

    // 3. Stock Search (Finnhub Live API + local commodity fallback)
    const lowerQuery = query.toLowerCase()
    const aliasHits = COMMODITY_ALIASES[lowerQuery] || []
    const localCommodityMatches = [
        ...COMMODITY_STOCK_TOKENS.filter(t => aliasHits.includes(t.symbol)),
        ...COMMODITY_STOCK_TOKENS.filter(t =>
            !aliasHits.includes(t.symbol) &&
            (t.symbol.toLowerCase().includes(lowerQuery) || t.name.toLowerCase().includes(lowerQuery))
        ),
    ]

    try {
        const urlSafeQuery = encodeURIComponent(query);
        const res = await fetch(`https://finnhub.io/api/v1/search?q=${urlSafeQuery}&token=${apiKey}`);
        const data = await res.json();

        const apiResults: MarketAsset[] = (data.result || [])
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

        // Local commodity matches take top priority, deduplicate against API results
        const localSymbols = new Set(localCommodityMatches.map(t => t.symbol))
        const merged = [...localCommodityMatches, ...apiResults.filter(t => !localSymbols.has(t.symbol))]
        return merged.slice(0, 15);
    } catch (error) {
        console.error("Market Search Error:", error);
        return localCommodityMatches.slice(0, 15);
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

/** CoinCap price lookup by base token symbol — free, no API key, works for any crypto. */
async function getCoinCapPrice(symbol: string): Promise<number> {
    const base = extractCryptoBase(symbol)
    if (!base || base.length < 2) return 0
    try {
        const res = await fetch(
            `https://api.coincap.io/v2/assets?search=${encodeURIComponent(base)}&limit=5`,
            { next: { revalidate: 60 } }
        )
        if (!res.ok) return 0
        const json = await res.json()
        const assets: any[] = json?.data ?? []
        // Find exact symbol match first, then fuzzy
        const exact = assets.find(a => a.symbol?.toLowerCase() === base)
        const match = exact ?? assets[0]
        const price = parseFloat(match?.priceUsd ?? '0')
        return price > 0 ? price : 0
    } catch { return 0 }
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

    // 2. BingX direct price fetch (spot + futures)
    if (symbolUpper.startsWith('BINGX:')) {
        const pair = symbolUpper.replace('BINGX:', ''); // e.g. BTC-USDT or NCCOGOLD2USD-USDT
        const isFutures = pair.startsWith('NCCO') || pair.startsWith('NCFX');
        try {
            const url = isFutures
                ? `https://open-api.bingx.com/openApi/swap/v2/quote/ticker?symbol=${pair}`
                : `https://open-api.bingx.com/openApi/spot/v1/ticker/24hr?symbol=${pair}`;
            const res = await fetch(url, { next: { revalidate: 30 } });
            if (res.ok) {
                const json = await res.json();
                const d = json?.data;
                const price = parseFloat(
                    (Array.isArray(d) ? d[0]?.lastPrice : d?.lastPrice) ??
                    d?.price ?? d?.trades?.[0]?.price ?? '0'
                );
                if (price > 0) {
                    quoteCache.set(symbolUpper, { price, timestamp: Date.now() });
                    return price;
                }
            }
        } catch (e) {
            console.error('BingX quote error:', e);
        }
    }

    const isCryptoExchange = /^[A-Z0-9]+:/.test(symbolUpper)
    const apiKey = process.env.FINNHUB_API_KEY

    // 3. Crypto: lanzar Yahoo + CoinCap + Finnhub en PARALELO y tomar el primero > 0
    if (isCryptoExchange) {
        const yahooSym = sanitizeCryptoSymbolForYahoo(symbolUpper)
        const yfHeaders = { 'User-Agent': 'Mozilla/5.0', 'Accept': 'application/json' }

        const fetchFinnhub = async (): Promise<number> => {
            if (!apiKey) return 0
            try {
                const ctrl = new AbortController()
                const t = setTimeout(() => ctrl.abort(), 3000)
                // Finnhub entiende el formato EXCHANGE:SYMBOL para todos los exchanges soportados
                const res = await fetch(`https://finnhub.io/api/v1/quote?symbol=${symbolUpper}&token=${apiKey}`, {
                    signal: ctrl.signal, next: { revalidate: 30 }
                })
                clearTimeout(t)
                const data = await res.json()
                return data.c > 0 ? data.c : 0
            } catch { return 0 }
        }

        const fetchYahoo = async (): Promise<number> => {
            try {
                const res = await fetch(
                    `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${yahooSym}`,
                    { headers: yfHeaders, next: { revalidate: 30 } }
                )
                const data = await res.json()
                return data.quoteResponse?.result?.[0]?.regularMarketPrice || 0
            } catch { return 0 }
        }

        const prices = await Promise.allSettled([
            fetchYahoo(),
            getCoinCapPrice(symbolUpper),
            fetchFinnhub()
        ])
        const price = (prices as PromiseSettledResult<number>[])
            .filter((r): r is PromiseFulfilledResult<number> => r.status === 'fulfilled' && r.value > 0)
            .map(r => r.value)[0] ?? 0

        if (price > 0) {
            quoteCache.set(symbolUpper, { price, timestamp: Date.now() })
            return price
        }
        return 0
    }

    // 4. TradFi / Stocks — Finnhub primary, Yahoo Finance fallback
    const yfHeaders = { 'User-Agent': 'Mozilla/5.0', 'Accept': 'application/json' }
    const fetchYahooStock = async (): Promise<number> => {
        try {
            const res = await fetch(
                `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${symbolUpper}`,
                { headers: yfHeaders, next: { revalidate: 60 } }
            )
            if (!res.ok) return 0
            const data = await res.json()
            return data.quoteResponse?.result?.[0]?.regularMarketPrice || 0
        } catch { return 0 }
    }

    if (apiKey) {
        try {
            const ctrl = new AbortController()
            const t = setTimeout(() => ctrl.abort(), 3000)
            const res = await fetch(`https://finnhub.io/api/v1/quote?symbol=${symbolUpper}&token=${apiKey}`, {
                signal: ctrl.signal, next: { revalidate: 60 }
            })
            clearTimeout(t)
            const data = await res.json()
            const price = data.c || 0
            if (price > 0) {
                quoteCache.set(symbolUpper, { price, timestamp: Date.now() })
                return price
            }
        } catch { /* fall through to Yahoo */ }
    }

    // Yahoo Finance fallback (funciona sin API key)
    const price = await fetchYahooStock()
    if (price > 0) quoteCache.set(symbolUpper, { price, timestamp: Date.now() })
    return price
}

/**
 * Sanitizes symbols for Yahoo Finance.
 * Only converts exchange-prefixed crypto symbols (e.g. "BINANCE:BTCUSDT" → "BTC-USD").
 * Stock tickers and already-formatted symbols (e.g. "MSFT", "BTC-USD") pass through unchanged.
 */
export function sanitizeSymbolForYahoo(symbol: string): string {
    if (symbol.includes(':')) {
        return sanitizeCryptoSymbolForYahoo(symbol);
    }
    return symbol;
}

export type LiveMarketData = {
    price: number;
    shortName?: string;
    currency?: string;
}

export async function getLiveQuotes(symbols: string[]): Promise<Record<string, LiveMarketData>> {
    if (!symbols || symbols.length === 0) return {};

    const results: Record<string, LiveMarketData> = {};

    // Separate BingX symbols — they need direct API calls, not Yahoo Finance
    const bingxSymbols = symbols.filter(s => s.toUpperCase().startsWith('BINGX:'));
    const yahooSymbols = symbols.filter(s => !s.toUpperCase().startsWith('BINGX:'));

    // Fetch BingX prices in parallel
    if (bingxSymbols.length > 0) {
        await Promise.all(bingxSymbols.map(async (s) => {
            const price = await getLiveQuote(s);
            if (price > 0) results[s] = { price };
        }));
    }

    if (yahooSymbols.length === 0) return results;

    const symbolMap: Record<string, string> = {};
    const cleanSymbolsSet = new Set<string>();

    yahooSymbols.forEach(s => {
        const sym = sanitizeSymbolForYahoo(s);
        symbolMap[sym] = s;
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
