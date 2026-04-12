'use client'

import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { useGoogleLogin } from '@react-oauth/google'
import { motion } from 'framer-motion'
import { MagneticWrapper } from '@/components/ui/magnetic-wrapper'

interface AuthButtonProps {
    className?: string
    text?: string
}

export default function AuthButton({ className, text }: AuthButtonProps) {
    const supabase = createClient()
    const router = useRouter()

    const login = useGoogleLogin({
        flow: 'implicit',
        onSuccess: async (response) => {
            const { error } = await supabase.auth.signInWithIdToken({
                provider: 'google',
                token: response.id_token,
            })

            if (error) {
                console.error('Error al iniciar sesión:', error)
                return
            }

            router.push('/dashboard')
        },
        onError: (error) => {
            console.error('Error de Google OAuth:', error)
        },
    })

    return (
        <MagneticWrapper strength={0.2}>
            <motion.button
                onClick={() => login()}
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
