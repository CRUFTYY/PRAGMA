'use client'

import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { MagneticWrapper } from '@/components/ui/magnetic-wrapper'

interface AuthButtonProps {
    className?: string
    text?: string
}

export default function AuthButton({ className, text }: AuthButtonProps) {
    const supabase = createClient()
    const router = useRouter()
    const popupRef = useRef<Window | null>(null)
    const listenerRef = useRef<((e: MessageEvent) => void) | null>(null)
    const [loading, setLoading] = useState(false)

    // Limpiar listener si el componente se desmonta
    useEffect(() => {
        return () => {
            if (listenerRef.current) {
                window.removeEventListener('message', listenerRef.current)
            }
        }
    }, [])

    const handleLogin = async () => {
        if (loading) return
        setLoading(true)

        const callbackURL = `${window.location.origin}/auth/callback?popup=1`

        const { data, error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: callbackURL,
                skipBrowserRedirect: true,
            },
        })

        if (error || !data.url) {
            setLoading(false)
            return
        }

        // Abrir popup centrado
        const w = 500, h = 640
        const left = window.screenX + (window.outerWidth - w) / 2
        const top = window.screenY + (window.outerHeight - h) / 2
        const popup = window.open(
            data.url,
            'google-auth',
            `width=${w},height=${h},left=${left},top=${top},toolbar=no,menubar=no,scrollbars=no`
        )

        if (!popup) {
            // Popup bloqueado — fallback a redirect normal
            window.location.href = data.url
            return
        }

        popupRef.current = popup

        // Escuchar mensaje de la página popup-callback
        const handleMessage = (event: MessageEvent) => {
            if (event.origin !== window.location.origin) return
            if (event.data?.type === 'PRAGMA_AUTH_COMPLETE') {
                window.removeEventListener('message', handleMessage)
                listenerRef.current = null
                setLoading(false)
                router.push('/dashboard')
                router.refresh()
            }
        }

        listenerRef.current = handleMessage
        window.addEventListener('message', handleMessage)

        // Si el usuario cierra el popup manualmente, limpiar
        const checkClosed = setInterval(() => {
            if (popup.closed) {
                clearInterval(checkClosed)
                if (listenerRef.current) {
                    window.removeEventListener('message', listenerRef.current)
                    listenerRef.current = null
                }
                setLoading(false)
            }
        }, 500)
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
