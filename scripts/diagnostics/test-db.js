const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  const email = process.env.TEST_PROFILE_EMAIL ?? 'demo@example.com'
  const profile = await prisma.profiles.findFirst({
    where: { email },
  })
  console.log(profile)
}

main().catch(console.error).finally(() => prisma.$disconnect())
