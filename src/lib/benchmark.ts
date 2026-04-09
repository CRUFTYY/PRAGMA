export interface BenchmarkData {
    symbol: string
    data: { t: number; c: number }[] // time, close
}

const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY

// Cache globalThis: sobrevive HMR en dev y se reutiliza entre invocaciones en producción.
// Clave: `${symbol}:${days}` | TTL: 1 hora (datos históricos no cambian intradía)
declare global {
    var __pragmaBenchmarkCache: Map<string, { data: BenchmarkData; ts: number }> | undefined
}
if (!globalThis.__pragmaBenchmarkCache) {
    globalThis.__pragmaBenchmarkCache = new Map()
}
const BENCHMARK_TTL = 60 * 60 * 1000 // 1 hora

export async function fetchBenchmarkHistory(symbol: string, days = 365): Promise<BenchmarkData> {
    const cacheKey = `${symbol}:${days}`
    const cached = globalThis.__pragmaBenchmarkCache!.get(cacheKey)
    if (cached && Date.now() - cached.ts < BENCHMARK_TTL) {
        return cached.data
    }
    const to = Math.floor(Date.now() / 1000)
    const from = to - (days * 24 * 60 * 60)

    // 1. Try fetching from Finnhub if Key exists
    if (FINNHUB_API_KEY) {
        try {
            const resolution = 'D'
            const res = await fetch(`https://finnhub.io/api/v1/stock/candle?symbol=${symbol}&resolution=${resolution}&from=${from}&to=${to}&token=${FINNHUB_API_KEY}`, { next: { revalidate: 3600 } })

            if (res.ok) {
                const data = await res.json()
                if (data.s === 'ok' && data.t && data.c) {
                    const result: BenchmarkData = {
                        symbol,
                        data: data.t.map((t: number, i: number) => ({
                            t: t * 1000,
                            c: data.c[i]
                        }))
                    }
                    globalThis.__pragmaBenchmarkCache!.set(cacheKey, { data: result, ts: Date.now() })
                    return result
                }
            }
        } catch (e) {
            console.error(`Error fetching benchmark ${symbol}, falling back to mock:`, e)
        }
    }

    // 2. Try fetching from Yahoo Finance (Unofficial API)
    try {
        const yahooSymbol = symbol === 'SPY' ? 'SPY' :
            symbol.includes('BTC') ? 'BTC-USD' :
                symbol

        const res = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${yahooSymbol}?range=${days}d&interval=1d`, { next: { revalidate: 3600 } })

        if (res.ok) {
            const json = await res.json()
            const chartResult = json.chart.result[0]

            if (chartResult && chartResult.timestamp && chartResult.indicators.quote[0].close) {
                const cutoff = Date.now() - (days * 24 * 60 * 60 * 1000)
                const result: BenchmarkData = {
                    symbol,
                    data: chartResult.timestamp.map((t: number, i: number) => ({
                        t: t * 1000,
                        c: chartResult.indicators.quote[0].close[i] || 0
                    })).filter((d: any) => d.c > 0 && d.t >= cutoff)
                }
                globalThis.__pragmaBenchmarkCache!.set(cacheKey, { data: result, ts: Date.now() })
                return result
            }
        }
    } catch (e) {
        console.error(`Error fetching Yahoo Finance for ${symbol}:`, e)
    }

    // 3. Fallback: Generate Mock Data
    // We generate a deterministic "random" walk based on the symbol string hash to be consistent
    console.warn(`Using mock data for ${symbol}`)
    const mockData: { t: number; c: number }[] = []

    // Stable Assets
    if (['CASH', 'Liquidez', 'USD', 'USDT', 'DAI'].includes(symbol)) {
        const now = Date.now()
        for (let i = days; i >= 0; i--) {
            mockData.push({
                t: now - (i * 24 * 60 * 60 * 1000),
                c: 100 // Normalized stable value
            })
        }
        return { symbol, data: mockData }
    }

    // Volatile Assets
    let price = symbol.includes('BTC') ? 50000 :
        symbol === 'SPY' ? 450 :
            100

    // Define trend characteristics
    // BTC: High Volatility (2%), High Growth (0.1% daily avg)
    // SPY: Low Volatility (0.8%), Steady Growth (0.05% daily avg)
    const volatility = symbol.includes('BTC') ? 0.025 : 0.008
    const drift = symbol.includes('BTC') ? 0.0015 : 0.0005

    const now = Date.now()

    // Generate data from past to present
    // We'll generate a "Reverse" walk to ensure the *current* price matches somewhat reasonable expectations if we wanted, 
    // but here we just want the *shape* to look right.
    // Let's generate from Start (365 days ago) to Now.

    // Start price adjustment to land near "current" target (Purely visual help)
    // If we want +50% in a year, start at Price / 1.5
    const targetGrowth = symbol.includes('BTC') ? 1.8 : 1.15
    let currentSimPrice = price / targetGrowth

    for (let i = days; i >= 0; i--) {
        const time = now - (i * 24 * 60 * 60 * 1000)

        // Deterministic pseudo-random based on time + symbol to keep charts stable across reloads
        // We use index 'i' to vary randomness correctly daily
        const seed = (i * 7 + symbol.length * 13) % 1000
        const randomFactor = Math.sin(seed) * volatility // Deterministic "noise"

        currentSimPrice = currentSimPrice * (1 + drift + randomFactor)

        mockData.push({
            t: time,
            c: currentSimPrice
        })
    }

    return { symbol, data: mockData }
}

export function calculateNormalizedPerformance(data: BenchmarkData): { date: string; value: number }[] {
    if (data.data.length === 0) return []

    const initialPrice = data.data[0].c
    return data.data.map(point => ({
        date: new Date(point.t).toISOString().split('T')[0],
        value: ((point.c - initialPrice) / initialPrice) * 100
    }))
}
