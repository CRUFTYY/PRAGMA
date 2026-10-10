import prisma from '@/lib/prisma'
import { createClient } from '@/lib/supabase-server'
import { ADMIN_EMAIL } from '@/lib/admin'


export async function ensureAdmin() {
    console.log(`[EnsureAdmin] Checking session...`)
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user || user.email !== ADMIN_EMAIL) {
        console.warn(`[EnsureAdmin] Denied: ${user?.email || 'No user'}`)
        throw new Error('Unauthorized: Admin access required')
    }
    console.log(`[EnsureAdmin] Authorized: ${user.email}`)
    return user
}

export async function getAdminMetrics() {
    console.log(`[GetMetrics] Start`)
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
            prisma.payments.groupBy({
                by: ['currency'],
                where: { status: 'PAID' },
                _sum: { amount: true }
            }).catch(() => []),
            prisma.profiles.count({
                where: { is_pro: true }
            }).catch(() => 0),
            prisma.profiles.count().catch(() => 0)
        ])

        // Organize revenue by currency
        const revenueMap: Record<string, number> = {}
        revenueData.forEach(item => {
            revenueMap[item.currency] = Number(item._sum.amount || 0)
        })

        return {
            activeUsers: activeUsers || 0,
            totalSales: totalSales || 0,
            revenue: revenueMap, // Ahora es un mapa { "ARS": 150, "USD": 10 }
            premiumRatio: (totalUsers && totalUsers > 0) ? (proCount / totalUsers) * 100 : 0,
            proCount: proCount || 0,
            totalUsers: totalUsers || 0
        }
    } catch (error: any) {
        console.error("[GetMetrics] Error:", error.message)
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
    console.log(`[GetUsers] Start: query=${query}`)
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

        const users = await prisma.profiles.findMany({
            where: query ? {
                OR: [
                    { full_name: { contains: query, mode: 'insensitive' } },
                    { username: { contains: query, mode: 'insensitive' } },
                    { email: { contains: query, mode: 'insensitive' } },
                ]
            } : undefined,
            orderBy: sortBy === 'entries' ? undefined : orderBy
        })

        const userIds = users.map(u => u.id)
        const counts = await prisma.transactions.groupBy({
            by: ['user_id'],
            where: { user_id: { in: userIds } },
            _count: { id: true }
        })
        const countMap = Object.fromEntries(counts.map(c => [c.user_id, c._count.id]))
        const usersWithCounts = users.map(u => ({ ...u, entry_count: countMap[u.id] || 0 }))

        if (sortBy === 'entries') {
            usersWithCounts.sort((a, b) =>
                order === 'desc' ? b.entry_count - a.entry_count : a.entry_count - b.entry_count
            )
        }

        return usersWithCounts
    } catch (error: any) {
        console.error("[GetUsers] Error:", error.message)
        return []
    }
}

export async function getActivityAverageData() {
    try {
        await ensureAdmin()
        const twelveWeeksAgo = new Date(Date.now() - 12 * 7 * 24 * 60 * 60 * 1000)

        const txs = await prisma.transactions.findMany({
            where: { created_at: { gte: twelveWeeksAgo } },
            select: { created_at: true, user_id: true },
        })

        const grouped: Record<string, { total: number; users: Set<string> }> = {}
        for (const tx of txs) {
            const key = getWeekLabel(tx.created_at)
            if (!grouped[key]) grouped[key] = { total: 0, users: new Set() }
            grouped[key].total++
            grouped[key].users.add(tx.user_id)
        }

        const result: { week: string; promedio: number; total: number }[] = []
        for (let i = 11; i >= 0; i--) {
            const d = new Date(Date.now() - i * 7 * 24 * 60 * 60 * 1000)
            const key = getWeekLabel(d)
            const label = `${d.getDate()}/${d.getMonth() + 1}`
            const g = grouped[key]
            const promedio = g && g.users.size > 0 ? Math.round((g.total / g.users.size) * 10) / 10 : 0
            result.push({ week: label, promedio, total: g?.total || 0 })
        }

        const totalEntries = txs.length
        return { data: result, totalEntries }
    } catch {
        return { data: [], totalEntries: 0 }
    }
}

