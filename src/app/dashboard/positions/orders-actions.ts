'use server'

import { createClient } from '@/lib/supabase-server'
import { getAssetPrice } from '@/lib/prices'
import { sanitizeSymbolForYahoo } from '@/lib/market'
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
        executed_price: r.executed_price == null ? null : toNum(r.executed_price),
        executed_quantity: r.executed_quantity == null ? null : toNum(r.executed_quantity),
        created_at: r.created_at,
        triggered_at: r.triggered_at ?? null,
        cancelled_at: r.cancelled_at ?? null,
        last_error: r.last_error ?? null,
    }
}

// ─── Create ───────────────────────────────────────────────────────────────────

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

// ─── Cancel ───────────────────────────────────────────────────────────────────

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

// ─── List ─────────────────────────────────────────────────────────────────────

export async function listPositionOrdersAction(opts?: {
    symbol?: string
    portfolioId?: string
    activeOnly?: boolean
}) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return [] as SerializedPositionOrder[]

    let q = supabase.from('position_orders').select('*').eq('user_id', user.id)
    if (opts?.symbol) q = q.eq('asset_symbol', opts.symbol.toUpperCase())
    if (opts?.portfolioId) q = q.eq('portfolio_id', opts.portfolioId)
    if (opts?.activeOnly !== false) q = q.eq('status', 'PENDING')

    const { data, error } = await q.order('created_at', { ascending: false })
    if (error) {
        console.error('[listPositionOrders]', error)
        return []
    }
    return (data || []).map(rowToOrder)
}

// ─── Quantity resolver ────────────────────────────────────────────────────────

/**
 * Replica la lógica de processPortfolio para calcular la cantidad neta abierta.
 * - LONG BUY (is_short=false): +qty
 * - SHORT BUY (is_short=true): -qty
 * - SELL para cierre short (is_short=true OR qty corriente < 0): +qty  ← igual que finance.ts
 * - SELL para cierre long: -qty
 */
async function resolveOpenQuantity(opts: {
    supabase: Awaited<ReturnType<typeof createClient>>
    userId: string
    portfolioId: string
    symbol: string
}): Promise<number> {
    const { supabase, userId, portfolioId, symbol } = opts
    const { data, error } = await supabase
        .from('transactions')
        .select('quantity, transaction_type, is_short, executed_at')
        .eq('user_id', userId)
        .eq('portfolio_id', portfolioId)
        .eq('asset_symbol', symbol)
        .order('executed_at', { ascending: true })

    if (error || !data) return 0

    let qty = 0
    for (const tx of data) {
        const q = Number(tx.quantity) || 0
        const type = (tx.transaction_type as string).toUpperCase()
        const isShortTx = !!tx.is_short

        if (type === 'BUY' || type === 'TRANSFER_IN') {
            qty += isShortTx ? -q : q
        } else if (type === 'SELL' || type === 'TRANSFER_OUT') {
            // Mirrors finance.ts: isShortTx || position.qty.isNegative()
            if (isShortTx || qty < 0) {
                qty += q   // short close: less negative
            } else {
                qty -= q   // long close: reduce
            }
        }
    }
    return qty
}

// ─── Trigger (single order, price already known) ──────────────────────────────

/**
 * Ejecuta una orden TP/SL usando el precio ya verificado por el caller.
 * No re-fetcha precio ni re-chequea condición — eso ya lo hizo evaluatePendingOrdersAction.
 * Solo hace: claim atómico → insert SELL → notification.
 */
