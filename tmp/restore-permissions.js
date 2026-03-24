const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function restorePermissions() {
    const sqlCommands = [
        `GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;`,
        `GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;`,
        `GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;`,
        `GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated, service_role;`,
        `ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;`,
        `ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;`,
        `ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon, authenticated, service_role;`
    ];

    console.log('Starting permission restoration...');
    
    for (const sql of sqlCommands) {
        try {
            await prisma.$executeRawUnsafe(sql);
            console.log(`Successfully executed: ${sql}`);
        } catch (err) {
            console.error(`Error executing: ${sql}\nError: ${err.message}`);
        }
    }

    console.log('Permission restoration complete.');
    await prisma.$disconnect();
}

restorePermissions();
