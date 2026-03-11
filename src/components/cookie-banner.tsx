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
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 100, opacity: 0 }}
                    className="fixed bottom-6 left-6 right-6 md:left-auto md:right-6 md:max-w-md z-[100]"
                >
                    <div className="bg-zinc-900/90 backdrop-blur-xl border border-white/10 p-6 rounded-2xl shadow-2xl relative overflow-hidden group">
                        {/* Ambient glow */}
                        <div className="absolute -top-12 -right-12 w-24 h-24 bg-emerald-500/10 blur-2xl rounded-full group-hover:bg-emerald-500/20 transition-colors duration-500" />
                        
                        <div className="relative flex flex-col gap-4">
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                                        <Cookie className="w-5 h-5 text-emerald-400" />
                                    </div>
                                    <h3 className="font-semibold text-white tracking-tight">Preferencias de Cookies</h3>
                                </div>
                                <button 
                                    onClick={() => setIsVisible(false)}
                                    className="text-zinc-500 hover:text-white transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <p className="text-sm text-zinc-400 leading-relaxed">
                                Utilizamos cookies propias y de terceros para mejorar tu experiencia y analizar el tráfico. Puedes aceptar todas o leer nuestra <Link href="/cookies" className="text-emerald-400 hover:text-emerald-300 underline underline-offset-4 decoration-emerald-500/30 hover:decoration-emerald-400/50 transition-all font-medium">Política de Cookies</Link>.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-3 pt-2">
                                <button
                                    onClick={acceptCookies}
                                    className="flex-1 bg-white text-black text-sm font-bold py-2.5 rounded-xl hover:bg-zinc-200 transition-all active:scale-[0.98]"
                                >
                                    Aceptar todas
                                </button>
                                <Link
                                    href="/cookies"
                                    onClick={() => setIsVisible(false)}
                                    className="flex-1 bg-white/5 text-white text-center text-sm font-medium py-2.5 rounded-xl border border-white/10 hover:bg-white/10 transition-all active:scale-[0.98]"
                                >
                                    Más información
                                </Link>
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
