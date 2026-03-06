import prisma from '../src/lib/prisma'

async function checkPrice() {
    console.log("--- Checking Subscription Price Setting ---")
    try {
        const setting = await prisma.system_settings.findUnique({
            where: { key: 'SUBSCRIPTION_PRICE_USD' }
        })
        console.log("Current Value in DB:", setting ? setting.value : "NOT FOUND")

        console.log("Attempting manual update to '12.99'...")
        const updated = await prisma.system_settings.upsert({
            where: { key: 'SUBSCRIPTION_PRICE_USD' },
            update: { value: '12.99', updated_at: new Date() },
            create: { key: 'SUBSCRIPTION_PRICE_USD', value: '12.99' }
        })
        console.log("Updated Value:", updated.value)

        const verify = await prisma.system_settings.findUnique({
            where: { key: 'SUBSCRIPTION_PRICE_USD' }
        })
        console.log("Verification Read:", verify ? verify.value : "NOT FOUND")

    } catch (e: any) {
        console.error("FAILURE:", e.message)
    } finally {
        await prisma.$disconnect()
    }
}

checkPrice()
