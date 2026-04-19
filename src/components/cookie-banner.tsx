'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { Cookie, X } from 'lucide-react'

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
                <motion.div
                    initial={{ y: 20, opacity: 0, scale: 0.95 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    exit={{ y: 20, opacity: 0, scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 300, damping: 30, mass: 1 }}
                    className="fixed bottom-6 left-6 right-6 md:left-auto md:right-6 md:max-w-[420px] z-[100]"
                >
                    <div className="bg-black/95 backdrop-blur-2xl border border-white/10 p-6 rounded-[24px] shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative overflow-hidden group">
                        <div className="absolute -top-12 -right-12 w-32 h-32 bg-emerald-500/5 blur-3xl rounded-full group-hover:bg-emerald-500/10 transition-colors duration-700 pointer-events-none" />

                        <div className="relative flex flex-col gap-5">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                                        <Cookie className="w-4 h-4 text-emerald-400" />
                                    </div>
                                    <h3 className="text-sm font-bold text-white tracking-tight uppercase">Privacidad (GDPR)</h3>
                                </div>
                                <button
                                    onClick={rejectAll}
                                    className="p-1.5 text-zinc-500 hover:text-white hover:bg-white/10 rounded-full transition-colors"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {!showOptions ? (
                                <>
                                    <p className="text-[13px] text-zinc-400 leading-relaxed font-medium">
                                        Usamos cookies funcionales esenciales (siempre activas) y de analítica (opcionales) para entender cómo interactúas con <span className="text-white font-bold">PRAGMA.investments</span>.
                                    </p>
                                    <div className="flex gap-2.5 pt-2">
                                        <button
                                            onClick={acceptAll}
                                            className="flex-1 bg-white text-black text-[11px] font-black uppercase tracking-wider py-3 rounded-2xl hover:bg-zinc-200 transition-all active:scale-[0.98] shadow-lg shadow-white/10"
                                        >
                                            Aceptar Todas
                                        </button>
                                        <button
                                            onClick={() => setShowOptions(true)}
                                            className="flex-1 bg-white/5 text-white text-[11px] font-black uppercase tracking-wider py-3 rounded-2xl border border-white/10 hover:bg-white/10 transition-all active:scale-[0.98]"
                                        >
                                            Gestionar
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <div className="space-y-4 pt-1">
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between opacity-70">
                                            <div>
                                                <span className="text-sm font-bold text-white block">Funcionales</span>
                                                <span className="text-xs text-zinc-500">Esenciales para la sesión</span>
                                            </div>
                                            <input type="checkbox" checked disabled className="w-4 h-4 accent-emerald-500" />
                                        </div>
                                        <div className="flex items-center justify-between cursor-pointer" onClick={() => setAnalyticsEnabled(!analyticsEnabled)}>
                                            <div>
                                                <span className="text-sm font-bold text-white block">Analíticas</span>
                                                <span className="text-xs text-zinc-500">Para medir el tráfico anónimamente</span>
                                            </div>
                                            <input type="checkbox" checked={analyticsEnabled} onChange={() => {}} className="w-4 h-4 accent-emerald-500 pointer-events-none" />
                                        </div>
                                    </div>
                                    <div className="flex gap-2.5 pt-3">
                                        <button
                                            onClick={() => saveSettings(analyticsEnabled)}
                                            className="flex-1 bg-white text-black text-[11px] font-black uppercase tracking-wider py-3 rounded-2xl hover:bg-zinc-200 transition-all active:scale-[0.98] shadow-lg shadow-white/10"
                                        >
                                            Guardar
                                        </button>
                                        <Link href="/cookies" className="flex-1 flex items-center justify-center bg-transparent text-zinc-400 text-[11px] font-bold uppercase tracking-wider hover:text-white transition-colors">
                                            Leer Política
                                        </Link>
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
