export type ExchangeId = 'binance' | 'coinbase' | 'kraken' | 'bitstamp' | 'bybit' | 'okx' | 'bingx' | 'defi'

export type ExchangeConfig = {
    id: ExchangeId
    name: string
    finnhubId: string | null
    symbolPrefix: string
    quoteAsset: string
    color: string
    domain: string  // used to resolve the exchange logo
}

export const EXCHANGES: Record<ExchangeId, ExchangeConfig> = {
    binance: {
        id: 'binance',
        name: 'Binance',
        finnhubId: 'binance',
        symbolPrefix: 'BINANCE:',
        quoteAsset: 'USDT',
        color: '#F0B90B',
        domain: 'binance.com',
    },
    coinbase: {
        id: 'coinbase',
        name: 'Coinbase',
        finnhubId: 'coinbase',
        symbolPrefix: 'COINBASE:',
        quoteAsset: 'USD',
        color: '#0052FF',
        domain: 'coinbase.com',
    },
    kraken: {
        id: 'kraken',
        name: 'Kraken',
        finnhubId: 'kraken',
        symbolPrefix: 'KRAKEN:',
        quoteAsset: 'USD',
        color: '#5741D9',
        domain: 'kraken.com',
    },
    bitstamp: {
        id: 'bitstamp',
        name: 'Bitstamp',
        finnhubId: 'bitstamp',
        symbolPrefix: 'BITSTAMP:',
        quoteAsset: 'USD',
        color: '#00CC99',
        domain: 'bitstamp.net',
    },
    bybit: {
        id: 'bybit',
        name: 'Bybit',
        finnhubId: 'bybit',
        symbolPrefix: 'BYBIT:',
        quoteAsset: 'USDT',
        color: '#F7A600',
        domain: 'bybit.com',
    },
    okx: {
        id: 'okx',
        name: 'OKX',
        finnhubId: 'okex',
        symbolPrefix: 'OKX:',
        quoteAsset: 'USDT',
        color: '#FFFFFF',
        domain: 'okx.com',
    },
    bingx: {
        id: 'bingx',
        name: 'BingX',
        finnhubId: null,
        symbolPrefix: 'BINGX:',
        quoteAsset: 'USDT',
        color: '#1DB8C1',
        domain: 'bingx.com',
    },
    defi: {
        id: 'defi',
        name: 'DeFi / DEX',
        finnhubId: null,
        symbolPrefix: '',
        quoteAsset: 'USD',
        color: '#A78BFA',
        domain: 'uniswap.org',
    },
}

export const EXCHANGE_LIST = Object.values(EXCHANGES)

/**
 * Extracts the bare base token from any exchange-prefixed crypto symbol.
 * Works for any exchange format.
 * Examples:
 *   BINANCE:PAXGUSDT  → paxg
 *   COINBASE:BTC-USD  → btc
 *   KRAKEN:XBTUSD     → btc
 *   BINGX:PAXG-USDT   → paxg
 *   BINGX:NCCOGOLD2USD-USDT → gold
 */
export function extractCryptoBase(symbol: string): string {
    let s = symbol.trim().toUpperCase()

    // Strip any known exchange prefix (BINANCE:, COINBASE:, BINGX:, BYBIT:, OKX:, etc.)
    s = s.replace(/^[A-Z0-9_-]+:/, '')

    // Strip perpetual/futures suffixes (.P, -PERP, -SWAP, _UMCBL, PERP)
    s = s.replace(/(\.P|-PERP|-SWAP|_UMCBL|_PERP|PERP)$/i, '')

    // Normalize separators: spaces, slashes, underscores → hyphen
    s = s.replace(/[\s/_]+/g, '-')

    // Kraken: XBT → BTC
    s = s.replace(/^XBT(?=-|$|USDT|USDC|USD|EUR|BTC)/, 'BTC')

    // BingX NCCO futures: NCCOGOLD2USD-USDT → GOLD
    if (s.startsWith('NCCO') || s.startsWith('NCFX')) {
        s = s
            .replace(/^NCCO/, '')
            .replace(/^NCFX/, '')
            .replace(/2USD.*$/, '')
            .replace(/2JPY.*$/, '')
            .replace(/^1/, '')
            .replace(/^724/, '')
            .replace(/^7241/, '')
        const aliases: Record<string, string> = {
            'NATURALGASE': 'gas', 'NATURALGAS': 'gas', 'NATGAS': 'gas',
            'OILBRENT': 'brent', 'OILWTI': 'wti', 'OIL': 'oil',
            'XAG': 'silver', 'XPT': 'platinum',
            'HEATINGOIL': 'oil', 'GASOLINE': 'gas',
        }
        return (aliases[s] ?? s).toLowerCase()
    }

    // Strip hyphenated quote suffix: BTC-USD → BTC, PAXG-USDT → PAXG, BTC-USDT → BTC
    if (s.includes('-')) s = s.split('-')[0]

    // Strip 1000x meme futures prefix (1000PEPE → PEPE, 1000SHIB → SHIB)
    s = s.replace(/^1000(?=[A-Z]{3,})/, '')

    // Strip concatenated quote suffixes: BTCUSDT → BTC, ETHUSDC → ETH, BTCUSD → BTC
    const quotes = ['USDT', 'USDC', 'FDUSD', 'BUSD', 'TUSD', 'DAI', 'USD', 'EUR', 'GBP', 'ARS', 'BRL', 'BTC', 'ETH', 'BNB']
    for (const q of quotes) {
        if (s.endsWith(q) && s.length > q.length) {
            s = s.slice(0, s.length - q.length)
            break
        }
    }

    return s.toLowerCase()
}

/** Converts any exchange-prefixed crypto symbol to Yahoo Finance format (BASE-USD). */
export function cryptoSymbolToYahoo(symbol: string): string {
    const base = extractCryptoBase(symbol)
    return `${base.toUpperCase()}-USD`
}

/**
 * Normalizes any crypto symbol (any exchange) to Yahoo Finance format (BASE-USD).
 * Delegates to extractCryptoBase for consistent behaviour.
 */
export function sanitizeCryptoSymbolForYahoo(symbol: string): string {
    return cryptoSymbolToYahoo(symbol)
}
