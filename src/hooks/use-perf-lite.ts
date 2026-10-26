'use client'

import { useSyncExternalStore } from 'react'

// Modo de efectos: <html data-perf="lite|full">, decidido antes del primer
// pintado por la sonda de app/layout.tsx (sin GPU, WebGL por software,
// Save-Data, reduce-motion, equipo de gama baja o frames lentos medidos).
// El usuario puede forzarlo en Configuración → Efectos.

export type PerfPreference = 'auto' | 'full' | 'lite'

export const PERF_PREF_KEY = 'pragma-perf'
export const PERF_CHANGE_EVENT = 'pragma:perf-change'

const subscribe = (cb: () => void) => {
    window.addEventListener(PERF_CHANGE_EVENT, cb)
    return () => window.removeEventListener(PERF_CHANGE_EVENT, cb)
}
export const isPerfLite = () => document.documentElement.dataset.perf === 'lite'

/**
 * Para componentes que pintan cosas distintas según el modo (WebGL, partículas):
 * en el servidor y en la hidratación devuelve true (la variante barata) y se
 * actualiza en el cliente.
 */
export function usePerfLite(): boolean {
    return useSyncExternalStore(subscribe, isPerfLite, () => true)
}

/**
 * Para configuración que no pinta DOM (MotionConfig, presets): devuelve el modo
 * real ya en la hidratación, así las animaciones de entrada respetan el modo.
 */
export function usePerfLiteConfig(): boolean {
    return useSyncExternalStore(subscribe, isPerfLite, () => typeof document !== 'undefined' && isPerfLite())
}

export function readPerfPreference(): PerfPreference {
    try {
        const v = localStorage.getItem(PERF_PREF_KEY)
        return v === 'lite' || v === 'full' ? v : 'auto'
    } catch {
        return 'auto'
    }
}

/** Guarda la preferencia y aplica el modo al instante, sin recargar. */
export function setPerfPreference(pref: PerfPreference) {
    let lite: boolean
    try {
        if (pref === 'auto') {
            localStorage.removeItem(PERF_PREF_KEY)
            // Veredicto automático de la sonda inline de app/layout.tsx
            lite = (window as Window & { __pragmaPerfAuto?: () => boolean }).__pragmaPerfAuto?.() ?? false
        } else {
            localStorage.setItem(PERF_PREF_KEY, pref)
            lite = pref === 'lite'
        }
    } catch {
        lite = pref === 'lite'
    }
    document.documentElement.dataset.perf = lite ? 'lite' : 'full'
    window.dispatchEvent(new Event(PERF_CHANGE_EVENT))
}

export function usePerfPreference(): PerfPreference {
    return useSyncExternalStore(subscribe, readPerfPreference, () => 'auto')
}
