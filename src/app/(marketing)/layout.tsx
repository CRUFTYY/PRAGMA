
import Footer from '@/components/footer'
import { LandingNav } from '@/components/landing/landing-nav'

export default function MarketingLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="flex flex-col min-h-screen bg-app">
            <LandingNav />
            <main className="flex-grow overflow-x-clip">
                {children}
            </main>
            <Footer />
        </div>
    )
}
