'use client'

import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { getURL } from '@/lib/utils'

interface AuthButtonProps {
    className?: string
    text?: string
}

export default function AuthButton({ className, text }: AuthButtonProps) {
    const supabase = createClient()
    const router = useRouter()

    const handleLogin = async () => {
        let baseURL = getURL().replace(/\/$/, '')

        // Force localhost if running locally to avoid production redirects
        if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
            baseURL = 'http://localhost:3000'
        }

        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${baseURL}/auth/callback`,
            },
        })

        if (error) {
            console.error('Error logging in:', error)
        }
    }

    return (
        <button
            onClick={handleLogin}
            className={className || "px-8 py-3 bg-white text-black font-semibold rounded-full hover:bg-gray-200 transition-all shadow-[0_0_20px_rgba(255,255,255,0.3)] tracking-wide"}
        >
            {text || "Entrar con Google"}
        </button>
    )
}
