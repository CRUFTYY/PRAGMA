const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const idsToDelete = [
        '3ce4bd95-3aa6-4968-8f23-cf5737a2a1da', // Manual Fix
        'b59d337d-1dd5-40a9-adc9-c58c4124fd42', // Duplicate debvisa
        '868d79a7-c88f-4e48-aacd-4815da02bc9b'  // Subscription simulation
    ];

    console.log(`Deleting ${idsToDelete.length} payments...`);
    const result = await prisma.payments.deleteMany({
        where: {
            id: { in: idsToDelete }
        }
    });
    console.log(`Successfully deleted ${result.count} payments.`);
}

main()
    .catch(e => console.error(e))
    .finally(async () => {
        await prisma.$disconnect();
    });
