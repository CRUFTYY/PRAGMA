import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { createClient } from '@/lib/supabase-server'

// Ensure we handle BigInt serialization if necessary (though Decimal is usually fine)
// Adding logs to POST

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
            console.log('POST /api/alerts: Unauthorized')
            return new NextResponse('Unauthorized', { status: 401 })
        }

        const body = await req.json()
        console.log('POST /api/alerts payload:', body)
        const { symbol, target_price, condition } = body

        if (!symbol || !target_price || !condition) {
            console.log('POST /api/alerts: Missing fields', body)
            return new NextResponse('Missing fields', { status: 400 })
        }

        console.log('Creating alert in DB...')
        const alert = await prisma.price_alerts.create({
            data: {
                user_id: user.id,
                symbol: symbol.toUpperCase(),
                target_price: target_price, // Prisma handles Decimal from string/number
                condition: condition as 'ABOVE' | 'BELOW',
                is_active: true
            }
        })
        console.log('Alert created:', alert)

        return NextResponse.json(alert)
    } catch (error: any) {
        console.error('Error creating alert:', error)

        // Log the full error object to catching Prisma validation errors
        if (error.code) console.error('Prisma Error Code:', error.code)
        if (error.meta) console.error('Prisma Error Meta:', error.meta)

        const errorMessage = error.message || 'Unknown error'
        // Check for specific Prisma errors (e.g., table not found)
        if (error.code === 'P2021') {
            return NextResponse.json({ error: 'Database table missing. Did you run migrations?' }, { status: 500 })
        }

        return NextResponse.json({ error: errorMessage }, { status: 500 })
    }
}