async function executeOrderWithPrice(opts: {
    orderId: string
    livePrice: number
    supabase: Awaited<ReturnType<typeof createClient>>
    userId: string
}): Promise<{ triggered: boolean; reason?: string }> {
    const { orderId, livePrice, supabase, userId } = opts

    const { data: order, error: fetchErr } = await supabase
        .from('position_orders')
        .select('*')
        .eq('id', orderId)
        .eq('user_id', userId)
        .eq('status', 'PENDING')
        .single()

    if (fetchErr || !order) return { triggered: false, reason: 'NOT_FOUND' }

    const openQty = await resolveOpenQuantity({
        supabase,
        userId,
        portfolioId: order.portfolio_id,
        symbol: order.asset_symbol,
    })
    const absOpen = Math.abs(openQty)

    if (absOpen <= 0) {
        await supabase
            .from('position_orders')
            .update({ status: 'CANCELLED', cancelled_at: new Date().toISOString(), last_error: 'Posición ya cerrada' })
            .eq('id', order.id)
        return { triggered: false, reason: 'POSITION_CLOSED' }
    }

    const pct = Math.max(0.01, Math.min(100, toNum(order.close_percentage) || 100))
    const closeQty = (absOpen * pct) / 100
    if (closeQty <= 0) return { triggered: false, reason: 'ZERO_QTY' }

    // Atomic claim — previene doble disparo
    const { data: claimed, error: claimErr } = await supabase
        .from('position_orders')
        .update({
            status: 'TRIGGERED',
            triggered_at: new Date().toISOString(),
            executed_price: livePrice,
            executed_quantity: closeQty,
        })
        .eq('id', order.id)
        .eq('status', 'PENDING')   // solo si sigue PENDING
        .select('id')
        .single()

    if (claimErr || !claimed) return { triggered: false, reason: 'RACE_LOST' }

    // Insert SELL transaction — misma lógica que closePositionAction
    const { data: tx, error: insertErr } = await supabase
        .from('transactions')
        .insert({
            user_id: userId,
            portfolio_id: order.portfolio_id,
            asset_symbol: order.asset_symbol,
            asset_type: order.asset_type,
            transaction_type: 'SELL',
            quantity: closeQty,
            price_per_unit: livePrice,
            currency: 'USD',
            executed_at: new Date().toISOString(),
            notes: `${order.kind === 'TAKE_PROFIT' ? 'Take Profit' : 'Stop Loss'} automático @ $${livePrice}`,
            is_short: !!order.is_short,
            deduct_from_cash: false,   // el SELL agrega cash, no lo descuenta
        })
        .select('id')
        .single()

    if (insertErr || !tx) {
        // Rollback aplicativo: volver a PENDING con error registrado
        await supabase
            .from('position_orders')
            .update({
                status: 'PENDING',
                last_error: insertErr?.message || 'No se pudo insertar la venta',
                executed_price: null,
                executed_quantity: null,
                triggered_at: null,
            })
            .eq('id', order.id)
        console.error('[executeOrderWithPrice] insert failed', insertErr)
        return { triggered: false, reason: `INSERT_FAILED: ${insertErr?.message}` }
    }

    await supabase
        .from('position_orders')
        .update({ executed_transaction_id: tx.id })
        .eq('id', order.id)

    const label = order.kind === 'TAKE_PROFIT' ? '🎯 Take Profit' : '🛡️ Stop Loss'
    await supabase.from('notifications').insert({
        user_id: userId,
        title: `${label} ejecutado — ${order.asset_symbol}`,
        message: `${pct}% de la posición ${order.is_short ? 'corta' : 'larga'} en ${order.asset_symbol} cerrada a $${livePrice.toLocaleString('en-US', { maximumFractionDigits: 6 })}.`,
        type: 'ALERT',
    })

    return { triggered: true }
}

// ─── Trigger (public, desde UI) ───────────────────────────────────────────────

/**
 * Versión pública usada desde el position-detail-panel para disparar manualmente.
 * Fetcha precio fresco y re-verifica condición.
 */
export async function triggerPositionOrderAction(orderId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('No autenticado')

    const { data: order } = await supabase
        .from('position_orders')
        .select('asset_symbol, kind, is_short, trigger_price')
        .eq('id', orderId)
        .eq('user_id', user.id)
        .eq('status', 'PENDING')
        .single()

    if (!order) return { triggered: false, reason: 'NOT_FOUND' as const }

    const livePrice = await getAssetPrice(order.asset_symbol).catch(() => 0)
    if (!livePrice || livePrice <= 0) {
        return { triggered: false, reason: 'NO_PRICE' as const }
    }

    const condition = shouldTriggerOrder({
        kind: order.kind as PositionOrderKind,
        is_short: !!order.is_short,
        trigger_price: toNum(order.trigger_price),
        current_price: livePrice,
    })
    if (!condition) return { triggered: false, reason: 'CONDITION_NOT_MET' as const }

    const result = await executeOrderWithPrice({ orderId, livePrice, supabase, userId: user.id })
    if (result.triggered) {
        revalidatePath('/dashboard/positions')
        revalidatePath('/dashboard')
    }
    return result
}

// ─── Evaluate all pending (watcher) ──────────────────────────────────────────

/**
 * Llamado por OrdersWatcher cada N segundos.
 * FIX crítico: fetcha precio UNA sola vez por símbolo, pasa ese precio a
 * executeOrderWithPrice — no hay double-fetch ni double condition-check.
 * Los triggers se ejecutan en paralelo por símbolo.
 */
