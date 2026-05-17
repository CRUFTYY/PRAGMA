import { NextResponse } from 'next/server'

/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  POSITION ORDERS CRON — DESACTIVADO POR AHORA
 * ─────────────────────────────────────────────────────────────────────────────
 *
 *  Estado actual:
 *    • La feature de Take Profit / Stop Loss corre client-side: el componente
 *      <OrdersWatcher /> en el layout del dashboard llama a
 *      `evaluatePendingOrdersAction()` mientras el usuario tiene la app abierta.
 *    • No se envían emails ni notificaciones push si el usuario está offline.
 *
 *  Cómo activar (cuando se tenga plan Vercel Pro + cron cada minuto):
 *    1) Descomentar el handler `GET` de más abajo.
 *    2) Registrar el cron en `vercel.json` (o `vercel.ts`):
 *
 *         {
 *           "crons": [
 *             { "path": "/api/cron/check-orders", "schedule": "*\/1 * * * *" }
 *           ]
 *         }
 *
 *    3) Definir `CRON_SECRET` en las variables de entorno.
 *    4) (Opcional) Restringir a usuarios PRO para no inflar costos:
 *       filtrar `position_orders` por usuarios con `profiles.is_pro = true`.
 *
 *  Mientras tanto, este endpoint responde 503 para evitar disparos accidentales.
 *  El código real de evaluación vive en
 *    src/app/dashboard/positions/orders-actions.ts → evaluatePendingOrdersAction
 *  y se invoca como server action desde el cliente.
 */

export async function GET() {
    return new NextResponse('Cron de TP/SL desactivado. Ver comentarios del archivo.', { status: 503 })
}

/*
// ─── DESCOMENTAR CUANDO SE ACTIVE EL PLAN PRO + CRON DE VERCEL ──────────────
import crypto from 'crypto'
import prisma from '@/lib/prisma'
import { getAssetPrice } from '@/lib/prices'
import { shouldTriggerOrder } from '@/lib/validations/position-order'

export async function GET(req: Request) {
    const authHeader = req.headers.get('authorization') ?? ''
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : ''
    const cronSecret = process.env.CRON_SECRET ?? ''
    if (!cronSecret || !token || token.length !== cronSecret.length) {
        return new NextResponse('Unauthorized', { status: 401 })
    }
    const ok = crypto.timingSafeEqual(Buffer.from(token), Buffer.from(cronSecret))
    if (!ok) return new NextResponse('Unauthorized', { status: 401 })

    // Solo procesar órdenes de usuarios PRO con plan vigente
    const orders = await prisma.position_orders.findMany({
        where: { status: 'PENDING' },
        select: {
            id: true, user_id: true, portfolio_id: true,
            asset_symbol: true, asset_type: true, is_short: true,
            kind: true, trigger_price: true, close_percentage: true,
        },
    })
    if (orders.length === 0) return NextResponse.json({ checked: 0, triggered: 0 })

    const symbols = Array.from(new Set(orders.map(o => o.asset_symbol)))
    const prices = new Map<string, number>()
    await Promise.all(symbols.map(async s => {
        const p = await getAssetPrice(s).catch(() => 0)
        if (p > 0) prices.set(s, p)
    }))

    let triggered = 0
    for (const o of orders) {
        const price = prices.get(o.asset_symbol) ?? 0
        if (!price) continue
        const hit = shouldTriggerOrder({
            kind: o.kind as 'TAKE_PROFIT' | 'STOP_LOSS',
            is_short: o.is_short,
            trigger_price: Number(o.trigger_price),
            current_price: price,
        })
        if (!hit) continue

        try {
            // Ejecutar como transacción atómica: claim de la orden + inserción del SELL
            await prisma.$transaction(async tx => {
                const claimed = await tx.position_orders.updateMany({
                    where: { id: o.id, status: 'PENDING' },
                    data: {
                        status: 'TRIGGERED',
                        triggered_at: new Date(),
                        executed_price: price,
                    },
                })
                if (claimed.count === 0) return

                // Resolver cantidad abierta (replicar lógica de processPortfolio)
                const txs = await tx.transactions.findMany({
                    where: { user_id: o.user_id, portfolio_id: o.portfolio_id, asset_symbol: o.asset_symbol },
                    select: { quantity: true, transaction_type: true, is_short: true },
                })
                let qty = 0
                for (const t of txs) {
                    const sign = t.transaction_type === 'BUY' || t.transaction_type === 'TRANSFER_IN' ? 1
                        : t.transaction_type === 'SELL' || t.transaction_type === 'TRANSFER_OUT' ? -1 : 0
                    qty += (t.is_short ? -1 : 1) * sign * Number(t.quantity)
                }
                const absOpen = Math.abs(qty)
                if (absOpen <= 0) {
                    await tx.position_orders.update({
                        where: { id: o.id },
                        data: { status: 'CANCELLED', cancelled_at: new Date(), last_error: 'Posición ya cerrada' },
                    })
                    return
                }
                const closeQty = absOpen * Number(o.close_percentage) / 100

                const created = await tx.transactions.create({
                    data: {
                        user_id: o.user_id,
                        portfolio_id: o.portfolio_id,
                        asset_symbol: o.asset_symbol,
                        asset_type: o.asset_type,
                        transaction_type: 'SELL',
                        quantity: closeQty,
                        price_per_unit: price,
                        currency: 'USD',
                        notes: `${o.kind === 'TAKE_PROFIT' ? 'Take Profit' : 'Stop Loss'} automático (cron) @ ${price}`,
                        is_short: o.is_short,
                    },
                    select: { id: true },
                })

                await tx.position_orders.update({
                    where: { id: o.id },
                    data: { executed_transaction_id: created.id, executed_quantity: closeQty },
                })

                await tx.notifications.create({
                    data: {
                        user_id: o.user_id,
                        title: `${o.kind === 'TAKE_PROFIT' ? 'Take Profit' : 'Stop Loss'} ejecutado — ${o.asset_symbol}`,
                        message: `Ejecución automática: ${closeQty} ${o.asset_symbol} @ $${price}`,
                        type: 'ALERT',
                    },
                })
            })
            triggered++
        } catch (e) {
            console.error('cron check-orders trigger failed', o.id, e)
            await prisma.position_orders.update({
                where: { id: o.id },
                data: { status: 'FAILED', last_error: e instanceof Error ? e.message : String(e) },
            }).catch(() => {})
        }
    }

    return NextResponse.json({ checked: orders.length, triggered })
}
*/
