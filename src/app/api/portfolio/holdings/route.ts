import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'

export type HeldAsset = {
    symbol: string
    asset_type: string
    qty: number
}

export async function GET(request: Request) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const portfolioId = searchParams.get('portfolioId')
    if (!portfolioId) return NextResponse.json({ error: 'portfolioId required' }, { status: 400 })

    const { data: txs, error } = await supabase
        .from('transactions')
        .select('asset_symbol, asset_type, transaction_type, quantity, is_short')
        .eq('user_id', user.id)
        .eq('portfolio_id', portfolioId)

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    const map = new Map<string, { asset_type: string; qty: number }>()

    for (const tx of txs ?? []) {
        const sym = (tx.asset_symbol ?? '').toUpperCase().trim()
        if (!sym) continue
        const type = (tx.transaction_type ?? '').toUpperCase()
        const q = Number(tx.quantity)
        const short = !!tx.is_short

        if (!map.has(sym)) map.set(sym, { asset_type: tx.asset_type ?? 'STOCK', qty: 0 })
        const entry = map.get(sym)!

        if ((type === 'BUY' || type === 'TRANSFER_IN') && !short) entry.qty += q
        if ((type === 'SELL' || type === 'TRANSFER_OUT') && !short) entry.qty -= q
        if (type === 'DIVIDEND') entry.qty += q
        // DEPOSIT/WITHDRAWAL are FIAT cash movements — treat as BUY/SELL for display
        if (type === 'DEPOSIT') entry.qty += q
        if (type === 'WITHDRAWAL') entry.qty -= q
    }

    const held: HeldAsset[] = []
    for (const [symbol, { asset_type, qty }] of map.entries()) {
        if (qty > 0.000000001) held.push({ symbol, asset_type, qty })
    }

    held.sort((a, b) => a.symbol.localeCompare(b.symbol))
    return NextResponse.json(held)
}
