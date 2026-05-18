// ─── Types ────────────────────────────────────────────────────────────────────

/** Serializable raw transaction — stored in DB as open_raw_txs for cross-paste matching */
export interface SerializableRawTx {
    date: string   // ISO string
    asset: string
    action: string
    leverage: number
    capitalUSDT: number
    assetPrice: number
    pnl: number
    pnlPercent: number
}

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

export interface AnalysisResult {
    trades: CompletedTrade[]
    stats: TradeStats
    advStats: TradeAdvStats
    /** Openers that had no matching closer in this paste — stored for future cross-paste matching */
    pendingOpeners: SerializableRawTx[]
}

// ─── Parsing ──────────────────────────────────────────────────────────────────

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

export function parseTradesFlexible(raw: string): RawTransaction[] {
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
        const date = new Date(block[0])
        if (isNaN(date.getTime())) continue

        const assetRaw = block[1]?.replace(/\(.*?\)/g, '').trim().toUpperCase() ?? ''
        const asset = assetRaw.match(/[A-Z0-9]+/)?.[0] ?? ''
        if (!asset) continue

        const action = detectAction(block[2] ?? '')
        if (!action) continue

        const leverage = parseInt(block[3]?.match(/(\d+)/)?.[1] ?? '1')
        const capitalUSDT = parseNum(block[4] ?? '0')
        const assetPrice = parseNum(block[5] ?? '0')

        const blockText = block.join(' ')
        const pnlMatch = blockText.match(/([+-]?\d[\d,.]*)\s+USDT\s+([+-]\d[\d,.]*)\s*%/i)
        let pnl = 0, pnlPercent = 0
        if (pnlMatch) {
            pnl = parseFloat(pnlMatch[1].replace(/,/g, ''))
            pnlPercent = parseFloat(pnlMatch[2].replace(/,/g, ''))
        } else {
            for (let i = 6; i < block.length; i++) {
                const m = block[i].match(/^([+-]\d[\d,.]*)$/)
                if (m) { pnl = parseFloat(m[1].replace(/,/g, '')); break }
            }
        }

        txs.push({ date, asset, action, leverage, capitalUSDT, assetPrice, pnl, pnlPercent })
    }
    return txs
}

// ─── Matching ─────────────────────────────────────────────────────────────────

const OPENER_FOR: Record<string, string> = {
    'Vender':       'Comprar',
    'Comprar':      'Vender',
    'Cerrar Long':  'Abrir Long',
    'Cerrar Short': 'Abrir Short',
}

interface PairResult {
    trades: CompletedTrade[]
    pendingOpeners: SerializableRawTx[]   // openers without a closer
}

/**
 * Pairs closers with openers. If `storedOpeners` is provided (from a previous paste),
 * unmatched closers will also try to find their opener there.
 */
export function pairTransactions(
    txs: RawTransaction[],
    storedOpeners: SerializableRawTx[] = [],
): PairResult {
    const used = new Set<number>()
    const trades: CompletedTrade[] = []

    // Convert stored openers to RawTransaction for unified matching
    const stored: (RawTransaction & { fromStore: true })[] = storedOpeners.map(s => ({
        date: new Date(s.date),
        asset: s.asset,
        action: s.action,
        leverage: s.leverage,
        capitalUSDT: s.capitalUSDT,
        assetPrice: s.assetPrice,
        pnl: s.pnl,
        pnlPercent: s.pnlPercent,
        fromStore: true as const,
    }))

    const usedStored = new Set<number>()

    for (let i = 0; i < txs.length; i++) {
        if (used.has(i)) continue
        const closer = txs[i]
        const isCloser = closer.pnl !== 0 || closer.action === 'Cerrar Long' || closer.action === 'Cerrar Short'
        if (!isCloser) continue
        const expectedOpener = OPENER_FOR[closer.action]
        if (!expectedOpener) continue

        // 1. Try to find opener in the new raw data (same paste)
        let openerIdx = -1
        for (let j = i + 1; j < txs.length; j++) {
            if (!used.has(j) && txs[j].asset === closer.asset && txs[j].action === expectedOpener) {
                openerIdx = j; break
            }
        }

        if (openerIdx !== -1) {
            const opener = txs[openerIdx]
            used.add(i); used.add(openerIdx)
            trades.push(buildTrade(opener, closer))
            continue
        }

        // 2. Try stored openers from previous pastes
        let storedOpenerIdx = -1
        for (let k = 0; k < stored.length; k++) {
            if (!usedStored.has(k) && stored[k].asset === closer.asset && stored[k].action === expectedOpener) {
                // Validate: opener must be before closer
                if (stored[k].date <= closer.date) {
                    storedOpenerIdx = k; break
                }
            }
        }

        if (storedOpenerIdx !== -1) {
            const opener = stored[storedOpenerIdx]
            used.add(i); usedStored.add(storedOpenerIdx)
            trades.push(buildTrade(opener, closer))
        } else {
            // closer without opener — skip
            used.add(i)
        }
    }

    // Collect unmatched openers from new txs
    const newPendingOpeners: SerializableRawTx[] = txs
        .filter((tx, i) => !used.has(i) && !isCloserTx(tx))
        .map(tx => ({
            date: tx.date.toISOString(),
            asset: tx.asset,
            action: tx.action,
            leverage: tx.leverage,
            capitalUSDT: tx.capitalUSDT,
            assetPrice: tx.assetPrice,
            pnl: tx.pnl,
            pnlPercent: tx.pnlPercent,
        }))

    // Carry forward stored openers that were NOT consumed
    const remainingStored: SerializableRawTx[] = stored
        .filter((_, k) => !usedStored.has(k))
        .map(s => ({
            date: s.date.toISOString(),
            asset: s.asset,
            action: s.action,
            leverage: s.leverage,
            capitalUSDT: s.capitalUSDT,
            assetPrice: s.assetPrice,
            pnl: s.pnl,
            pnlPercent: s.pnlPercent,
        }))

    const pendingOpeners = dedupeRawTxs([...remainingStored, ...newPendingOpeners])

    return {
        trades: trades.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
        pendingOpeners,
    }
}

