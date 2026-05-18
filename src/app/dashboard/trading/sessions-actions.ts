'use server'

import { createClient } from '@/lib/supabase-server'
import {
    analyzeRaw, mergeTrades, calculateStats, calculateAdvStats,
    parseTradesFlexible,
    type CompletedTrade, type TradeStats, type TradeAdvStats, type SerializableRawTx,
} from '@/lib/trading-analyzer'

export type SessionSummary = {
    id: string
    name: string
    total_pnl: number
    trades_count: number
    created_at: string
    updated_at: string
}

export type SessionFull = SessionSummary & {
    trades: CompletedTrade[]
    stats: TradeStats
    advStats: TradeAdvStats
    pendingOpeners: SerializableRawTx[]
}

// ─── List ─────────────────────────────────────────────────────────────────────

export async function listSessionsAction(): Promise<SessionSummary[]> {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return []
    const { data, error } = await supabase
        .from('trading_sessions')
        .select('id, name, total_pnl, trades_count, created_at, updated_at')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false })
    if (error) { console.error('[listSessions]', error); return [] }
    return (data ?? []).map(r => ({
        id: r.id, name: r.name,
        total_pnl: Number(r.total_pnl ?? 0),
        trades_count: r.trades_count ?? 0,
        created_at: r.created_at, updated_at: r.updated_at,
    }))
}

// ─── Load ─────────────────────────────────────────────────────────────────────

export async function loadSessionAction(id: string): Promise<SessionFull | null> {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null
    const { data, error } = await supabase
        .from('trading_sessions')
        .select('*')
        .eq('id', id)
        .eq('user_id', user.id)
        .single()
    if (error) { console.error('[loadSession]', error); return null }
    if (!data) return null
    return {
        id: data.id, name: data.name,
        total_pnl: Number(data.total_pnl ?? 0),
        trades_count: data.trades_count ?? 0,
        created_at: data.created_at, updated_at: data.updated_at,
        trades: ((data.trades ?? []) as unknown) as CompletedTrade[],
        stats: data.stats as unknown as TradeStats,
        advStats: (data.adv_stats as unknown) as TradeAdvStats,
        pendingOpeners: (((data as any).open_raw_txs ?? []) as unknown) as SerializableRawTx[],
    }
}

// ─── Save (new session) ───────────────────────────────────────────────────────

export async function saveSessionAction(params: {
    name: string
    trades: CompletedTrade[]
    stats: TradeStats
    advStats: TradeAdvStats
    pendingOpeners: SerializableRawTx[]
}): Promise<SessionFull | { error: string }> {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'No autenticado' }

    const name = params.name.trim() || `Sesión ${new Date().toLocaleDateString('es-ES')}`
    const payload: Record<string, unknown> = {
        user_id: user.id,
        name,
        trades: params.trades,
        stats: params.stats,
        adv_stats: params.advStats,
        open_raw_txs: params.pendingOpeners,
        total_pnl: params.stats.totalPnL,
        trades_count: params.trades.length,
    }

    const { data, error } = await supabase
        .from('trading_sessions')
        .insert(payload as any)
        .select('id, created_at, updated_at')
        .single()

    if (error) { console.error('[saveSession]', error); return { error: error.message } }
    return {
        id: data.id, name,
        total_pnl: params.stats.totalPnL,
        trades_count: params.trades.length,
        created_at: data.created_at, updated_at: data.updated_at,
        trades: params.trades, stats: params.stats,
        advStats: params.advStats, pendingOpeners: params.pendingOpeners,
    }
}

// ─── Delete ───────────────────────────────────────────────────────────────────

export async function deleteSessionAction(id: string): Promise<void> {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { error } = await supabase.from('trading_sessions').delete().eq('id', id).eq('user_id', user.id)
    if (error) console.error('[deleteSession]', error)
}

// ─── Preview (dry-run, no DB write) ──────────────────────────────────────────

export type AppendPreview = {
    rawTxCount: number       // transactions parsed from raw text
    newTradeCount: number    // complete new trades that would be added
    duplicateCount: number   // trades already in session
    pendingOpenerCount: number
    newTrades: CompletedTrade[]
    error?: string
}

