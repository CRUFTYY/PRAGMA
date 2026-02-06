import { Home, PlusCircle, History, LogOut } from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = await createClient()

    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
        redirect('/')
    }

    return (
        <div className="flex h-screen bg-background">
            {/* Sidebar */}
            <aside className="w-64 border-r border-border bg-stone-950/40 hidden md:flex flex-col">
                <div className="p-6">
                    <h2 className="text-xl font-bold tracking-tight text-white/80">PRAGMA</h2>
                    <p className="text-xs text-zinc-500 uppercase tracking-widest mt-1">Capital Governance</p>
                </div>

                <nav className="flex-1 px-4 space-y-2 mt-4">
                    <Link href="/dashboard" className="flex items-center gap-3 px-4 py-2 text-sm font-medium text-zinc-300 rounded-md hover:bg-white/5 hover:text-white transition-colors">
                        <Home className="w-4 h-4" />
                        Panel General
                    </Link>
                    <Link href="/dashboard/transactions/add" className="flex items-center gap-3 px-4 py-2 text-sm font-medium text-zinc-300 rounded-md hover:bg-white/5 hover:text-white transition-colors">
                        <PlusCircle className="w-4 h-4" />
                        Registrar Operación
                    </Link>
                    <Link href="/dashboard/transactions" className="flex items-center gap-3 px-4 py-2 text-sm font-medium text-zinc-300 rounded-md hover:bg-white/5 hover:text-white transition-colors">
                        <History className="w-4 h-4" />
                        Historial
                    </Link>
                    <Link href="/dashboard/portfolios/new" className="flex items-center gap-3 px-4 py-2 text-sm font-medium text-zinc-300 rounded-md hover:bg-white/5 hover:text-white transition-colors">
                        <span className="w-4 h-4 flex items-center justify-center font-bold text-xs border border-zinc-500 rounded">P</span>
                        Crear Portafolio
                    </Link>
                </nav>

                <div className="p-4 border-t border-white/5">
                    <div className="flex items-center gap-3 px-4 py-2 text-sm text-zinc-500">
                        <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                            <span className="text-xs font-bold text-white uppercase">{session.user.email?.[0]}</span>
                        </div>
                        <span className="truncate max-w-[120px]">{session.user.email}</span>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Mobile Header could go here */}
                <div className="flex-1 overflow-y-auto p-8">
                    {children}
                </div>
            </main>
        </div>
    )
}
