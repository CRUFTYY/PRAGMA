import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
    console.log('--- Database Settings Diagnostic ---')
    try {
        const settings = await prisma.system_settings.findMany()
        console.log('Current settings in DB count:', settings.length)
        console.log('Keys:', settings.map(s => s.key))

        console.log('Testing upsert for SUBSCRIPTION_PRICE_USD...')
        const result = await prisma.system_settings.upsert({
            where: { key: 'SUBSCRIPTION_PRICE_USD' },
            update: { value: '15.50', updated_at: new Date() },
            create: { key: 'SUBSCRIPTION_PRICE_USD', value: '15.50' }
        })
        console.log('Upsert successful:', result.value === '15.50' ? 'YES' : 'NO')

    } catch (err: any) {
        console.error('DIAGNOSTIC FAILURE:', err.message)
        if (err.code) console.error('Prisma Error Code:', err.code)
    } finally {
        await prisma.$disconnect()
    }
}

main()
