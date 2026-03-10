import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    console.log('🚀 Starting RLS enablement via Prisma...')

    try {
        // 1. Enable RLS
        console.log('🔹 Enabling RLS on payments and system_settings...')
        await prisma.$executeRawUnsafe(`
      ALTER TABLE IF EXISTS "payments" ENABLE ROW LEVEL SECURITY;
      ALTER TABLE IF EXISTS "system_settings" ENABLE ROW LEVEL SECURITY;
    `)

        // 2. Create policies for payments
        console.log('🔹 Creating policies for payments...')
        await prisma.$executeRawUnsafe(`
      DROP POLICY IF EXISTS "Users can view their own payments" ON "payments";
      CREATE POLICY "Users can view their own payments" ON "payments" 
        FOR SELECT 
        TO authenticated 
        USING ((select auth.uid()) = user_id);
    `)

        console.log('✅ RLS successfully enabled with Prisma!')
    } catch (error) {
        console.error('❌ Error enabling RLS:', error)
        process.exit(1)
    } finally {
        await prisma.$disconnect()
    }
}

main()
