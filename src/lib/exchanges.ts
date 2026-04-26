export type ExchangeId = 'binance' | 'coinbase' | 'kraken' | 'bitstamp' | 'bybit' | 'okx' | 'bingx' | 'defi'

export type ExchangeConfig = {
    id: ExchangeId
    name: string
    finnhubId: string | null  // null = not on Finnhub (uses custom source)
    symbolPrefix: string      // e.g. "BINANCE:"
    quoteAsset: string        // default quote (USDT, USD, etc.)
    color: string
}

export const EXCHANGES: Record<ExchangeId, ExchangeConfig> = {
    binance: {
        id: 'binance',
        name: 'Binance',
        finnhubId: 'binance',
        symbolPrefix: 'BINANCE:',
        quoteAsset: 'USDT',
        color: '#F0B90B',
    },
    coinbase: {
        id: 'coinbase',
        name: 'Coinbase',
        finnhubId: 'coinbase',
        symbolPrefix: 'COINBASE:',
        quoteAsset: 'USD',
        color: '#0052FF',
    },
    kraken: {
        id: 'kraken',
        name: 'Kraken',
        finnhubId: 'kraken',
        symbolPrefix: 'KRAKEN:',
        quoteAsset: 'USD',
        color: '#5741D9',
    },
    bitstamp: {
        id: 'bitstamp',
        name: 'Bitstamp',
        finnhubId: 'bitstamp',
        symbolPrefix: 'BITSTAMP:',
        quoteAsset: 'USD',
        color: '#00CC99',
    },
    bybit: {
        id: 'bybit',
        name: 'Bybit',
        finnhubId: 'bybit',
        symbolPrefix: 'BYBIT:',
        quoteAsset: 'USDT',
        color: '#F7A600',
    },
    okx: {
        id: 'okx',
        name: 'OKX',
        finnhubId: 'okex',
        symbolPrefix: 'OKX:',
        quoteAsset: 'USDT',
        color: '#FFFFFF',
    },
    bingx: {
        id: 'bingx',
        name: 'BingX',
        finnhubId: null,
        symbolPrefix: 'BINGX:',
        quoteAsset: 'USDT',
        color: '#1DB8C1',
    },
    defi: {
        id: 'defi',
        name: 'DeFi / DEX',
        finnhubId: null,
        symbolPrefix: '',
        quoteAsset: 'USD',
        color: '#A78BFA',
    },
}

export const EXCHANGE_LIST = Object.values(EXCHANGES)

/**
 * Normalizes a crypto symbol from any exchange to Yahoo Finance format (e.g. "BTC-USD").
 * Used for price lookups via Yahoo Finance.
 */
export function sanitizeCryptoSymbolForYahoo(symbol: string): string {
    // Already clean
    if (!symbol.includes(':') && symbol.includes('-')) return symbol

    // Strip exchange prefix
    let s = symbol
    for (const ex of EXCHANGE_LIST) {
        if (ex.symbolPrefix && s.startsWith(ex.symbolPrefix)) {
            s = s.slice(ex.symbolPrefix.length)
            break
        }
    }

    // Kraken uses XBT instead of BTC
    s = s.replace(/^XBT/, 'BTC').replace(/XBT$/, 'BTC')

    // Coinbase already uses BTC-USD format
    if (s.includes('-')) return s

    // Strip quote assets to get base
    const quoteAssets = ['USDT', 'USDC', 'BUSD', 'USD', 'EUR', 'BTC', 'ETH', 'BNB']
    for (const quote of quoteAssets) {
        if (s.endsWith(quote) && s.length > quote.length) {
            const base = s.slice(0, s.length - quote.length)
            const normalized = quote === 'USDT' || quote === 'USDC' || quote === 'BUSD' ? 'USD' : quote
            return `${base}-${normalized}`
        }
    }

    // Fallback: append -USD
    return `${s}-USD`
}
