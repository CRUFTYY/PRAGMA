import PricingSection from '@/components/ui/pricing-section'
import { createClient } from '@/lib/supabase-server'
import { getPublicPricingSettings } from '@/lib/pricing'
import { fetchExchangeRates } from '@/lib/exchange'
import type { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Planes — PRAGMA.investments',
    description: 'Gobernanza financiera para todos. Desde el inversor individual hasta la gestora institucional.',
}

export default async function PricingPage() {
    const [supabase, pricing, rates] = await Promise.all([
        createClient(),
        getPublicPricingSettings(),
        fetchExchangeRates().catch(() => null),
    ])
    const { data: { user } } = await supabase.auth.getUser()

    let isPro = false
    if (user) {
        const { data: profile } = await supabase
            .from('profiles')
            .select('is_pro')
            .eq('id', user.id)
            .single()
        isPro = profile?.is_pro ?? false
    }

    const criptoRate = rates?.cripto ?? null

    return (
        <div className="min-h-screen bg-[#050505]">
            <PricingSection
                isLoggedIn={!!user}
                isPro={isPro}
                priceMonthlyUsd={pricing.priceMonthlyUsd}
                priceQuarterlyUsd={pricing.priceQuarterlyUsd}
                quarterlyDiscountPct={pricing.quarterlyDiscountPct}
                criptoRate={criptoRate}
            />
        </div>
    )
}
