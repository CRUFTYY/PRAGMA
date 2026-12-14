
import Footer from '@/components/footer'
import { MarketingShell } from '@/components/landing/marketing-shell'
import { fetchLiveLandingMarket } from '@/lib/live-landing-market'

export default async function MarketingLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const liveMarket = await fetchLiveLandingMarket()

    return (
        <MarketingShell
            dolarRates={liveMarket.dolarRates}
            isLiveRates={liveMarket.isLive}
            footer={<Footer />}
        >
            {children}
        </MarketingShell>
    )
}
