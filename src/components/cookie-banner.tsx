'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { Cookie, X, Settings, ShieldCheck, PieChart, Megaphone, ChevronRight } from 'lucide-react'
import { useConsent } from './consent-context'

export default function CookieBanner() {
    const { consent, isLoaded, updateConsent, acceptAll, declineAll } = useConsent()
    const [isVisible, setIsVisible] = useState(false)
    const [showSettings, setShowSettings] = useState(false)

    useEffect(() => {
        const consentStored = localStorage.getItem('pragma_privacy_consent_v1')
        if (!consentStored && isLoaded) {
            const timer = setTimeout(() => setIsVisible(true), 1500)
            return () => clearTimeout(timer)
        }
    }, [isLoaded])

    const handleAcceptAll = () => {
        acceptAll()
        setIsVisible(false)
    }

    const handleDeclineAll = () => {
        declineAll()
        setIsVisible(false)
    }

    const toggleConsent = (type: 'analytics' | 'marketing') => {
        updateConsent({ [type]: !consent[type] })
    }

    if (!isLoaded) return null

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 100, opacity: 0 }}
                    className="fixed bottom-6 left-6 right-6 md:left-auto md:right-6 md:max-w-[420px] z-[100]"
                >
                    <div className="bg-black/95 backdrop-blur-3xl border border-white/10 p-6 rounded-[32px] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.8)] relative overflow-hidden group">
                        {/* Glow effect */}
                        <div className="absolute -top-12 -right-12 w-48 h-48 bg-emerald-500/10 blur-3xl rounded-full pointer-events-none" />
                        
                        {!showSettings ? (
                            <div className="relative flex flex-col gap-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 flex items-center justify-center rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                                            <Cookie className="w-5 h-5 text-emerald-400" />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-black text-white leading-none uppercase tracking-widest">Privacidad</h3>
                                            <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-tighter mt-1">Gobernanza de Datos</p>
                                        </div>
                                    </div>
                                    <button onClick={() => setIsVisible(false)} className="p-2 text-zinc-500 hover:text-white transition-colors">
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                <p className="text-[13px] text-zinc-400 leading-relaxed font-medium">
                                    Para blindar tu experiencia, PRAGMA utiliza cookies. Las <span className="text-white font-bold">técnicas</span> son obligatorias para el sistema; el resto son opcionales para analítica avanzada.
                                </p>

                                <div className="flex flex-col gap-2">
                                    <button
                                        onClick={handleAcceptAll}
                                        className="w-full bg-white text-black text-[12px] font-black uppercase tracking-widest py-4 rounded-2xl hover:bg-zinc-200 transition-all active:scale-[0.98]"
                                    >
                                        Aceptar Todo
                                    </button>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => setShowSettings(true)}
                                            className="flex-1 bg-white/5 text-white text-[11px] font-bold uppercase tracking-wider py-3.5 rounded-2xl border border-white/5 hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                                        >
                                            <Settings className="w-3.5 h-3.5" />
                                            Configurar
                                        </button>
                                        <button
                                            onClick={handleDeclineAll}
                                            className="flex-1 bg-white/5 text-white text-[11px] font-bold uppercase tracking-wider py-3.5 rounded-2xl border border-white/5 hover:bg-white/10 transition-all"
                                        >
                                            Solo Esenciales
                                        </button>
                                    </div>
                                </div>
                                <div className="text-center">
                                    <Link href="/cookies" className="text-[10px] text-zinc-500 hover:text-white uppercase font-black tracking-widest transition-colors underline underline-offset-4 decoration-white/10">
                                        Más información en nuestra política
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            <div className="relative flex flex-col gap-6">
                                <div className="flex items-center justify-between">
                                    <button onClick={() => setShowSettings(false)} className="flex items-center gap-2 text-[10px] text-zinc-500 hover:text-white transition-colors uppercase font-black tracking-widest">
                                        <ChevronRight className="w-4 h-4 rotate-180" />
                                        Volver
                                    </button>
                                    <h3 className="text-xs font-black text-white uppercase tracking-widest">Configuración</h3>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/5">
                                        <div className="flex items-center gap-3">
                                            <ShieldCheck className="w-4 h-4 text-zinc-500" />
                                            <div>
                                                <p className="text-[11px] font-bold text-white uppercase tracking-tighter">Esenciales</p>
                                                <p className="text-[9px] text-zinc-500 font-medium">Obligatorias / Sesión</p>
                                            </div>
                                        </div>
                                        <div className="w-8 h-4 bg-emerald-500/20 rounded-full relative opacity-50">
                                            <div className="absolute right-0.5 top-0.5 w-3 h-3 bg-emerald-500 rounded-full" />
                                        </div>
                                    </div>

                                    <button 
                                        onClick={() => toggleConsent('analytics')}
                                        className={`flex items-center justify-between p-3 rounded-2xl border transition-all w-full text-left ${consent.analytics ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-white/5 border-white/5'}`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <PieChart className={`w-4 h-4 ${consent.analytics ? 'text-emerald-400' : 'text-zinc-500'}`} />
                                            <div>
                                                <p className="text-[11px] font-bold text-white uppercase tracking-tighter">Analíticas</p>
                                                <p className="text-[9px] text-zinc-500 font-medium">Uso / Rendimiento</p>
                                            </div>
                                        </div>
                                        <div className={`w-8 h-4 rounded-full relative transition-colors ${consent.analytics ? 'bg-emerald-500' : 'bg-zinc-700'}`}>
                                            <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${consent.analytics ? 'right-0.5' : 'left-0.5'}`} />
                                        </div>
                                    </button>

                                    <button 
                                        onClick={() => toggleConsent('marketing')}
                                        className={`flex items-center justify-between p-3 rounded-2xl border transition-all w-full text-left ${consent.marketing ? 'bg-blue-500/10 border-blue-500/20' : 'bg-white/5 border-white/5'}`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <Megaphone className={`w-4 h-4 ${consent.marketing ? 'text-blue-400' : 'text-zinc-500'}`} />
                                            <div>
                                                <p className="text-[11px] font-bold text-white uppercase tracking-tighter">Marketing</p>
                                                <p className="text-[9px] text-zinc-500 font-medium">Preferencias / Ofertas</p>
                                            </div>
                                        </div>
                                        <div className={`w-8 h-4 rounded-full relative transition-colors ${consent.marketing ? 'bg-blue-500' : 'bg-zinc-700'}`}>
                                            <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${consent.marketing ? 'right-0.5' : 'left-0.5'}`} />
                                        </div>
                                    </button>
                                </div>

                                <button
                                    onClick={() => setIsVisible(false)}
                                    className="w-full bg-white text-black text-[12px] font-black uppercase tracking-widest py-4 rounded-2xl hover:bg-zinc-200 transition-all active:scale-[0.98]"
                                >
                                    Guardar Selección
                                </button>
                            </div>
                        )}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
