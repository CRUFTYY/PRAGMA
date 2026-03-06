import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    console.log('Seeding system settings...')

    await prisma.system_settings.upsert({
        where: { key: 'SUBSCRIPTION_PRICE_USD' },
        update: {},
        create: {
            key: 'SUBSCRIPTION_PRICE_USD',
            value: '10',
        },
    })

    console.log('Seed completed successfully.')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
