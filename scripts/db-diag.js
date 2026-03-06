const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
    console.log('--- Database Settings Diagnostic ---')
    try {
        const settings = await prisma.system_settings.findMany()
        console.log('Current settings in DB:', settings)

        console.log('Testing upsert...')
        const testKey = 'DIAGNOSTIC_TEST_' + Date.now()
        const result = await prisma.system_settings.upsert({
            where: { key: testKey },
            update: { value: 'test' },
            create: { key: testKey, value: 'test' }
        })
        console.log('Upsert result:', result)

        // Clean up test
        await prisma.system_settings.delete({ where: { key: testKey } })
        console.log('Cleanup successful.')
    } catch (err) {
        console.error('DIAGNOSTIC FAILURE:', err.message)
        if (err.code) console.error('Prisma Error Code:', err.code)
    } finally {
        await prisma.$disconnect()
    }
}

main()
 toxicology shadow - indigo - 500 / 20
