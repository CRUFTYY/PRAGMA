import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase-server'
import prisma from '@/lib/prisma'
import { SettingsWorkspace, type SettingsWorkspaceProps } from '@/components/dashboard/settings/settings-workspace'

export const metadata = {
    title: 'Configuración de tu cuenta',
}

export default async function DashboardSettingsPage() {
    const supabase = await createClient()
    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        redirect('/')
    }

    const uid = user.id

    const [
        profile,
        payments,
        portfolios,
        recentTransactions,
        notifications,
        txCount,
        thesesCount,
        activePriceAlerts,
        activePortfolioAlerts,
        expensesCount,
    ] = await Promise.all([
        prisma.profiles.findUnique({
            where: { id: uid },
            select: {
                id: true,
                full_name: true,
                email: true,
                is_pro: true,
                pro_expires_at: true,
                mp_subscription_id: true,
                privacy_mode: true,
                preferred_fx: true,
                risk_profile: true,
                telemetry_enabled: true,
                backup_enabled: true,
                last_seen: true,
                updated_at: true,
            },
        }),
        prisma.payments.findMany({
            where: { user_id: uid },
            orderBy: { created_at: 'desc' },
            take: 25,
            select: {
                id: true,
                status: true,
                amount: true,
                currency: true,
                method: true,
                created_at: true,
            },
        }),
        prisma.portfolios.findMany({
            where: { user_id: uid },
            orderBy: { created_at: 'asc' },
            select: {
                id: true,
                name: true,
                currency: true,
                created_at: true,
                _count: { select: { transactions: true } },
            },
        }),
        prisma.transactions.findMany({
            where: { user_id: uid },
            orderBy: { created_at: 'desc' },
            take: 15,
            select: {
                id: true,
                asset_symbol: true,
                asset_type: true,
                transaction_type: true,
                quantity: true,
                price_per_unit: true,
                currency: true,
                executed_at: true,
                created_at: true,
                investment_theses: { select: { id: true, strategy: true } },
            },
        }),
        prisma.notifications.findMany({
            where: { user_id: uid },
            orderBy: { created_at: 'desc' },
            take: 15,
            select: {
                id: true,
                title: true,
                message: true,
                type: true,
                created_at: true,
            },
        }),
        prisma.transactions.count({ where: { user_id: uid } }),
        prisma.investment_theses.count({
            where: { transaction: { user_id: uid } },
        }),
        prisma.price_alerts.count({ where: { user_id: uid, is_active: true } }),
        prisma.portfolio_alerts.count({ where: { user_id: uid, is_active: true } }),
        prisma.expenses.count({ where: { user_id: uid } }),
    ])

    const fallbackName =
        (user.user_metadata?.full_name as string | undefined) ||
        (user.user_metadata?.name as string | undefined) ||
        user.email?.split('@')[0] ||
        'Inversor'

    const props: SettingsWorkspaceProps = {
        profile: {
            fullName: profile?.full_name || fallbackName,
            email: profile?.email || user.email || '',
            isPro: Boolean(profile?.is_pro),
            proExpiresAt: profile?.pro_expires_at ? profile.pro_expires_at.toISOString() : null,
            hasActiveSubscription: Boolean(profile?.mp_subscription_id),
            preferredFx: profile?.preferred_fx || 'mep',
            riskProfile: (profile?.risk_profile as 'conservador' | 'moderado' | 'agresivo') || 'moderado',
            telemetryEnabled: profile?.telemetry_enabled ?? true,
            backupEnabled: Boolean(profile?.backup_enabled),
            lastSeenAt: profile?.last_seen ? profile.last_seen.toISOString() : null,
        },
        payments: payments.map((p) => ({
            id: p.id,
            status: p.status,
            amount: p.amount.toNumber(),
            currency: p.currency,
            method: p.method,
            createdAt: p.created_at.toISOString(),
        })),
        portfolios: portfolios.map((pt) => ({
            id: pt.id,
            name: pt.name,
            currency: pt.currency,
            createdAt: pt.created_at.toISOString(),
            txCount: pt._count.transactions,
        })),
        recentTransactions: recentTransactions.map((tx) => ({
            id: tx.id,
            symbol: tx.asset_symbol,
            assetType: tx.asset_type,
            type: tx.transaction_type,
            quantity: tx.quantity.toNumber(),
            pricePerUnit: tx.price_per_unit ? tx.price_per_unit.toNumber() : null,
            currency: tx.currency,
            executedAt: tx.executed_at.toISOString(),
            createdAt: tx.created_at.toISOString(),
            thesisStrategy: tx.investment_theses?.strategy ?? null,
        })),
        notifications: notifications.map((n) => ({
            id: n.id,
            title: n.title,
            message: n.message,
            type: n.type,
            createdAt: n.created_at.toISOString(),
        })),
        counts: {
            portfolios: portfolios.length,
            transactions: txCount,
            theses: thesesCount,
            alerts: activePriceAlerts + activePortfolioAlerts,
            expenses: expensesCount,
        },
    }

    return <SettingsWorkspace {...props} />
}
