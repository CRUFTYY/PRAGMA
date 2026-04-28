import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { processPortfolio } from '@/lib/finance'
import { fetchExchangeRates } from '@/lib/exchange'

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
        .select('*')
        .eq('user_id', user.id)
        .eq('portfolio_id', portfolioId)

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    if (!txs || txs.length === 0) return NextResponse.json([])

    const rates = await fetchExchangeRates()
    const positions = processPortfolio(txs as any, rates)

    const held: HeldAsset[] = []

    for (const pos of positions) {
        const qty = Number(pos.quantity ?? 0)
        if (qty <= 0.000000001) continue

        if (pos.symbol === '_HIST_PROFIT_') continue

        // CASH is pooled — break it down per currency using cashBreakdown
        if (pos.symbol === 'CASH') {
            const breakdown: { symbol: string; quantity: number }[] | undefined = (pos as any).cashBreakdown
            if (breakdown) {
                for (const bk of breakdown) {
                    if (bk.quantity > 0.000000001) {
                        held.push({ symbol: bk.symbol, asset_type: 'FIAT', qty: bk.quantity })
                    }
                }
            }
            continue
        }

        held.push({
            symbol: pos.symbol,
            asset_type: pos.type ?? 'STOCK',
            qty,
        })
    }

    held.sort((a, b) => a.symbol.localeCompare(b.symbol))
    return NextResponse.json(held)
}
