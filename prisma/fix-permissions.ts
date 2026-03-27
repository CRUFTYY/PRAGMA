import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    console.log('Restoring Supabase public schema permissions...')

    const sqlCommands = [
        `GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;`,
        `GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;`,
        `GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;`,
        `GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO postgres, anon, authenticated, service_role;`,
        `ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO postgres, anon, authenticated, service_role;`,
        `ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres, anon, authenticated, service_role;`,
        `ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres, anon, authenticated, service_role;`
    ]

    for (const sql of sqlCommands) {
        try {
            await prisma.$executeRawUnsafe(sql)
            console.log(`Successfully executed: ${sql.slice(0, 50)}...`)
        } catch (err) {
            const message = err instanceof Error ? err.message : String(err)
            console.error(`Failed to execute: ${sql.slice(0, 50)}...`, message)
        }
    }

    console.log('Permissions restoration complete.')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
