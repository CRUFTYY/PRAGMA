import { NextResponse } from 'next/server'
import { fetchBenchmarkHistory, calculateNormalizedPerformance } from '@/lib/benchmark'
import { SerializedAssetPosition } from '@/lib/finance'
import { calculateReturns, calculateSharpeRatio, calculateVolatility, calculateMaxDrawdown } from '@/lib/risk'
import { createClient } from '@/lib/supabase-server'
import { checkRateLimit } from '@/lib/rate-limit'
import { z } from 'zod'

// Cache del resultado computado — los cálculos de Sharpe/Volatilidad/Drawdown son
// CPU-intensivos y el resultado es idéntico para el mismo set de posiciones top-3.
// TTL: 5 minutos (datos históricos de un día cambian sólo al cierre de mercado).
declare global {
    var __pragmaBenchmarkResultCache: Map<string, { data: any; ts: number }> | undefined
}
if (!globalThis.__pragmaBenchmarkResultCache) {
    globalThis.__pragmaBenchmarkResultCache = new Map()
}
const RESULT_TTL = 5 * 60 * 1000 // 5 minutos

const benchmarkRequestSchema = z.object({
    positions: z.array(z.object({
        symbol: z.string(),
        totalCost: z.number()
    }).passthrough()).max(200, "Maximum of 200 positions allowed for analysis")
})

export async function POST(request: Request) {
    try {
        // Solo devuelve datos públicos de mercado, así que también responde sin sesión (dashboard demo).
        // Límite: 30/min por usuario logueado, 10/min por IP para visitantes.
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser().catch(() => ({ data: { user: null } }))
        const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'anon'
        const isAllowed = user
            ? checkRateLimit('benchmark_api', user.id, 30, 60)
            : checkRateLimit('benchmark_api_anon', ip, 10, 60)
        if (!isAllowed) {
            return NextResponse.json({ error: 'Too Many Requests' }, { status: 429 })
        }

        const body = await request.json()
        const parsed = benchmarkRequestSchema.safeParse(body)

        if (!parsed.success) {
            return NextResponse.json({ error: 'Invalid input payload', details: parsed.error.format() }, { status: 400 })
        }

        const allPositions = parsed.data.positions as SerializedAssetPosition[]
        const positions = allPositions.filter(p => p.type !== 'FIAT')

        if (positions.length === 0) {
            return NextResponse.json({ chart: [], metrics: null })
        }

        // Cache key basada en top-3 símbolos + costo total redondeado (cambia solo con compras/ventas)
        const topAssets = positions.sort((a, b) => b.totalCost - a.totalCost).slice(0, 3)
        const resultCacheKey = topAssets.map(a => `${a.symbol}:${Math.round(a.totalCost)}`).join('|')
        const cachedResult = globalThis.__pragmaBenchmarkResultCache!.get(resultCacheKey)
        if (cachedResult && Date.now() - cachedResult.ts < RESULT_TTL) {
            return NextResponse.json(cachedResult.data)
        }

        // 1. Fetch Benchmarks (con cache globalThis en benchmark.ts — 1h TTL)
        const [spy, btc] = await Promise.all([
            fetchBenchmarkHistory('SPY'),
            fetchBenchmarkHistory('BINANCE:BTCUSDT')
        ])

        const spyPerf = calculateNormalizedPerformance(spy)
        const btcPerf = calculateNormalizedPerformance(btc)

        // 2. Synthesize Portfolio History — top 3 holdings ponderados por costo
        const allHistories = await Promise.all(topAssets.map(p => fetchBenchmarkHistory(p.symbol, 365, p.type)))

        // Solo activos con historial real; si falta la referencia o todo el portafolio, no hay backtest posible
        const withHistory = topAssets
            .map((asset, i) => ({ asset, history: allHistories[i] }))
            .filter(x => x.history.data.length > 0)
        if (spyPerf.length === 0 || withHistory.length === 0) {
            return NextResponse.json({ error: 'Historical data unavailable' }, { status: 503 })
        }

        // Create map of date -> value
        const timeline: Record<string, { portfolio: number, spy: number, btc: number }> = {}

        // We use SPY dates as reference
        spyPerf.forEach(p => {
            timeline[p.date] = { portfolio: 0, spy: p.value, btc: 0 }
        })

        // Map BTC
        btcPerf.forEach(p => {
            if (timeline[p.date]) timeline[p.date].btc = p.value
        })

        // Map Portfolio (Weighted average of top assets con historial)
        const totalWeight = withHistory.reduce((sum, x) => sum + x.asset.totalCost, 0) || 1

        withHistory.forEach(({ asset, history }) => {
            const perf = calculateNormalizedPerformance(history)
            const weight = asset.totalCost / totalWeight

            perf.forEach(p => {
                if (timeline[p.date]) {
                    timeline[p.date].portfolio += (p.value * weight)
                }
            })
        })

        // Convert to array
        const result = Object.entries(timeline)
            .sort((a, b) => new Date(a[0]).getTime() - new Date(b[0]).getTime())
            .map(([date, vals]) => ({
                date,
                ...vals
            }))

        // Calculate Risk Metrics
        const portfolioPrices = result.map(r => r.portfolio + 100)
        const spyPrices = result.map(r => r.spy + 100)

        const pReturns = calculateReturns(portfolioPrices)
        const sReturns = calculateReturns(spyPrices)

        const metrics = {
            portfolio: {
                sharpe: calculateSharpeRatio(pReturns),
                volatility: calculateVolatility(pReturns),
                maxDrawdown: calculateMaxDrawdown(portfolioPrices),
                totalReturn: result[result.length - 1]?.portfolio || 0
            },
            benchmark: {
                sharpe: calculateSharpeRatio(sReturns),
                volatility: calculateVolatility(sReturns),
                maxDrawdown: calculateMaxDrawdown(spyPrices),
                totalReturn: result[result.length - 1]?.spy || 0
            }
        }

        const responseData = { chart: result, metrics }
        globalThis.__pragmaBenchmarkResultCache!.set(resultCacheKey, { data: responseData, ts: Date.now() })
        return NextResponse.json(responseData)

    } catch (e) {
        console.error(e)
        return NextResponse.json({ error: 'Failed' }, { status: 500 })
    }
}
