import { NextRequest, NextResponse } from 'next/server'

// ─── Types ───────────────────────────────────────────────────────────────────

interface RawTransaction {
    date: Date
    asset: string
    action: string
    leverage: number
    capitalUSDT: number
    assetPrice: number
    pnl: number
    pnlPercent: number
}

export interface CompletedTrade {
    date: string
    closeDate: string
    asset: string
    direction: string
    leverage: number
    entryPrice: number
    exitPrice: number
    capital: number
    pnl: number
    pnlPercent: number
    durationHours: number
}

export interface TradeStats {
    totalPnL: number
    winCount: number
    lossCount: number
    winRate: number
    avgPnL: number
    trades: number
    profitFactor: number
    byAsset: Record<string, { pnl: number; count: number; wins: number }>
    topAsset: string
    topAssetPnL: number
    maxGainAsset: string
    maxGain: number
    maxGainPercent: number
    maxDrawdown: number
    volatility: number
}

export interface TradeAdvStats {
    maxWinStreak: number
    maxLossStreak: number
    avgWin: number
    avgLoss: number
    riskRewardRatio: number
    maxLoss: number
    maxLossPercent: number
    expectedValue: number
    avgLeverage: number
    avgDurationHours: number
    bestDay: number
    bestDayDate: string
    worstDay: number
    worstDayDate: string
    byDirection: Record<string, { trades: number; pnl: number; wins: number; losses: number }>
    byDayOfWeek: number[]
    leverageDistribution: Record<number, number>
    pnlDistribution: { label: string; count: number }[]
    winRateByAsset: Record<string, number>
    durationGroups: { label: string; pnl: number; count: number }[]
    topCombos: { key: string; count: number; pnl: number; winRate: number; avgPnL: number; best: number; worst: number }[]
    equityCurve: { date: string; cumPnL: number }[]
    winCount: number
    lossCount: number
}

// ─── Parsing ─────────────────────────────────────────────────────────────────

function detectAction(text: string): string {
    const t = text.toLowerCase().trim()
    if (/cerrar\s*long/.test(t)) return 'Cerrar Long'
    if (/abrir\s*long/.test(t)) return 'Abrir Long'
    if (/cerrar\s*short/.test(t)) return 'Cerrar Short'
    if (/abrir\s*short/.test(t)) return 'Abrir Short'
    if (/comprar/.test(t)) return 'Comprar'
    if (/vender/.test(t)) return 'Vender'
    if (/buy/.test(t)) return 'Comprar'
    if (/sell/.test(t)) return 'Vender'
    if (/open\s*long/.test(t)) return 'Abrir Long'
    if (/close\s*long/.test(t)) return 'Cerrar Long'
    if (/open\s*short/.test(t)) return 'Abrir Short'
    if (/close\s*short/.test(t)) return 'Cerrar Short'
    return ''
}

function parseNum(s: string): number {
    return parseFloat(s.replace(/,/g, '').match(/[+-]?[\d.]+/)?.[0] ?? 'NaN')
}

const DATE_RE = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/

function parseTradesFlexible(raw: string): RawTransaction[] {
    const lines = raw.split('\n').map(l => l.trim()).filter(Boolean)
    const blocks: string[][] = []
    let current: string[] | null = null

    for (const line of lines) {
        if (DATE_RE.test(line)) {
            if (current?.length) blocks.push(current)
            current = [line]
        } else if (current) {
            current.push(line)
        }
    }
    if (current?.length) blocks.push(current)

    const txs: RawTransaction[] = []

    for (const block of blocks) {
        if (block.length < 5) continue
        const dateStr = block[0]
        const date = new Date(dateStr)
        if (isNaN(date.getTime())) continue

        // asset: remove parenthetical suffix like (XAU)
        const assetRaw = block[1]?.replace(/\(.*?\)/g, '').trim().toUpperCase() ?? ''
        const asset = assetRaw.match(/[A-Z0-9]+/)?.[0] ?? ''
        if (!asset) continue

        const action = detectAction(block[2] ?? '')
        if (!action) continue

        const leverageStr = block[3] ?? ''
        const leverageMatch = leverageStr.match(/(\d+)/)?.[1]
        const leverage = leverageMatch ? parseInt(leverageMatch) : 1

        const capitalStr = block[4] ?? ''
        const capitalUSDT = parseNum(capitalStr)

        const priceStr = block[5] ?? ''
        const assetPrice = parseNum(priceStr)

        // PnL: look for pattern "±N.NNN  USDT ±N.NN%"
        const blockText = block.join(' ')
        const pnlMatch = blockText.match(/([+-]?\d[\d,.]*)\s+USDT\s+([+-]\d[\d,.]*)\s*%/i)
        let pnl = 0
        let pnlPercent = 0
        if (pnlMatch) {
            pnl = parseFloat(pnlMatch[1].replace(/,/g, ''))
            pnlPercent = parseFloat(pnlMatch[2].replace(/,/g, ''))
        } else {
            // Fallback: look in block[6]+ for standalone signed float
            for (let i = 6; i < block.length; i++) {
                const m = block[i].match(/^([+-]\d[\d,.]*)$/)
                if (m) {
                    pnl = parseFloat(m[1].replace(/,/g, ''))
                    break
                }
            }
        }

        txs.push({ date, asset, action, leverage, capitalUSDT, assetPrice, pnl, pnlPercent })
    }

    return txs
}

