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

/**
 * Ajusta directamente el saldo de liquidez de una moneda concreta.
 *
 * Respeta la inmutabilidad de datos: NUNCA modifica ni elimina transacciones
 * existentes. Inserta una transacción aditiva con el delta (objetivo − actual)
 * usando tipos del enum garantizados en cualquier estado de la base:
 *   - delta > 0  → DEPOSIT   (suma la diferencia a la liquidez de esa moneda)
 *   - delta < 0  → WITHDRAWAL (resta la diferencia)
 * `processPortfolio` ajusta tanto la liquidez total como el desglose por moneda,
 * y la operación queda registrada en el historial de transacciones.
 *
 * @param currency  Símbolo de la moneda a corregir (USD, ARS, USDT, ...)
 * @param delta     Variación en unidades nativas de la moneda (puede ser negativa)
 * @param targetQuantity  Saldo final deseado, sólo para la nota descriptiva
 */
export async function adjustLiquidityAction(params: {
    portfolioId?: string
    currency: string
    delta: number
    targetQuantity?: number
}) {
    const { portfolioId, currency, delta, targetQuantity } = params

    if (!Number.isFinite(delta) || delta === 0) {
        throw new Error('El nuevo saldo debe ser distinto al actual')
    }

    const cur = (currency || 'USD').toUpperCase().trim()
    if (!cur) throw new Error('Moneda inválida')

    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    // Resolver el portafolio destino del ajuste de forma resiliente (sin 500).
    const isValidUUID = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
    let targetPortfolioId: string | undefined

    // 1) Si llega un portfolioId válido, usarlo SOLO si pertenece al usuario (anti-IDOR).
    //    maybeSingle evita lanzar cuando no hay coincidencia: si no es suyo, caemos al fallback.
    if (portfolioId && isValidUUID(portfolioId)) {
        const { data: owned } = await supabase
            .from('portfolios')
            .select('id')
            .eq('id', portfolioId)
            .eq('user_id', user.id)
            .maybeSingle()
        if (owned) targetPortfolioId = owned.id
    }

    // 2) Fallback (vista Global, cookie obsoleta, o portafolio ajeno): el portafolio
    //    propio más reciente. Garantiza que el ajuste siempre aterrice en un portafolio
    //    del usuario y que la action no falle por ambigüedad.
    if (!targetPortfolioId) {
        const { data: portfolios } = await supabase
            .from('portfolios')
            .select('id')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })

        if (!portfolios || portfolios.length === 0) {
            throw new Error('No se encontró un portafolio')
        }
        targetPortfolioId = portfolios[0].id
    }

    // DEPOSIT para incrementar el saldo, WITHDRAWAL para reducirlo. Ambos valores
    // existen en el enum desde el inicio (no dependen de migraciones ni del cache
    // del pooler), por lo que el insert nunca falla por enum en producción.
    const txType = delta > 0 ? 'DEPOSIT' : 'WITHDRAWAL'
    const qty = Math.abs(delta)

    const { error } = await supabase.from('transactions').insert({
        portfolio_id: targetPortfolioId,
        user_id: user.id,
        asset_symbol: cur,
        asset_type: 'FIAT',
        transaction_type: txType,
        quantity: qty,
        price_per_unit: null,
        currency: cur,
        executed_at: new Date().toISOString(),
        notes: targetQuantity !== undefined
            ? `Ajuste manual de liquidez · ${cur} → ${targetQuantity.toLocaleString('en-US', { maximumFractionDigits: 2 })}`
            : `Ajuste manual de liquidez · ${cur}`,
    })

    if (error) {
        console.error('Error adjusting liquidity:', error)
        throw new Error(error.message)
    }

    revalidatePath('/dashboard')
    revalidatePath('/dashboard/positions')
    revalidatePath('/dashboard/transactions')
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

    // Verificar que el portafolio pertenezca al usuario autenticado (anti-IDOR).
    const { data: owned, error: ownErr } = await supabase
        .from('portfolios')
        .select('id')
        .eq('id', portfolioId)
        .eq('user_id', user.id)
        .single()
    if (ownErr || !owned) throw new Error('Portafolio no autorizado')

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
