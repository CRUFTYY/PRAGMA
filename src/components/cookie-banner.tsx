'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { Cookie, X } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function CookieBanner() {
    const [isVisible, setIsVisible] = useState(false)
    const [showOptions, setShowOptions] = useState(false)
    const [analyticsEnabled, setAnalyticsEnabled] = useState(false)

    useEffect(() => {
        const consent = localStorage.getItem('pragma_cookie_consent')
        if (!consent) {
            const timer = setTimeout(() => setIsVisible(true), 1500)
            return () => clearTimeout(timer)
        }
    }, [])

    const saveSettings = (analytics: boolean) => {
        localStorage.setItem('pragma_cookie_consent', JSON.stringify({
            functional: true,
            analytics: analytics,
            timestamp: new Date().toISOString()
        }))
        setIsVisible(false)
    }

    const acceptAll = () => saveSettings(true)
    const rejectAll = () => saveSettings(false)

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.section
                    role="region"
                    aria-labelledby="cookie-banner-title"
                    initial={{ y: 16, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 16, opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    // Posicionado con flex (no translate) porque framer-motion controla el transform
                    className={cn(
                        "fixed bottom-safe inset-x-4 md:inset-x-6 z-[100] pl-safe pr-safe flex pointer-events-none",
                        showOptions ? "md:justify-end" : "md:justify-center"
                    )}
                >
                    <div className={cn(
                        "pointer-events-auto w-full bg-zinc-950/95 backdrop-blur-md border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)]",
                        // Compacta por defecto para no tapar contenido; el panel de opciones usa la tarjeta lateral
                        showOptions ? "md:max-w-[420px] p-6 rounded-[24px]" : "md:max-w-[760px] p-4 md:py-3 md:pl-5 md:pr-3 rounded-2xl"
                    )}>
                        {!showOptions ? (
                            <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-5">
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                    <Cookie className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                                    <div className="text-sm text-zinc-400 leading-snug">
                                        <h2 id="cookie-banner-title" className="inline text-sm font-bold text-white mb-0">Cookies. </h2>
                                        Usamos las esenciales y, si aceptás, analítica anónima.{' '}
                                        <Link href="/cookies" className="text-zinc-300 underline underline-offset-4 hover:text-white">Más info</Link>
                                    </div>
                                </div>
                                <div className="flex gap-2 shrink-0">
                                    <button
                                        onClick={acceptAll}
                                        className="flex-1 md:flex-none min-h-11 md:min-h-10 px-4 bg-white text-black text-sm font-bold rounded-xl hover:bg-zinc-200 transition active:scale-[0.98]"
                                    >
                                        Aceptar
                                    </button>
                                    <button
                                        onClick={() => setShowOptions(true)}
                                        className="flex-1 md:flex-none min-h-11 md:min-h-10 px-4 bg-white/5 text-white text-sm font-bold rounded-xl border border-white/10 hover:bg-white/10 transition active:scale-[0.98]"
                                    >
                                        Elegir
                                    </button>
                                    <button
                                        onClick={rejectAll}
                                        aria-label="Cerrar y rechazar cookies opcionales"
                                        className="touch-target w-11 md:w-10 min-h-11 md:min-h-10 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
                                    >
                                        <X className="w-4 h-4" aria-hidden="true" />
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-5">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20" aria-hidden="true">
                                            <Cookie className="w-4 h-4 text-emerald-400" />
                                        </div>
                                        <h2 id="cookie-banner-title" className="text-sm font-bold text-white tracking-tight mb-0">Privacidad y cookies</h2>
                                    </div>
                                    <button
                                        onClick={rejectAll}
                                        aria-label="Cerrar y rechazar cookies opcionales"
                                        className="touch-target w-8 h-8 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 rounded-full transition-colors"
                                    >
                                        <X className="w-4 h-4" aria-hidden="true" />
                                    </button>
                                </div>
                                <fieldset className="space-y-1">
                                    <legend className="sr-only">Tipos de cookies</legend>
                                    <label className="flex items-center justify-between gap-4 min-h-11 opacity-70">
                                        <span>
                                            <span className="text-sm font-bold text-white block">Funcionales</span>
                                            <span className="text-xs text-zinc-400">Esenciales para la sesión (siempre activas)</span>
                                        </span>
                                        <input type="checkbox" checked disabled className="w-5 h-5 accent-emerald-500" />
                                    </label>
                                    <label className="flex items-center justify-between gap-4 min-h-11 cursor-pointer">
                                        <span>
                                            <span className="text-sm font-bold text-white block">Analíticas</span>
                                            <span className="text-xs text-zinc-400">Para medir el tráfico de forma anónima</span>
                                        </span>
                                        <input
                                            type="checkbox"
                                            checked={analyticsEnabled}
                                            onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                                            className="w-5 h-5 accent-emerald-500 cursor-pointer"
                                        />
                                    </label>
                                </fieldset>
                                <div className="flex gap-2.5">
                                    <button
                                        onClick={() => saveSettings(analyticsEnabled)}
                                        className="flex-1 min-h-11 bg-white text-black text-sm font-bold rounded-2xl hover:bg-zinc-200 transition active:scale-[0.98]"
                                    >
                                        Guardar
                                    </button>
                                    <Link href="/cookies" className="flex-1 min-h-11 flex items-center justify-center bg-transparent text-zinc-300 text-sm font-semibold hover:text-white underline-offset-4 hover:underline transition-colors">
                                        Leer política
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>
                </motion.section>
            )}
        </AnimatePresence>
    )
}
