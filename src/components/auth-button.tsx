'use client'

import { useState } from 'react'
import { MagneticWrapper } from '@/components/ui/magnetic-wrapper'

interface AuthButtonProps {
    className?: string
    text?: string
}

export default function AuthButton({ className, text }: AuthButtonProps) {
    const [loading, setLoading] = useState(false)

    const handleLogin = async () => {
        if (loading) return
        setLoading(true)

        // Supabase se carga al hacer clic: no viaja en el JS inicial de la portada.
        const { createClient } = await import('@/lib/supabase')
        await createClient().auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${window.location.origin}/auth/callback`,
            },
        })
        // La página redirige completa — no hace falta resetear loading
    }

    return (
        <MagneticWrapper strength={0.2}>
            <button
                onClick={handleLogin}
                disabled={loading}
                aria-busy={loading}
                className={className || "min-h-12 px-[var(--space-8)] py-[var(--space-3)] bg-white text-black font-semibold rounded-full hover:bg-zinc-200 active:scale-[0.97] transition duration-[var(--transition-base)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black shadow-[var(--shadow-lg)] tracking-wide disabled:opacity-60 disabled:cursor-not-allowed"}
            >
                {loading ? 'Conectando…' : (text || "Entrar con Google")}
            </button>
        </MagneticWrapper>
    )
}
