import { NextResponse } from 'next/server'
import DefaultYahooFinance from 'yahoo-finance2'
const yahooFinance = new DefaultYahooFinance()
import { createClient } from '@/lib/supabase-server'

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
    const yahooSymbols = requestedSymbols.map(sym => {
        if (sym.startsWith('BINANCE:')) {
            const cleanSym = sym.replace('BINANCE:', '').replace(/USDT$/, '')
            const ySym = `${cleanSym}-USD`
            yahooSymbolMap.set(ySym, sym)
            return ySym
        }
        yahooSymbolMap.set(sym, sym)
        return sym
    })

    try {
        const quotes = await yahooFinance.quote(yahooSymbols)

        // Ensure quotes is an array for consistent processing
        const quotesArray = Array.isArray(quotes) ? quotes as any[] : [quotes]

        for (const quote of quotesArray) {
            if (!quote || !quote.symbol) continue

            // Map back to the original requested symbol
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

        return NextResponse.json(results)
    } catch (error) {
        console.error('Error fetching extended prices from Yahoo:', error)
        return NextResponse.json({ error: 'Error interno o de limite de API' }, { status: 500 })
    }
}
