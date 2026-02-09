
export interface BenchmarkData {
    symbol: string
    data: { t: number; c: number }[] // time, close
}

const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY

export async function fetchBenchmarkHistory(symbol: string, days = 365): Promise<BenchmarkData> {
    if (!FINNHUB_API_KEY) return { symbol, data: [] }

    const to = Math.floor(Date.now() / 1000)
    const from = to - (days * 24 * 60 * 60)
    const resolution = 'D' // Daily

    try {
        const res = await fetch(`https://finnhub.io/api/v1/stock/candle?symbol=${symbol}&resolution=${resolution}&from=${from}&to=${to}&token=${FINNHUB_API_KEY}`, { next: { revalidate: 3600 } })

        if (!res.ok) throw new Error('Failed to fetch benchmark')

        const data = await res.json()

        if (data.s === 'ok' && data.t && data.c) {
            return {
                symbol,
                data: data.t.map((t: number, i: number) => ({
                    t: t * 1000,
                    c: data.c[i]
                }))
            }
        }
        return { symbol, data: [] }
    } catch (e) {
        console.error(`Error fetching benchmark ${symbol}:`, e)
        return { symbol, data: [] }
    }
}

export function calculateNormalizedPerformance(data: BenchmarkData): { date: string; value: number }[] {
    if (data.data.length === 0) return []

    const initialPrice = data.data[0].c
    return data.data.map(point => ({
        date: new Date(point.t).toISOString().split('T')[0],
        value: ((point.c - initialPrice) / initialPrice) * 100
    }))
}
