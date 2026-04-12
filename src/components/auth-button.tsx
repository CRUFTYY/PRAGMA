'use client'

import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'
import { MagneticWrapper } from '@/components/ui/magnetic-wrapper'

interface CredentialResponse {
    credential: string
}

declare global {
    interface Window {
        google?: {
            accounts: {
                id: {
                    initialize: (config: {
                        client_id: string
                        callback: (response: CredentialResponse) => void
                        auto_select?: boolean
                        cancel_on_tap_outside?: boolean
                    }) => void
                    prompt: (momentListener?: (notification: {
                        isNotDisplayed: () => boolean
                        isSkippedMoment: () => boolean
                        getNotDisplayedReason: () => string
                    }) => void) => void
                }
            }
        }
    }
}

interface AuthButtonProps {
    className?: string
    text?: string
}

export default function AuthButton({ className, text }: AuthButtonProps) {
    const supabase = createClient()
    const router = useRouter()
    const initialized = useRef(false)

    const initGSI = useCallback(() => {
        if (initialized.current || !window.google?.accounts) return

        window.google.accounts.id.initialize({
            client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
            callback: async ({ credential }) => {
                const { error } = await supabase.auth.signInWithIdToken({
                    provider: 'google',
                    token: credential,
                })
                if (!error) {
                    router.push('/dashboard')
                } else {
                    console.error('Error al iniciar sesión:', error)
                }
            },
            auto_select: false,
            cancel_on_tap_outside: true,
        })

        initialized.current = true
    }, [router, supabase])

    useEffect(() => {
        if (window.google?.accounts) {
            initGSI()
            return
        }

        // El script se carga via layout.tsx — esperamos que esté disponible
        const interval = setInterval(() => {
            if (window.google?.accounts) {
                initGSI()
                clearInterval(interval)
            }
        }, 100)

        return () => clearInterval(interval)
    }, [initGSI])

    const handleLogin = () => {
        if (!window.google?.accounts) {
            console.error('Google GSI no disponible aún')
            return
        }

        window.google.accounts.id.prompt((notification) => {
            if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
                // One Tap no disponible (cookies bloqueadas, sesión ya descartada, etc.)
                // Fallback al flujo OAuth estándar
                supabase.auth.signInWithOAuth({
                    provider: 'google',
                    options: { redirectTo: `${window.location.origin}/auth/callback` },
                })
            }
        })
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
