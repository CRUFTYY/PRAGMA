import prisma from '@/lib/prisma'
import { createClient } from '@/lib/supabase-server'

const ADMIN_EMAIL = 'crufty01@gmail.com'

export async function ensureAdmin() {
    const supabase = await createClient()
    const { data, error: authError } = await supabase.auth.getUser()
    const user = data?.user

    if (!user || user.email !== ADMIN_EMAIL) {
        throw new Error('Unauthorized: Admin access required')
    }
    return user
}

export async function getAdminMetrics() {
    try {
        await ensureAdmin()

        const fifteenMinsAgo = new Date(Date.now() - 15 * 60 * 1000)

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
    try {
        await ensureAdmin()

        let orderBy: any = { updated_at: order }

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
            case 'last_seen':
                orderBy = { last_seen: order }
                break
            case 'joined':
                orderBy = { updated_at: order }
                break
        }

        return await prisma.profiles.findMany({
            where: query ? {
                OR: [
                    { full_name: { contains: query, mode: 'insensitive' } },
                    { username: { contains: query, mode: 'insensitive' } },
                    { email: { contains: query, mode: 'insensitive' } },
                ]
            } : undefined,
            orderBy
        })
    } catch (error) {
        console.error("Error fetching users:", error)
        return []
    }
}

export async function getPayments(status?: 'PAID' | 'PENDING', sortBy: string = 'date', order: 'asc' | 'desc' = 'desc') {
    try {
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

        return await prisma.payments.findMany({
            where: status ? { status } : undefined,
            orderBy
        })
    } catch (error) {
        console.error("Error fetching payments:", error)
        return []
    }
}
