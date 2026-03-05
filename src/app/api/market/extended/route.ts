import { NextResponse } from 'next/server'
import yahooFinance from 'yahoo-finance2'

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url)
    const symbolsParam = searchParams.get('symbols')

    if (!symbolsParam) {
        return NextResponse.json({ error: 'Faltan simbolos' }, { status: 400 })
    }

    const symbols = symbolsParam.split(',').map(s => s.trim().toUpperCase())
    const results: Record<string, any> = {}

    try {
        const quotes = await yahooFinance.quote(symbols, {
            returnEmptyElements: true
        })

        // Ensure quotes is an array for consistent processing
        const quotesArray = Array.isArray(quotes) ? quotes as any[] : [quotes]

        for (const quote of quotesArray) {
            if (!quote || !quote.symbol) continue

            results[quote.symbol] = {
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