export async function previewAppendAction(params: {
    sessionId: string
    rawData: string
}): Promise<AppendPreview> {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { rawTxCount: 0, newTradeCount: 0, duplicateCount: 0, pendingOpenerCount: 0, newTrades: [], error: 'No autenticado' }

    const rawTxs = parseTradesFlexible(params.rawData)

    const { data: existing } = await supabase
        .from('trading_sessions')
        .select('trades, open_raw_txs')
        .eq('id', params.sessionId)
        .eq('user_id', user.id)
        .single()

    const storedOpeners: SerializableRawTx[] = (((existing as any)?.open_raw_txs ?? []) as unknown) as SerializableRawTx[]
    const existingTrades: CompletedTrade[] = (((existing as any)?.trades ?? []) as unknown) as CompletedTrade[]

    const parsed = analyzeRaw(params.rawData, storedOpeners)
    if ('error' in parsed) {
        return { rawTxCount: rawTxs.length, newTradeCount: 0, duplicateCount: 0, pendingOpenerCount: 0, newTrades: [], error: parsed.error }
    }

    const existingKeys = new Set(existingTrades.map(t => `${t.date}|${t.asset}|${t.pnl}`))
    const newTrades = parsed.trades.filter(t => !existingKeys.has(`${t.date}|${t.asset}|${t.pnl}`))

    return {
        rawTxCount: rawTxs.length,
        newTradeCount: newTrades.length,
        duplicateCount: parsed.trades.length - newTrades.length,
        pendingOpenerCount: parsed.pendingOpeners.length,
        newTrades,
    }
}

// ─── Append ───────────────────────────────────────────────────────────────────

export async function appendToSessionAction(params: {
    sessionId: string
    rawData: string
}): Promise<SessionFull | { error: string }> {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'No autenticado' }

    // Load full session
    const { data: existing, error: loadErr } = await supabase
        .from('trading_sessions')
        .select('*')
        .eq('id', params.sessionId)
        .eq('user_id', user.id)
        .single()

    if (loadErr) { console.error('[appendToSession load]', loadErr); return { error: `No se pudo cargar la sesión: ${loadErr.message}` } }
    if (!existing) return { error: 'Sesión no encontrada' }

    const storedOpeners: SerializableRawTx[] = (((existing as any).open_raw_txs ?? []) as unknown) as SerializableRawTx[]
    const existingTrades: CompletedTrade[] = ((existing.trades ?? []) as unknown) as CompletedTrade[]

    // Parse + match (uses storedOpeners for cross-paste matching)
    const parsed = analyzeRaw(params.rawData, storedOpeners)
    if ('error' in parsed) {
        console.error('[appendToSession parse]', parsed.error)
        return { error: parsed.error }
    }

    // Merge — de-duplicate by (date|asset|pnl)
    const merged = mergeTrades(existingTrades, parsed.trades)
    const addedCount = merged.length - existingTrades.length

    if (addedCount === 0) {
        const msg = parsed.trades.length === 0
            ? 'No se encontraron operaciones completas en el texto pegado.'
            : `Se encontraron ${parsed.trades.length} operación(es) pero todas ya existen en la sesión.`
        return { error: msg }
    }

    const stats    = calculateStats(merged)
    const advStats = calculateAdvStats(merged)

    const updatePayload: Record<string, unknown> = {
        trades: merged,
        stats,
        adv_stats: advStats,
        open_raw_txs: parsed.pendingOpeners,
        total_pnl: stats.totalPnL,
        trades_count: merged.length,
        updated_at: new Date().toISOString(),
    }

    const { error: updateError } = await supabase
        .from('trading_sessions')
        .update(updatePayload as any)
        .eq('id', params.sessionId)
        .eq('user_id', user.id)

    if (updateError) { console.error('[appendToSession update]', updateError); return { error: `Error al guardar: ${updateError.message}` } }

    return {
        id: existing.id, name: existing.name,
        total_pnl: stats.totalPnL,
        trades_count: merged.length,
        created_at: existing.created_at,
        updated_at: new Date().toISOString(),
        trades: merged, stats, advStats,
        pendingOpeners: parsed.pendingOpeners,
    }
}
