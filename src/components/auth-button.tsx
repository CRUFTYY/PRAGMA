'use client'

import { createClient } from '@/lib/supabase'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { MagneticWrapper } from '@/components/ui/magnetic-wrapper'

interface AuthButtonProps {
    className?: string
    text?: string
}

export default function AuthButton({ className, text }: AuthButtonProps) {
    const supabase = createClient()
    const [loading, setLoading] = useState(false)

    const handleLogin = async () => {
        if (loading) return
        setLoading(true)

        await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${window.location.origin}/auth/callback`,
            },
        })
        // La página redirige completa — no hace falta resetear loading
    }

    return (
        <MagneticWrapper strength={0.2}>
            <motion.button
                onClick={handleLogin}
                disabled={loading}
                whileHover={{ scale: loading ? 1 : 1.05 }}
                whileTap={{ scale: loading ? 1 : 0.95 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
                className={className || "px-[var(--space-8)] py-[var(--space-3)] bg-white text-black font-semibold rounded-full hover:bg-zinc-200 hover:shadow-[0_0_20px_rgba(255,255,255,0.4)] transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--btn-focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-black shadow-[var(--shadow-lg)] tracking-wide disabled:opacity-60 disabled:cursor-not-allowed"}
            >
                {loading ? 'Conectando...' : (text || "Entrar con Google")}
            </motion.button>
        </MagneticWrapper>
    )
}
