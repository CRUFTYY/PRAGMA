'use server'

import { createClient } from '@/lib/supabase-server'
import { analyzeRaw, mergeTrades, calculateStats, calculateAdvStats } from '@/lib/trading-analyzer'
import type { CompletedTrade, TradeStats, TradeAdvStats } from '@/lib/trading-analyzer'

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
}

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
        trades: data.trades as CompletedTrade[],
        stats: data.stats as TradeStats,
        advStats: data.adv_stats as TradeAdvStats,
    }
}

export async function saveSessionAction(params: {
    name: string
    trades: CompletedTrade[]
    stats: TradeStats
    advStats: TradeAdvStats
}): Promise<{ id: string } | { error: string }> {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'No autenticado' }

    const { data, error } = await supabase
        .from('trading_sessions')
        .insert({
            user_id: user.id,
            name: params.name.trim() || `Sesión ${new Date().toLocaleDateString('es-ES')}`,
            trades: params.trades as any,
            stats: params.stats as any,
            adv_stats: params.advStats as any,
            total_pnl: params.stats.totalPnL,
            trades_count: params.trades.length,
        })
        .select('id')
        .single()

    if (error) return { error: error.message }
    return { id: data.id }
}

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

export async function appendToSessionAction(params: {
    sessionId: string
    rawData: string
}): Promise<SessionFull | { error: string }> {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'No autenticado' }

    // Load existing
    const { data: existing } = await supabase
        .from('trading_sessions')
        .select('*')
        .eq('id', params.sessionId)
        .eq('user_id', user.id)
        .single()

    if (!existing) return { error: 'Sesión no encontrada' }

    // Parse new data
    const newResult = analyzeRaw(params.rawData)
    if ('error' in newResult) return { error: newResult.error }

    // Merge, de-duplicate by (date|asset|pnl), recalculate
    const merged = mergeTrades(existing.trades as CompletedTrade[], newResult.trades)
    if (merged.length === (existing.trades as CompletedTrade[]).length) {
        return { error: 'No se encontraron operaciones nuevas (todas ya existían en la sesión).' }
    }

    const stats    = calculateStats(merged)
    const advStats = calculateAdvStats(merged)

    const { error } = await supabase
        .from('trading_sessions')
        .update({
            trades: merged as any,
            stats: stats as any,
            adv_stats: advStats as any,
            total_pnl: stats.totalPnL,
            trades_count: merged.length,
            updated_at: new Date().toISOString(),
        })
        .eq('id', params.sessionId)

    if (error) return { error: error.message }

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
    }
}
