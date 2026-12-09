import { getPublicPricingSettings } from '@/lib/pricing'
import LandingV2 from '@/components/preview-v2/landing-v2'
import Footer from '@/components/footer'

export const revalidate = 300

export default async function PreviewV2LandingPage() {
    const pricing = await getPublicPricingSettings()

    return (
        <>
            <LandingV2 pricing={pricing} />
            <div className="lg:pr-[60px] bg-[var(--pv2-bg)] border-t border-[var(--pv2-line)]">
                <Footer />
            </div>
        </>
    )
}
