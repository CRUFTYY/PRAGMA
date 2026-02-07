'use client'

import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { getURL } from '@/lib/utils'

export function LogoutButton() {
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
            className="flex items-center gap-3 px-4 py-2 text-sm text-zinc-500 hover:text-red-400 transition-colors w-full text-left font-medium rounded-xl hover:bg-red-500/5 group"
        >
            <LogOut className="w-4 h-4 group-hover:scale-110 transition-transform" />
            Cerrar Sesión
        </button>
    )
}
