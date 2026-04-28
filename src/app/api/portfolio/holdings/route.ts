import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'

export type HeldAsset = {
    symbol: string
    asset_type: string
    qty: number
}

const STABLECOINS = new Set(['USD', 'USDT', 'USDC', 'DAI', 'BUSD', 'UST', 'CASH'])
const INTERNAL_SYMBOLS = new Set(['_HIST_PROFIT_'])

// Minimum transferable quantity per asset class.
// Crypto can have very small but valid quantities (0.00001 BTC),
// stocks/bonds/fiat are always whole or 2-decimal → higher floor.
function minQty(assetType: string) {
    return assetType === 'CRYPTO' ? 1e-8 : 0.0001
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
        .select('asset_symbol, asset_type, transaction_type, quantity, price_per_unit, currency, is_short')
        .eq('user_id', user.id)
        .eq('portfolio_id', portfolioId)

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    if (!txs || txs.length === 0) return NextResponse.json([])

    // Compute net qty per symbol directly from transactions.
    // This avoids processPortfolio's cashBreakdown tracking bugs and is
    // consistent with how transferAsset validates available balance.
    const positions: Record<string, { qty: number; type: string }> = {}

    const get = (sym: string, type: string) => {
        if (!positions[sym]) positions[sym] = { qty: 0, type }
        return positions[sym]
    }

    for (const tx of txs) {
        const sym = (tx.asset_symbol || '').toUpperCase().trim()
        if (!sym || INTERNAL_SYMBOLS.has(sym)) continue

        const type = (tx.transaction_type || '').toUpperCase()
        const qty = Number(tx.quantity || 0)
        if (!qty) continue

        const rawAssetType = (tx.asset_type || 'STOCK').toUpperCase()
        const isLiquid = STABLECOINS.has(sym) || rawAssetType === 'FIAT'
        const assetType = isLiquid ? 'FIAT' : rawAssetType

        const pos = get(sym, assetType)

        if (type === 'BUY' && !tx.is_short) {
            pos.qty += qty

            // Currency exchange: BUY of a liquid asset paid with a DIFFERENT currency
            // deducts the cost from that source currency (e.g. BUY USD paying ARS).
            if (isLiquid) {
                const payCurrency = (tx.currency || '').toUpperCase()
                if (payCurrency && payCurrency !== sym) {
                    const cost = qty * Number(tx.price_per_unit || 0)
                    if (cost > 0) get(payCurrency, 'FIAT').qty -= cost
                }
            }
        } else if (type === 'SELL' && !tx.is_short) {
            pos.qty -= qty
        } else if (type === 'DEPOSIT') {
            pos.qty += qty
        } else if (type === 'WITHDRAWAL') {
            pos.qty -= qty
        } else if (type === 'TRANSFER_IN') {
            pos.qty += qty
        } else if (type === 'TRANSFER_OUT') {
            pos.qty -= qty
        }
        // DIVIDEND, ADJUSTMENT, SHORT positions: intentionally excluded from transfer holdings
    }

    const held: HeldAsset[] = []
    for (const [sym, pos] of Object.entries(positions)) {
        if (pos.qty > minQty(pos.type)) {
            held.push({ symbol: sym, asset_type: pos.type, qty: pos.qty })
        }
    }

    held.sort((a, b) => a.symbol.localeCompare(b.symbol))
    return NextResponse.json(held)
}
