'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { Cookie, X } from 'lucide-react'
import { CONSENT_OPEN_EVENT, readConsent, writeConsent } from '@/lib/cookie-consent'

const primaryBtn =
    'flex-1 bg-white text-black text-xs font-bold py-3 rounded-2xl hover:bg-zinc-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black'

export default function CookieBanner() {
    const [isVisible, setIsVisible] = useState(false)
    const [showOptions, setShowOptions] = useState(false)
    const [analyticsEnabled, setAnalyticsEnabled] = useState(false)
    const dialogRef = useRef<HTMLDivElement>(null)
    const returnFocusRef = useRef<HTMLElement | null>(null)

    useEffect(() => {
        const existing = readConsent()
        if (!existing) {
            const timer = setTimeout(() => setIsVisible(true), 800)
            return () => clearTimeout(timer)
        }
        setAnalyticsEnabled(existing.analytics)
    }, [])

    // Permite reabrir las preferencias desde el footer.
    useEffect(() => {
        const open = () => {
            returnFocusRef.current = document.activeElement as HTMLElement | null
            setAnalyticsEnabled(readConsent()?.analytics ?? false)
            setShowOptions(true)
            setIsVisible(true)
        }
        window.addEventListener(CONSENT_OPEN_EVENT, open)
        return () => window.removeEventListener(CONSENT_OPEN_EVENT, open)
    }, [])

    useEffect(() => {
        if (isVisible) dialogRef.current?.focus()
    }, [isVisible, showOptions])

    const close = (analytics: boolean) => {
        writeConsent(analytics)
        setIsVisible(false)
        setShowOptions(false)
        returnFocusRef.current?.focus()
    }

    const onKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Escape') close(false)
    }

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 20, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    className="fixed bottom-6 left-6 right-6 md:left-auto md:right-6 md:max-w-[440px] z-[100]"
                >
                    <div
                        ref={dialogRef}
                        role="dialog"
                        aria-modal="false"
                        aria-labelledby="cookie-banner-title"
                        aria-describedby="cookie-banner-desc"
                        tabIndex={-1}
                        onKeyDown={onKeyDown}
                        className="bg-black/95 backdrop-blur-2xl border border-white/20 p-6 rounded-[24px] shadow-[0_20px_50px_rgba(0,0,0,0.5)] focus:outline-none"
                    >
                        <div className="flex flex-col gap-5">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20" aria-hidden="true">
                                        <Cookie className="w-4 h-4 text-emerald-400" />
                                    </div>
                                    <h2 id="cookie-banner-title" className="text-sm font-bold text-white tracking-tight">Cookies y privacidad</h2>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => close(false)}
                                    aria-label="Cerrar y rechazar cookies opcionales"
                                    className="p-1.5 text-zinc-300 hover:text-white hover:bg-white/10 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                                >
                                    <X className="w-4 h-4" aria-hidden="true" />
                                </button>
                            </div>

                            {!showOptions ? (
                                <>
                                    <p id="cookie-banner-desc" className="text-sm text-zinc-300 leading-relaxed">
                                        Usamos cookies necesarias para que el sitio funcione. Con tu permiso, también cookies de analítica (Google Tag Manager y Vercel Analytics) para medir el uso. Podés rechazarlas sin perder funciones. Más información en la{' '}
                                        <Link href="/cookies" className="underline underline-offset-4 text-white hover:text-emerald-300">Política de Cookies</Link>.
                                    </p>
                                    <div className="flex flex-col sm:flex-row gap-2.5">
                                        <button type="button" onClick={() => close(true)} className={primaryBtn}>Aceptar todas</button>
                                        <button type="button" onClick={() => close(false)} className={primaryBtn}>Rechazar opcionales</button>
                                        <button
                                            type="button"
                                            onClick={() => setShowOptions(true)}
                                            className="flex-1 bg-white/5 text-white text-xs font-bold py-3 rounded-2xl border border-white/20 hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                                        >
                                            Configurar
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <div className="space-y-4">
                                    <p id="cookie-banner-desc" className="sr-only">Elegí qué categorías de cookies permitís.</p>
                                    <div className="flex items-center justify-between gap-4">
                                        <div>
                                            <span className="text-sm font-bold text-white block">Necesarias</span>
                                            <span className="text-xs text-zinc-300">Sesión, seguridad y preferencias de la interfaz. Siempre activas.</span>
                                        </div>
                                        <span className="text-xs text-zinc-300 shrink-0">Siempre activas</span>
                                    </div>
                                    <div className="flex items-center justify-between gap-4">
                                        <label htmlFor="cookie-analytics" className="cursor-pointer">
                                            <span className="text-sm font-bold text-white block">Analítica</span>
                                            <span className="text-xs text-zinc-300">Google Tag Manager y Vercel Analytics: medir tráfico y uso del sitio.</span>
                                        </label>
                                        <input
                                            id="cookie-analytics"
                                            type="checkbox"
                                            checked={analyticsEnabled}
                                            onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                                            className="w-5 h-5 accent-emerald-500 shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-400"
                                        />
                                    </div>
                                    <div className="flex gap-2.5 pt-1">
                                        <button type="button" onClick={() => close(analyticsEnabled)} className={primaryBtn}>Guardar preferencias</button>
                                        <button type="button" onClick={() => close(false)} className="flex-1 bg-white/5 text-white text-xs font-bold py-3 rounded-2xl border border-white/20 hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400">
                                            Rechazar opcionales
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
