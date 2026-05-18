'use server'

import { createClient } from '@/lib/supabase-server'
import {
    analyzeRaw, mergeTrades, calculateStats, calculateAdvStats,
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

    const { data } = await supabase
        .from('trading_sessions')
        .select('id, name, total_pnl, trades_count, created_at, updated_at')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false })

    return (data ?? []).map(r => ({
        id: r.id,
        name: r.name,
        total_pnl: Number(r.total_pnl ?? 0),
        trades_count: r.trades_count ?? 0,
        created_at: r.created_at,
        updated_at: r.updated_at,
    }))
}

// ─── Load ─────────────────────────────────────────────────────────────────────

export async function loadSessionAction(id: string): Promise<SessionFull | null> {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    const { data } = await supabase
        .from('trading_sessions')
        .select('*')
        .eq('id', id)
        .eq('user_id', user.id)
        .single()

    if (!data) return null

    return {
        id: data.id,
        name: data.name,
        total_pnl: Number(data.total_pnl ?? 0),
        trades_count: data.trades_count ?? 0,
        created_at: data.created_at,
        updated_at: data.updated_at,
        trades: (data.trades ?? []) as CompletedTrade[],
        stats: data.stats as TradeStats,
        advStats: data.adv_stats as TradeAdvStats,
        pendingOpeners: ((data as any).open_raw_txs ?? []) as SerializableRawTx[],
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

    const { data, error } = await supabase
        .from('trading_sessions')
        .insert({
            user_id: user.id,
            name,
            trades: params.trades as any,
            stats: params.stats as any,
            adv_stats: params.advStats as any,
            open_raw_txs: params.pendingOpeners as any,
            total_pnl: params.stats.totalPnL,
            trades_count: params.trades.length,
        } as any)
        .select('id, created_at, updated_at')
        .single()

    if (error) return { error: error.message }

    return {
        id: data.id,
        name,
        total_pnl: params.stats.totalPnL,
        trades_count: params.trades.length,
        created_at: data.created_at,
        updated_at: data.updated_at,
        trades: params.trades,
        stats: params.stats,
        advStats: params.advStats,
        pendingOpeners: params.pendingOpeners,
    }
}

// ─── Delete ───────────────────────────────────────────────────────────────────

export async function deleteSessionAction(id: string): Promise<void> {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase
        .from('trading_sessions')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)
}

// ─── Append ───────────────────────────────────────────────────────────────────

export async function appendToSessionAction(params: {
    sessionId: string
    rawData: string
}): Promise<SessionFull | { error: string; parsed?: number }> {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'No autenticado' }

    const { data: existing } = await supabase
        .from('trading_sessions')
        .select('*')
        .eq('id', params.sessionId)
        .eq('user_id', user.id)
        .single()

    if (!existing) return { error: 'Sesión no encontrada' }

    const storedOpeners: SerializableRawTx[] = ((existing as any).open_raw_txs ?? []) as SerializableRawTx[]

    // Parse new data using stored openers for cross-paste matching
    const newResult = analyzeRaw(params.rawData, storedOpeners)
    if ('error' in newResult) return { error: newResult.error }

    const existingTrades = (existing.trades ?? []) as CompletedTrade[]
    const merged = mergeTrades(existingTrades, newResult.trades)
    const addedCount = merged.length - existingTrades.length

    if (addedCount === 0) {
        return {
            error: `Se parsearon ${newResult.trades.length} operaciones del texto pero todas ya existían en la sesión. ` +
                   `Si las posiciones se abrieron antes del período pegado, ya están registradas como pendientes.`,
        }
    }

    const stats    = calculateStats(merged)
    const advStats = calculateAdvStats(merged)

    const { error: updateError } = await supabase
        .from('trading_sessions')
        .update({
            trades: merged as any,
            stats: stats as any,
            adv_stats: advStats as any,
            open_raw_txs: newResult.pendingOpeners as any,
            total_pnl: stats.totalPnL,
            trades_count: merged.length,
            updated_at: new Date().toISOString(),
        } as any)
        .eq('id', params.sessionId)

    if (updateError) return { error: updateError.message }

    return {
        id: existing.id,
        name: existing.name,
        total_pnl: stats.totalPnL,
        trades_count: merged.length,
        created_at: existing.created_at,
        updated_at: new Date().toISOString(),
        trades: merged,
        stats,
        advStats,
        pendingOpeners: newResult.pendingOpeners,
    }
}
