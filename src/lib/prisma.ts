// Force Node.js library engine on Vercel to prevent Edge client crashes
if (!process.env.PRISMA_CLIENT_ENGINE_TYPE) {
    process.env.PRISMA_CLIENT_ENGINE_TYPE = 'library'
}
import { PrismaClient } from '@prisma/client'

const prismaClientSingleton = () => {
    return new PrismaClient({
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

