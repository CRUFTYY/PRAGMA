const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkSchema() {
    try {
        const portfolios = await prisma.$queryRaw`
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns
            WHERE table_name = 'portfolios'
        `;
        console.log('PORTFOLIOS_COLUMNS:', JSON.stringify(portfolios, null, 2));
    } catch (err) {
        console.error('DATABASE_ERROR:', err.message);
    } finally {
        await prisma.$disconnect();
    }
}

checkSchema();
