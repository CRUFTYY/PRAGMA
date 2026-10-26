'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { m, AnimatePresence } from 'framer-motion'
import { transitions } from '@/lib/motion'
import { Cookie } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CONSENT_OPEN_EVENT, readConsent, writeConsent } from '@/lib/consent'

// Los tres botones comparten estilo: aceptar y rechazar pesan lo mismo.
const choiceBtn =
    'flex-1 whitespace-nowrap min-h-11 md:min-h-10 px-4 text-sm font-semibold text-white rounded-xl border border-white/15 bg-white/[0.06] hover:bg-white/[0.12] hover:border-white/25 transition-colors active:scale-[0.98]'

export default function CookieBanner() {
    const [isVisible, setIsVisible] = useState(false)
    const [showOptions, setShowOptions] = useState(false)
    const [analyticsEnabled, setAnalyticsEnabled] = useState(false)
    const dialogRef = useRef<HTMLDivElement>(null)
    const returnFocusRef = useRef<HTMLElement | null>(null)

    const open = useCallback((withOptions: boolean) => {
        returnFocusRef.current = document.activeElement as HTMLElement | null
        setAnalyticsEnabled(readConsent()?.categories.analytics ?? false)
        setShowOptions(withOptions)
        setIsVisible(true)
    }, [])

    useEffect(() => {
        let timer: ReturnType<typeof setTimeout> | undefined
        if (!readConsent()) timer = setTimeout(() => open(false), 1200)
        const reopen = () => open(true)
        window.addEventListener(CONSENT_OPEN_EVENT, reopen)
        return () => {
            if (timer) clearTimeout(timer)
            window.removeEventListener(CONSENT_OPEN_EVENT, reopen)
        }
    }, [open])

    // Foco al primer control al abrir o cambiar de vista.
    useEffect(() => {
        if (!isVisible) return
        const id = requestAnimationFrame(() => {
            dialogRef.current?.querySelector<HTMLElement>('button, input, a')?.focus()
        })
        return () => cancelAnimationFrame(id)
    }, [isVisible, showOptions])

    const save = (analytics: boolean) => {
        writeConsent({ analytics })
        setIsVisible(false)
        returnFocusRef.current?.focus?.()
    }

    // Escape cierra sin decidir solo si ya hay una elección guardada.
    const onKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Escape' && readConsent()) {
            setIsVisible(false)
            returnFocusRef.current?.focus?.()
        }
    }

    return (
        <AnimatePresence>
            {isVisible && (
                <m.div
                    initial={{ y: 16, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 16, opacity: 0 }}
                    transition={transitions.base}
                    // Posicionado con flex (no translate) porque framer-motion controla el transform
                    className={cn(
                        'fixed bottom-safe inset-x-4 md:inset-x-6 z-[100] pl-safe pr-safe flex pointer-events-none',
                        showOptions ? 'md:justify-end' : 'md:justify-center'
                    )}
                >
                    <div
                        ref={dialogRef}
                        role="dialog"
                        aria-modal="false"
                        aria-labelledby="cookie-banner-title"
                        aria-describedby="cookie-banner-desc"
                        onKeyDown={onKeyDown}
                        className={cn(
                            'pointer-events-auto w-full bg-zinc-950/95 backdrop-blur-md border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)]',
                            showOptions ? 'md:max-w-[440px] p-6 rounded-[24px]' : 'md:max-w-[820px] p-4 md:py-3 md:pl-5 md:pr-3 rounded-2xl'
                        )}
                    >
                        {!showOptions ? (
                            <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-5">
                                <div className="flex items-start gap-3 flex-1">
                                    <Cookie className="w-4 h-4 mt-0.5 text-zinc-400 shrink-0" aria-hidden="true" />
                                    <p id="cookie-banner-desc" className="text-sm text-zinc-300 leading-relaxed">
                                        <span id="cookie-banner-title" className="font-bold text-white">Cookies. </span>
                                        Las esenciales mantienen tu sesión. La analítica (Google Tag Manager y Vercel) solo se activa si aceptás.{' '}
                                        <Link href="/legal/cookies" className="text-zinc-200 underline underline-offset-4 hover:text-white">
                                            Política de cookies
                                        </Link>
                                    </p>
                                </div>
                                <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                                    <button type="button" onClick={() => save(true)} className={choiceBtn}>Aceptar todo</button>
                                    <button type="button" onClick={() => save(false)} className={choiceBtn}>Rechazar todo</button>
                                    <button type="button" onClick={() => setShowOptions(true)} className={choiceBtn}>Configurar</button>
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-5">
                                <div>
                                    <h2 id="cookie-banner-title" className="text-base font-bold text-white tracking-tight">Preferencias de cookies</h2>
                                    <p id="cookie-banner-desc" className="mt-1 text-sm text-zinc-400 leading-relaxed">
                                        Podés cambiar esto cuando quieras desde el pie de página.
                                    </p>
                                </div>
                                <fieldset className="divide-y divide-white/[0.06] border-y border-white/[0.06]">
                                    <legend className="sr-only">Categorías de cookies</legend>
                                    <div className="flex items-center justify-between gap-4 py-3">
                                        <span>
                                            <span className="text-sm font-semibold text-white block">Esenciales</span>
                                            <span className="text-xs text-zinc-400">Sesión, seguridad y tus preferencias de pantalla. Siempre activas.</span>
                                        </span>
                                        <span className="text-xs font-mono text-zinc-400 shrink-0">Siempre</span>
                                    </div>
                                    <label className="flex items-center justify-between gap-4 py-3 cursor-pointer">
                                        <span>
                                            <span className="text-sm font-semibold text-white block">Analítica</span>
                                            <span className="text-xs text-zinc-400">Google Tag Manager y Vercel Analytics, para medir visitas y rendimiento.</span>
                                        </span>
                                        <input
                                            type="checkbox"
                                            role="switch"
                                            aria-checked={analyticsEnabled}
                                            checked={analyticsEnabled}
                                            onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                                            className="w-5 h-5 accent-emerald-500 cursor-pointer shrink-0"
                                        />
                                    </label>
                                </fieldset>
                                <div className="flex flex-col sm:flex-row gap-2">
                                    <button type="button" onClick={() => save(true)} className={choiceBtn}>Aceptar todo</button>
                                    <button type="button" onClick={() => save(false)} className={choiceBtn}>Rechazar todo</button>
                                    <button type="button" onClick={() => save(analyticsEnabled)} className={choiceBtn}>Guardar selección</button>
                                </div>
                                <Link href="/legal/cookies" className="text-xs text-zinc-400 underline underline-offset-4 hover:text-white self-start">
                                    Leer la política de cookies
                                </Link>
                            </div>
                        )}
                    </div>
                </m.div>
            )}
        </AnimatePresence>
    )
}