// ─── Matching ────────────────────────────────────────────────────────────────

const OPENER_FOR: Record<string, string> = {
    'Vender':       'Comprar',
    'Comprar':      'Vender',   // for shorts
    'Cerrar Long':  'Abrir Long',
    'Cerrar Short': 'Abrir Short',
}

function pairTransactions(txs: RawTransaction[]): CompletedTrade[] {
    const used = new Set<number>()
    const trades: CompletedTrade[] = []

    for (let i = 0; i < txs.length; i++) {
        if (used.has(i)) continue
        const closer = txs[i]

        const isCloser = closer.pnl !== 0 ||
            closer.action === 'Cerrar Long' ||
            closer.action === 'Cerrar Short'
        if (!isCloser) continue

        const expectedOpener = OPENER_FOR[closer.action]
        if (!expectedOpener) continue

        let openerIdx = -1
        for (let j = i + 1; j < txs.length; j++) {
            if (used.has(j)) continue
            const cand = txs[j]
            if (cand.asset === closer.asset && cand.action === expectedOpener) {
                openerIdx = j
                break
            }
        }

        if (openerIdx === -1) {
            used.add(i)
            continue
        }

        const opener = txs[openerIdx]
        used.add(i)
        used.add(openerIdx)

        const durationHours = (closer.date.getTime() - opener.date.getTime()) / 3_600_000

        trades.push({
            date: opener.date.toISOString(),
            closeDate: closer.date.toISOString(),
            asset: opener.asset,
            direction: opener.action,
            leverage: opener.leverage,
            entryPrice: opener.assetPrice,
            exitPrice: closer.assetPrice,
            capital: opener.capitalUSDT,
            pnl: closer.pnl,
            pnlPercent: closer.pnlPercent,
            durationHours: Math.max(0, durationHours),
        })
    }

    return trades.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
}

// ─── Stats ───────────────────────────────────────────────────────────────────

function calculateStats(trades: CompletedTrade[]): TradeStats {
    const totalPnL = trades.reduce((s, t) => s + t.pnl, 0)
    const winners = trades.filter(t => t.pnl > 0)
    const losers  = trades.filter(t => t.pnl < 0)

    const grossProfit = winners.reduce((s, t) => s + t.pnl, 0)
    const grossLoss   = Math.abs(losers.reduce((s, t) => s + t.pnl, 0))
    const profitFactor = grossLoss === 0 ? grossProfit : grossProfit / grossLoss

    const byAsset: Record<string, { pnl: number; count: number; wins: number }> = {}
    let maxGainTrade = trades[0]
    for (const t of trades) {
        if (!byAsset[t.asset]) byAsset[t.asset] = { pnl: 0, count: 0, wins: 0 }
        byAsset[t.asset].pnl += t.pnl
        byAsset[t.asset].count++
        if (t.pnl > 0) byAsset[t.asset].wins++
        if (t.pnl > (maxGainTrade?.pnl ?? -Infinity)) maxGainTrade = t
    }

    const topEntry = Object.entries(byAsset).sort((a, b) => b[1].pnl - a[1].pnl)[0]

    // Max drawdown
    let equity = 0, peak = 0, maxDrawdown = 0
    for (const t of trades) {
        equity += t.pnl
        if (equity > peak) peak = equity
        const dd = peak - equity
        if (dd > maxDrawdown) maxDrawdown = dd
    }

    // Volatility (std dev)
    const mean = totalPnL / trades.length
    const variance = trades.reduce((s, t) => s + Math.pow(t.pnl - mean, 2), 0) / trades.length
    const volatility = Math.sqrt(variance)

    return {
        totalPnL,
        winCount: winners.length,
        lossCount: losers.length,
        winRate: (winners.length / trades.length) * 100,
        avgPnL: totalPnL / trades.length,
        trades: trades.length,
        profitFactor,
        byAsset,
        topAsset: topEntry?.[0] ?? '',
        topAssetPnL: topEntry?.[1].pnl ?? 0,
        maxGainAsset: maxGainTrade?.asset ?? '',
        maxGain: maxGainTrade?.pnl ?? 0,
        maxGainPercent: maxGainTrade?.pnlPercent ?? 0,
        maxDrawdown,
        volatility,
    }
}

