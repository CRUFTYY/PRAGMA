// Script to restore Supabase public schema permissions
// This fixes the admin panel not showing users/data after a migration reset

const { PrismaClient } = require('@prisma/client')

async function fixPermissions() {
    const prisma = new PrismaClient()
    
    try {
        console.log('🔧 Restoring Supabase public schema permissions...')
        
        // Grant USAGE on schema
        await prisma.$executeRawUnsafe(`GRANT USAGE ON SCHEMA public TO anon;`)
        await prisma.$executeRawUnsafe(`GRANT USAGE ON SCHEMA public TO authenticated;`)
        await prisma.$executeRawUnsafe(`GRANT USAGE ON SCHEMA public TO service_role;`)
        console.log('✅ Schema USAGE granted')
        
        // Grant ALL on all tables
        await prisma.$executeRawUnsafe(`GRANT ALL ON ALL TABLES IN SCHEMA public TO anon;`)
        await prisma.$executeRawUnsafe(`GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;`)
        await prisma.$executeRawUnsafe(`GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;`)
        console.log('✅ Table grants applied')
        
        // Grant ALL on all sequences
        await prisma.$executeRawUnsafe(`GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon;`)
        await prisma.$executeRawUnsafe(`GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;`)
        await prisma.$executeRawUnsafe(`GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;`)
        console.log('✅ Sequence grants applied')
        
        // Set default privileges for future tables
        await prisma.$executeRawUnsafe(`ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon;`)
        await prisma.$executeRawUnsafe(`ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO authenticated;`)
        await prisma.$executeRawUnsafe(`ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO service_role;`)
        console.log('✅ Default privileges set for future tables')
        
        // Verify by counting profiles
        const count = await prisma.profiles.count()
        console.log(`\n🎉 Permissions restored! Found ${count} profiles in the database.`)
        
    } catch (error) {
        console.error('❌ Error:', error.message)
    } finally {
        await prisma.$disconnect()
    }
}

fixPermissions()
