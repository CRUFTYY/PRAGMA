import { createClient } from '@/lib/supabase-server'
import { encrypt } from '@/lib/encryption'
import { NextResponse } from 'next/server'
import ccxt from 'ccxt'

export async function POST(request: Request) {
    const supabase = await createClient()
    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { apiKey, apiSecret, exchange } = body

    if (!apiKey || !apiSecret || exchange !== 'binance') {
        return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
    }

    try {
        // 1. Verify credentials by fetching balance (lightweight)
        const exchangeInstance = new ccxt.binance({
            apiKey,
            secret: apiSecret,
            enableRateLimit: true,
        })

        // This will throw if keys are invalid
        await exchangeInstance.fetchBalance()

        // 2. Encrypt keys
        const encryptedKey = encrypt(apiKey)
        const encryptedSecret = encrypt(apiSecret)

        // 3. Save to DB
        // Check if exists first for upsert behavior
        const { data: existing } = await supabase
            .from('exchange_connections')
            .select('id')
            .eq('user_id', session.user.id)
            .eq('exchange', 'binance')
            .single()

        let error
        if (existing) {
            const { error: updateError } = await supabase
                .from('exchange_connections')
                .update({
                    api_key_enc: encryptedKey,
                    api_secret_enc: encryptedSecret,
                    updated_at: new Date().toISOString()
                })
                .eq('id', existing.id)
            error = updateError
        } else {
            const { error: insertError } = await supabase
                .from('exchange_connections')
                .insert({
                    user_id: session.user.id,
                    exchange: 'binance',
                    api_key_enc: encryptedKey,
                    api_secret_enc: encryptedSecret
                })
            error = insertError
        }

        if (error) throw error

        return NextResponse.json({ success: true })

    } catch (e: any) {
        console.error('Connection error:', e)
        return NextResponse.json({
            error: 'Connection failed. Please check permissions and keys.',
            details: e.message
        }, { status: 400 })
    }
}

export async function GET(request: Request) {
    const supabase = await createClient()
    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Fetch existing binance connection status
    const { data, error } = await supabase
        .from('exchange_connections')
        .select('exchange, last_sync_at, created_at') // DO NOT SELECT KEYS
        .eq('user_id', session.user.id)
        .eq('exchange', 'binance')
        .single()

    if (error && error.code !== 'PGRST116') { // PGRST116 is "Row not found"
        return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
        connected: !!data,
        lastSync: data?.last_sync_at,
        exchange: 'binance'
    })
}