export async function evaluatePendingOrdersAction(): Promise<{
    checked: number
    triggered: number
    failed: number
    details: { symbol: string; reason: string }[]
}> {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { checked: 0, triggered: 0, failed: 0, details: [] }

    const { data: orders, error: ordersErr } = await supabase
        .from('position_orders')
        .select('id, asset_symbol, kind, is_short, trigger_price')
        .eq('user_id', user.id)
        .eq('status', 'PENDING')

    if (ordersErr) {
        console.error('[evaluatePending] fetch orders failed', ordersErr)
        return { checked: 0, triggered: 0, failed: 0, details: [] }
    }
    if (!orders || orders.length === 0) {
        return { checked: 0, triggered: 0, failed: 0, details: [] }
    }

    // Una sola pasada de precios — en paralelo por símbolo
    const symbols = Array.from(new Set(orders.map(o => o.asset_symbol)))
    const priceResults = await Promise.allSettled(
        symbols.map(async s => ({ symbol: s, price: await getAssetPrice(s) }))
    )
    const prices = new Map<string, number>()
    for (const r of priceResults) {
        if (r.status === 'fulfilled' && r.value.price > 0) {
            prices.set(r.value.symbol, r.value.price)
        }
    }

    // Filtrar solo las que cruzan condición con el precio ya conocido
    const toFire = orders.filter(o => {
        const price = prices.get(o.asset_symbol)
        if (!price) return false
        return shouldTriggerOrder({
            kind: o.kind as PositionOrderKind,
            is_short: !!o.is_short,
            trigger_price: toNum(o.trigger_price),
            current_price: price,
        })
    })

    if (toFire.length === 0) {
        return { checked: orders.length, triggered: 0, failed: 0, details: [] }
    }

    // Ejecutar en paralelo — cada orden usa el precio ya validado (sin re-fetch)
    const results = await Promise.allSettled(
        toFire.map(o =>
            executeOrderWithPrice({
                orderId: o.id,
                livePrice: prices.get(o.asset_symbol)!,
                supabase,
                userId: user.id,
            })
        )
    )

    let triggered = 0
    let failed = 0
    const details: { symbol: string; reason: string }[] = []

    for (let i = 0; i < results.length; i++) {
        const o = toFire[i]
        const r = results[i]
        if (r.status === 'fulfilled') {
            if (r.value.triggered) {
                triggered++
            } else {
                // NOT_FOUND / RACE_LOST son normales (ya ejecutado por otra tab)
                if (r.value.reason && !['RACE_LOST', 'NOT_FOUND'].includes(r.value.reason)) {
                    failed++
                    details.push({ symbol: o.asset_symbol, reason: r.value.reason ?? 'unknown' })
                    console.error(`[evaluatePending] ${o.asset_symbol} order ${o.id}: ${r.value.reason}`)
                }
            }
        } else {
            failed++
            details.push({ symbol: o.asset_symbol, reason: r.reason?.message ?? 'exception' })
            console.error(`[evaluatePending] ${o.asset_symbol} order ${o.id} threw:`, r.reason)
        }
    }

    if (triggered > 0) {
        revalidatePath('/dashboard/positions')
        revalidatePath('/dashboard')
    }

    return { checked: orders.length, triggered, failed, details }
}

// ─── Historical backcheck ─────────────────────────────────────────────────────

export type HistoricalHit = {
    orderId: string
    kind: PositionOrderKind
    trigger_price: number
    hit_date: string        // ISO date string of the first candle that crossed
    hit_price: number       // actual high or low that crossed
}

/**
 * Fetches daily OHLC from Yahoo Finance between openDate and now,
 * then checks which TP/SL orders had their trigger crossed historically.
 * Returns a list of hits — the caller can decide to auto-execute or warn.
 */
