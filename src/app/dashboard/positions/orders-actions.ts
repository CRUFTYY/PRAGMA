'use server'

import { createClient } from '@/lib/supabase-server'
import { getAssetPrice } from '@/lib/prices'
import { revalidatePath } from 'next/cache'
import {
    createPositionOrdersSchema,
    shouldTriggerOrder,
    type PositionOrderKind,
    type PositionOrderStatus,
} from '@/lib/validations/position-order'

export type SerializedPositionOrder = {
    id: string
    portfolio_id: string
    asset_symbol: string
    asset_type: string
    is_short: boolean
    kind: PositionOrderKind
    status: PositionOrderStatus
    trigger_price: number
    close_percentage: number
    level: number
    label: string | null
    source_transaction_id: string | null
    executed_transaction_id: string | null
    executed_price: number | null
    executed_quantity: number | null
    created_at: string
    triggered_at: string | null
    cancelled_at: string | null
    last_error: string | null
}

function toNum(v: unknown): number {
    if (v === null || v === undefined) return 0
    const n = typeof v === 'number' ? v : Number(v)
    return Number.isFinite(n) ? n : 0
}

function rowToOrder(r: any): SerializedPositionOrder {
    return {
        id: r.id,
        portfolio_id: r.portfolio_id,
        asset_symbol: r.asset_symbol,
        asset_type: r.asset_type,
        is_short: !!r.is_short,
        kind: r.kind,
        status: r.status,
        trigger_price: toNum(r.trigger_price),
        close_percentage: toNum(r.close_percentage),
        level: Number(r.level || 1),
        label: r.label ?? null,
        source_transaction_id: r.source_transaction_id ?? null,
        executed_transaction_id: r.executed_transaction_id ?? null,
        executed_price: r.executed_price === null || r.executed_price === undefined ? null : toNum(r.executed_price),
        executed_quantity: r.executed_quantity === null || r.executed_quantity === undefined ? null : toNum(r.executed_quantity),
        created_at: r.created_at,
        triggered_at: r.triggered_at ?? null,
        cancelled_at: r.cancelled_at ?? null,
        last_error: r.last_error ?? null,
    }
}

export async function createPositionOrdersAction(input: unknown) {
    const parsed = createPositionOrdersSchema.safeParse(input)
    if (!parsed.success) {
        const msg = parsed.error.issues.map(i => i.message).join('; ')
        throw new Error(msg)
    }
    const data = parsed.data

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('No autenticado')

    // Numera niveles por tipo respetando orden de envío
    let tpIdx = 0
    let slIdx = 0
    const rows = data.levels.map(l => {
        const level = l.kind === 'TAKE_PROFIT' ? ++tpIdx : ++slIdx
        return {
            user_id: user.id,
            portfolio_id: data.portfolio_id,
            asset_symbol: data.asset_symbol,
            asset_type: data.asset_type,
            is_short: data.is_short,
            kind: l.kind,
            status: 'PENDING' as const,
            trigger_price: l.trigger_price,
            close_percentage: l.close_percentage,
            level,
            label: l.label ?? null,
            source_transaction_id: data.source_transaction_id ?? null,
        }
    })

    const { data: inserted, error } = await supabase
        .from('position_orders')
        .insert(rows)
        .select('*')

    if (error) throw new Error(error.message)

    revalidatePath('/dashboard/positions')
    revalidatePath('/dashboard')
    return (inserted || []).map(rowToOrder)
}

export async function cancelPositionOrderAction(orderId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('No autenticado')

    const { error } = await supabase
        .from('position_orders')
        .update({ status: 'CANCELLED', cancelled_at: new Date().toISOString() })
        .eq('id', orderId)
        .eq('user_id', user.id)
        .eq('status', 'PENDING')

    if (error) throw new Error(error.message)

    revalidatePath('/dashboard/positions')
    revalidatePath('/dashboard')
}

