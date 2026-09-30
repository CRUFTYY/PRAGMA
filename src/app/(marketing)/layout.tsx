
import Footer from '@/components/footer'
import { LandingNav } from '@/components/landing/landing-nav'

export default function MarketingLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="flex flex-col min-h-screen bg-[#050505]">
            <LandingNav />
            <main id="main-content" tabIndex={-1} className="flex-grow focus:outline-none">
                {children}
            </main>
            <Footer />
        </div>
    )
}
