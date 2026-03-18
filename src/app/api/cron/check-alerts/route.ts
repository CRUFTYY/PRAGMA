import { NextResponse } from 'next/server'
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
    // secure cron with a secret
    const { searchParams } = new URL(req.url)
    const secret = searchParams.get('secret')
    if (secret !== process.env.CRON_SECRET) {
        return new NextResponse('Unauthorized', { status: 401 })
    }

    try {
        const activeAlerts = await prisma.price_alerts.findMany({
            where: { is_active: true }
        })

        if (activeAlerts.length === 0) {
            return NextResponse.json({ message: 'No active alerts' })
        }

        // Group by symbol to batch fetch (optimization)
        const symbols: string[] = Array.from(new Set(activeAlerts.map((a: any) => String(a.symbol))))
        const prices: Record<string, number> = {}

        for (const symbol of symbols) {
            const price = await getPrice(symbol)
            if (price) prices[symbol] = price
        }

        const notifications = []
        const triggeredAlertIds = []


        for (const alert of activeAlerts) {
            const currentPrice = prices[alert.symbol]
            if (!currentPrice) continue

            let triggered = false
            if (alert.condition === 'ABOVE' && currentPrice > alert.target_price.toNumber()) {
                triggered = true
            } else if (alert.condition === 'BELOW' && currentPrice < alert.target_price.toNumber()) {
                triggered = true
            }

            if (triggered) {
                // Fetch profile to get user email
                const profile = await prisma.profiles.findUnique({
                    where: { id: alert.user_id },
                    select: { email: true, full_name: true }
                });

                // Create Notification
                notifications.push({
                    user_id: alert.user_id,
                    title: `Price Alert: ${alert.symbol}`,
                    message: `${alert.symbol} is now ${alert.condition.toLowerCase()} $${alert.target_price} (Current: $${currentPrice})`,
                    type: 'ALERT'
                })
                triggeredAlertIds.push(alert.id)

                // Send email notification
                if (profile?.email) {
                    try {
                        await sendPriceAlertEmail(
                            profile.email,
                            profile.full_name || 'Trader',
                            alert.symbol,
                            currentPrice,
                            alert.target_price.toNumber(),
                            alert.condition
                        );
                    } catch (err) {
                        console.error('Failed to send alert email:', err);
                    }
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
