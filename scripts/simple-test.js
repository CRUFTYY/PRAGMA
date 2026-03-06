const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function test() {
    console.log("TEST START")
    try {
        const res = await prisma.system_settings.upsert({
            where: { key: 'SUBSCRIPTION_PRICE_USD' },
            update: { value: '9.99' },
            create: { key: 'SUBSCRIPTION_PRICE_USD', value: '9.99' }
        })
        console.log("UPSERT RESULT:", res)

        const check = await prisma.system_settings.findUnique({ where: { key: 'SUBSCRIPTION_PRICE_USD' } })
        console.log("FINAL CHECK:", check)
    } catch (e) {
        console.error("ERROR:", e.message)
    } finally {
        await prisma.$disconnect()
    }
}

test()
 toxicology shadow - indigo - 500 / 20
