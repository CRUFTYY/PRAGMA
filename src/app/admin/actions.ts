'use server'

import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import nodemailer from 'nodemailer'
import { createClient } from '@/lib/supabase-server'

const ADMIN_EMAIL = 'crufty01@gmail.com'

async function ensureAdmin() {
    const supabase = await createClient()
    const { data, error: authError } = await supabase.auth.getUser()
    const user = data?.user

    if (!user || user.email !== ADMIN_EMAIL) {
        throw new Error('Unauthorized: Admin access required')
    }
    return user
}

export async function getAdminMetrics() {
    await ensureAdmin()

    const fifteenMinsAgo = new Date(Date.now() - 15 * 60 * 1000)

    try {
        const [
            activeUsers,
            totalSales,
            revenueData,
            proCount,
            totalUsers
        ] = await Promise.all([
            prisma.profiles.count({
                where: { last_seen: { gte: fifteenMinsAgo } }
            }).catch(() => 0),
            prisma.payments.count({
                where: { status: 'PAID' }
            }).catch(() => 0),
            prisma.payments.aggregate({
                where: { status: 'PAID' },
                _sum: { amount: true }
            }).catch(() => ({ _sum: { amount: 0 } })),
            prisma.profiles.count({
                where: { is_pro: true }
            }).catch(() => 0),
            prisma.profiles.count().catch(() => 0)
        ])

        return {
            activeUsers: activeUsers || 0,
            totalSales: totalSales || 0,
            revenue: Number(revenueData?._sum?.amount || 0),
            premiumRatio: (totalUsers && totalUsers > 0) ? (proCount / totalUsers) * 100 : 0,
            proCount: proCount || 0,
            totalUsers: totalUsers || 0
        }
    } catch (error) {
        console.error("Error fetching admin metrics:", error)
        return {
            activeUsers: 0,
            totalSales: 0,
            revenue: 0,
            premiumRatio: 0,
            proCount: 0,
            totalUsers: 0
        }
    }
}

export async function getUsers(query?: string, sortBy: string = 'joined', order: 'asc' | 'desc' = 'desc') {
    await ensureAdmin()

    let orderBy: any = { updated_at: order } // Default 'joined' maps to updated_at in schema

    switch (sortBy) {
        case 'name':
            orderBy = { full_name: order }
            break
        case 'email':
            orderBy = { email: order }
            break
        case 'status':
            orderBy = { is_pro: order }
            break
        case 'activity':
            orderBy = { last_seen: order }
            break
        case 'last_seen':
            orderBy = { last_seen: order }
            break
        case 'joined':
            orderBy = { updated_at: order }
            break
    }

    return prisma.profiles.findMany({
        where: query ? {
            OR: [
                { full_name: { contains: query, mode: 'insensitive' } },
                { username: { contains: query, mode: 'insensitive' } },
                { email: { contains: query, mode: 'insensitive' } },
            ]
        } : undefined,
        orderBy
    })
}

export async function toggleUserPro(userId: string, isPro: boolean) {
    await ensureAdmin()

    await prisma.profiles.update({
        where: { id: userId },
        data: { is_pro: isPro }
    })

    revalidatePath('/admin/users')
}

export async function getPayments(status?: 'PAID' | 'PENDING', sortBy: string = 'date', order: 'asc' | 'desc' = 'desc') {
    await ensureAdmin()

    let orderBy: any = { created_at: order }

    switch (sortBy) {
        case 'user':
            orderBy = { user_id: order }
            break
        case 'status':
            orderBy = { status: order }
            break
        case 'amount':
            orderBy = { amount: order }
            break
        case 'method':
            orderBy = { method: order }
            break
        case 'date':
        default:
            orderBy = { created_at: order }
            break
    }

    return prisma.payments.findMany({
        where: status ? { status } : undefined,
        orderBy: { created_at: 'desc' }
    })
}

export async function updateSystemSetting(key: string, value: string) {
    await ensureAdmin()

    await prisma.system_settings.upsert({
        where: { key },
        update: { value, updated_at: new Date() },
        create: { key, value }
    })

    if (key === 'SUBSCRIPTION_PRICE_USD') {
        await broadcastPriceUpdate(value)
    }

    revalidatePath('/admin/pricing')
}

async function broadcastPriceUpdate(newPrice: string) {
    const proUsers = await prisma.profiles.findMany({
        where: { is_pro: true }
    })

    // This is simplified. In a real app, you'd want a more robust user-to-email mapping
    // Here we assume profiles have access to email or we use placeholders.
    // Since Supabase Auth handles emails, we might need to fetch them from auth.users (requires admin SDK)

    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    })

    const nextBillingDate = new Date()
    nextBillingDate.setMonth(nextBillingDate.getMonth() + 1)
    const formattedDate = nextBillingDate.toLocaleDateString('es-AR')

    for (const user of proUsers) {
        if (!user.email) continue

        try {
            await transporter.sendMail({
                from: `"PRAGMA" <${process.env.EMAIL_USER}>`,
                to: user.email,
                subject: 'Actualización de Precio - PRAGMA Premium',
                html: `
                    <div style="font-family: sans-serif; background: #050505; color: white; padding: 40px; border-radius: 20px;">
                        <h1 style="color: #6366f1;">Hola ${user.full_name || 'Trader'}!</h1>
                        <p>Te informamos que el precio de la suscripción de PRAGMA se ha actualizado.</p>
                        <p style="font-size: 24px; font-weight: bold; margin: 20px 0;">Nuevo Precio: $${newPrice} USD</p>
                        <p>Tu próxima fecha de débito será el <strong>${formattedDate}</strong>.</p>
                        <p>Gracias por seguir confiando en nuestra tecnología.</p>
                        <hr style="border: 0; border-top: 1px solid #1f1f1f; margin: 30px 0;" />
                        <p style="font-size: 12px; color: #666;">Equipo de PRAGMA</p>
                    </div>
                `
            })
            console.log(`Email sent to ${user.email}`)
        } catch (e) {
            console.error(`Failed to send email to ${user.email}:`, e)
        }
    }
    console.log(`Simulated: Broadcasted price update of $${newPrice} to ${proUsers.length} users.`)
}