function isCloserTx(tx: RawTransaction): boolean {
    return tx.pnl !== 0 || tx.action === 'Cerrar Long' || tx.action === 'Cerrar Short'
}

function buildTrade(opener: RawTransaction, closer: RawTransaction): CompletedTrade {
    return {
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
        durationHours: Math.max(0, (closer.date.getTime() - opener.date.getTime()) / 3_600_000),
    }
}

function dedupeRawTxs(txs: SerializableRawTx[]): SerializableRawTx[] {
    const seen = new Set<string>()
    return txs.filter(t => {
        const key = `${t.date}|${t.asset}|${t.action}|${t.assetPrice}`
        if (seen.has(key)) return false
        seen.add(key); return true
    })
}

// ─── Stats ────────────────────────────────────────────────────────────────────

export function calculateStats(trades: CompletedTrade[]): TradeStats {
    const totalPnL = trades.reduce((s, t) => s + t.pnl, 0)
    const winners = trades.filter(t => t.pnl > 0)
    const losers  = trades.filter(t => t.pnl < 0)
    const grossProfit = winners.reduce((s, t) => s + t.pnl, 0)
    const grossLoss   = Math.abs(losers.reduce((s, t) => s + t.pnl, 0))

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

    let equity = 0, peak = 0, maxDrawdown = 0
    for (const t of trades) {
        equity += t.pnl
        if (equity > peak) peak = equity
        const dd = peak - equity
        if (dd > maxDrawdown) maxDrawdown = dd
    }
    const mean = totalPnL / trades.length
    const variance = trades.reduce((s, t) => s + Math.pow(t.pnl - mean, 2), 0) / trades.length

    return {
        totalPnL, winCount: winners.length, lossCount: losers.length,
        winRate: (winners.length / trades.length) * 100,
        avgPnL: totalPnL / trades.length,
        trades: trades.length,
        profitFactor: grossLoss === 0 ? grossProfit : grossProfit / grossLoss,
        byAsset,
        topAsset: topEntry?.[0] ?? '',
        topAssetPnL: topEntry?.[1].pnl ?? 0,
        maxGainAsset: maxGainTrade?.asset ?? '',
        maxGain: maxGainTrade?.pnl ?? 0,
        maxGainPercent: maxGainTrade?.pnlPercent ?? 0,
        maxDrawdown, volatility: Math.sqrt(variance),
    }
}

