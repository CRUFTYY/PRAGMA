import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'

export async function GET() {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return new NextResponse('Unauthorized', { status: 401 })
        }

        const { data: alerts, error } = await supabase
            .from('price_alerts')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })

        if (error) throw error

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

        const body = await req.json()
        const { symbol, target_price, condition } = body

        if (!symbol || !target_price || !condition) {
            return new NextResponse('Missing fields', { status: 400 })
        }

        const { data: alert, error } = await supabase
            .from('price_alerts')
            .insert({
                user_id: user.id,
                symbol: symbol.toUpperCase(),
                target_price: target_price,
                condition: condition,
                is_active: true
            })
            .select()
            .single()

        if (error) {
            console.error('Supabase Error:', error)
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json(alert)
    } catch (error: any) {
        console.error('Error creating alert:', error)
        return new NextResponse(JSON.stringify({ error: error.message || 'Internal Error' }), { status: 500 })
    }
}
