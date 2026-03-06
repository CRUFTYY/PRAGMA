import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function checkSettings() {
    try {
        const settings = await prisma.system_settings.findMany()
        console.log("Current Settings:", JSON.stringify(settings, null, 2))
    } catch (e) {
        console.error("Error:", e)
    } finally {
        await prisma.$disconnect()
    }
}

checkSettings()
