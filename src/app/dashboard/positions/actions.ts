'use server'

import { createClient } from '@/lib/supabase-server'
import { getAssetPrice } from '@/lib/prices'
import { revalidatePath } from 'next/cache'

export async function getMarketPriceAction(symbol: string): Promise<number> {
    try {
        const price = await getAssetPrice(symbol);
        return price || 0;
    } catch (e) {
        console.error('Error fetching market price:', e);
        return 0;
    }
}

export async function closePositionAction(
    portfolioId: string,
    symbol: string,
    quantity: number,
    price: number,
    type: string
) {
    if (quantity <= 0) throw new Error('Quantity must be greater than zero')
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { error } = await supabase.from('transactions').insert({
        portfolio_id: portfolioId,
        user_id: user.id,
        asset_symbol: symbol,
        asset_type: type,
        transaction_type: 'SELL',
        quantity: quantity,
        price_per_unit: price,
        currency: 'USD',
        executed_at: new Date().toISOString()
    })

    if (error) {
        console.error('Error closing position:', error)
        throw new Error(error.message)
    }

    revalidatePath('/dashboard/positions')
    revalidatePath('/dashboard')
}
