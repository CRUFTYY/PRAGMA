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

    // Borrado solicitado por el propio titular (derecho de supresión, Ley 25.326).
    // Todo se acota a user.id. Lo único que se conserva es el respaldo fiscal de
    // pagos en payments_archive, sin email, nombre ni vínculo con la cuenta.
    // Documentado en content/legal/eliminar-cuenta.md: mantener ambos en sync.
    const uid = user.id

    const profile = await prisma.profiles.findUnique({
        where: { id: uid },
        select: { mp_subscription_id: true }
    })

    // 1. Cortar la renovación automática antes de borrar nada: si Mercado Pago
    //    falla, no se borra la cuenta (si no, seguiría cobrando sin cuenta).
    if (profile?.mp_subscription_id) {
        try {
            const { MercadoPagoConfig, PreApproval } = await import('mercadopago')
            const client = new MercadoPagoConfig({ accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || '' })
            await new PreApproval(client).update({ id: profile.mp_subscription_id, body: { status: 'cancelled' } })
        } catch (error) {
            console.error('deleteAccount: no se pudo cancelar la suscripción', error)
            throw new Error('No pudimos cancelar tu suscripción en Mercado Pago. Tu cuenta no fue eliminada; intentá de nuevo o escribinos.')
        }
    }

    // 2. Borrado atómico: si cualquier paso falla, Prisma hace ROLLBACK completo.
    try {
        await prisma.$transaction(async (tx) => {
            const payments = await tx.payments.findMany({ where: { user_id: uid } })
            if (payments.length > 0) {
                await tx.payments_archive.createMany({
                    data: payments.map((p) => ({
                        original_payment_id: p.id,
                        status: p.status,
                        amount: p.amount,
                        currency: p.currency,
                        method: p.method,
                        external_id: p.external_id,
                        external_ref: p.external_ref,
                        paid_at: p.created_at,
                    })),
                    skipDuplicates: true,
                })
                await tx.payments.deleteMany({ where: { user_id: uid } })
            }

            // Hijos antes que padres (investment_theses y fund_assets caen en cascada).
            await tx.position_orders.deleteMany({ where: { user_id: uid } })
            await tx.transactions.deleteMany({ where: { user_id: uid } })
            await tx.portfolios.deleteMany({ where: { user_id: uid } })
            await tx.trading_sessions.deleteMany({ where: { user_id: uid } })
            await tx.price_alerts.deleteMany({ where: { user_id: uid } })
            await tx.portfolio_alerts.deleteMany({ where: { user_id: uid } })
            await tx.portfolio_events.deleteMany({ where: { user_id: uid } })
            await tx.price_scenarios.deleteMany({ where: { user_id: uid } })
            await tx.goals.deleteMany({ where: { user_id: uid } })
            await tx.investment_funds.deleteMany({ where: { user_id: uid } })
            await tx.notifications.deleteMany({ where: { user_id: uid } })
            await tx.user_invitations.deleteMany({ where: { user_id: uid } })
            await tx.expenses.deleteMany({ where: { user_id: uid } })
            await tx.diagnostic_wallets.deleteMany({ where: { user_id: uid } })
            await tx.commercial_products.deleteMany({ where: { user_id: uid } })
            await tx.profiles.deleteMany({ where: { id: uid } })
        })
    } catch (error) {
        console.error('deleteAccount: rollback del borrado', error)
        throw new Error('No pudimos eliminar tu cuenta. No se borró nada; intentá de nuevo o escribinos.')
    }

    // 3. Eliminar la identidad de Supabase Auth (email, proveedor Google, sesiones).
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!serviceKey) {
        console.error('deleteAccount: falta SUPABASE_SERVICE_ROLE_KEY; el usuario de Auth quedó sin borrar', uid)
    } else {
        const { createClient: createAdminClient } = await import('@supabase/supabase-js')
        const admin = createAdminClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, serviceKey, {
            auth: { autoRefreshToken: false, persistSession: false },
        })
        const { error } = await admin.auth.admin.deleteUser(uid)
        if (error) console.error('deleteAccount: fallo al borrar el usuario de Auth', uid, error.message)
    }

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
    revalidatePath('/dashboard/settings')
}

export async function updateProfileDisplayName(fullName: string) {
    const trimmed = fullName.trim()
    if (trimmed.length < 1 || trimmed.length > 80) {
        throw new Error('Ingresá un nombre entre 1 y 80 caracteres')
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    await prisma.profiles.update({
        where: { id: user.id },
        data: {
            full_name: trimmed,
            updated_at: new Date(),
        },
    })

    revalidatePath('/dashboard')
    revalidatePath('/dashboard/settings')
    return { fullName: trimmed }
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
