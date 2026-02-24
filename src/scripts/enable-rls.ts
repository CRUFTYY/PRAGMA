import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    console.log('🚀 Iniciando activación de RLS...')

    const commands = [
        `ALTER TABLE IF EXISTS profiles ENABLE ROW LEVEL SECURITY;`,
        `ALTER TABLE IF EXISTS portfolios ENABLE ROW LEVEL SECURITY;`,
        `ALTER TABLE IF EXISTS transactions ENABLE ROW LEVEL SECURITY;`,
        `ALTER TABLE IF EXISTS investment_theses ENABLE ROW LEVEL SECURITY;`,
        `ALTER TABLE IF EXISTS price_alerts ENABLE ROW LEVEL SECURITY;`,
        `ALTER TABLE IF EXISTS notifications ENABLE ROW LEVEL SECURITY;`,

        `DROP POLICY IF EXISTS "Users can manage their own profile" ON profiles;`,
        `DROP POLICY IF EXISTS "Users can manage their own portfolios" ON portfolios;`,
        `DROP POLICY IF EXISTS "Users can manage their own transactions" ON transactions;`,
        `DROP POLICY IF EXISTS "Users can manage their own investment_theses" ON investment_theses;`,
        `DROP POLICY IF EXISTS "Users can manage their own price_alerts" ON price_alerts;`,
        `DROP POLICY IF EXISTS "Users can manage their own notifications" ON notifications;`,

        `CREATE POLICY "Users can manage their own profile" ON profiles FOR ALL USING ((select auth.uid()) = id);`,
        `CREATE POLICY "Users can manage their own portfolios" ON portfolios FOR ALL USING ((select auth.uid()) = user_id);`,
        `CREATE POLICY "Users can manage their own transactions" ON transactions FOR ALL USING ((select auth.uid()) = user_id);`,
        `CREATE POLICY "Users can manage their own investment_theses" ON investment_theses FOR ALL USING ((select auth.uid()) IN (SELECT user_id FROM transactions WHERE id = transaction_id));`,
        `CREATE POLICY "Users can manage their own price_alerts" ON price_alerts FOR ALL USING ((select auth.uid()) = user_id);`,
        `CREATE POLICY "Users can manage their own notifications" ON notifications FOR ALL USING ((select auth.uid()) = user_id);`
    ]

    try {
        for (const cmd of commands) {
            console.log(`Executing: ${cmd}`)
            await prisma.$executeRawUnsafe(cmd)
        }
        console.log('✅ RLS Activado con éxito y políticas aplicadas.')
    } catch (error) {
        console.error('❌ Error activando RLS:', error)
    } finally {
        await prisma.$disconnect()
    }
}

main()
