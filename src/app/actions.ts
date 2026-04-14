'use server'

import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase-server'
import { revalidatePath } from 'next/cache'
import prisma from '@/lib/prisma'

export async function persistPrivacyMode(mode: boolean) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return

    const { error } = await supabase.from('profiles').upsert({ id: user.id, privacy_mode: mode }, { onConflict: 'id' })

    if (error) {
        console.error('persistPrivacyMode error:', error)
    }
    revalidatePath('/dashboard')
}

export async function switchPortfolio(portfolioId: string | null) {
    const cookieStore = await cookies()

    if (portfolioId) {
        // Strict UUID validation to prevent injection or invalid state
        const isValidUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(portfolioId)

        if (!isValidUUID) {
            console.error('Tentativa de inyección UUID detectada en switchPortfolio')
            return
        }

        cookieStore.set('pragma_portfolio_id', portfolioId, {
            secure: true,
            httpOnly: true,
            sameSite: 'strict',
            path: '/',
            maxAge: 60 * 60 * 24 * 30 // 30 days
        })
    } else {
        cookieStore.delete('pragma_portfolio_id')
    }

    revalidatePath('/dashboard')
}

export async function switchAssetClass(assetClass: string | null) {
    const cookieStore = await cookies()

    if (assetClass) {
        // Enforce basic validation: allow only valid alphanumeric choices for asset classes
        const isValid = /^[A-Z0-9_]{2,20}$/i.test(assetClass)

        if (!isValid) {
            console.error('Invalid asset class string provided to switchAssetClass')
            return
        }

        cookieStore.set('pragma_asset_class', assetClass, {
            secure: true,
            httpOnly: true,
            sameSite: 'strict',
            path: '/',
            maxAge: 60 * 60 * 24 * 30 // 30 days
        })
    } else {
        cookieStore.delete('pragma_asset_class')
    }

    revalidatePath('/dashboard')
}

export async function setHiddenClasses(hiddenClasses: string[]) {
    const cookieStore = await cookies()

    // Validate each class key
    const validClasses = hiddenClasses.filter(c => /^[A-Z0-9_]{2,20}$/i.test(c))

    if (validClasses.length > 0) {
        cookieStore.set('pragma_hidden_classes', validClasses.join(','), {
            secure: true,
            httpOnly: true,
            sameSite: 'strict',
            path: '/',
            maxAge: 60 * 60 * 24 * 30
        })
    } else {
        cookieStore.delete('pragma_hidden_classes')
    }

    // Clear legacy single-class cookie
    cookieStore.delete('pragma_asset_class')

    revalidatePath('/dashboard')
}

export async function completeOnboarding() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return

    const { error } = await supabase.from('profiles').update({
        has_seen_onboarding: true
    }).eq('id', user.id)

    if (error) {
        console.error('completeOnboarding error:', error)
    }
}

export async function persistPreferredFx(fx: string) {
    const VALID_FX = ['blue', 'mep', 'ccl', 'oficial', 'cripto']
    if (!VALID_FX.includes(fx)) return

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return

    const { error } = await supabase.from('profiles').upsert({ id: user.id, preferred_fx: fx }, { onConflict: 'id' })

    if (error) {
        console.error('persistPreferredFx error:', error)
    }
}

export async function toggleTelemetry(enabled: boolean) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error("Unauthorized")

    const { error } = await supabase
        .from('profiles')
        .update({ telemetry_enabled: enabled })
        .eq('id', user.id)

    if (error) {
        console.error("AccountActions: Error al actualizar telemetría en Supabase", error)
        throw new Error("Failed to update preferences")
    }

    revalidatePath('/dashboard')
}

export async function deleteAccount() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error("Unauthorized")

    await prisma.$transaction([
        prisma.transactions.deleteMany({ where: { user_id: user.id } }),
        prisma.portfolios.deleteMany({ where: { user_id: user.id } }),
        prisma.price_alerts.deleteMany({ where: { user_id: user.id } }),
        prisma.notifications.deleteMany({ where: { user_id: user.id } }),
        prisma.profiles.delete({ where: { id: user.id } })
    ])

    await supabase.auth.signOut()
    revalidatePath('/')
}

export async function updateRiskProfile(riskProfile: string) {
    const allowed = ['conservador', 'moderado', 'agresivo']
    if (!allowed.includes(riskProfile)) throw new Error('Invalid risk profile')

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error("Unauthorized")

    const { error } = await supabase
        .from('profiles')
        .update({ risk_profile: riskProfile })
        .eq('id', user.id)

    if (error) throw new Error("Failed to update risk profile")
    revalidatePath('/dashboard')
}

export async function toggleBackup(enabled: boolean) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error("Unauthorized")

    const { error } = await supabase
        .from('profiles')
        .update({ backup_enabled: enabled })
        .eq('id', user.id)

    if (error) throw new Error("Failed to update backup setting")
    revalidatePath('/dashboard')
}

export async function fetchPaymentHistory() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return []

    const payments = await prisma.payments.findMany({
        where: { user_id: user.id },
        orderBy: { created_at: 'desc' },
        take: 10
    })

    return payments.map(p => ({
        id: p.id,
        amount: p.amount.toNumber(),
        currency: p.currency,
        status: p.status as string,
        method: p.method,
        created_at: p.created_at.toISOString(),
    }))
}

export async function cancelSubscription() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error("Unauthorized")

    const profile = await prisma.profiles.findUnique({
        where: { id: user.id },
        select: { mp_subscription_id: true }
    })

    if (!profile?.mp_subscription_id) {
        throw new Error("No active subscription found to cancel")
    }

    try {
        const { MercadoPagoConfig, PreApproval } = await import('mercadopago')
        const client = new MercadoPagoConfig({ accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || '' })
        const preApproval = new PreApproval(client)

        await preApproval.update({
            id: profile.mp_subscription_id,
            body: {
                status: 'cancelled'
            }
        })

        await prisma.profiles.update({
            where: { id: user.id },
            data: { mp_subscription_id: null }
        })

        revalidatePath('/dashboard')
        return { success: true }
    } catch (error: any) {
        console.error("CancelSubscription Error:", error)
        throw new Error(error.message || "Failed to cancel subscription")
    }
}