export async function listPositionOrdersAction(opts?: { symbol?: string; portfolioId?: string; activeOnly?: boolean }) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return [] as SerializedPositionOrder[]

    let q = supabase.from('position_orders').select('*').eq('user_id', user.id)
    if (opts?.symbol) q = q.eq('asset_symbol', opts.symbol.toUpperCase())
    if (opts?.portfolioId) q = q.eq('portfolio_id', opts.portfolioId)
    if (opts?.activeOnly !== false) q = q.eq('status', 'PENDING')

    const { data, error } = await q.order('created_at', { ascending: false })
    if (error) {
        console.error('listPositionOrdersAction', error)
        return []
    }
    return (data || []).map(rowToOrder)
}

/**
 * Resuelve la cantidad abierta neta para un símbolo (long: positiva, short: negativa).
 * Mismo criterio que processPortfolio: BUY suma, SELL resta, TRANSFER_IN/OUT idem.
 */
async function resolveOpenQuantity(opts: {
    supabase: Awaited<ReturnType<typeof createClient>>
    userId: string
    portfolioId: string
    symbol: string
    isShort: boolean
}): Promise<number> {
    const { supabase, userId, portfolioId, symbol, isShort } = opts
    const { data, error } = await supabase
        .from('transactions')
        .select('quantity, transaction_type, is_short')
        .eq('user_id', userId)
        .eq('portfolio_id', portfolioId)
        .eq('asset_symbol', symbol)

    if (error || !data) return 0

    let qty = 0
    for (const tx of data) {
        const q = Number(tx.quantity) || 0
        const sign = tx.transaction_type === 'BUY' || tx.transaction_type === 'TRANSFER_IN' ? 1
            : tx.transaction_type === 'SELL' || tx.transaction_type === 'TRANSFER_OUT' ? -1
            : 0
        if (sign === 0) continue
        const adjusted = (tx.is_short ? -1 : 1) * sign * q
        qty += adjusted
    }
    // Para una posición SHORT esperamos qty < 0; para LONG, qty > 0.
    return qty
}

/**
 * Re-valida en servidor que la condición sigue cumpliéndose, inserta el SELL
 * proporcional al close_percentage, marca la orden como TRIGGERED, crea una
 * notificación al usuario, todo en una operación atómica de aplicación.
 */
