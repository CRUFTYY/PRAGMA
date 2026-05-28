import { NextResponse } from 'next/server'
import DefaultYahooFinance from 'yahoo-finance2'
import { sanitizeCryptoSymbolForYahoo } from '@/lib/exchanges'

declare global {
    var __pragmaYahooFinance: InstanceType<typeof DefaultYahooFinance> | undefined
    var __pragmaQuoteCache: Record<string, { data: any; timestamp: number }> | undefined
}
if (!globalThis.__pragmaYahooFinance) globalThis.__pragmaYahooFinance = new DefaultYahooFinance()
if (!globalThis.__pragmaQuoteCache) globalThis.__pragmaQuoteCache = {}

const yahooFinance = globalThis.__pragmaYahooFinance
const quoteCache = globalThis.__pragmaQuoteCache

// Símbolos que Yahoo Finance no entiende: códigos de moneda fiat puros (USD, ARS, EUR, etc.)
// Son posiciones de efectivo en el portfolio — no tienen cotización en Yahoo.
const FIAT_CURRENCY_REGEX = /^[A-Z]{3}$/
const CACHE_TTL_MS = 5 * 60 * 1000 // 5 minutos

async function fetchYahooQuotesWithFallback(symbolsToFetch: string[]): Promise<any[]> {
    const cacheKey = symbolsToFetch.slice().sort().join(',')
    const now = Date.now()

    // Check cache first
    if (quoteCache[cacheKey] && (now - quoteCache[cacheKey].timestamp) < CACHE_TTL_MS) {
        return quoteCache[cacheKey].data
    }

    // Fetch from Yahoo with a timeout
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 8000) // 8 second timeout

    try {
        const quotes = await Promise.race([
            yahooFinance.quote(symbolsToFetch, {}, { validateResult: false }),
            new Promise((_, reject) =>
                setTimeout(() => reject(new Error('Yahoo Finance timeout')), 8000)
            )
        ]) as any

        clearTimeout(timeoutId)

        const quotesArray = Array.isArray(quotes) ? quotes : [quotes]

        // Cache the result
        quoteCache[cacheKey] = {
            data: quotesArray,
            timestamp: now
        }

        return quotesArray
    } catch (error) {
        clearTimeout(timeoutId)

        // If we have stale cache, return it on error (graceful degradation)
        if (quoteCache[cacheKey]) {
            console.warn(`Yahoo timeout/error, using stale cache for ${cacheKey}:`, error instanceof Error ? error.message : 'Unknown error')
            return quoteCache[cacheKey].data
        }

        throw error
    }
}

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url)
    const symbolsParam = searchParams.get('symbols')

    if (!symbolsParam) {
        return NextResponse.json({ error: 'Faltan simbolos' }, { status: 400 })
    }

    const requestedSymbols = symbolsParam.split(',').map(s => s.trim().toUpperCase())
    const results: Record<string, any> = {}

    // 1. BingX symbols — fetched directly via BingX API (Yahoo no los conoce)
    const bingxSymbols = requestedSymbols.filter(s => s.startsWith('BINGX:') && !FIAT_CURRENCY_REGEX.test(s))
    if (bingxSymbols.length > 0) {
        await Promise.allSettled(bingxSymbols.map(async (sym) => {
            const pair = sym.replace('BINGX:', '')
            const isFutures = pair.startsWith('NCCO') || pair.startsWith('NCFX')
            try {
                const url = isFutures
                    ? `https://open-api.bingx.com/openApi/swap/v2/quote/ticker?symbol=${pair}`
                    : `https://open-api.bingx.com/openApi/spot/v1/ticker/24hr?symbol=${pair}`
                const res = await fetch(url, { next: { revalidate: 30 } })
                if (res.ok) {
                    const json = await res.json()
                    const d = json?.data
                    const price = parseFloat(
                        (Array.isArray(d) ? d[0]?.lastPrice : d?.lastPrice) ?? d?.price ?? '0'
                    )
                    if (price > 0) results[sym] = { regularMarketPrice: price }
                }
            } catch {}
        }))
    }

    // 2. Resto de symbols — Yahoo Finance
    const yahooSymbolMap = new Map<string, string[]>() // <YahooSymbol, OriginalSymbol[]>
    const symbolsToFetchSet = new Set<string>()

    for (const sym of requestedSymbols) {
        if (FIAT_CURRENCY_REGEX.test(sym)) continue
        if (sym.startsWith('BINGX:')) continue // ya procesado arriba

        let ySym = sym
        if (sym.includes(':')) {
            // Exchange-prefixed crypto (BINANCE:BTCUSDT, KRAKEN:XBTUSD, COINBASE:BTC-USD, etc.)
            ySym = sanitizeCryptoSymbolForYahoo(sym)
        }
        
        if (!yahooSymbolMap.has(ySym)) {
            yahooSymbolMap.set(ySym, [])
        }
        yahooSymbolMap.get(ySym)!.push(sym)
        symbolsToFetchSet.add(ySym)
    }
    const symbolsToFetch = Array.from(symbolsToFetchSet)

    if (symbolsToFetch.length === 0) {
        return NextResponse.json(results, {
            headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=30' }
        })
    }

    try {
        const quotesArray = await fetchYahooQuotesWithFallback(symbolsToFetch)

        for (const quote of quotesArray) {
            if (!quote || !quote.symbol) continue

            const originalSymbols = yahooSymbolMap.get(quote.symbol) || [quote.symbol]
            for (const originalSymbol of originalSymbols) {
                results[originalSymbol] = {
                    regularMarketPrice: quote.regularMarketPrice,
                    regularMarketChange: quote.regularMarketChange,
                    regularMarketChangePercent: quote.regularMarketChangePercent,
                    preMarketPrice: quote.preMarketPrice,
                    preMarketChange: quote.preMarketChange,
                    preMarketChangePercent: quote.preMarketChangePercent,
                    postMarketPrice: quote.postMarketPrice,
                    postMarketChange: quote.postMarketChange,
                    postMarketChangePercent: quote.postMarketChangePercent,
                    marketState: quote.marketState,
                }
            }
        }

        return NextResponse.json(results, {
            headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=30' }
        })
    } catch (error) {
        console.error('Error fetching extended prices from Yahoo:', error instanceof Error ? error.message : 'Unknown error')
        return NextResponse.json(results, {
            headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=30' }
        })
    }
}
