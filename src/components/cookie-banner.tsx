'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { Cookie, X } from 'lucide-react'

export default function CookieBanner() {
    const [isVisible, setIsVisible] = useState(false)

    useEffect(() => {
        const consent = localStorage.getItem('pragma_cookie_consent')
        if (!consent) {
            const timer = setTimeout(() => setIsVisible(true), 1500)
            return () => clearTimeout(timer)
        }
    }, [])

    const acceptCookies = () => {
        localStorage.setItem('pragma_cookie_consent', 'accepted')
        setIsVisible(false)
    }

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ y: 20, opacity: 0, scale: 0.95 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    exit={{ y: 20, opacity: 0, scale: 0.95 }}
                    transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 30,
                        mass: 1
                    }}
                    className="fixed bottom-6 left-6 right-6 md:left-auto md:right-6 md:max-w-[400px] z-[100]"
                >
                    <div className="bg-black/90 backdrop-blur-2xl border border-white/10 p-5 rounded-[24px] shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative overflow-hidden group">
                        {/* Subtle Sileo-like gradient/glow */}
                        <div className="absolute -top-12 -right-12 w-32 h-32 bg-emerald-500/5 blur-3xl rounded-full group-hover:bg-emerald-500/10 transition-colors duration-700 pointer-events-none" />

                        <div className="relative flex flex-col gap-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                                        <Cookie className="w-4 h-4 text-emerald-400" />
                                    </div>
                                    <h3 className="text-sm font-bold text-white tracking-tight uppercase">Cookies</h3>
                                </div>
                                <button
                                    onClick={() => {
                                        localStorage.setItem('pragma_cookie_consent', 'dismissed')
                                        setIsVisible(false)
                                    }}
                                    className="p-1 text-zinc-500 hover:text-white transition-colors"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            <p className="text-[13px] text-zinc-400 leading-relaxed font-medium">
                                Usamos cookies para optimizar tu experiencia y analizar el tráfico de <span className="text-white font-bold">PRAGMA.investments</span>. Al continuar, aceptas nuestra <Link href="/cookies" className="text-white hover:text-emerald-400 underline underline-offset-4 decoration-white/20 transition-all font-bold">Política de Cookies</Link>.
                            </p>

                            <div className="flex gap-2.5 pt-1">
                                <button
                                    onClick={acceptCookies}
                                    className="flex-1 bg-white text-black text-[11px] font-black uppercase tracking-wider py-3 rounded-2xl hover:bg-zinc-200 transition-all active:scale-[0.98] shadow-lg shadow-white/10"
                                >
                                    Aceptar
                                </button>
                                <Link
                                    href="/cookies"
                                    className="flex-1 bg-white/5 text-white text-center text-[11px] font-black uppercase tracking-wider py-3 rounded-2xl border border-white/5 hover:bg-white/10 transition-all active:scale-[0.98]"
                                >
                                    Más Info
                                </Link>
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