export async function checkHistoricalOrdersAction(params: {
    symbol: string
    is_short: boolean
    openDate: string       // ISO date — the position's first BUY date
    orders: { id: string; kind: PositionOrderKind; trigger_price: number }[]
}): Promise<{ hits: HistoricalHit[]; error?: string }> {
    if (!params.orders.length) return { hits: [] }

    const period1 = Math.floor(new Date(params.openDate).getTime() / 1000)
    const period2 = Math.floor(Date.now() / 1000)

    const yfSymbol = sanitizeSymbolForYahoo(params.symbol)
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yfSymbol)}?interval=1d&period1=${period1}&period2=${period2}`

    try {
        const res = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0',
                'Accept': '*/*',
                'Referer': 'https://finance.yahoo.com/',
            },
            next: { revalidate: 300 },
        })
        if (!res.ok) return { hits: [], error: `Yahoo Finance ${res.status}` }

        const json = await res.json()
        const result = json?.chart?.result?.[0]
        if (!result) return { hits: [], error: 'Sin datos históricos' }

        const timestamps: number[] = result.timestamp ?? []
        const quote = result.indicators?.quote?.[0] ?? {}
        const highs: (number | null)[] = quote.high ?? []
        const lows: (number | null)[] = quote.low ?? []

        const hits: HistoricalHit[] = []

        for (const order of params.orders) {
            for (let i = 0; i < timestamps.length; i++) {
                const high = highs[i]
                const low  = lows[i]
                if (high == null || low == null) continue

                let crossed = false
                let hitPrice = 0

                if (!params.is_short) {
                    if (order.kind === 'TAKE_PROFIT' && high >= order.trigger_price) {
                        crossed = true; hitPrice = high
                    } else if (order.kind === 'STOP_LOSS' && low <= order.trigger_price) {
                        crossed = true; hitPrice = low
                    }
                } else {
                    // Short: TP = price drops below trigger, SL = price rises above
                    if (order.kind === 'TAKE_PROFIT' && low <= order.trigger_price) {
                        crossed = true; hitPrice = low
                    } else if (order.kind === 'STOP_LOSS' && high >= order.trigger_price) {
                        crossed = true; hitPrice = high
                    }
                }

                if (crossed) {
                    const hitDate = new Date(timestamps[i] * 1000).toISOString()
                    hits.push({ orderId: order.id, kind: order.kind, trigger_price: order.trigger_price, hit_date: hitDate, hit_price: hitPrice })
                    break  // first hit only per order
                }
            }
        }

        return { hits }
    } catch (e) {
        console.error('[checkHistoricalOrders]', e)
        return { hits: [], error: e instanceof Error ? e.message : 'Error' }
    }
}

/**
 * Evalúa inmediatamente las órdenes recién creadas contra el precio actual.
 * Para posiciones existentes que ya pueden tener el precio en zona de TP/SL.
 */
export async function evaluateNewOrdersImmediately(orderIds: string[]): Promise<{
    triggered: number
    details: { symbol: string; reason: string }[]
}> {
    if (!orderIds.length) return { triggered: 0, details: [] }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { triggered: 0, details: [] }

    const { data: orders } = await supabase
        .from('position_orders')
        .select('id, asset_symbol, kind, is_short, trigger_price')
        .in('id', orderIds)
        .eq('user_id', user.id)
        .eq('status', 'PENDING')

    if (!orders?.length) return { triggered: 0, details: [] }

    const symbols = Array.from(new Set(orders.map(o => o.asset_symbol)))
    const priceResults = await Promise.allSettled(
        symbols.map(async s => ({ symbol: s, price: await getAssetPrice(s) }))
    )
    const prices = new Map<string, number>()
    for (const r of priceResults) {
        if (r.status === 'fulfilled' && r.value.price > 0) {
            prices.set(r.value.symbol, r.value.price)
        }
    }

    const toFire = orders.filter(o => {
        const price = prices.get(o.asset_symbol)
        if (!price) return false
        return shouldTriggerOrder({
            kind: o.kind as PositionOrderKind,
            is_short: !!o.is_short,
            trigger_price: toNum(o.trigger_price),
            current_price: price,
        })
    })

    if (!toFire.length) return { triggered: 0, details: [] }

    const results = await Promise.allSettled(
        toFire.map(o =>
            executeOrderWithPrice({
                orderId: o.id,
                livePrice: prices.get(o.asset_symbol)!,
                supabase,
                userId: user.id,
            })
        )
    )

    let triggered = 0
    const details: { symbol: string; reason: string }[] = []
    for (let i = 0; i < results.length; i++) {
        const r = results[i]
        if (r.status === 'fulfilled' && r.value.triggered) triggered++
        else if (r.status === 'rejected') {
            details.push({ symbol: toFire[i].asset_symbol, reason: r.reason?.message ?? 'error' })
        }
    }

    if (triggered > 0) {
        revalidatePath('/dashboard/positions')
        revalidatePath('/dashboard')
    }

    return { triggered, details }
}
