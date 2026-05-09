import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { z } from 'zod'
import { LRUCache } from 'lru-cache'
import { checkRateLimit } from '@/lib/rate-limit'

const alertsCache = new LRUCache<string, any>({
    max: 500,
    ttl: 1000 * 30, // 30 seconds cache
})

const alertCreateSchema = z.object({
    symbol: z.string().min(1).max(20).regex(/^[A-Z0-9.:]+$/i, 'Invalid symbol format'),
    target_price: z.number().positive().max(1_000_000_000),
    condition: z.enum(['ABOVE', 'BELOW']),
})

export async function GET() {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const cacheKey = user.id
        if (alertsCache.has(cacheKey)) {
            return NextResponse.json(alertsCache.get(cacheKey))
        }

        const { data: alerts, error } = await supabase
            .from('price_alerts')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })

        if (error) throw error

        alertsCache.set(cacheKey, alerts)
        return NextResponse.json(alerts)
    } catch (error) {
        console.error('Error fetching alerts:', error)
        return NextResponse.json({ error: 'Internal Error' }, { status: 500 })
    }
}

export async function POST(req: Request) {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // SEC-007: Rate limit alert creation (10 per minute per user)
        if (!checkRateLimit('alerts_create', user.id, 10, 60)) {
            return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
        }

        // Check if user is PRO
        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('is_pro, pro_expires_at')
            .eq('id', user.id)
            .single()

        if (profileError || !profile) {
            return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
        }

        // Validate PRO status
        const isPro = profile.is_pro && (!profile.pro_expires_at || new Date(profile.pro_expires_at) > new Date())
        if (!isPro) {
            return NextResponse.json(
                { error: 'Alertas de precio solo disponibles en plan PRO' },
                { status: 403 }
            )
        }

        const body = await req.json()

        const parsed = alertCreateSchema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json(
                { error: 'Invalid fields', details: parsed.error.flatten().fieldErrors },
                { status: 400 }
            )
        }

        const { symbol, target_price, condition } = parsed.data

        const { data: alert, error } = await supabase
            .from('price_alerts')
            .insert({
                user_id: user.id,
                symbol: symbol.toUpperCase(),
                target_price,
                condition,
                is_active: true
            })
            .select()
            .single()

        if (error) {
            console.error('Supabase Error:', error)
            return NextResponse.json({ error: 'Failed to create alert' }, { status: 500 })
        }

        // Invalidate cache since a new alert was created
        alertsCache.delete(user.id)

        return NextResponse.json(alert)
    } catch (error) {
        console.error('Error creating alert:', error)
        return NextResponse.json({ error: 'Internal Error' }, { status: 500 })
    }
}
