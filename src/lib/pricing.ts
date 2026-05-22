/**
 * Utilidades de pricing — acceso público (sin check de admin).
 * Usadas tanto en páginas de marketing como en la API de checkout.
 */
import prisma from '@/lib/prisma'

export interface PricingSettings {
    priceMonthlyUsd: number
    quarterlyDiscountPct: number
    /** Precio trimestral ya calculado */
    priceQuarterlyUsd: number
}

const DEFAULTS: PricingSettings = {
    priceMonthlyUsd: 12,
    quarterlyDiscountPct: 20,
    priceQuarterlyUsd: 28.80,
}

export async function getPublicPricingSettings(): Promise<PricingSettings> {
    try {
        const [monthlySetting, discountSetting] = await Promise.all([
            // Intentar clave nueva; si no existe, caer en la legacy
            prisma.system_settings.findFirst({
                where: { key: { in: ['SUBSCRIPTION_PRICE_MONTHLY_USD', 'SUBSCRIPTION_PRICE_USD'] } },
                orderBy: { key: 'asc' }, // MONTHLY va primero alfabéticamente
            }),
            prisma.system_settings.findUnique({
                where: { key: 'SUBSCRIPTION_QUARTERLY_DISCOUNT_PCT' },
            }),
        ])

        const priceMonthlyUsd = parseFloat(monthlySetting?.value || String(DEFAULTS.priceMonthlyUsd))
        const quarterlyDiscountPct = parseFloat(discountSetting?.value || String(DEFAULTS.quarterlyDiscountPct))
        const priceQuarterlyUsd = parseFloat(
            (priceMonthlyUsd * 3 * (1 - quarterlyDiscountPct / 100)).toFixed(2)
        )

        return { priceMonthlyUsd, quarterlyDiscountPct, priceQuarterlyUsd }
    } catch {
        return DEFAULTS
    }
}

/**
 * Verifica si un usuario tiene una suscripción PRO activa.
 */
export async function checkIsPro(userId: string): Promise<boolean> {
    if (!userId) return false
    try {
        // Bypass Prisma for this critical auth check to avoid Vercel Serverless Edge crashes
        const { createClient } = await import('@/lib/supabase-server')
        const supabase = await createClient()
        
        const { data: profile, error } = await supabase
            .from('profiles')
            .select('is_pro, pro_expires_at')
            .eq('id', userId)
            .single()

        if (error || !profile) return false

        const isActive = profile.is_pro && (
            !profile.pro_expires_at || 
            new Date(profile.pro_expires_at) > new Date()
        )

        return isActive
    } catch (error) {
        console.error('[checkIsPro] Error checking pro status:', error)
        return false
    }
}

