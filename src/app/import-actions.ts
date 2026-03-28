'use server'

import { createClient } from '@/lib/supabase-server'
import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { Database } from '@/lib/database.types'

type TransactionRow = Database['public']['Tables']['transactions']['Row'] & { portfolio_name?: string }

export async function checkImportDuplicates(incoming: any[]) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error("Unauthorized")

    // Fetch existing
    const { data: existing } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id)

    if (!existing) return { validCount: incoming.length, duplicateCount: 0 }

    let duplicateCount = 0
    let validCount = 0

    // O(N*M) is fine since personal finance usually has <5000 rows
    for (const inc of incoming) {
        const isDuplicate = existing.some(ex => 
            ex.asset_symbol === inc.asset_symbol &&
            ex.transaction_type === inc.transaction_type &&
            Number(ex.quantity) === Number(inc.quantity) &&
            Number(ex.price_per_unit) === Number(inc.price_per_unit) &&
            new Date(ex.executed_at).getTime() === new Date(inc.executed_at).getTime()
        )
        if (isDuplicate) duplicateCount++
        else validCount++
    }

    return { validCount, duplicateCount }
}

export async function syncImportedTransactions(incoming: any[], resolution: 'skip' | 'force') {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error("Unauthorized")

    // 1. Resolve Portfolios
    const incomingNames = Array.from(new Set(incoming.map(t => t.portfolio_name || 'Importado')))
    
    // Get current portfolios
    let currentPortfolios = await prisma.portfolios.findMany({ where: { user_id: user.id } })
    
    const portfolioMap = new Map<string, string>()
    currentPortfolios.forEach(p => portfolioMap.set(p.name, p.id))

    // Create missing portfolios
    for (const name of incomingNames) {
        if (!portfolioMap.has(name)) {
            const newPort = await prisma.portfolios.create({
                data: {
                    user_id: user.id,
                    name: name
                }
            })
            portfolioMap.set(name, newPort.id)
        }
    }

    // 2. Fetch existing for duplicate filtering
    const existing = await prisma.transactions.findMany({ where: { user_id: user.id } })

    const transactionsToInsert = []

    for (const inc of incoming) {
        // Strip out 'id', 'created_at' and 'portfolio_name'
        const { id, created_at, portfolio_name, portfolios, ...cleanData } = inc

        if (resolution === 'skip') {
            const isDuplicate = existing.some(ex => 
                ex.asset_symbol === inc.asset_symbol &&
                ex.transaction_type === inc.transaction_type &&
                Number(ex.quantity) === Number(inc.quantity) &&
                Number(ex.price_per_unit) === Number(inc.price_per_unit) &&
                new Date(ex.executed_at).getTime() === new Date(inc.executed_at).getTime()
            )
            if (isDuplicate) continue
        }

        transactionsToInsert.push({
            ...cleanData,
            user_id: user.id,
            portfolio_id: portfolioMap.get(inc.portfolio_name || 'Importado')!
        })
    }

    if (transactionsToInsert.length > 0) {
        await prisma.transactions.createMany({
            data: transactionsToInsert
        })
    }

    revalidatePath('/')
    
    return { inserted: transactionsToInsert.length }
}
