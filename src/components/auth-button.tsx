'use client'

import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { getURL } from '@/lib/utils'

export default function AuthButton() {
    const supabase = createClient()
    const router = useRouter()

    const handleLogin = async () => {
        let baseURL = getURL().replace(/\/$/, '')

        // Force localhost if running locally to avoid production redirects
        if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
            baseURL = 'http://localhost:3000'
        }

        await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${baseURL}/auth/callback`,
            },
        })
    }

    return (
        <button
            onClick={handleLogin}
            className="px-8 py-3 bg-white text-black font-semibold rounded-full hover:bg-gray-200 transition-all shadow-[0_0_20px_rgba(255,255,255,0.3)] tracking-wide"
        >
            Entrar con Google
        </button>
    )
}
