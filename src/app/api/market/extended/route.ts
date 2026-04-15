import { NextResponse } from 'next/server'
import DefaultYahooFinance from 'yahoo-finance2'

// Singleton de yahoo-finance2 — evita reinstanciar en cada HMR reload
declare global {
    var __pragmaYahooFinance: InstanceType<typeof DefaultYahooFinance> | undefined
    var __pragmaExtendedCache: Map<string, { data: any; ts: number }> | undefined
}
if (!globalThis.__pragmaYahooFinance) globalThis.__pragmaYahooFinance = new DefaultYahooFinance()
if (!globalThis.__pragmaExtendedCache) globalThis.__pragmaExtendedCache = new Map()

const yahooFinance = globalThis.__pragmaYahooFinance
const EXTENDED_TTL = 5 * 60 * 1000 // 5 minutos

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url)
    const symbolsParam = searchParams.get('symbols')

    if (!symbolsParam) {
        return NextResponse.json({ error: 'Faltan simbolos' }, { status: 400 })
    }

    const requestedSymbols = symbolsParam.split(',').map(s => s.trim().toUpperCase())
    const results: Record<string, any> = {}

    // Símbolos que Yahoo Finance no entiende: códigos de moneda fiat puros (USD, ARS, EUR, etc.)
    // Son posiciones de efectivo en el portfolio — no tienen cotización en Yahoo.
    const FIAT_CURRENCY_REGEX = /^[A-Z]{3}$/

    // Map Finnhub/Binance crypto format (BINANCE:BTCUSDT) to Yahoo Finance crypto format (BTC-USD)
    const yahooSymbolMap = new Map<string, string>() // <YahooSymbol, OriginalSymbol>
    const symbolsToFetch: string[] = []

    const now = Date.now()
    for (const sym of requestedSymbols) {
        // Saltear monedas fiat — no tienen datos de mercado extendido
        if (FIAT_CURRENCY_REGEX.test(sym)) continue

        const cached = globalThis.__pragmaExtendedCache!.get(sym)
        if (cached && now - cached.ts < EXTENDED_TTL) {
            results[sym] = cached.data
        } else {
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
            const quotes = await yahooFinance.quote(symbolsToFetch, {}, { validateResult: false })
            const quotesArray = Array.isArray(quotes) ? quotes as any[] : [quotes]

            for (const quote of quotesArray) {
                if (!quote || !quote.symbol) continue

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
                globalThis.__pragmaExtendedCache!.set(originalSymbol, { data: quoteData, ts: now })
            }
        }

        return NextResponse.json(results, {
            headers: {
                'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=10'
            }
        })
    } catch (error) {
        console.error('Error fetching extended prices from Yahoo:', error)
        // Devolver resultados parciales si los hay, en lugar de fallar completamente
        if (Object.keys(results).length > 0) {
            return NextResponse.json(results, {
                headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=10' }
            })
        }
        return NextResponse.json({ error: 'Error interno o de limite de API' }, { status: 500 })
    }
}

