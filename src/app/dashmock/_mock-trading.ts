import type { CompletedTrade, TradeStats, TradeAdvStats } from '@/lib/trading-analyzer'
import type { SessionSummary } from '@/app/dashboard/trading/sessions-actions'

/** Operaciones de ejemplo para el Diario de trading de /dashmock. Las métricas se calculan a partir de las operaciones, igual que en el analizador real. */

const DAY_MS = 24 * 60 * 60 * 1000

// [activo, dirección, apalancamiento, precio de entrada, precio de salida, capital, días atrás, horas de duración]
const RAW_TRADES: Array<[string, 'LONG' | 'SHORT', number, number, number, number, number, number]> = [
    ['BTCUSDT', 'LONG', 10, 93800, 94650, 500, 20, 6],
    ['ETHUSDT', 'SHORT', 5, 3620, 3555, 300, 19, 3],
    ['SOLUSDT', 'LONG', 10, 176, 181.4, 400, 17, 9],
    ['BTCUSDT', 'SHORT', 10, 96100, 95720, 500, 14, 4],
    ['ETHUSDT', 'LONG', 20, 3480, 3410, 250, 12, 2],
    ['SOLUSDT', 'LONG', 5, 184, 188.6, 350, 10, 12],
    ['BTCUSDT', 'LONG', 10, 94900, 94300, 500, 8, 5],
    ['ETHUSDT', 'SHORT', 10, 3560, 3498, 400, 7, 6],
    ['SOLUSDT', 'SHORT', 10, 190, 186.1, 300, 5, 3],
    ['BTCUSDT', 'LONG', 15, 94100, 95300, 400, 3, 8],
    ['ETHUSDT', 'LONG', 10, 3470, 3520, 350, 2, 4],
    ['SOLUSDT', 'LONG', 10, 183, 179.2, 300, 1, 2],
]

function buildTrades(): CompletedTrade[] {
    const now = Date.now()
    return RAW_TRADES.map(([asset, direction, leverage, entryPrice, exitPrice, capital, daysAgo, durationHours]) => {
        const move = (exitPrice - entryPrice) / entryPrice
        const signed = direction === 'LONG' ? move : -move
        const pnl = signed * capital * leverage
        const closeMs = now - daysAgo * DAY_MS
        return {
            date: new Date(closeMs - durationHours * 60 * 60 * 1000).toISOString(),
            closeDate: new Date(closeMs).toISOString(),
            asset,
            direction,
            leverage,
            entryPrice,
            exitPrice,
            capital,
            pnl: Number(pnl.toFixed(2)),
            pnlPercent: Number(((pnl / capital) * 100).toFixed(2)),
            durationHours,
        }
    }).sort((a, b) => a.closeDate.localeCompare(b.closeDate))
}

function computeStats(trades: CompletedTrade[]): TradeStats {
    const pnls = trades.map(t => t.pnl)
    const wins = trades.filter(t => t.pnl > 0)
    const losses = trades.filter(t => t.pnl <= 0)
    const totalPnL = pnls.reduce((s, p) => s + p, 0)
    const grossWin = wins.reduce((s, t) => s + t.pnl, 0)
    const grossLoss = Math.abs(losses.reduce((s, t) => s + t.pnl, 0))

    const byAsset: TradeStats['byAsset'] = {}
    for (const t of trades) {
        const entry = byAsset[t.asset] ?? { pnl: 0, count: 0, wins: 0 }
        entry.pnl += t.pnl
        entry.count += 1
        if (t.pnl > 0) entry.wins += 1
        byAsset[t.asset] = entry
    }
    const assetEntries = Object.entries(byAsset).sort((a, b) => b[1].pnl - a[1].pnl)
    const best = [...trades].sort((a, b) => b.pnl - a.pnl)[0]

    // Máxima caída sobre la curva de PnL acumulado
    let peak = 0
    let running = 0
    let maxDrawdown = 0
    for (const t of trades) {
        running += t.pnl
        peak = Math.max(peak, running)
        maxDrawdown = Math.max(maxDrawdown, peak - running)
    }

    const mean = totalPnL / trades.length
    const volatility = Math.sqrt(pnls.reduce((s, p) => s + (p - mean) ** 2, 0) / trades.length)

    return {
        totalPnL: Number(totalPnL.toFixed(2)),
        winCount: wins.length,
        lossCount: losses.length,
        winRate: Number(((wins.length / trades.length) * 100).toFixed(1)),
        avgPnL: Number(mean.toFixed(2)),
        trades: trades.length,
        profitFactor: Number((grossLoss > 0 ? grossWin / grossLoss : grossWin).toFixed(2)),
        byAsset,
        topAsset: assetEntries[0]?.[0] ?? '',
        topAssetPnL: Number((assetEntries[0]?.[1].pnl ?? 0).toFixed(2)),
        maxGainAsset: best.asset,
        maxGain: best.pnl,
        maxGainPercent: best.pnlPercent,
        maxDrawdown: Number(maxDrawdown.toFixed(2)),
        volatility: Number(volatility.toFixed(2)),
    }
}

