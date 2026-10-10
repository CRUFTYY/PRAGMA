'use client'

import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { getURL } from '@/lib/utils'

export function LogoutButton({ collapsed }: { collapsed?: boolean } = {}) {
    const supabase = createClient()
    const router = useRouter()

    const handleLogout = async () => {
        await supabase.auth.signOut()
        router.refresh()

        let redirectURL = getURL()
        if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
            redirectURL = 'http://localhost:3000'
        }

        window.location.href = redirectURL
    }

    return (
        <button
            onClick={handleLogout}
            className={`flex items-center text-zinc-400 hover:text-red-400 transition-colors font-medium hover:bg-red-500/5 group ${collapsed ? 'justify-center min-h-9 p-2 rounded-lg w-full' : 'gap-3 px-4 min-h-9 text-sm w-full text-left rounded-xl'}`}
            title={collapsed ? 'Cerrar sesión' : undefined}
            aria-label={collapsed ? 'Cerrar sesión' : undefined}
        >
            <LogOut className="w-4 h-4 group-hover:scale-110 transition-transform shrink-0" />
            {!collapsed && 'Cerrar sesión'}
        </button>
    )
}
