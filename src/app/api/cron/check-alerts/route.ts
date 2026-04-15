import { NextResponse } from 'next/server'
import crypto from 'crypto'
import prisma from '@/lib/prisma'
import { fetchExchangeRates, fetchDolarRates } from '@/lib/exchange' // We might need a single asset fetcher
import { getCurrentPrice } from '@/lib/market' // Assuming this exists or we create it
import { sendPriceAlertEmail } from '@/lib/email-alert'

// Helper to fetch current price for a symbol
// If not exists in market.ts, we'll implement a simple one here using Finnhub directly or reuse market utils
async function getPrice(symbol: string): Promise<number | null> {
    try {
        if (symbol === 'USD') return 1
        // Using existing market util if available, otherwise fetch directly
        // For MVP, let's try to reuse the same logic as the dashboard
        const quote = await getCurrentPrice(symbol)
        return quote
    } catch (e) {
        console.error(`Failed to fetch price for ${symbol}`, e)
        return null
    }
}

export async function GET(req: Request) {
    // Secret en header Authorization: Bearer <token> — nunca en query params (quedan en logs)
    const authHeader = req.headers.get('authorization') ?? ''
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : ''
    const cronSecret = process.env.CRON_SECRET ?? ''

    if (!cronSecret || !token) {
        return new NextResponse('Unauthorized', { status: 401 })
    }

    // Comparación timing-safe para prevenir timing attacks en secrets
    const tokenBuf = Buffer.from(token.padEnd(cronSecret.length))
    const secretBuf = Buffer.from(cronSecret.padEnd(token.length))
    const match = tokenBuf.length === secretBuf.length &&
        crypto.timingSafeEqual(
            Buffer.from(token.padEnd(cronSecret.length).slice(0, Math.max(token.length, cronSecret.length))),
            Buffer.from(cronSecret.padEnd(token.length).slice(0, Math.max(token.length, cronSecret.length)))
        ) && token.length === cronSecret.length

    if (!match) {
        return new NextResponse('Unauthorized', { status: 401 })
    }

    try {
        const activeAlerts = await prisma.price_alerts.findMany({
            where: { is_active: true }
        })

        if (activeAlerts.length === 0) {
            return NextResponse.json({ message: 'No active alerts' })
        }

        // Paralelizar todos los fetches de precios en un solo round-trip
        const symbols: string[] = Array.from(new Set(activeAlerts.map((a: any) => String(a.symbol))))
        const priceEntries = await Promise.all(
            symbols.map(async (symbol) => {
                const price = await getPrice(symbol)
                return [symbol, price] as [string, number | null]
            })
        )
        const prices: Record<string, number> = Object.fromEntries(
            priceEntries.filter(([, p]) => p !== null) as [string, number][]
        )

        const notifications: any[] = []
        const triggeredAlertIds: string[] = []
        const triggeredAlerts: typeof activeAlerts = []

        for (const alert of activeAlerts) {
            const currentPrice = prices[alert.symbol]
            if (!currentPrice) continue

            const triggered =
                (alert.condition === 'ABOVE' && currentPrice > alert.target_price.toNumber()) ||
                (alert.condition === 'BELOW' && currentPrice < alert.target_price.toNumber())

            if (triggered) {
                notifications.push({
                    user_id: alert.user_id,
                    title: `Price Alert: ${alert.symbol}`,
                    message: `${alert.symbol} is now ${alert.condition.toLowerCase()} $${alert.target_price} (Current: $${currentPrice})`,
                    type: 'ALERT'
                })
                triggeredAlertIds.push(alert.id)
                triggeredAlerts.push(alert)
            }
        }

        // Batch-fetch de perfiles en UNA sola query (evita N+1 con findUnique por alerta)
        if (triggeredAlerts.length > 0) {
            const userIds = [...new Set(triggeredAlerts.map(a => a.user_id))]
            const profiles = await prisma.profiles.findMany({
                where: { id: { in: userIds } },
                select: { id: true, email: true, full_name: true, is_pro: true, pro_expires_at: true }
            })
            const profileMap = new Map(profiles.map(p => [p.id, p]))

            // Fire-and-forget emails: no await — no bloqueamos la respuesta del cron
            for (const alert of triggeredAlerts) {
                const currentPrice = prices[alert.symbol]
                const profile = profileMap.get(alert.user_id)

                console.log(`[CronAlert] Alert ${alert.id}: user=${alert.user_id}, symbol=${alert.symbol}, isPro=${profile?.is_pro}, hasEmail=${!!profile?.email}`)

                // Only send email if user is PRO and has valid email
                if (profile?.email && profile.is_pro && (!profile.pro_expires_at || profile.pro_expires_at > new Date())) {
                    console.log(`[CronAlert] Sending email to ${profile.email}`)
                    sendPriceAlertEmail(
                        profile.email,
                        profile.full_name || 'Trader',
                        alert.symbol,
                        currentPrice,
                        alert.target_price.toNumber(),
                        alert.condition
                    ).catch(err => console.error('[CronAlert] Failed to send alert email:', err))
                } else {
                    console.log(`[CronAlert] Skipped: PRO=${profile?.is_pro}, Email=${profile?.email}, Expires=${profile?.pro_expires_at}`)
                }
            }
        }

        // Transaction updates
        if (notifications.length > 0) {
            await prisma.$transaction([
                // Create notifications
                prisma.notifications.createMany({ data: notifications }),
                // Deactivate triggered alerts (one-time alert logic)
                prisma.price_alerts.updateMany({
                    where: { id: { in: triggeredAlertIds } },
                    data: { is_active: false }
                })
            ])
        }

        return NextResponse.json({
            checked: activeAlerts.length,
            triggered: triggeredAlertIds.length
        })

    } catch (error) {
        console.error('Cron job error:', error)
        return new NextResponse('Internal Error', { status: 500 })
    }
}
