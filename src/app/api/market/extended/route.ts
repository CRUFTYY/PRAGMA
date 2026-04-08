import { NextResponse } from 'next/server'
import DefaultYahooFinance from 'yahoo-finance2'
const yahooFinance = new DefaultYahooFinance()
import { LRUCache } from 'lru-cache'

const yahooCache = new LRUCache<string, any>({
    max: 500,
    ttl: 1000 * 60 * 5, // 5 minutes
})

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url)
    const symbolsParam = searchParams.get('symbols')

    if (!symbolsParam) {
        return NextResponse.json({ error: 'Faltan simbolos' }, { status: 400 })
    }

    const requestedSymbols = symbolsParam.split(',').map(s => s.trim().toUpperCase())
    const results: Record<string, any> = {}

    // Map Finnhub/Binance crypto format (BINANCE:BTCUSDT) to Yahoo Finance crypto format (BTC-USD)
    const yahooSymbolMap = new Map<string, string>() // <YahooSymbol, OriginalSymbol>
    const symbolsToFetch: string[] = []

    for (const sym of requestedSymbols) {
        if (yahooCache.has(sym)) {
            // Found in cache (cached using OriginalSymbol)
            results[sym] = yahooCache.get(sym)
        } else {
            // Needs fetching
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
    }

    try {
        if (symbolsToFetch.length > 0) {
            const quotes = await yahooFinance.quote(symbolsToFetch)
            const quotesArray = Array.isArray(quotes) ? quotes as any[] : [quotes]

            for (const quote of quotesArray) {
                if (!quote || !quote.symbol) continue

                // Map back to the original requested symbol
                const originalSymbol = yahooSymbolMap.get(quote.symbol) || quote.symbol

                const quoteData = {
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
                
                results[originalSymbol] = quoteData
                yahooCache.set(originalSymbol, quoteData)
            }
        }

        return NextResponse.json(results, {
            headers: {
                'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=10'
            }
        })
    } catch (error) {
        console.error('Error fetching extended prices from Yahoo:', error)
        return NextResponse.json({ error: 'Error interno o de limite de API' }, { status: 500 })
    }
}

