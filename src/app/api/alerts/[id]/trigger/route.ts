import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import prisma from '@/lib/prisma'
import { sendPriceAlertEmail } from '@/lib/email-alert'

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return new NextResponse('Unauthorized', { status: 401 })
        }

        const { id } = await params

        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
            return new NextResponse('Invalid ID', { status: 400 })
        }

        const body = await request.json()
        const currentPrice = body.currentPrice

        if (typeof currentPrice !== 'number') {
            return new NextResponse('Missing currentPrice', { status: 400 })
        }

        // Fetch alert
        const alert = await prisma.price_alerts.findUnique({
            where: { id }
        })

        if (!alert || alert.user_id !== user.id) {
            return new NextResponse('Not found or unauthorized', { status: 404 })
        }

        if (!alert.is_active) {
            return new NextResponse('Alert already triggered', { status: 400 })
        }

        // Deactivate alert and create notification in a transaction
        await prisma.$transaction([
            prisma.price_alerts.update({
                where: { id },
                data: { is_active: false }
            }),
            prisma.notifications.create({
                data: {
                    user_id: user.id,
                    title: `Price Alert: ${alert.symbol}`,
                    message: `${alert.symbol} is now ${alert.condition.toLowerCase()} $${alert.target_price} (Current: $${currentPrice})`,
                    type: 'ALERT'
                }
            })
        ])

        // Fetch profile to get email
        const profile = await prisma.profiles.findUnique({
            where: { id: user.id },
            select: { email: true, full_name: true }
        });

        // Send email
        if (profile?.email) {
            sendPriceAlertEmail(
                profile.email,
                profile.full_name || 'Trader',
                alert.symbol,
                currentPrice,
                alert.target_price.toNumber(),
                alert.condition
            ).catch(err => console.error('Failed to send alert email async:', err));
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error triggering alert:', error)
        return new NextResponse('Internal Error', { status: 500 })
    }
}
