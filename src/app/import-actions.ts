'use server'

import { createClient } from '@/lib/supabase-server'
import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { Database } from '@/lib/database.types'
import { z } from 'zod'
import type { transaction_type } from '@prisma/client'

type TransactionRow = Database['public']['Tables']['transactions']['Row'] & { portfolio_name?: string }

// SEC-006: Strict schema for imported transaction records — prevents arbitrary field injection
const importedRecordSchema = z.object({
    asset_symbol: z.string().min(1).max(30),
    asset_type: z.string().min(1).max(20),
    transaction_type: z.enum(['BUY', 'SELL', 'DIVIDEND', 'DEPOSIT', 'WITHDRAWAL', 'ADJUSTMENT', 'TRANSFER_OUT', 'TRANSFER_IN']),
    quantity: z.union([z.number(), z.string()]).transform(v => Number(v)),
    price_per_unit: z.union([z.number(), z.string(), z.null()]).optional().transform(v => v != null ? Number(v) : null),
    currency: z.string().max(10).default('USD'),
    executed_at: z.string(),
    notes: z.string().max(500).optional().nullable(),
    exchange: z.string().max(50).optional().nullable(),
    deduct_from_cash: z.boolean().default(true),
    is_short: z.boolean().default(false),
    leverage: z.union([z.number(), z.string(), z.null()]).optional().transform(v => v != null ? Number(v) : undefined),
    liquidation_price: z.union([z.number(), z.string(), z.null()]).optional().transform(v => v != null ? Number(v) : undefined),
    portfolio_name: z.string().optional(),
})

const MAX_IMPORT_BATCH = 5000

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

    // SEC-006: Enforce batch size limit to prevent memory exhaustion
    if (!Array.isArray(incoming) || incoming.length === 0) {
        return { inserted: 0 }
    }
    if (incoming.length > MAX_IMPORT_BATCH) {
        throw new Error(`Import batch too large (${incoming.length}). Maximum: ${MAX_IMPORT_BATCH}`)
    }

    // 1. Resolve Portfolios
    const incomingNames = Array.from(new Set(incoming.map(t => t.portfolio_name || 'Importado')))
    
    // Get current portfolios
    const currentPortfolios = await prisma.portfolios.findMany({ where: { user_id: user.id } })
    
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
        // SEC-006: Validate and extract only known fields via Zod (prevents arbitrary field injection)
        const parsed = importedRecordSchema.safeParse(inc)
        if (!parsed.success) {
            console.warn('[Import] Skipped invalid record:', parsed.error.flatten().fieldErrors)
            continue
        }
        const { portfolio_name, ...validData } = parsed.data

        if (resolution === 'skip') {
            const isDuplicate = existing.some(ex => 
                ex.asset_symbol === validData.asset_symbol &&
                ex.transaction_type === validData.transaction_type &&
                Number(ex.quantity) === Number(validData.quantity) &&
                Number(ex.price_per_unit) === Number(validData.price_per_unit) &&
                new Date(ex.executed_at).getTime() === new Date(validData.executed_at).getTime()
            )
            if (isDuplicate) continue
        }

        transactionsToInsert.push({
            asset_symbol: validData.asset_symbol,
            asset_type: validData.asset_type,
            transaction_type: validData.transaction_type as transaction_type,
            quantity: validData.quantity,
            price_per_unit: validData.price_per_unit,
            currency: validData.currency,
            executed_at: validData.executed_at,
            notes: validData.notes ?? undefined,
            exchange: validData.exchange ?? undefined,
            deduct_from_cash: validData.deduct_from_cash,
            is_short: validData.is_short,
            leverage: validData.leverage,
            liquidation_price: validData.liquidation_price,
            user_id: user.id,
            portfolio_id: portfolioMap.get(portfolio_name || 'Importado')!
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
