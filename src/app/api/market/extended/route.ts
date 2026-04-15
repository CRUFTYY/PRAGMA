import { NextResponse } from 'next/server'
import { unstable_cache } from 'next/cache'
import DefaultYahooFinance from 'yahoo-finance2'

declare global {
    var __pragmaYahooFinance: InstanceType<typeof DefaultYahooFinance> | undefined
}
if (!globalThis.__pragmaYahooFinance) globalThis.__pragmaYahooFinance = new DefaultYahooFinance()

const yahooFinance = globalThis.__pragmaYahooFinance

// Símbolos que Yahoo Finance no entiende: códigos de moneda fiat puros (USD, ARS, EUR, etc.)
// Son posiciones de efectivo en el portfolio — no tienen cotización en Yahoo.
const FIAT_CURRENCY_REGEX = /^[A-Z]{3}$/

async function fetchYahooQuotes(symbolsToFetch: string[]): Promise<any[]> {
    const quotes = await yahooFinance.quote(symbolsToFetch, {}, { validateResult: false })
    return Array.isArray(quotes) ? quotes : [quotes]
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
        // unstable_cache persiste entre invocaciones serverless — evita llamar a Yahoo en cada request.
        // La clave incluye los símbolos exactos para que distintos portfolios no se pisen.
        const cacheKey = symbolsToFetch.slice().sort().join(',')
        const getCachedQuotes = unstable_cache(
            () => fetchYahooQuotes(symbolsToFetch),
            [`market-extended-${cacheKey}`],
            { revalidate: 300 } // 5 minutos
        )

        const quotesArray = await getCachedQuotes()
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
        console.error('Error fetching extended prices from Yahoo:', error)
        return NextResponse.json({ error: 'Error interno o de limite de API' }, { status: 500 })
    }
}
