import { PrismaClient } from '@prisma/client'
import Decimal from 'decimal.js'

const prisma = new PrismaClient()

async function analyze() {
    process.env.DATABASE_URL = "postgresql://postgres:postgres@localhost:54322/postgres"
    
    console.log("--- RADAR DIAGNOSTIC ---")
    
    const profile = await prisma.profiles.findFirst({
        where: { email: 'crufty01@gmail.com' }
    })
    
    if (!profile) {
        console.log("User not found")
        process.exit(1)
    }
    
    const portfolio = await prisma.portfolios.findFirst({
        where: { user_id: profile.id }
    })
    
    if (!portfolio) {
        console.log("Portfolio not found")
        process.exit(1)
    }
    
    const txs = await prisma.transactions.findMany({
        where: { portfolio_id: portfolio.id }
    })
    
    console.log(`Analyzing ${txs.length} transactions...`)
    
    const results: Record<string, { qty: Decimal, type: string }> = {}
    
    for (const tx of txs) {
        const sym = tx.asset_symbol.toUpperCase()
        if (!results[sym]) results[sym] = { qty: new Decimal(0), type: tx.asset_type }
        
        const q = new Decimal(tx.quantity.toString())
        if (['BUY', 'DEPOSIT', 'ADJUSTMENT'].includes(tx.transaction_type)) {
            results[sym].qty = results[sym].qty.plus(q)
        } else if (['SELL', 'WITHDRAWAL'].includes(tx.transaction_type)) {
            results[sym].qty = results[sym].qty.minus(q)
        }
    }
    
    // We don't have real prices, so just sum values by type
    // This script should be run in a way that respects the real database
    console.log("ASSET DISTRIBUTION (by Type):")
    let totalQty = new Decimal(0)
    const byType: Record<string, Decimal> = {}
    
    for (const [sym, data] of Object.entries(results)) {
        if (!byType[data.type]) byType[data.type] = new Decimal(0)
        byType[data.type] = byType[data.type].plus(data.qty)
        totalQty = totalQty.plus(data.qty)
    }
    
    for (const [type, qty] of Object.entries(byType)) {
        const pct = qty.div(totalQty).times(100)
        console.log(`${type}: ${qty.toFixed(2)} (${pct.toFixed(2)}%)`)
    }
    
    process.exit(0)
}

analyze()
