import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    console.log('Restoring Supabase public schema permissions...')

    const sqlCommands = [
        // Schema usage for all roles
        `GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;`,
        // anon: READ-ONLY (least privilege — unauthenticated clients should never write)
        `GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;`,
        `GRANT SELECT ON ALL SEQUENCES IN SCHEMA public TO anon;`,
        // authenticated: full CRUD (RLS policies enforce per-user scoping)
        `GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;`,
        `GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;`,
        `GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO authenticated;`,
        // postgres & service_role: full control (admin/backend operations)
        `GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, service_role;`,
        `GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, service_role;`,
        `GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO postgres, service_role;`,
        // Default privileges for future tables
        `ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO anon;`,
        `ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO authenticated, postgres, service_role;`,
        `ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO authenticated, postgres, service_role;`,
        `ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO authenticated, postgres, service_role;`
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
