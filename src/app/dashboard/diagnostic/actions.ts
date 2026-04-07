'use server'

import { createClient } from '@/lib/supabase-server'
import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function addExpense(data: {
    id: string
    amount: number
    currency: string
    executed_at: Date | string
    description: string
    category: string
    importance_level: 'VITAL' | 'ESTRATEGICO' | 'FLEXIBLE' | 'ELIMINABLE'
    is_income: boolean
    context?: string | null
    wallet_id?: string | null
}) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error('Usuario no autenticado')

    try {
        await (prisma as any).expenses.create({
            data: {
                id: data.id,
                user_id: user.id,
                amount: data.amount,
                currency: data.currency || 'ARS',
                executed_at: new Date(data.executed_at),
                description: data.description,
                category: data.category,
                importance_level: data.importance_level,
                is_income: data.is_income,
                context: data.context || undefined,
                wallet_id: data.wallet_id || undefined
            }
        })
        revalidatePath('/dashboard/diagnostic')
        return { success: true }
    } catch (error: any) {
        console.error('Error adding expense:', error)
        return { success: false, error: 'Hubo un error al guardar el gasto.' }
    }
}

export async function deleteExpense(id: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error('Usuario no autenticado')

    try {
        await (prisma as any).expenses.delete({
            where: { id, user_id: user.id }
        })
        revalidatePath('/dashboard/diagnostic')
        return { success: true }
    } catch (error: any) {
        return { success: false, error: 'A nivel relacional la fila ya fue purgada o es inaccesible.' }
    }
}

export async function updateExpense(id: string, data: {
    amount?: number
    currency?: string
    executed_at?: Date | string
    description?: string
    category?: string
    importance_level?: 'VITAL' | 'ESTRATEGICO' | 'FLEXIBLE' | 'ELIMINABLE'
    is_income?: boolean
    context?: string | null
    wallet_id?: string | null
}) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error('Usuario no autenticado')

    try {
        const updateData: any = { ...data };
        if (data.executed_at) updateData.executed_at = new Date(data.executed_at);

        await (prisma as any).expenses.update({
            where: { id, user_id: user.id },
            data: updateData
        })
        revalidatePath('/dashboard/diagnostic')
        return { success: true }
    } catch (error: any) {
        console.error('Error updating expense:', error)
        return { success: false, error: 'Hubo un error al actualizar el registro.' }
    }
}

export async function sweepToLiquidity(amounts: { ARS: number, USD: number }) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Usuario no autenticado')

    try {
        const processCurrency = async (curr: 'ARS' | 'USD', val: number) => {
            if (val <= 0) return

            let portfolio = await (prisma as any).portfolios.findFirst({
                where: { user_id: user.id, currency: curr }
            })

            if (!portfolio) {
                portfolio = await (prisma as any).portfolios.create({
                    data: {
                        user_id: user.id,
                        name: `Bóveda Liquidez (${curr})`,
                        currency: curr
                    }
                })
            }

            // Purge ALL existing sync transactions for this currency to prevent duplicates
            await (prisma as any).transactions.deleteMany({
                where: {
                    portfolio_id: portfolio.id,
                    user_id: user.id,
                    asset_symbol: curr,
                    asset_type: 'CASH',
                    notes: 'Sincronización Automática de Diagnóstico'
                }
            })

            // Create a single clean sync transaction with the current value
            await (prisma as any).transactions.create({
                data: {
                    portfolio_id: portfolio.id,
                    user_id: user.id,
                    asset_symbol: curr,
                    asset_type: 'CASH',
                    transaction_type: 'DEPOSIT',
                    quantity: val,
                    currency: curr,
                    executed_at: new Date(),
                    notes: 'Sincronización Automática de Diagnóstico'
                }
            })
        }

        await processCurrency('ARS', amounts.ARS)
        await processCurrency('USD', amounts.USD)

        revalidatePath('/dashboard/diagnostic')
        return { success: true }
    } catch (error: any) {
        return { success: false, error: error.message }
    }
}

export async function addCommercialProduct(data: {
    id: string
    name: string
    cost: number
    price_full: number
    is_fractioned: boolean
    parts?: number
    price_part?: number
    currency: string
}) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error('Usuario no autenticado')

    try {
        await (prisma as any).commercial_products.create({
            data: {
                id: data.id,
                user_id: user.id,
                name: data.name,
                cost: data.cost,
                price_full: data.price_full,
                is_fractioned: data.is_fractioned,
                parts: data.parts || null,
                price_part: data.price_part || null,
                currency: data.currency
            }
        })
        revalidatePath('/dashboard/diagnostic')
        return { success: true }
    } catch (error: any) {
        console.error('Error adding commercial product:', error)
        return { success: false, error: 'Hubo un error al guardar el producto comercial.' }
    }
}

export async function updateCommercialProduct(id: string, data: {
    name: string
    cost: number
    price_full: number
    is_fractioned: boolean
    parts?: number
    price_part?: number
    currency: string
}) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error('Usuario no autenticado')

    try {
        await (prisma as any).commercial_products.update({
            where: { id, user_id: user.id },
            data: {
                name: data.name,
                cost: data.cost,
                price_full: data.price_full,
                is_fractioned: data.is_fractioned,
                parts: data.parts || null,
                price_part: data.price_part || null,
                currency: data.currency
            }
        })
        revalidatePath('/dashboard/diagnostic')
        return { success: true }
    } catch (error: any) {
        console.error('Error updating commercial product:', error)
        return { success: false, error: 'Hubo un error al actualizar el producto comercial.' }
    }
}

export async function deleteCommercialProduct(id: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error('Usuario no autenticado')

    try {
        await (prisma as any).commercial_products.delete({
            where: { id, user_id: user.id }
        })
        revalidatePath('/dashboard/diagnostic')
        return { success: true }
    } catch (error: any) {
        return { success: false, error: 'El producto ya fue eliminado.' }
    }
}

export async function addDiagnosticWallet(data: { name: string; currency: string }) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Usuario no autenticado')

    try {
        const wallet = await (prisma as any).diagnostic_wallets.create({
            data: {
                user_id: user.id,
                name: data.name,
                currency: data.currency
            }
        })
        revalidatePath('/dashboard/diagnostic')
        return { success: true, wallet }
    } catch (error: any) {
        return { success: false, error: 'Hubo un error al crear la cartera operativa.' }
    }
}

export async function deleteDiagnosticWallet(id: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Usuario no autenticado')

    try {
        await (prisma as any).diagnostic_wallets.delete({
            where: { id, user_id: user.id }
        })
        revalidatePath('/dashboard/diagnostic')
        return { success: true }
    } catch (error: any) {
        return { success: false, error: 'La cartera no purgable (posee registros activos).' }
    }
}

export async function getDiagnosticSyncPref(): Promise<boolean> {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return false

    try {
        const profile = await (prisma as any).profiles.findUnique({
            where: { id: user.id },
            select: { diagnostic_sync: true }
        })
        return profile?.diagnostic_sync ?? false
    } catch {
        return false
    }
}

export async function setDiagnosticSyncPref(enabled: boolean) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Usuario no autenticado')

    try {
        await (prisma as any).profiles.update({
            where: { id: user.id },
            data: { diagnostic_sync: enabled }
        })
        return { success: true }
    } catch (error: any) {
        return { success: false, error: error.message }
    }
}
