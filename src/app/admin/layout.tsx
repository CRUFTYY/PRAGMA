import { createClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import Image from 'next/image'
import Footer from '@/components/footer'
import { AdminNav, AdminMobileNav } from '@/components/admin/admin-nav'
import { ADMIN_EMAIL } from '@/lib/admin'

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

    if (authError || !user || user.email !== ADMIN_EMAIL) {
        console.warn('Admin access denied: unauthorized user attempt')
        redirect('/dashboard')
    }

    return (
        <div id="admin-root" className="min-h-screen bg-[var(--pv2-bg)] text-[var(--pv2-ink)]">
            <div className="min-h-screen flex flex-col lg:flex-row">
                {/* Obsidian Editorial Admin Sidebar */}
                <aside className="hidden lg:flex w-[240px] shrink-0 flex-col justify-between bg-[#090c0b] border-r border-[var(--pv2-line)] sticky top-0 h-screen overflow-y-auto px-3 py-4">
                    <div>
                        <div className="flex items-center gap-2.5 px-3 pb-4 border-b border-[var(--pv2-line)] mb-4">
                            <span className="w-8 h-8 rounded-lg border border-white/[0.08] bg-white/[0.03] flex items-center justify-center shrink-0">
                                <Image src="/logo.svg" alt="PRAGMA" width={18} height={18} className="w-[18px] h-[18px]" />
                            </span>
                            <div className="min-w-0">
                                <p className="text-sm font-semibold text-[var(--pv2-ink-strong)] tracking-tight leading-tight truncate">
                                    PRAGMA
                                </p>
                                <p className="pv2-mono text-[10px] uppercase tracking-[0.14em] text-[var(--pv2-accent)]">
                                    Consola Admin
                                </p>
                            </div>
                        </div>

                        <AdminNav userEmail={user.email || 'Admin'} />
                    </div>
                </aside>

                {/* Mobile Header */}
                <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--pv2-line)] bg-[#080a09]/92 backdrop-blur-xl">
                    <div className="flex items-center gap-2 shrink-0">
                        <Image src="/logo.svg" alt="PRAGMA" width={20} height={20} className="w-5 h-5" />
                        <span className="text-sm font-semibold text-[var(--pv2-ink-strong)] tracking-tight">
                            PRAGMA <span className="pv2-mono text-[10px] uppercase text-[var(--pv2-accent)]">ADMIN</span>
                        </span>
                    </div>
                    <AdminMobileNav />
                </header>

                {/* Main Content Area */}
                <main className="flex-1 min-w-0 flex flex-col min-h-screen">
                    <div className="flex-1 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 w-full">
                        {children}
                    </div>
                    <div className="border-t border-[var(--pv2-line)] bg-[var(--pv2-bg)]">
                        <Footer />
                    </div>
                </main>
            </div>
        </div>
    )
}
