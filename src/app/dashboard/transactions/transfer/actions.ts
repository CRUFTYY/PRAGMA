'use server'

import { createClient } from '@/lib/supabase-server'
import { revalidatePath } from 'next/cache'

export type TransferResult =
    | { success: true }
    | { success: false; error: string }

export async function transferAsset(payload: {
    fromPortfolioId: string
    toPortfolioId: string
    assetSymbol: string
    assetType: string
    quantity: number
    currency: string
    executedAt: string
    notes?: string
}): Promise<TransferResult> {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'No autenticado' }

    const { fromPortfolioId, toPortfolioId, assetSymbol, assetType, quantity, currency, executedAt, notes } = payload

    if (fromPortfolioId === toPortfolioId) {
        return { success: false, error: 'El portafolio de origen y destino no pueden ser el mismo' }
    }
    if (quantity <= 0) {
        return { success: false, error: 'La cantidad debe ser mayor a 0' }
    }

    // Verify both portfolios belong to the user
    const { data: portfolios } = await supabase
        .from('portfolios')
        .select('id')
        .eq('user_id', user.id)
        .in('id', [fromPortfolioId, toPortfolioId])

    if (!portfolios || portfolios.length < 2) {
        return { success: false, error: 'Portafolio inválido' }
    }

    // Validate holdings in source portfolio
    const { data: txs } = await supabase
        .from('transactions')
        .select('transaction_type, quantity, is_short')
        .eq('user_id', user.id)
        .eq('portfolio_id', fromPortfolioId)
        .eq('asset_symbol', assetSymbol.toUpperCase())

    let available = 0
    for (const tx of txs ?? []) {
        const q = Number(tx.quantity)
        const type = tx.transaction_type?.toUpperCase()
        if ((type === 'BUY' || type === 'TRANSFER_IN') && !tx.is_short) available += q
        if ((type === 'SELL' || type === 'TRANSFER_OUT') && !tx.is_short) available -= q
        if (type === 'DIVIDEND') available += q
    }
    available = Math.max(0, available)

    if (quantity > available) {
        return {
            success: false,
            error: `Saldo insuficiente. Tenés ${available.toLocaleString('en-US', { maximumFractionDigits: 8 })} ${assetSymbol} disponibles`
        }
    }

    const symbol = assetSymbol.toUpperCase()
    const pairNote = notes ? `[Transferencia] ${notes}` : '[Transferencia]'

    const { error } = await supabase.from('transactions').insert([
        {
            user_id: user.id,
            portfolio_id: fromPortfolioId,
            asset_symbol: symbol,
            asset_type: assetType,
            transaction_type: 'TRANSFER_OUT',
            quantity,
            price_per_unit: null,
            currency,
            executed_at: executedAt,
            notes: pairNote,
            deduct_from_cash: false,
            is_short: false,
        },
        {
            user_id: user.id,
            portfolio_id: toPortfolioId,
            asset_symbol: symbol,
            asset_type: assetType,
            transaction_type: 'TRANSFER_IN',
            quantity,
            price_per_unit: null,
            currency,
            executed_at: executedAt,
            notes: pairNote,
            deduct_from_cash: false,
            is_short: false,
        },
    ])

    if (error) return { success: false, error: error.message }

    revalidatePath('/dashboard/transactions')
    revalidatePath('/dashboard/positions')
    return { success: true }
}