export async function getUserActivityDetail(query: string) {
    try {
        await ensureAdmin()

        const user = await prisma.profiles.findFirst({
            where: {
                OR: [
                    { full_name: { contains: query, mode: 'insensitive' } },
                    { email: { contains: query, mode: 'insensitive' } },
                    { username: { contains: query, mode: 'insensitive' } },
                ]
            }
        })

        if (!user) return null

        const twelveWeeksAgo = new Date(Date.now() - 12 * 7 * 24 * 60 * 60 * 1000)
        const [totalCount, recentTxs] = await Promise.all([
            prisma.transactions.count({ where: { user_id: user.id } }),
            prisma.transactions.findMany({
                where: { user_id: user.id, created_at: { gte: twelveWeeksAgo } },
                select: { created_at: true },
                orderBy: { created_at: 'desc' }
            })
        ])

        const grouped: Record<string, number> = {}
        for (const tx of recentTxs) {
            const key = getWeekLabel(tx.created_at)
            grouped[key] = (grouped[key] || 0) + 1
        }

        const weeklyData: { week: string; entradas: number }[] = []
        for (let i = 11; i >= 0; i--) {
            const d = new Date(Date.now() - i * 7 * 24 * 60 * 60 * 1000)
            const key = getWeekLabel(d)
            const label = `${d.getDate()}/${d.getMonth() + 1}`
            weeklyData.push({ week: label, entradas: grouped[key] || 0 })
        }

        return {
            user: {
                id: user.id,
                name: user.full_name || user.username || user.email || 'Usuario',
                email: user.email,
                avatar_url: user.avatar_url,
                totalEntries: totalCount,
                lastSeen: user.last_seen,
            },
            weeklyData
        }
    } catch {
        return null
    }
}

export async function getPayments(status?: 'PAID' | 'PENDING', sortBy: string = 'date', order: 'asc' | 'desc' = 'desc', query?: string) {
    console.log(`[GetPayments] Start: status=${status}, query=${query}`)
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

        const whereClause: any = {
            AND: [
                status ? { status } : {},
                query ? {
                    OR: [
                        { external_id: { contains: query, mode: 'insensitive' } },
                        { external_ref: { contains: query, mode: 'insensitive' } },
                        { method: { contains: query, mode: 'insensitive' } },
                        {
                            profile: {
                                OR: [
                                    { full_name: { contains: query, mode: 'insensitive' } },
                                    { email: { contains: query, mode: 'insensitive' } },
                                    { username: { contains: query, mode: 'insensitive' } },
                                ]
                            }
                        },
                        // Si la query parece un UUID, buscar por ID exacto
                        query.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)
                            ? { user_id: query }
                            : {}
                    ]
                } : {}
            ]
        }

        return await (prisma.payments as any).findMany({
            where: whereClause,
            include: {
                profile: true
            },
            orderBy
        })
    } catch (error: any) {
        console.error("[GetPayments] Error:", error.message)
        return []
    }
}

function getWeekLabel(date: Date): string {
    const d = new Date(date)
    d.setHours(0, 0, 0, 0)
    d.setDate(d.getDate() - d.getDay()) // start of week (Sunday)
    return d.toISOString().slice(0, 10)
}

export async function getUserGrowthData() {
    try {
        await ensureAdmin()
        const twelveWeeksAgo = new Date(Date.now() - 12 * 7 * 24 * 60 * 60 * 1000)

        const profiles = await prisma.profiles.findMany({
            where: { updated_at: { gte: twelveWeeksAgo } },
            select: { updated_at: true },
        })

        const grouped: Record<string, number> = {}
        for (const p of profiles) {
            if (!p.updated_at) continue
            const key = getWeekLabel(p.updated_at)
            grouped[key] = (grouped[key] || 0) + 1
        }

        // Fill missing weeks
        const result: { week: string; usuarios: number }[] = []
        for (let i = 11; i >= 0; i--) {
            const d = new Date(Date.now() - i * 7 * 24 * 60 * 60 * 1000)
            const key = getWeekLabel(d)
            const label = `${d.getDate()}/${d.getMonth() + 1}`
            result.push({ week: label, usuarios: grouped[key] || 0 })
        }

        // Week-over-week growth %
        const thisWeekKey = getWeekLabel(new Date())
        const lastWeekDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        const lastWeekKey = getWeekLabel(lastWeekDate)
        const thisWeek = grouped[thisWeekKey] || 0
        const lastWeek = grouped[lastWeekKey] || 0
        const growthPct = lastWeek === 0 ? 0 : Math.round(((thisWeek - lastWeek) / lastWeek) * 100)

        return { data: result, growthPct }
    } catch {
        return { data: [], growthPct: 0 }
    }
}

