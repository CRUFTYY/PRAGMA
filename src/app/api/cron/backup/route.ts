import { NextResponse } from 'next/server'
import crypto from 'crypto'
import prisma from '@/lib/prisma'
import { generateCSVString } from '@/lib/data-management'
import { sendBackupEmail } from '@/lib/email-alert'

export async function GET(req: Request) {
    const authHeader = req.headers.get('authorization') ?? ''
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : ''
    const cronSecret = process.env.CRON_SECRET ?? ''

    if (!cronSecret || !token) {
        return new NextResponse('Unauthorized', { status: 401 })
    }

    const match = token.length === cronSecret.length &&
        crypto.timingSafeEqual(Buffer.from(token), Buffer.from(cronSecret))

    if (!match) {
        return new NextResponse('Unauthorized', { status: 401 })
    }

    try {
        const usersWithBackup = await prisma.profiles.findMany({
            where: {
                backup_enabled: true,
                email: { not: null },
                is_pro: true
            },
            select: { id: true, email: true, full_name: true, pro_expires_at: true, backup_timezone: true }
        })

        if (usersWithBackup.length === 0) {
            return NextResponse.json({ message: 'No users with backup enabled' })
        }

        const date = new Date().toISOString().split('T')[0]
        const results: { email: string; success: boolean; count?: number }[] = []

        for (const user of usersWithBackup) {
            // Skip if PRO expired
            if (user.pro_expires_at && new Date(user.pro_expires_at) <= new Date()) {
                continue
            }

            // Check if it's 5 PM in user's timezone
            const userTz = user.backup_timezone || 'America/Argentina/Buenos_Aires'
            const formatter = new Intl.DateTimeFormat('en-US', {
                timeZone: userTz,
                hour: '2-digit',
                hour12: false
            })
            const userHour = parseInt(formatter.format(new Date()))

            // Only send backup at 5 PM (17:00) in user's timezone
            if (userHour !== 17) {
                console.log(`[BackupCron] Skipped ${user.email}: not 5 PM (user hour: ${userHour}, tz: ${userTz})`)
                continue
            }

            try {
                const transactions = await prisma.transactions.findMany({
                    where: { user_id: user.id },
                    include: { portfolio: { select: { name: true } } },
                    orderBy: { executed_at: 'desc' }
                })

                const exportData = transactions.map((t: any) => {
                    const { portfolio, ...rest } = t
                    return {
                        ...rest,
                        portfolio_name: portfolio?.name ?? '',
                        quantity: t.quantity.toString(),
                        price_per_unit: t.price_per_unit?.toString() ?? '',
                    }
                })

                if (exportData.length === 0) {
                    results.push({ email: user.email!, success: true, count: 0 })
                    continue
                }

                const csvContent = generateCSVString(exportData)

                await sendBackupEmail(
                    user.email!,
                    user.full_name || 'Inversor',
                    csvContent,
                    date,
                    exportData.length
                )

                results.push({ email: user.email!, success: true, count: exportData.length })
            } catch (err: any) {
                console.error(`[BackupCron] Error for ${user.email}:`, err.message)
                results.push({ email: user.email!, success: false })
            }
        }

        return NextResponse.json({ date, processed: results.length, results })

    } catch (error) {
        console.error('Backup cron error:', error)
        return new NextResponse('Internal Error', { status: 500 })
    }
}
