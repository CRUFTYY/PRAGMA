import { createClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import { DashboardNav } from '@/components/dashboard/dashboard-nav'
import { isAdminEmail } from '@/lib/admin'
import { LEGAL_TERMS_VERSION } from '@/lib/legal/registry'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { TopHeader } from '@/components/dashboard/top-header'
import { PriceProvider } from '@/context/price-context'
import { SidebarProvider } from '@/context/sidebar-context'
import { DEFAULT_RATES } from '@/lib/exchange'

import { AlertManager } from '@/components/dashboard/alerts/alert-manager'
import { OrdersWatcher } from '@/components/dashboard/positions/orders-watcher'
import { OrdersCountProvider } from '@/components/dashboard/positions/orders-count-provider'
import { OnboardingTour } from '@/components/dashboard/onboarding-tour'
import { NewUserOnboarding } from '@/components/dashboard/new-user-onboarding'
import Footer from '@/components/footer'
import { OfflineBanner } from '@/components/dashboard/offline-banner'
import { UpgradeBanner } from '@/components/dashboard/upgrade-prompt'
import { PopupClose } from '@/components/dashboard/popup-close'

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

    // Clickwrap: sin aceptar la versión vigente de los Términos no se usa el servicio.
    if (user.user_metadata?.legal_terms_version !== LEGAL_TERMS_VERSION) {
        redirect('/auth/aceptar')
    }

    // Solo queries a Supabase — las tasas de cambio las fetchea el cliente en PriceProvider.
    // Esto elimina 2 llamadas HTTP externas (dolarapi + er-api) del critical render path,
    // que eran la causa principal del tiempo de carga elevado en dev.
    const [transactionsRes, profileRes, portfoliosRes] = await Promise.allSettled([
        supabase.from('transactions').select('*'),
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('portfolios').select('id, name').eq('user_id', user.id)
    ])

    const transactions = transactionsRes.status === 'fulfilled' && transactionsRes.value?.data ? transactionsRes.value.data : []
    const portfolios = portfoliosRes.status === 'fulfilled' && portfoliosRes.value?.data ? portfoliosRes.value.data : []
    const activePortfolioName = activePortfolioId
        ? portfolios.find((p: { id: string; name?: string }) => p.id === activePortfolioId)?.name ?? 'Patrimonio personal'
        : 'Todas las cuentas'
    const hasPortfolios = portfolios.length > 0
    const hasTransactions = transactions.length > 0
    // Usar DEFAULT_RATES para el SSR inicial — el PriceProvider actualiza las tasas reales en el cliente.
    const initialRates = { ...DEFAULT_RATES }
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

    // Extraer símbolos con aritmética nativa JS para alimentar PriceProvider.
    // Antes usaba processPortfolio() que crea N objetos Decimal y hace O(N×M) operaciones.
    // Ahora: O(N) puro — solo suma/resta cantidades nativas para filtrar posiciones cerradas.
    const symbolQtys: Record<string, number> = {}
    for (const tx of (transactions as any[] || [])) {
        const sym: string = tx.asset_symbol
        if (!sym) continue
        const qty = Number(tx.quantity) || 0
        const type: string = tx.transaction_type || tx.type
        if (type === 'BUY') symbolQtys[sym] = (symbolQtys[sym] || 0) + qty
        else if (type === 'SELL') symbolQtys[sym] = (symbolQtys[sym] || 0) - qty
    }
    const symbols = Object.entries(symbolQtys)
        .filter(([, qty]) => qty > 0.000001)
        .map(([sym]) => sym)

    return (
        <>
        <PopupClose />
        <SidebarProvider>
        <PriceProvider
            initialPrices={{}}
            initialRates={initialRates}
            symbols={symbols}
            initialPrivacyMode={profile?.privacy_mode || false}
            initialPreferredFx={profile?.preferred_fx || 'mep'}
        >
            <OrdersCountProvider>
            <DashboardShell>
                {/* Navigation (Desktop Sidebar + Mobile Bottom Bar + Account Sheet) */}
                <DashboardNav
                    userEmail={user?.email}
                    activePortfolioId={activePortfolioId}
                    activePortfolioName={activePortfolioName}
                    transactions={transactions}
                    hiddenClasses={initialHiddenClasses}
                    isPro={profile?.is_pro}
                    isAdmin={isAdminEmail(user?.email)}
                />

                {/* Main Content */}
                <main className="flex flex-col flex-1 min-w-0 w-full overflow-x-hidden relative pb-20 lg:pb-0">
                    <TopHeader initialActiveId={activePortfolioId} initialAssetClass={activeAssetClass} initialHiddenClasses={initialHiddenClasses} profile={profile} />
                    <OfflineBanner />
                    {!profile?.is_pro && <UpgradeBanner />}
                    {/* OnboardingTour handles all 3 flows (A=no portfolio, B=no transactions, C=full tour) */}
                    <OnboardingTour
                        hasSeenOnboarding={profile?.has_seen_onboarding}
                        hasPortfolios={hasPortfolios}
                        hasTransactions={hasTransactions}
                    />
                    {/* NewUserOnboarding only renders guidance UI when has portfolio but no transactions */}
                    {(hasPortfolios && !hasTransactions) && (
                        <NewUserOnboarding
                            hasPortfolios={hasPortfolios}
                            hasTransactions={hasTransactions}
                            hasSeenOnboarding={profile?.has_seen_onboarding}
                        />
                    )}
                    <AlertManager />
                    <OrdersWatcher />
                    {/* min-h: el footer arranca fuera de pantalla y no salta cuando cargan los widgets (CLS) */}
                    <div id="tour-welcome" className="flex-1 min-h-[100svh] px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
                        <div className="max-w-[1440px] mx-auto space-y-6">
                            {children}
                        </div>
                    </div>
                    <div className="border-t border-[var(--pv2-line)] bg-[var(--pv2-bg)]">
                        <Footer />
                    </div>
                </main>
            </DashboardShell>
            </OrdersCountProvider>
        </PriceProvider>
        </SidebarProvider>
        </>
    )
}