export async function getRevenueHistoryData() {
    try {
        await ensureAdmin()
        const twelveWeeksAgo = new Date(Date.now() - 12 * 7 * 24 * 60 * 60 * 1000)

        const payments = await prisma.payments.findMany({
            where: { status: 'PAID', created_at: { gte: twelveWeeksAgo } },
            select: { created_at: true, amount: true, currency: true },
        })

        const grouped: Record<string, { ARS: number; USD: number }> = {}
        for (const p of payments) {
            const key = getWeekLabel(p.created_at)
            if (!grouped[key]) grouped[key] = { ARS: 0, USD: 0 }
            const cur = p.currency === 'USD' ? 'USD' : 'ARS'
            grouped[key][cur] += Number(p.amount)
        }

        const result: { week: string; ARS: number; USD: number }[] = []
        for (let i = 11; i >= 0; i--) {
            const d = new Date(Date.now() - i * 7 * 24 * 60 * 60 * 1000)
            const key = getWeekLabel(d)
            const label = `${d.getDate()}/${d.getMonth() + 1}`
            result.push({ week: label, ARS: grouped[key]?.ARS || 0, USD: grouped[key]?.USD || 0 })
        }

        // Is current week a new record?
        const thisWeekKey = getWeekLabel(new Date())
        const thisWeekTotal = (grouped[thisWeekKey]?.ARS || 0) + (grouped[thisWeekKey]?.USD || 0) * 1200
        const prevMax = Math.max(
            ...Object.entries(grouped)
                .filter(([k]) => k !== thisWeekKey)
                .map(([, v]) => v.ARS + v.USD * 1200),
            0
        )
        const isRecord = thisWeekTotal > 0 && thisWeekTotal >= prevMax

        return { data: result, isRecord }
    } catch {
        return { data: [], isRecord: false }
    }
}

export async function getPricingSettings() {
    console.log(`[GetPricingSettings] Start`)
    const DEFAULT_TEMPLATE = `
<div style="font-family: sans-serif; background: #050505; color: white; padding: 40px; border-radius: 20px; border: 1px solid #1f1f1f;">
    <h1 style="color: #6366f1;">Hola {{name}}!</h1>
    <p>Te informamos que el precio de la suscripción de PRAGMA.investments se ha actualizado.</p>
    <p style="font-size: 24px; font-weight: bold; margin: 20px 0; color: #fff;">Nuevo Precio: \${{price}} USD/mes</p>
    <p>Tu próxima fecha de débito será el <strong>{{date}}</strong>.</p>
    <p>Gracias por seguir confiando en nuestra tecnología.</p>
    <hr style="border: 0; border-top: 1px solid #1f1f1f; margin: 30px 0;" />
    <p style="font-size: 12px; color: #666;">Equipo de PRAGMA.investments</p>
</div>
`
    try {
        await ensureAdmin()

        const [monthlySetting, discountSetting, templateSetting] = await Promise.all([
            prisma.system_settings.findFirst({
                where: { key: { in: ['SUBSCRIPTION_PRICE_MONTHLY_USD', 'SUBSCRIPTION_PRICE_USD'] } },
                orderBy: { key: 'asc' },
            }),
            prisma.system_settings.findUnique({
                where: { key: 'SUBSCRIPTION_QUARTERLY_DISCOUNT_PCT' },
            }),
            prisma.system_settings.findUnique({
                where: { key: 'EMAIL_TEMPLATE_PRICE_UPDATE' }
            })
        ])

        return {
            priceMonthly: monthlySetting?.value || '12',
            quarterlyDiscount: discountSetting?.value || '20',
            emailTemplate: templateSetting?.value || DEFAULT_TEMPLATE
        }
    } catch (error: any) {
        console.error("[GetPricingSettings] Error:", error.message)
        return {
            priceMonthly: '12',
            quarterlyDiscount: '20',
            emailTemplate: DEFAULT_TEMPLATE
        }
    }
}
