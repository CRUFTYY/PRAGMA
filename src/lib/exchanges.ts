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

    // Normalize hyphenated pairs: BTC-USDT → BTC-USD, PAXG-USDT → PAXG-USD
    if (s.includes('-')) {
        return s
            .replace(/-USDT$/, '-USD')
            .replace(/-USDC$/, '-USD')
            .replace(/-BUSD$/, '-USD')
    }

    // Strip quote assets from concatenated symbols (e.g. BTCUSDT → BTC-USD)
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
