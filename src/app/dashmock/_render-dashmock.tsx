import DashMockV2, { type DashRoute } from '@/components/preview-v2/dashmock-v2'
import type { DemoStressMode } from '@/components/preview-v2/demo-stress-data'
import Footer from '@/components/footer'
import { fetchLiveLandingMarket } from '@/lib/live-landing-market'

export async function renderDashMockRoute({
    initialRoute = 'resumen',
    searchParams,
}: {
    initialRoute?: DashRoute
    searchParams?: Promise<{ data?: string }>
}) {
    let initialStressMode: DemoStressMode = 'demo'
    if (process.env.NODE_ENV !== 'production' && searchParams) {
        const sp = await searchParams
        const raw = sp?.data
        if (raw === 'worst' || raw === 'empty' || raw === 'one' || raw === 'huge') {
            initialStressMode = raw
        }
    }

    const liveMarket = await fetchLiveLandingMarket()

    return (
        <>
            <DashMockV2
                initialRoute={initialRoute}
                initialStressMode={initialStressMode}
                liveDolarRates={liveMarket.dolarRates}
                isLiveRates={liveMarket.isLive}
            />
            <div className="bg-[var(--pv2-bg)] border-t border-[var(--pv2-line)] pb-20 lg:pb-0">
                <Footer />
            </div>
        </>
    )
}
