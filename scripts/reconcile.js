const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const email = 'crufty01@gmail.com';
    const paymentId = '148484434439';

    console.log(`Reconciling payment for ${email}...`);

    const user = await prisma.profiles.findUnique({
        where: { email: email }
    });

    if (!user) {
        console.error(`User ${email} not found.`);
        return;
    }

    console.log(`Found user: ${user.id}`);

    // Update profile to PRO
    const expiresAt = new Date();
    expiresAt.setMonth(expiresAt.getMonth() + 6);

    await prisma.profiles.update({
        where: { id: user.id },
        data: {
            is_pro: true,
            pro_expires_at: expiresAt
        }
    });

    console.log(`User ${user.id} updated to PRO.`);

    // Create payment record if it doesn't exist
    const existingPayment = await prisma.payments.findFirst({
        where: { external_id: paymentId }
    });

    if (!existingPayment) {
        await prisma.payments.create({
            data: {
                user_id: user.id,
                status: 'PAID',
                amount: 0, // Placeholder, usually it was ~10 USD
                currency: 'ARS',
                method: 'Mercado Pago (Manual Fix)',
                external_id: paymentId,
                external_ref: 'PRAGMA.investments PRO RECONCILE'
            }
        });
        console.log(`Payment record created for ${paymentId}.`);
    } else {
        console.log(`Payment record already exists.`);
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => {
        await prisma.$disconnect();
    });
