'use client'

import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'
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
                    }) => void
                    renderButton: (element: HTMLElement, config: {
                        type?: string
                        size?: string
                        width?: number
                    }) => void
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
    const googleBtnRef = useRef<HTMLDivElement>(null)
    const initialized = useRef(false)

    useEffect(() => {
        const setup = () => {
            if (initialized.current || !googleBtnRef.current || !window.google?.accounts) return

            window.google.accounts.id.initialize({
                client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
                callback: async ({ credential }) => {
                    const { error } = await supabase.auth.signInWithIdToken({
                        provider: 'google',
                        token: credential,
                    })
                    if (!error) router.push('/dashboard')
                    else console.error('Error al iniciar sesión:', error)
                },
                auto_select: false,
            })

            window.google.accounts.id.renderButton(googleBtnRef.current, {
                type: 'standard',
                size: 'large',
                width: 500,
            })

            initialized.current = true
        }

        // Si ya está cargado (navegación entre páginas, HMR, etc.)
        if (window.google?.accounts) {
            setup()
            return
        }

        // Cargar el script GIS y correr setup al terminar
        const GSI_SRC = 'https://accounts.google.com/gsi/client'
        let script = document.querySelector<HTMLScriptElement>(`script[src="${GSI_SRC}"]`)

        if (!script) {
            script = document.createElement('script')
            script.src = GSI_SRC
            script.async = true
            document.head.appendChild(script)
        }

        script.addEventListener('load', setup)

        return () => {
            script?.removeEventListener('load', setup)
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    // Fallback: si el usuario hace click antes de que GIS cargue, usar OAuth redirect
    const handleFallback = () => {
        if (initialized.current) return
        supabase.auth.signInWithOAuth({
            provider: 'google',
            options: { redirectTo: `${window.location.origin}/auth/callback` },
        })
    }

    return (
        <MagneticWrapper strength={0.2}>
            <motion.div
                className="relative inline-flex"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
                {/* Capa visual — nuestro botón personalizado */}
                <div className={className || "px-[var(--space-8)] py-[var(--space-3)] bg-white text-black font-semibold rounded-full hover:bg-zinc-200 hover:shadow-[0_0_20px_rgba(255,255,255,0.4)] transition-all duration-[var(--transition-base)] shadow-[var(--shadow-lg)] tracking-wide pointer-events-none select-none"}>
                    {text || "Entrar con Google"}
                </div>
                {/* Botón real de Google — invisible pero clickeable encima */}
                <div
                    ref={googleBtnRef}
                    onClick={handleFallback}
                    className="absolute inset-0 overflow-hidden cursor-pointer"
                    style={{ opacity: 0, borderRadius: '9999px' }}
                />
            </motion.div>
        </MagneticWrapper>
    )
}
