const { PrismaClient } = require('@prisma/client');
const fs = require('fs');

async function diag() {
    console.log('--- USER ENVIRONMENT DIAGNOSTIC ---');
    console.log('OS:', process.platform);
    console.log('Node:', process.version);

    // Check if DATABASE_URL is in the shell env
    console.log('Shell DATABASE_URL:', process.env.DATABASE_URL ? 'PRESENT (Masked)' : 'MISSING');
    if (process.env.DATABASE_URL) {
        console.log('  URL Port:', process.env.DATABASE_URL.match(/:(\d+)\//)?.[1] || 'Unknown');
    }

    // Check .env files manually
    ['.env', '.env.local'].forEach(file => {
        if (fs.existsSync(file)) {
            const content = fs.readFileSync(file, 'utf8');
            const match = content.match(/DATABASE_URL=.*:(\d+)\//);
            console.log(`${file} Port:`, match ? match[1] : 'Not found');
        } else {
            console.log(`${file}: NOT FOUND`);
        }
    });

    // Test Prisma connectivity
    const prisma = new PrismaClient();
    console.log('\nPrisma attempting connection...');
    try {
        await prisma.$connect();
        console.log('Prisma $connect: SUCCESS');
    } catch (e) {
        console.log('Prisma $connect: FAILED');
        console.log('Error Message:', e.message);
    } finally {
        await prisma.$disconnect();
    }
}

diag();