export function calculateAdvStats(trades: CompletedTrade[]): TradeAdvStats {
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
    const worstTrade = trades.reduce((m, t) => t.pnl < m.pnl ? t : m, trades[0])

    const byDay: Record<string, number> = {}
    for (const t of trades) { const d = t.closeDate.slice(0, 10); byDay[d] = (byDay[d] ?? 0) + t.pnl }
    const dayEntries = Object.entries(byDay)
    const bestDay  = dayEntries.length ? dayEntries.reduce((m, e) => e[1] > m[1] ? e : m, ['', -Infinity]) : ['', 0]
    const worstDay = dayEntries.length ? dayEntries.reduce((m, e) => e[1] < m[1] ? e : m, ['', Infinity]) : ['', 0]

    const byDir: Record<string, { trades: number; pnl: number; wins: number; losses: number }> = {}
    for (const t of trades) {
        if (!byDir[t.direction]) byDir[t.direction] = { trades: 0, pnl: 0, wins: 0, losses: 0 }
        byDir[t.direction].trades++; byDir[t.direction].pnl += t.pnl
        if (t.pnl > 0) byDir[t.direction].wins++
        else if (t.pnl < 0) byDir[t.direction].losses++
    }

    const byWeekday = new Array(7).fill(0)
    for (const t of trades) byWeekday[new Date(t.date).getDay()] += t.pnl

    const levDist: Record<number, number> = {}
    for (const t of trades) levDist[t.leverage] = (levDist[t.leverage] ?? 0) + 1

    const bins = [
        { label: '$0–5', min: 0, max: 5 }, { label: '$5–10', min: 5, max: 10 },
        { label: '$10–20', min: 10, max: 20 }, { label: '$20–50', min: 20, max: 50 },
        { label: '$50–100', min: 50, max: 100 }, { label: '$100+', min: 100, max: Infinity },
    ]
    const pnlDist = bins.map(b => ({
        label: b.label,
        count: trades.filter(t => Math.abs(t.pnl) >= b.min && Math.abs(t.pnl) < b.max).length,
    }))

    const assetData: Record<string, { wins: number; total: number }> = {}
    for (const t of trades) {
        if (!assetData[t.asset]) assetData[t.asset] = { wins: 0, total: 0 }
        assetData[t.asset].total++
        if (t.pnl > 0) assetData[t.asset].wins++
    }
    const wrByAsset: Record<string, number> = {}
    for (const [a, d] of Object.entries(assetData)) wrByAsset[a] = (d.wins / d.total) * 100

    const dGroups = [{ label: '< 1h', min: 0, max: 1 }, { label: '1–24h', min: 1, max: 24 }, { label: '> 24h', min: 24, max: Infinity }]
    const durationGroups = dGroups.map(g => ({
        label: g.label,
        pnl: trades.filter(t => t.durationHours >= g.min && t.durationHours < g.max).reduce((s, t) => s + t.pnl, 0),
        count: trades.filter(t => t.durationHours >= g.min && t.durationHours < g.max).length,
    }))

    const combos: Record<string, { count: number; pnl: number; wins: number; pnls: number[] }> = {}
    for (const t of trades) {
        const key = `${t.asset} / ${t.direction} / ${t.leverage}x`
        if (!combos[key]) combos[key] = { count: 0, pnl: 0, wins: 0, pnls: [] }
        combos[key].count++; combos[key].pnl += t.pnl; combos[key].pnls.push(t.pnl)
        if (t.pnl > 0) combos[key].wins++
    }
    const topCombos = Object.entries(combos).sort((a, b) => b[1].pnl - a[1].pnl).slice(0, 12).map(([key, d]) => ({
        key, count: d.count, pnl: d.pnl,
        winRate: (d.wins / d.count) * 100,
        avgPnL: d.pnl / d.count,
        best: Math.max(...d.pnls), worst: Math.min(...d.pnls),
    }))

    let cum = 0
    const equityCurve = trades.map(t => { cum += t.pnl; return { date: t.closeDate.slice(0, 10), cumPnL: parseFloat(cum.toFixed(4)) } })

    return {
        maxWinStreak: maxWin, maxLossStreak: maxLoss, avgWin, avgLoss,
        riskRewardRatio: rr, maxLoss: worstTrade?.pnl ?? 0, maxLossPercent: worstTrade?.pnlPercent ?? 0,
        expectedValue: winRate * avgWin + (1 - winRate) * avgLoss,
        avgLeverage: trades.reduce((s, t) => s + t.leverage, 0) / trades.length,
        avgDurationHours: trades.reduce((s, t) => s + t.durationHours, 0) / trades.length,
        bestDay: typeof bestDay[1] === 'number' ? bestDay[1] : 0,
        bestDayDate: String(bestDay[0]),
        worstDay: typeof worstDay[1] === 'number' ? worstDay[1] : 0,
        worstDayDate: String(worstDay[0]),
        byDirection: byDir, byDayOfWeek: byWeekday, leverageDistribution: levDist,
        pnlDistribution: pnlDist, winRateByAsset: wrByAsset, durationGroups, topCombos, equityCurve,
        winCount: winners.length, lossCount: losers.length,
    }
}

// ─── High-level helpers ───────────────────────────────────────────────────────

export function analyzeRaw(
    raw: string,
    storedOpeners: SerializableRawTx[] = [],
): { error: string } | AnalysisResult {
    const txs = parseTradesFlexible(raw)
    if (txs.length === 0) return { error: 'No se encontraron transacciones válidas. Verificá el formato (fecha YYYY-MM-DD HH:MM:SS en cada bloque).' }

    const { trades, pendingOpeners } = pairTransactions(txs, storedOpeners)
    if (trades.length === 0) {
        const openers = txs.filter(t => !isCloserTx(t)).length
        const closers = txs.filter(t => isCloserTx(t)).length
        return {
            error: `Se parsearon ${txs.length} transacciones (${openers} aperturas, ${closers} cierres) pero no se pudieron emparejar. ` +
                   `Asegurate de pegar el historial completo que incluye tanto la apertura como el cierre de cada operación.`,
        }
    }

    return { trades, stats: calculateStats(trades), advStats: calculateAdvStats(trades), pendingOpeners }
}

export function mergeTrades(existing: CompletedTrade[], incoming: CompletedTrade[]): CompletedTrade[] {
    const existingKeys = new Set(existing.map(t => `${t.date}|${t.asset}|${t.pnl}`))
    const newUnique = incoming.filter(t => !existingKeys.has(`${t.date}|${t.asset}|${t.pnl}`))
    return [...existing, ...newUnique].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
}
