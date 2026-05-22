import { PrismaClient } from '@prisma/client'
import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'

const prismaClientSingleton = () => {
    // Determine the connection string to use.
    // In production, DATABASE_URL with pgbouncer=true is provided by Supabase.
    // If not set, fallback to empty string (should only happen in build-time mocks).
    const connectionString = process.env.DATABASE_URL || ''
    
    // Create a new pg Pool. We keep the max connections low since Supabase PgBouncer
    // handles the actual connection pooling on the server side.
    const pool = new Pool({ connectionString, max: 5 })
    const adapter = new PrismaPg(pool)

    return new PrismaClient({
        adapter,
        log: process.env.NODE_ENV === 'production' ? ['error'] : ['error', 'warn'],
    })
}

declare global {
    var prismaGlobal: undefined | ReturnType<typeof prismaClientSingleton>
}

// Lazy instantiate Prisma Client to avoid instantiation during Next.js build-time module evaluation
const prisma = new Proxy({} as ReturnType<typeof prismaClientSingleton>, {
    get: (target, prop) => {
        if (!globalThis.prismaGlobal) {
            globalThis.prismaGlobal = prismaClientSingleton()
        }
        return (globalThis.prismaGlobal as any)[prop]
    }
})

export default prisma

if (process.env.NODE_ENV !== 'production') globalThis.prismaGlobal = prisma

