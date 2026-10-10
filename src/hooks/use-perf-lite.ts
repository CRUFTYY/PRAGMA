'use client'

import { useSyncExternalStore } from 'react'

// Mirrors the `perf-lite` class set on <html> by the pre-paint probe in
// app/layout.tsx (no GPU / software rendering / Save-Data / low-end CPU).
// Components use it to swap WebGL, particles and live blurs for static art.
const subscribe = () => () => {}
const getSnapshot = () => document.documentElement.classList.contains('perf-lite')
const getServerSnapshot = () => true // render the cheap variant first, upgrade on the client

export function usePerfLite(): boolean {
    return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
