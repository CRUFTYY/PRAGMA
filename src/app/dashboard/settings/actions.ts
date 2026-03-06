'use server'

import { createClient } from '@/lib/supabase-server'
import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function toggleTelemetry(enabled: boolean) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error("Unauthorized")

    const { error } = await supabase
        .from('profiles')
        .update({ telemetry_enabled: enabled })
        .eq('id', user.id)

    if (error) {
        console.error("AccountActions: Error al actualizar telemetría en Supabase", error)
        throw new Error("Failed to update preferences")
    }

    revalidatePath('/dashboard/settings')
}

export async function deleteAccount() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error("Unauthorized")

    // The Prisma 'profiles', 'portfolios', etc. should be cascading if implemented correctly.
    // Actually, destroying the user in auth.users via supabase admin API is the only way
    // to remove the true root. But if we don't have SERVICE_ROLE key, we can at least
    // wipe all their data in public schema, rendering the account empty.

    await prisma.$transaction([
        prisma.transactions.deleteMany({ where: { user_id: user.id } }),
        prisma.portfolios.deleteMany({ where: { user_id: user.id } }),
        prisma.price_alerts.deleteMany({ where: { user_id: user.id } }),
        prisma.notifications.deleteMany({ where: { user_id: user.id } }),
        // profiles has the ID as primary
        prisma.profiles.delete({ where: { id: user.id } })
    ])

    // Sign out to invalidate session
    await supabase.auth.signOut()
    revalidatePath('/')
}
