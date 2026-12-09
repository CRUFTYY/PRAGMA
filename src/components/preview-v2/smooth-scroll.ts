import { animate } from 'animejs'

type ScrollAnim = ReturnType<typeof animate> | null

let activeScrollAnim: ScrollAnim = null
let activeCancelCleanup: (() => void) | null = null

function prefersReduced(): boolean {
    if (typeof window === 'undefined') return true
    return (
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.dataset.perf === 'lite'
    )
}

export function cancelSmoothScroll(): void {
    if (activeScrollAnim) {
        activeScrollAnim.pause()
        activeScrollAnim = null
    }
    if (activeCancelCleanup) {
        activeCancelCleanup()
        activeCancelCleanup = null
    }
}

/**
 * Desplazamiento suave controlado por Anime.js (inOutQuart).
 * Cancela inmediatamente si el usuario mueve la rueda o toca la pantalla.
 */
export function smoothScrollToY(targetY: number, durationOverride?: number): void {
    if (typeof window === 'undefined') return

    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
    const clampedTarget = Math.max(0, Math.min(maxScroll, targetY))

    cancelSmoothScroll()

    if (prefersReduced()) {
        window.scrollTo({ top: clampedTarget, behavior: 'auto' })
        return
    }

    const startY = window.scrollY || document.documentElement.scrollTop
    const distance = Math.abs(clampedTarget - startY)
    if (distance < 2) return

    const duration =
        durationOverride ??
        Math.round(Math.max(540, Math.min(1050, distance * 0.42)))

    const onUserInterrupt = () => {
        cancelSmoothScroll()
    }

    window.addEventListener('wheel', onUserInterrupt, { passive: true, once: true })
    window.addEventListener('touchstart', onUserInterrupt, { passive: true, once: true })
    activeCancelCleanup = () => {
        window.removeEventListener('wheel', onUserInterrupt)
        window.removeEventListener('touchstart', onUserInterrupt)
    }

    const proxy = { y: startY }
    activeScrollAnim = animate(proxy, {
        y: clampedTarget,
        duration,
        ease: 'inOutQuart',
        onUpdate: () => {
            window.scrollTo(0, proxy.y)
        },
        onComplete: () => {
            activeScrollAnim = null
            if (activeCancelCleanup) {
                activeCancelCleanup()
                activeCancelCleanup = null
            }
        },
    })
}

export function smoothScrollToId(id: string, headerOffset = 64): void {
    if (typeof window === 'undefined') return
    const el = document.getElementById(id)
    if (!el) return

    const offset = id === 'sistema' ? 64 : headerOffset
    const rectTop = el.getBoundingClientRect().top + window.scrollY
    smoothScrollToY(rectTop - offset)

    if (window.history?.replaceState) {
        window.history.replaceState(null, '', `#${id}`)
    }
}
