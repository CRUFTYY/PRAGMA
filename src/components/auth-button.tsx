'use client'

import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { getURL } from '@/lib/utils'
import { motion } from 'framer-motion'
import { MagneticWrapper } from '@/components/ui/magnetic-wrapper'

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
        <MagneticWrapper strength={0.2}>
            <motion.button
                onClick={handleLogin}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
                className={className || "px-[var(--space-8)] py-[var(--space-3)] bg-white text-black font-semibold rounded-full hover:bg-zinc-200 hover:shadow-[0_0_20px_rgba(255,255,255,0.4)] transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--btn-focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-black shadow-[var(--shadow-lg)] tracking-wide"}
            >
                {text || "Entrar con Google"}
            </motion.button>
        </MagneticWrapper>
    )
}
