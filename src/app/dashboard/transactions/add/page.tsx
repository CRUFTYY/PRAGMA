import { createClient } from '@/lib/supabase-server'
import { checkIsPro } from '@/lib/pricing'
import prisma from '@/lib/prisma'
import { AddTransactionPageClient } from './client'

/**
 * Server wrapper para la página de agregar transacción.
 * Inyecta isPro y thesesCount al componente client.
 */
export default async function AddTransactionPage({
    searchParams,
}: {
    searchParams: Promise<{ symbol?: string }>
}) {
    const { symbol } = await searchParams

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    // Fetch PRO status + existing theses count in parallel
    const [isPro, thesesCount] = await Promise.allSettled([
        user?.id ? checkIsPro(user.id) : Promise.resolve(false),
        user?.id
            ? (prisma as any).investment_theses.count({ where: { user_id: user.id } })
            : Promise.resolve(0),
    ]).then(([proRes, countRes]) => [
        proRes.status === 'fulfilled' ? proRes.value : false,
        countRes.status === 'fulfilled' ? countRes.value : 0,
    ])

    return (
        <AddTransactionPageClient
            symbol={symbol}
            isPro={isPro as boolean}
            thesesCount={thesesCount as number}
        />
    )
}
