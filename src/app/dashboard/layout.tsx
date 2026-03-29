import { createClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import { DashboardNav } from '@/components/dashboard/dashboard-nav'
import { TopHeader } from '@/components/dashboard/top-header'
import { PriceProvider } from '@/context/price-context'
import { fetchExchangeRates, DEFAULT_RATES } from '@/lib/exchange'
import { processPortfolio } from '@/lib/finance'
import { getBulkPrices } from '@/lib/prices'

import { AlertManager } from '@/components/dashboard/alerts/alert-manager'
import { OnboardingTour } from '@/components/dashboard/onboarding-tour'
import Footer from '@/components/footer'
import { OfflineBanner } from '@/components/dashboard/offline-banner'

import { cookies } from 'next/headers'

export const metadata = {
    robots: {
        index: false,
        follow: false,
    },
}

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = await createClient()
    const cookieStore = await cookies()
    const activePortfolioId = cookieStore.get('pragma_portfolio_id')?.value
    const activeAssetClass = cookieStore.get('pragma_asset_class')?.value
    const hiddenClassesRaw = cookieStore.get('pragma_hidden_classes')?.value
    const initialHiddenClasses = hiddenClassesRaw ? hiddenClassesRaw.split(',').filter(Boolean) : []

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/')
    }

    // Parallelize all independent external fetches to eliminate waterfall pattern
    const [transactionsRes, ratesRes, profileRes] = await Promise.allSettled([
        supabase.from('transactions').select('*'),
        fetchExchangeRates(),
        supabase.from('profiles').select('*').eq('id', user.id).single()
    ])

    const transactions = transactionsRes.status === 'fulfilled' && transactionsRes.value?.data ? transactionsRes.value.data : []
    const initialRates = ratesRes.status === 'fulfilled' && ratesRes.value ? ratesRes.value : { ...DEFAULT_RATES }
    // Self-healing: Create profile if it doesn't exist (e.g. after DB reset)
    let profile = profileRes.status === 'fulfilled' && profileRes.value?.data ? profileRes.value.data : null

    if (!profile) {
        const metadata = user.user_metadata || {}
        const name = metadata.full_name || metadata.name || user.email?.split('@')[0] || 'Usuario'
        const email = user.email

        const { data: newProfile } = await supabase.from('profiles').upsert({
            id: user.id,
            full_name: name,
            email: email,
            avatar_url: metadata.avatar_url || null,
            username: metadata.preferred_username || null,
            updated_at: new Date().toISOString(),
            is_pro: false,
            privacy_mode: false,
            telemetry_enabled: true,
            has_seen_onboarding: false,
        }, { onConflict: 'id' }).select().single()

        profile = newProfile
    } else if (!profile.full_name || !profile.email) {
        // Self-healing: Update profile if name or email is missing
        const metadata = user.user_metadata
        const name = metadata?.full_name || metadata?.name || profile.full_name || 'Usuario'
        const email = user.email || profile.email

        if (name !== profile.full_name || email !== profile.email) {
            await supabase.from('profiles').update({
                full_name: name,
                email: email
            }).eq('id', user.id)
        }
    }

    // Update last_seen for active user tracking (fire-and-forget, non-blocking)
    supabase.from('profiles').update({ last_seen: new Date().toISOString() }).eq('id', user.id).then()

    // Calculate symbols from portfolio
    const positions = processPortfolio(transactions || [], initialRates)
    const symbols = positions.map(p => p.symbol)

    let initialPrices: Record<string, number> = {}
    try {
        initialPrices = await getBulkPrices(symbols)
    } catch (e) {
        console.error("Layout: Failed to fetch bulk prices", e)
    }

    return (
        <PriceProvider
            initialPrices={initialPrices}
            initialRates={initialRates}
            symbols={symbols}
            initialPrivacyMode={profile?.privacy_mode || false}
        >
            <div
                className="min-h-screen bg-[var(--app-bg)] flex flex-col md:grid"
                style={{
                    gridTemplateColumns: 'var(--sidebar-width) minmax(0, 1fr)'
                }}
            >
                {/* Navigation (Desktop Sidebar + Mobile Header/Menu) */}
                <DashboardNav userEmail={user?.email} activePortfolioId={activePortfolioId} isPro={profile?.is_pro} />

                {/* Main Content */}
                <main className="flex flex-col flex-1 min-w-0 w-full overflow-x-hidden relative">
                    <TopHeader initialActiveId={activePortfolioId} initialAssetClass={activeAssetClass} initialHiddenClasses={initialHiddenClasses} profile={profile} />
                    <OfflineBanner />
                    <OnboardingTour hasSeenOnboarding={profile?.has_seen_onboarding} />
                    <AlertManager />
                    <div id="tour-welcome" className="flex-1 p-4 md:p-[var(--space-8)] space-y-[var(--space-8)]">
                        <div className="max-w-[var(--content-max-width)] mx-auto">
                            {children}
                        </div>
                    </div>
                    <Footer />
                </main>
            </div>
        </PriceProvider>
    )
}
