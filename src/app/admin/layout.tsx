import { isAdminEmail } from '@/lib/admin'
import { createClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import Footer from '@/components/footer'
import { AdminNav, AdminMobileNav } from '@/components/admin/admin-nav'

export const dynamic = 'force-dynamic'

export const metadata = {
    robots: { index: false, follow: false },
}


export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = await createClient()
    const { data, error: authError } = await supabase.auth.getUser()
    const user = data?.user

    if (authError || !user || !isAdminEmail(user.email)) {
        console.warn('Admin access denied: unauthorized user attempt')
        redirect('/dashboard')
    }

    return (
        <div id="admin-root">
            <div className="min-h-screen bg-[var(--app-bg)] flex flex-col md:grid md:grid-cols-[280px_1fr]">
                {/* Admin Sidebar */}
                <aside className="hidden md:flex flex-col border-r border-white/10 bg-black/40 backdrop-blur-3xl p-6 h-screen sticky top-0 overflow-y-auto">
                    <div className="flex items-center gap-3 mb-10">
                        <img src="/logo.svg" alt="PRAGMA.investments" className="w-8 h-8 pointer-events-none select-none flex-shrink-0" />
                        <div className="min-w-0">
                            <p className="text-white font-black tracking-tighter text-base uppercase leading-tight truncate">PRAGMA.investments</p>
                            <p className="text-[var(--nav-text-active)] text-[10px] font-bold tracking-widest opacity-80 uppercase">ADMIN</p>
                        </div>
                    </div>

                    <AdminNav userEmail={user?.email || 'Admin'} />
                </aside>

                {/* Mobile Header */}
                <header className="md:hidden flex items-center justify-between p-4 border-b border-white/10 bg-black/40 backdrop-blur-xl">
                    <div className="flex items-center gap-2">
                        <img src="/logo.svg" alt="PRAGMA.investments" className="w-6 h-6" />
                        <span className="text-white font-black tracking-tighter text-base uppercase">
                            PRAGMA.investments{' '}
                            <span className="text-[var(--nav-text-active)] text-[10px] font-bold tracking-widest">ADMIN</span>
                        </span>
                    </div>
                    <AdminMobileNav />
                </header>

                {/* Main Content Area */}
                <main id="main-content" tabIndex={-1} className="flex-1 overflow-x-hidden flex flex-col min-h-screen">
                    <div className="flex-1 max-w-7xl mx-auto p-4 md:p-8 lg:p-12 space-y-8 w-full">
                        {children}
                    </div>
                    <Footer />
                </main>
            </div>
        </div>
    )
}
