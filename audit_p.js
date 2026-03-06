const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const fs = require('fs');

async function main() {
    const p = await prisma.payments.findMany({
        orderBy: { created_at: 'asc' },
        include: { profile: true }
    });
    let out = "ID | METHOD | EXT_ID | DATE | USER\n";
    p.forEach(x => {
        out += `${x.id} | ${x.method} | ${x.external_id} | ${x.created_at.toISOString()} | ${x.profile?.email}\n`;
    });
    fs.writeFileSync('p_audit.txt', out);
}

main().catch(console.error).finally(() => prisma.$disconnect());
