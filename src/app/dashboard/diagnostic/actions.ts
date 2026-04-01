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
                is_income: data.is_income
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
        console.error('Error deleting expense:', error)
        return { success: false, error: 'Hubo un error al eliminar el gasto.' }
    }
}
