'use server'

import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase-server'
import { revalidatePath } from 'next/cache'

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
