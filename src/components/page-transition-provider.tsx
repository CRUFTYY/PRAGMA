'use client'

import {
    Suspense,
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
    type ReactNode,
} from 'react'
import Image from 'next/image'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { AnimatePresence, m } from 'framer-motion'

interface PageTransitionContextValue {
    navigate: (href: string) => void
}

const PageTransitionContext = createContext<PageTransitionContextValue>({
    navigate: () => {},
})

function isReducedMotionPreferred(): boolean {
    if (typeof window === 'undefined') return true
    return (
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.dataset.perf === 'lite'
    )
}

function RouteChangeObserver({ onRouteChange }: { onRouteChange: (routeKey: string) => void }) {
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const searchStr = searchParams.toString()
    const routeKey = searchStr ? `${pathname}?${searchStr}` : pathname
    const prevRouteKeyRef = useRef(routeKey)

    useEffect(() => {
        if (routeKey === prevRouteKeyRef.current) return
        prevRouteKeyRef.current = routeKey
        onRouteChange(routeKey)
    }, [routeKey, onRouteChange])

    return null
}

/**
 * Proveedor global de transiciones entre rutas y enlaces de PRAGMA.
 * Intercepta clics de navegación en todo el sitio (footer, legales, blog, demo, auth)
 * y expone `usePageTransition().navigate(href)` para navegaciones programáticas.
 */
export function PageTransitionProvider({ children }: { children: ReactNode }) {
    const router = useRouter()
    const [isTransitioning, setIsTransitioning] = useState(false)

    const isNavigatingRef = useRef(false)
    const pushTimerRef = useRef<number | null>(null)
    const exitTimerRef = useRef<number | null>(null)
    const fallbackTimerRef = useRef<number | null>(null)

    const clearTimers = useCallback(() => {
        if (pushTimerRef.current !== null) {
            window.clearTimeout(pushTimerRef.current)
            pushTimerRef.current = null
        }
        if (exitTimerRef.current !== null) {
            window.clearTimeout(exitTimerRef.current)
            exitTimerRef.current = null
        }
        if (fallbackTimerRef.current !== null) {
            window.clearTimeout(fallbackTimerRef.current)
            fallbackTimerRef.current = null
        }
    }, [])

    const handleRouteChange = useCallback(() => {
        if (!isNavigatingRef.current) return
        clearTimers()
        isNavigatingRef.current = false
        exitTimerRef.current = window.setTimeout(() => {
            setIsTransitioning(false)
        }, 90)
    }, [clearTimers])

    useEffect(() => {
        const dismissOnHistoryRestore = () => {
            clearTimers()
            isNavigatingRef.current = false
            setIsTransitioning(false)
        }
        window.addEventListener('pageshow', dismissOnHistoryRestore)
        window.addEventListener('popstate', dismissOnHistoryRestore)
        return () => {
            clearTimers()
            window.removeEventListener('pageshow', dismissOnHistoryRestore)
            window.removeEventListener('popstate', dismissOnHistoryRestore)
        }
    }, [clearTimers])

    const navigate = useCallback(
        (href: string) => {
            if (!href || typeof window === 'undefined') return

            let parsed: URL
            try {
                parsed = new URL(href, window.location.href)
            } catch {
                return
            }

            if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return

            const sameOrigin = parsed.origin === window.location.origin
            const samePage =
                sameOrigin &&
                parsed.pathname === window.location.pathname &&
                parsed.search === window.location.search

            if (samePage) {
                if (!parsed.hash) {
                    window.scrollTo({ top: 0, behavior: isReducedMotionPreferred() ? 'auto' : 'smooth' })
                }
                return
            }

            const destination = sameOrigin
                ? `${parsed.pathname}${parsed.search}${parsed.hash}`
                : parsed.href

            if (isReducedMotionPreferred()) {
                if (sameOrigin) {
                    router.push(destination)
                } else {
                    window.location.assign(destination)
                }
                return
            }

            clearTimers()
            isNavigatingRef.current = true
            setIsTransitioning(true)

            pushTimerRef.current = window.setTimeout(() => {
                if (sameOrigin) {
                    router.push(destination)
                    fallbackTimerRef.current = window.setTimeout(() => {
                        isNavigatingRef.current = false
                        setIsTransitioning(false)
                    }, 1800)
                } else {
                    window.location.assign(destination)
                    fallbackTimerRef.current = window.setTimeout(() => {
                        isNavigatingRef.current = false
                        setIsTransitioning(false)
                    }, 2200)
                }
            }, 220)
        },
        [router, clearTimers],
    )

    // Captura global sobre enlaces <a>/<Link> sin interferir con botones, modales ni opt-outs
    useEffect(() => {
        const onDocumentClick = (e: globalThis.MouseEvent) => {
            if (e.defaultPrevented || e.button !== 0) return
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return

            const target = e.target
            const anchor = target instanceof Element ? target.closest<HTMLAnchorElement>('a[href]') : null
            if (!anchor) return
            if (anchor.hasAttribute('download')) return
            if (anchor.target && anchor.target !== '_self') return
            if (anchor.dataset.noTransition === 'true') return

            const rawHref = anchor.getAttribute('href')?.trim() ?? ''
            if (
                !rawHref ||
                rawHref.startsWith('#') ||
                rawHref.startsWith('mailto:') ||
                rawHref.startsWith('tel:') ||
                rawHref.startsWith('javascript:')
            ) {
                return
            }

            let parsed: URL
            try {
                parsed = new URL(anchor.href, window.location.href)
            } catch {
                return
            }

            if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return

            const sameOrigin = parsed.origin === window.location.origin
            const samePage =
                sameOrigin &&
                parsed.pathname === window.location.pathname &&
                parsed.search === window.location.search

            if (samePage && parsed.hash) return

            e.preventDefault()
            navigate(sameOrigin ? `${parsed.pathname}${parsed.search}${parsed.hash}` : parsed.href)
        }

        document.addEventListener('click', onDocumentClick, true)
        return () => document.removeEventListener('click', onDocumentClick, true)
    }, [navigate])

    return (
        <PageTransitionContext.Provider value={{ navigate }}>
            <Suspense fallback={null}>
                <RouteChangeObserver onRouteChange={handleRouteChange} />
            </Suspense>

            {children}

            <AnimatePresence>
                {isTransitioning && (
                    <m.div
                        key="pragma-global-curtain"
                        aria-hidden="true"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        className="fixed inset-0 z-[90] bg-[#050706] flex flex-col items-center justify-center gap-4 pointer-events-auto"
                    >
                        <div className="flex items-center gap-3">
                            <Image
                                src="/logo.svg"
                                alt=""
                                width={28}
                                height={28}
                                className="w-7 h-7 rounded-md"
                            />
                            <span className="text-sm font-semibold tracking-tight text-[#f8faf8]">
                                PRAGMA<span className="text-[#9aa39d] font-normal">.investments</span>
                            </span>
                        </div>
                        <div className="w-36 h-[1.5px] rounded-full bg-white/10 overflow-hidden">
                            <div className="pragma-curtain-bar h-full w-full bg-[#22c55e]" />
                        </div>
                    </m.div>
                )}
            </AnimatePresence>
        </PageTransitionContext.Provider>
    )
}

export function usePageTransition() {
    return useContext(PageTransitionContext)
}
