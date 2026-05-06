import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'

export async function GET(request: Request) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const portfolioId = searchParams.get('portfolioId')
    const symbol = searchParams.get('symbol')?.toUpperCase()

    if (!symbol) {
        return NextResponse.json({ error: 'symbol required' }, { status: 400 })
    }

    let query = supabase
        .from('transactions')
        .select('transaction_type, quantity, is_short')
        .eq('user_id', user.id)
        .eq('asset_symbol', symbol)

    if (portfolioId) query = query.eq('portfolio_id', portfolioId)

    const { data: txs, error } = await query

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    let qty = 0
    for (const tx of txs ?? []) {
        const q = Number(tx.quantity)
        const type = tx.transaction_type?.toUpperCase()
        if (type === 'BUY' && !tx.is_short)  qty += q
        if (type === 'SELL' && !tx.is_short)  qty -= q
        if (type === 'DIVIDEND')              qty += q
    }

    return NextResponse.json({ qty: Math.max(0, qty) })
}
