const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  const profile = await prisma.profiles.findFirst({
    where: { email: 'crufty01@gmail.com' }
  })
  console.log(profile)
}

main().catch(console.error).finally(() => prisma.$disconnect())