function computeAdvStats(trades: CompletedTrade[]): TradeAdvStats {
    const wins = trades.filter(t => t.pnl > 0)
    const losses = trades.filter(t => t.pnl <= 0)
    const avg = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0)
    const avgWin = avg(wins.map(t => t.pnl))
    const avgLoss = avg(losses.map(t => t.pnl))
    const winRate = wins.length / trades.length

    // Rachas en orden cronológico
    let winStreak = 0, lossStreak = 0, curWin = 0, curLoss = 0
    for (const t of trades) {
        if (t.pnl > 0) { curWin++; curLoss = 0 } else { curLoss++; curWin = 0 }
        winStreak = Math.max(winStreak, curWin)
        lossStreak = Math.max(lossStreak, curLoss)
    }

    const byDirection: TradeAdvStats['byDirection'] = {}
    for (const t of trades) {
        const d = byDirection[t.direction] ?? { trades: 0, pnl: 0, wins: 0, losses: 0 }
        d.trades++
        d.pnl += t.pnl
        if (t.pnl > 0) d.wins++; else d.losses++
        byDirection[t.direction] = d
    }

    const byDayOfWeek = [0, 0, 0, 0, 0, 0, 0]
    for (const t of trades) byDayOfWeek[new Date(t.closeDate).getDay()] += t.pnl

    const leverageDistribution: Record<number, number> = {}
    for (const t of trades) leverageDistribution[t.leverage] = (leverageDistribution[t.leverage] ?? 0) + 1

    const pnlBuckets = [
        { label: '< -50', min: -Infinity, max: -50 },
        { label: '-50 a 0', min: -50, max: 0 },
        { label: '0 a 50', min: 0, max: 50 },
        { label: '50 a 100', min: 50, max: 100 },
        { label: '> 100', min: 100, max: Infinity },
    ]
    const pnlDistribution = pnlBuckets.map(b => ({
        label: b.label,
        count: trades.filter(t => t.pnl > b.min && t.pnl <= b.max).length,
    }))

    const winRateByAsset: Record<string, number> = {}
    for (const asset of new Set(trades.map(t => t.asset))) {
        const list = trades.filter(t => t.asset === asset)
        winRateByAsset[asset] = Number(((list.filter(t => t.pnl > 0).length / list.length) * 100).toFixed(1))
    }

    const durationBuckets = [
        { label: '< 3h', min: 0, max: 3 },
        { label: '3-6h', min: 3, max: 6 },
        { label: '> 6h', min: 6, max: Infinity },
    ]
    const durationGroups = durationBuckets.map(b => {
        const list = trades.filter(t => t.durationHours >= b.min && t.durationHours < b.max)
        return { label: b.label, pnl: Number(list.reduce((s, t) => s + t.pnl, 0).toFixed(2)), count: list.length }
    })

    const combos = new Map<string, CompletedTrade[]>()
    for (const t of trades) {
        const key = `${t.asset} ${t.direction}`
        combos.set(key, [...(combos.get(key) ?? []), t])
    }
    const topCombos = [...combos.entries()].map(([key, list]) => {
        const pnl = list.reduce((s, t) => s + t.pnl, 0)
        return {
            key,
            count: list.length,
            pnl: Number(pnl.toFixed(2)),
            winRate: Number(((list.filter(t => t.pnl > 0).length / list.length) * 100).toFixed(1)),
            avgPnL: Number((pnl / list.length).toFixed(2)),
            best: Math.max(...list.map(t => t.pnl)),
            worst: Math.min(...list.map(t => t.pnl)),
        }
    }).sort((a, b) => b.pnl - a.pnl)

    let cum = 0
    const equityCurve = trades.map(t => {
        cum += t.pnl
        return { date: t.closeDate, cumPnL: Number(cum.toFixed(2)) }
    })

    const sortedByPnl = [...trades].sort((a, b) => b.pnl - a.pnl)
    const worstTrade = sortedByPnl[sortedByPnl.length - 1]
    const bestTrade = sortedByPnl[0]

    return {
        maxWinStreak: winStreak,
        maxLossStreak: lossStreak,
        avgWin: Number(avgWin.toFixed(2)),
        avgLoss: Number(avgLoss.toFixed(2)),
        riskRewardRatio: Number((avgLoss !== 0 ? Math.abs(avgWin / avgLoss) : 0).toFixed(2)),
        maxLoss: worstTrade.pnl,
        maxLossPercent: worstTrade.pnlPercent,
        expectedValue: Number((winRate * avgWin + (1 - winRate) * avgLoss).toFixed(2)),
        avgLeverage: Number(avg(trades.map(t => t.leverage)).toFixed(1)),
        avgDurationHours: Number(avg(trades.map(t => t.durationHours)).toFixed(1)),
        bestDay: bestTrade.pnl,
        bestDayDate: bestTrade.closeDate,
        worstDay: worstTrade.pnl,
        worstDayDate: worstTrade.closeDate,
        byDirection,
        byDayOfWeek,
        leverageDistribution,
        pnlDistribution,
        winRateByAsset,
        durationGroups,
        topCombos,
        equityCurve,
        winCount: wins.length,
        lossCount: losses.length,
    }
}

const TRADES = buildTrades()

export const MOCK_TRADING_DEMO = {
    rawData: TRADES.slice(0, 4)
        .map(t => `${t.closeDate.slice(0, 19).replace('T', ' ')}\n${t.asset}\n${t.direction === 'LONG' ? 'Comprar' : 'Vender'}\n${t.leverage}X\n${t.capital.toLocaleString('en-US')} USDT\n${t.entryPrice}\n${t.exitPrice}\n${t.pnlPercent >= 0 ? '+' : ''}${t.pnlPercent}%`)
        .join('\n\n'),
    result: {
        trades: TRADES,
        stats: computeStats(TRADES),
        advStats: computeAdvStats(TRADES),
        pendingOpeners: [],
    },
    sessions: [
        { id: 's-1', name: 'Semana de halving', total_pnl: 412.6, trades_count: 12, created_at: new Date(Date.now() - 9 * DAY_MS).toISOString(), updated_at: new Date(Date.now() - 2 * DAY_MS).toISOString() },
        { id: 's-2', name: 'Pullback ETH', total_pnl: -86.3, trades_count: 5, created_at: new Date(Date.now() - 24 * DAY_MS).toISOString(), updated_at: new Date(Date.now() - 20 * DAY_MS).toISOString() },
    ] as SessionSummary[],
}