function calculateAdvStats(trades: CompletedTrade[]): TradeAdvStats {
    // Streaks
    let maxWin = 0, curWin = 0, maxLoss = 0, curLoss = 0
    for (const t of trades) {
        if (t.pnl > 0) { curWin++; maxWin = Math.max(maxWin, curWin); curLoss = 0 }
        else if (t.pnl < 0) { curLoss++; maxLoss = Math.max(maxLoss, curLoss); curWin = 0 }
    }

    const winners = trades.filter(t => t.pnl > 0)
    const losers  = trades.filter(t => t.pnl < 0)
    const avgWin  = winners.length ? winners.reduce((s, t) => s + t.pnl, 0) / winners.length : 0
    const avgLoss = losers.length ? losers.reduce((s, t) => s + t.pnl, 0) / losers.length : 0
    const rr      = avgLoss !== 0 ? Math.abs(avgWin / avgLoss) : 0
    const winRate = trades.length ? winners.length / trades.length : 0
    const ev      = winRate * avgWin + (1 - winRate) * avgLoss

    const worstTrade = trades.reduce((m, t) => t.pnl < m.pnl ? t : m, trades[0])

    // Best / Worst day
    const byDay: Record<string, number> = {}
    for (const t of trades) {
        const d = t.closeDate.slice(0, 10)
        byDay[d] = (byDay[d] ?? 0) + t.pnl
    }
    const dayEntries = Object.entries(byDay)
    const bestDay  = dayEntries.reduce((m, e) => e[1] > m[1] ? e : m, ['', -Infinity])
    const worstDay = dayEntries.reduce((m, e) => e[1] < m[1] ? e : m, ['', Infinity])

    // By direction
    const byDir: Record<string, { trades: number; pnl: number; wins: number; losses: number }> = {}
    for (const t of trades) {
        if (!byDir[t.direction]) byDir[t.direction] = { trades: 0, pnl: 0, wins: 0, losses: 0 }
        byDir[t.direction].trades++
        byDir[t.direction].pnl += t.pnl
        if (t.pnl > 0) byDir[t.direction].wins++
        else if (t.pnl < 0) byDir[t.direction].losses++
    }

    // PnL by weekday
    const byWeekday = new Array(7).fill(0)
    for (const t of trades) {
        const day = new Date(t.date).getDay()
        byWeekday[day] += t.pnl
    }

    // Leverage distribution
    const levDist: Record<number, number> = {}
    for (const t of trades) levDist[t.leverage] = (levDist[t.leverage] ?? 0) + 1

    // PnL distribution bins
    const bins = [
        { label: '$0–5', min: 0, max: 5 },
        { label: '$5–10', min: 5, max: 10 },
        { label: '$10–20', min: 10, max: 20 },
        { label: '$20–50', min: 20, max: 50 },
        { label: '$50–100', min: 50, max: 100 },
        { label: '$100+', min: 100, max: Infinity },
    ]
    const pnlDist = bins.map(b => ({
        label: b.label,
        count: trades.filter(t => Math.abs(t.pnl) >= b.min && Math.abs(t.pnl) < b.max).length,
    }))

    // Win rate by asset
    const wrByAsset: Record<string, number> = {}
    const assetData: Record<string, { wins: number; total: number }> = {}
    for (const t of trades) {
        if (!assetData[t.asset]) assetData[t.asset] = { wins: 0, total: 0 }
        assetData[t.asset].total++
        if (t.pnl > 0) assetData[t.asset].wins++
    }
    for (const [asset, d] of Object.entries(assetData)) {
        wrByAsset[asset] = (d.wins / d.total) * 100
    }

    // Duration groups
    const dGroups = [
        { label: '< 1h', min: 0, max: 1 },
        { label: '1–24h', min: 1, max: 24 },
        { label: '> 24h', min: 24, max: Infinity },
    ]
    const durationGroups = dGroups.map(g => ({
        label: g.label,
        pnl: trades.filter(t => t.durationHours >= g.min && t.durationHours < g.max).reduce((s, t) => s + t.pnl, 0),
        count: trades.filter(t => t.durationHours >= g.min && t.durationHours < g.max).length,
    }))

    // Top combos
    const combos: Record<string, { count: number; pnl: number; wins: number; pnls: number[] }> = {}
    for (const t of trades) {
        const key = `${t.asset} / ${t.direction} / ${t.leverage}x`
        if (!combos[key]) combos[key] = { count: 0, pnl: 0, wins: 0, pnls: [] }
        combos[key].count++
        combos[key].pnl += t.pnl
        combos[key].pnls.push(t.pnl)
        if (t.pnl > 0) combos[key].wins++
    }
    const topCombos = Object.entries(combos)
        .sort((a, b) => b[1].pnl - a[1].pnl)
        .slice(0, 12)
        .map(([key, d]) => ({
            key,
            count: d.count,
            pnl: d.pnl,
            winRate: (d.wins / d.count) * 100,
            avgPnL: d.pnl / d.count,
            best: Math.max(...d.pnls),
            worst: Math.min(...d.pnls),
        }))

    // Equity curve
    let cum = 0
    const equityCurve = trades.map(t => {
        cum += t.pnl
        return { date: t.closeDate.slice(0, 10), cumPnL: parseFloat(cum.toFixed(4)) }
    })

    const avgLeverage = trades.reduce((s, t) => s + t.leverage, 0) / trades.length
    const avgDuration = trades.reduce((s, t) => s + t.durationHours, 0) / trades.length

    return {
        maxWinStreak: maxWin,
        maxLossStreak: maxLoss,
        avgWin,
        avgLoss,
        riskRewardRatio: rr,
        maxLoss: worstTrade?.pnl ?? 0,
        maxLossPercent: worstTrade?.pnlPercent ?? 0,
        expectedValue: ev,
        avgLeverage,
        avgDurationHours: avgDuration,
        bestDay: bestDay[1] === -Infinity ? 0 : bestDay[1] as number,
        bestDayDate: bestDay[0],
        worstDay: worstDay[1] === Infinity ? 0 : worstDay[1] as number,
        worstDayDate: worstDay[0],
        byDirection: byDir,
        byDayOfWeek: byWeekday,
        leverageDistribution: levDist,
        pnlDistribution: pnlDist,
        winRateByAsset: wrByAsset,
        durationGroups,
        topCombos,
        equityCurve,
        winCount: winners.length,
        lossCount: losers.length,
    }
}

// ─── Route Handler ────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => null)
        const tradingData: string = body?.tradingData ?? ''

        if (!tradingData.trim()) {
            return NextResponse.json({ success: false, error: 'Trading data vacío' }, { status: 400 })
        }

        const allTxs = parseTradesFlexible(tradingData)
        if (allTxs.length === 0) {
            return NextResponse.json(
                { success: false, error: 'No se encontraron transacciones válidas. Verificá el formato.' },
                { status: 400 }
            )
        }

        const trades = pairTransactions(allTxs)
        if (trades.length === 0) {
            return NextResponse.json(
                { success: false, error: `Se parsearon ${allTxs.length} transacciones pero no se encontraron operaciones completas (necesita apertura + cierre).` },
                { status: 400 }
            )
        }

        const stats    = calculateStats(trades)
        const advStats = calculateAdvStats(trades)

        return NextResponse.json({ success: true, data: { trades, stats, advStats } })
    } catch (err) {
        console.error('[trading/analyze]', err)
        return NextResponse.json({ success: false, error: 'Error interno al procesar los datos.' }, { status: 500 })
    }
}
