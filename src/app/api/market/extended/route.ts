import { NextResponse } from 'next/server'
import DefaultYahooFinance from 'yahoo-finance2'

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

    // Map Finnhub/Binance crypto format (BINANCE:BTCUSDT) to Yahoo Finance crypto format (BTC-USD)
    const yahooSymbolMap = new Map<string, string>() // <YahooSymbol, OriginalSymbol>
    const symbolsToFetch: string[] = []

    for (const sym of requestedSymbols) {
        // Saltear monedas fiat — no tienen datos de mercado extendido
        if (FIAT_CURRENCY_REGEX.test(sym)) continue

        if (sym.startsWith('BINANCE:')) {
            const cleanSym = sym.replace('BINANCE:', '').replace(/USDT$/, '')
            const ySym = `${cleanSym}-USD`
            yahooSymbolMap.set(ySym, sym)
            symbolsToFetch.push(ySym)
        } else {
            yahooSymbolMap.set(sym, sym)
            symbolsToFetch.push(sym)
        }
    }

    if (symbolsToFetch.length === 0) {
        return NextResponse.json({}, {
            headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=30' }
        })
    }

    try {
        const quotesArray = await fetchYahooQuotesWithFallback(symbolsToFetch)
        const results: Record<string, any> = {}

        for (const quote of quotesArray) {
            if (!quote || !quote.symbol) continue

            const originalSymbol = yahooSymbolMap.get(quote.symbol) || quote.symbol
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

        return NextResponse.json(results, {
            headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=30' }
        })
    } catch (error) {
        console.error('Error fetching extended prices from Yahoo:', error instanceof Error ? error.message : 'Unknown error')

        // Return 200 with empty object instead of 500 — client will show stale cache prices
        // This prevents the "Mercados inaccesibles" banner from appearing
        return NextResponse.json({}, {
            headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=30' }
        })
    }
}
