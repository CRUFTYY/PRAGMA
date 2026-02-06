import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    console.log('🚀 Iniciando activación de RLS...')

    const commands = [
        `ALTER TABLE IF EXISTS profiles ENABLE ROW LEVEL SECURITY;`,
        `ALTER TABLE IF EXISTS portfolios ENABLE ROW LEVEL SECURITY;`,
        `ALTER TABLE IF EXISTS transactions ENABLE ROW LEVEL SECURITY;`,
        `DROP POLICY IF EXISTS "Users can manage their own profile" ON profiles;`,
        `DROP POLICY IF EXISTS "Users can manage their own portfolios" ON portfolios;`,
        `DROP POLICY IF EXISTS "Users can manage their own transactions" ON transactions;`,
        `CREATE POLICY "Users can manage their own profile" ON profiles FOR ALL USING (auth.uid() = id);`,
        `CREATE POLICY "Users can manage their own portfolios" ON portfolios FOR ALL USING (auth.uid() = user_id);`,
        `CREATE POLICY "Users can manage their own transactions" ON transactions FOR ALL USING (auth.uid() = user_id);`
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
