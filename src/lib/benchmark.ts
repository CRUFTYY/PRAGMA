import { sanitizeCryptoSymbolForYahoo } from './exchanges'

export interface BenchmarkData {
    symbol: string
    data: { t: number; c: number }[] // time, close
}

const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY

// Yahoo responde 429 a pedidos sin User-Agent de navegador (el fetch de Node no manda uno)
const YAHOO_HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'application/json',
}

const STABLE_SYMBOLS = new Set(['CASH', 'Liquidez', 'USD', 'USDT', 'USDC', 'DAI'])

// Cache globalThis: sobrevive HMR en dev y se reutiliza entre invocaciones en producción.
// Clave: `${symbol}:${days}` | TTL: 1 hora (datos históricos no cambian intradía)
declare global {
    var __pragmaBenchmarkCache: Map<string, { data: BenchmarkData; ts: number }> | undefined
}
if (!globalThis.__pragmaBenchmarkCache) {
    globalThis.__pragmaBenchmarkCache = new Map()
}
const BENCHMARK_TTL = 60 * 60 * 1000 // 1 hora

/** Símbolo de Yahoo: cripto con prefijo de exchange o tipo CRYPTO → BASE-USD; el resto queda igual. */
function toYahooSymbol(symbol: string, type?: string): string {
    if (symbol.includes(':') || type === 'CRYPTO') return sanitizeCryptoSymbolForYahoo(symbol)
    return symbol
}

/**
 * Historial diario de precios de cierre.
 * Si ninguna fuente responde devuelve `data: []`: nunca se inventan precios, porque
 * se mostrarían como rendimiento real (backtesting, variaciones del portafolio).
 */
export async function fetchBenchmarkHistory(symbol: string, days = 365, type?: string): Promise<BenchmarkData> {
    const cacheKey = `${symbol}:${days}:${type ?? ''}`
    const cached = globalThis.__pragmaBenchmarkCache!.get(cacheKey)
    if (cached && Date.now() - cached.ts < BENCHMARK_TTL) {
        return cached.data
    }

    const now = Date.now()

    // Activos estables: valor constante, no hace falta consultar nada
    if (STABLE_SYMBOLS.has(symbol)) {
        const data = Array.from({ length: days + 1 }, (_, i) => ({ t: now - (days - i) * 24 * 60 * 60 * 1000, c: 100 }))
        return { symbol, data }
    }

    const to = Math.floor(now / 1000)
    const from = to - (days * 24 * 60 * 60)

    // 1. Finnhub (si hay API key)
    if (FINNHUB_API_KEY) {
        try {
            const res = await fetch(`https://finnhub.io/api/v1/stock/candle?symbol=${encodeURIComponent(symbol)}&resolution=D&from=${from}&to=${to}&token=${FINNHUB_API_KEY}`, { next: { revalidate: 3600 } })
            if (res.ok) {
                const data = await res.json()
                if (data.s === 'ok' && data.t && data.c) {
                    const result: BenchmarkData = {
                        symbol,
                        data: data.t.map((t: number, i: number) => ({ t: t * 1000, c: data.c[i] })),
                    }
                    globalThis.__pragmaBenchmarkCache!.set(cacheKey, { data: result, ts: Date.now() })
                    return result
                }
            }
        } catch (e) {
            console.error(`Finnhub falló para ${symbol}:`, e)
        }
    }

    // 2. Yahoo Finance
    try {
        const yahooSymbol = toYahooSymbol(symbol, type)
        const res = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSymbol)}?range=${days}d&interval=1d`, {
            headers: YAHOO_HEADERS,
            next: { revalidate: 3600 },
        })

        if (res.ok) {
            const json = await res.json()
            const chartResult = json?.chart?.result?.[0]
            const closes: (number | null)[] | undefined = chartResult?.indicators?.quote?.[0]?.close

            if (chartResult?.timestamp && closes) {
                const cutoff = now - (days * 24 * 60 * 60 * 1000)
                const result: BenchmarkData = {
                    symbol,
                    data: chartResult.timestamp
                        .map((t: number, i: number) => ({ t: t * 1000, c: closes[i] || 0 }))
                        .filter((d: { t: number; c: number }) => d.c > 0 && d.t >= cutoff),
                }
                if (result.data.length > 0) {
                    globalThis.__pragmaBenchmarkCache!.set(cacheKey, { data: result, ts: Date.now() })
                }
                return result
            }
        } else {
            console.warn(`Yahoo respondió ${res.status} para ${yahooSymbol}`)
        }
    } catch (e) {
        console.error(`Yahoo falló para ${symbol}:`, e)
    }

    // 3. Sin datos (no se cachea, para reintentar en el próximo pedido)
    return { symbol, data: [] }
}

export function calculateNormalizedPerformance(data: BenchmarkData): { date: string; value: number }[] {
    if (data.data.length === 0) return []

    const initialPrice = data.data[0].c
    return data.data.map(point => ({
        date: new Date(point.t).toISOString().split('T')[0],
        value: ((point.c - initialPrice) / initialPrice) * 100
    }))
}
