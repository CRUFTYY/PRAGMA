import { NextResponse } from 'next/server' // turbo
import prisma from '@/lib/prisma'
import { createClient } from '@/lib/supabase-server'

export async function GET() {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return new NextResponse('Unauthorized', { status: 401 })
        }

        const alerts = await prisma.price_alerts.findMany({
            where: { user_id: user.id },
            orderBy: { created_at: 'desc' }
        })

        return NextResponse.json(alerts)
    } catch (error) {
        console.error('Error fetching alerts:', error)
        return new NextResponse('Internal Error', { status: 500 })
    }
}

export async function POST(req: Request) {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return new NextResponse('Unauthorized', { status: 401 })
        }

        const { symbol, target_price, condition } = await req.json()

        if (!symbol || !target_price || !condition) {
            return new NextResponse('Missing fields', { status: 400 })
        }

        const alert = await prisma.price_alerts.create({
            data: {
                user_id: user.id,
                symbol: symbol.toUpperCase(),
                target_price: target_price,
                condition: condition as 'ABOVE' | 'BELOW',
                is_active: true
            }
        })

        return NextResponse.json(alert)
    } catch (error) {
        console.error('Error creating alert:', error)
        return new NextResponse('Internal Error', { status: 500 })
    }
}