export async function triggerPositionOrderAction(orderId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('No autenticado')

    const { data: order, error: fetchErr } = await supabase
        .from('position_orders')
        .select('*')
        .eq('id', orderId)
        .eq('user_id', user.id)
        .eq('status', 'PENDING')
        .single()

    if (fetchErr || !order) return { triggered: false, reason: 'NOT_FOUND' as const }

    const livePrice = await getAssetPrice(order.asset_symbol).catch(() => 0)
    if (!livePrice || livePrice <= 0) {
        return { triggered: false, reason: 'NO_PRICE' as const }
    }

    const condition = shouldTriggerOrder({
        kind: order.kind,
        is_short: !!order.is_short,
        trigger_price: toNum(order.trigger_price),
        current_price: livePrice,
    })
    if (!condition) return { triggered: false, reason: 'CONDITION_NOT_MET' as const }

    const openQty = await resolveOpenQuantity({
        supabase,
        userId: user.id,
        portfolioId: order.portfolio_id,
        symbol: order.asset_symbol,
        isShort: !!order.is_short,
    })
    const absOpen = Math.abs(openQty)
    if (absOpen <= 0) {
        await supabase
            .from('position_orders')
            .update({ status: 'CANCELLED', cancelled_at: new Date().toISOString(), last_error: 'Posición ya cerrada' })
            .eq('id', order.id)
        return { triggered: false, reason: 'POSITION_CLOSED' as const }
    }

    const pct = Math.max(0, Math.min(100, toNum(order.close_percentage) || 100))
    const closeQty = (absOpen * pct) / 100
    if (closeQty <= 0) return { triggered: false, reason: 'ZERO_QTY' as const }

    // Reservar la orden marcándola como TRIGGERED ANTES de insertar la venta
    // (evita doble disparo si dos requests entran a la vez).
    const { data: claimed, error: claimErr } = await supabase
        .from('position_orders')
        .update({
            status: 'TRIGGERED',
            triggered_at: new Date().toISOString(),
            executed_price: livePrice,
            executed_quantity: closeQty,
        })
        .eq('id', order.id)
        .eq('status', 'PENDING')
        .select('*')
        .single()

    if (claimErr || !claimed) return { triggered: false, reason: 'RACE_LOST' as const }

    const { data: tx, error: insertErr } = await supabase
        .from('transactions')
        .insert({
            user_id: user.id,
            portfolio_id: order.portfolio_id,
            asset_symbol: order.asset_symbol,
            asset_type: order.asset_type,
            transaction_type: 'SELL',
            quantity: closeQty,
            price_per_unit: livePrice,
            currency: 'USD',
            executed_at: new Date().toISOString(),
            notes: `${order.kind === 'TAKE_PROFIT' ? 'Take Profit' : 'Stop Loss'} automático @ ${livePrice}`,
            is_short: !!order.is_short,
        })
        .select('id')
        .single()

    if (insertErr || !tx) {
        // Rollback aplicativo: revertir orden a PENDING + registrar error
        await supabase
            .from('position_orders')
            .update({
                status: 'FAILED',
                last_error: insertErr?.message || 'No se pudo insertar la venta',
                executed_price: null,
                executed_quantity: null,
                triggered_at: null,
            })
            .eq('id', order.id)
        throw new Error(insertErr?.message || 'Fallo al ejecutar la orden')
    }

    await supabase
        .from('position_orders')
        .update({ executed_transaction_id: tx.id })
        .eq('id', order.id)

    await supabase.from('notifications').insert({
        user_id: user.id,
        title: `${order.kind === 'TAKE_PROFIT' ? '🎯 Take Profit ejecutado' : '🛡️ Stop Loss ejecutado'} — ${order.asset_symbol}`,
        message: `${pct}% de la posición ${order.is_short ? 'corta' : 'larga'} en ${order.asset_symbol} cerrada automáticamente a $${livePrice.toLocaleString('en-US', { maximumFractionDigits: 6 })}.`,
        type: 'ALERT',
    })

    revalidatePath('/dashboard/positions')
    revalidatePath('/dashboard')

    return { triggered: true, executedPrice: livePrice, executedQty: closeQty }
}

/**
 * Endpoint usado por OrdersWatcher cliente. Evalúa todas las órdenes activas
 * del usuario, sólo dispara las que cruzan condición. Resiliente a errores
 * individuales.
 */
export async function evaluatePendingOrdersAction(): Promise<{
    checked: number
    triggered: number
    failed: number
}> {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { checked: 0, triggered: 0, failed: 0 }

    const { data: orders } = await supabase
        .from('position_orders')
        .select('id, asset_symbol, kind, is_short, trigger_price')
        .eq('user_id', user.id)
        .eq('status', 'PENDING')

    if (!orders || orders.length === 0) return { checked: 0, triggered: 0, failed: 0 }

    // Una sola pasada de precios por símbolo único
    const symbols = Array.from(new Set(orders.map(o => o.asset_symbol)))
    const priceEntries = await Promise.all(symbols.map(async s => {
        const p = await getAssetPrice(s).catch(() => 0)
        return [s, p] as const
    }))
    const prices = new Map(priceEntries)

    let triggered = 0
    let failed = 0

    for (const o of orders) {
        const price = prices.get(o.asset_symbol) || 0
        if (!price) continue
        const hit = shouldTriggerOrder({
            kind: o.kind,
            is_short: !!o.is_short,
            trigger_price: toNum(o.trigger_price),
            current_price: price,
        })
        if (!hit) continue
        try {
            const res = await triggerPositionOrderAction(o.id)
            if (res.triggered) triggered++
        } catch (e) {
            console.error('evaluatePendingOrdersAction trigger failed', o.id, e)
            failed++
        }
    }

    return { checked: orders.length, triggered, failed }
}
