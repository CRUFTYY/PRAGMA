'use client'

import {
    useState,
    useEffect,
    useLayoutEffect,
    useRef,
    useCallback,
    type ReactNode,
} from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useReducedMotion } from 'framer-motion'
import type { User } from '@supabase/supabase-js'
import { PushDownDrawer } from '@/components/preview-v2/push-down-drawer'
import { useLiveDolarRates } from '@/hooks/use-live-dolar-rates'

interface MarketingShellProps {
    children: ReactNode
    dolarRates?: ReadonlyArray<{ name: string; sell: number }>
    isLiveRates?: boolean
    footer: ReactNode
}

const TOP_LINKS = [
    { href: '/pricing', label: 'Precios' },
    { href: '/herramientas', label: 'Herramientas' },
    { href: '/blog', label: 'Blog' },
    { href: '/faq', label: 'FAQ' },
    { href: '/contact', label: 'Contacto' },
] as const

export function MarketingShell({
    children,
    dolarRates,
    isLiveRates = false,
    footer,
}: MarketingShellProps) {
    const pathname = usePathname()
    const shouldReduceMotion = useReducedMotion()
    const [user, setUser] = useState<User | null | undefined>(undefined)
    const { rates: liveDolarRates, isLive: liveRatesReady } = useLiveDolarRates(
        dolarRates,
        isLiveRates,
    )

    const [menuOpen, setMenuOpen] = useState(false)
    const [drawerRendered, setDrawerRendered] = useState(false)
    const [drawerExpanded, setDrawerExpanded] = useState(false)
    const [drawerHeight, setDrawerHeight] = useState(320)
    const [drawerTopOffset, setDrawerTopOffset] = useState(64)

    const headerRef = useRef<HTMLElement>(null)
    const drawerPanelRef = useRef<HTMLDivElement>(null)
    const menuButtonRef = useRef<HTMLButtonElement>(null)
    const closeTimerRef = useRef<number | null>(null)

    useEffect(() => {
        let cancelled = false
        const run = () =>
            import('@/lib/supabase').then(({ createClient }) =>
                createClient()
                    .auth.getUser()
                    .then(({ data }) => {
                        if (!cancelled) setUser(data.user ?? null)
                    })
                    .catch(() => {
                        if (!cancelled) setUser(null)
                    }),
            )
        const idle = typeof requestIdleCallback === 'function'
        const id = idle ? requestIdleCallback(run, { timeout: 1500 }) : setTimeout(run, 300)
        return () => {
            cancelled = true
            if (idle) cancelIdleCallback(id as number)
            else clearTimeout(id)
        }
    }, [])

    const syncHeaderBottom = useCallback(() => {
        const rect = headerRef.current?.getBoundingClientRect()
        if (!rect) return
        setDrawerTopOffset(Math.max(0, Math.round(rect.bottom)))
    }, [])

    const closeMenu = useCallback(
        (opts?: { restoreFocus?: boolean }) => {
            setMenuOpen(false)
            setDrawerExpanded(false)
            if (closeTimerRef.current !== null) {
                window.clearTimeout(closeTimerRef.current)
            }
            const isLite =
                shouldReduceMotion || document.documentElement.dataset.perf === 'lite'
            closeTimerRef.current = window.setTimeout(
                () => {
                    closeTimerRef.current = null
                    setDrawerRendered(false)
                },
                isLite ? 220 : 480,
            )
            if (opts?.restoreFocus) {
                window.requestAnimationFrame(() => {
                    menuButtonRef.current?.focus({ preventScroll: true })
                })
            }
        },
        [shouldReduceMotion],
    )

    const openMenu = useCallback(() => {
        if (closeTimerRef.current !== null) {
            window.clearTimeout(closeTimerRef.current)
            closeTimerRef.current = null
        }
        syncHeaderBottom()
        setDrawerRendered(true)
        setMenuOpen(true)
    }, [syncHeaderBottom])

    const toggleMenu = useCallback(() => {
        if (menuOpen) {
            closeMenu({ restoreFocus: true })
        } else {
            openMenu()
        }
    }, [menuOpen, closeMenu, openMenu])

    useEffect(() => {
        setMenuOpen(false)
        setDrawerExpanded(false)
        setDrawerRendered(false)
        if (closeTimerRef.current !== null) {
            window.clearTimeout(closeTimerRef.current)
            closeTimerRef.current = null
        }
    }, [pathname])

    useLayoutEffect(() => {
        if (!drawerRendered) return
        const panel = drawerPanelRef.current
        if (!panel) return

        const measure = () => {
            const nextH = panel.offsetHeight
            if (nextH > 0) setDrawerHeight(nextH)
            syncHeaderBottom()
        }
        measure()

        if (typeof ResizeObserver === 'undefined') return
        const ro = new ResizeObserver(measure)
        ro.observe(panel)
        return () => ro.disconnect()
    }, [drawerRendered, syncHeaderBottom])

    useEffect(() => {
        if (!menuOpen || !drawerRendered) return
        const raf = window.requestAnimationFrame(() => {
            setDrawerExpanded(true)
        })
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') closeMenu({ restoreFocus: true })
        }
        let scrollRaf = 0
        const onScrollOrResize = () => {
            if (scrollRaf) return
            scrollRaf = window.requestAnimationFrame(() => {
                scrollRaf = 0
                syncHeaderBottom()
            })
        }
        window.addEventListener('keydown', onKeyDown)
        window.addEventListener('scroll', onScrollOrResize, { passive: true })
        window.addEventListener('resize', onScrollOrResize, { passive: true })
        return () => {
            window.cancelAnimationFrame(raf)
            if (scrollRaf) window.cancelAnimationFrame(scrollRaf)
            window.removeEventListener('keydown', onKeyDown)
            window.removeEventListener('scroll', onScrollOrResize)
            window.removeEventListener('resize', onScrollOrResize)
        }
    }, [menuOpen, drawerRendered, closeMenu, syncHeaderBottom])

    useEffect(() => {
        return () => {
            if (closeTimerRef.current !== null) {
                window.clearTimeout(closeTimerRef.current)
            }
        }
    }, [])

    return (
        <div className="min-h-screen flex flex-col bg-[var(--pv2-bg)] text-[var(--pv2-ink)] relative overflow-x-clip">
            <header
                ref={headerRef}
                className="fixed top-0 inset-x-0 z-40 h-14 sm:h-16 bg-[#080a09]/92 backdrop-blur-md border-b border-[var(--pv2-line)] pt-safe"
            >
                <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[var(--pv2-ink-strong)] hover:opacity-85 transition-opacity shrink-0"
                    >
                        <img src="/logo.svg" alt="" width={24} height={24} className="w-6 h-6" draggable={false} />
                        <span>
                            PRAGMA<span className="text-[var(--pv2-muted)] font-normal">.investments</span>
                        </span>
                    </Link>

                    <nav aria-label="Secciones" className="hidden md:flex items-center gap-6">
                        {TOP_LINKS.map((item) => {
                            const active = pathname === item.href || pathname?.startsWith(`${item.href}/`)
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`text-xs font-medium transition-colors whitespace-nowrap ${
                                        active
                                            ? 'text-[var(--pv2-ink-strong)]'
                                            : 'text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            )
                        })}
                    </nav>

                    <div className="flex items-center gap-2 sm:gap-2.5">
                        <Link
                            href="/dashmock"
                            className="hidden sm:inline-flex items-center justify-center text-xs font-medium text-[var(--pv2-ink)] hover:text-[var(--pv2-ink-strong)] px-3 py-1.5 rounded-full hover:bg-white/[0.04] transition-colors whitespace-nowrap"
                        >
                            Demo
                        </Link>
                        {user ? (
                            <Link
                                href="/dashboard"
                                className="pv2-btn-white text-xs font-semibold inline-flex items-center justify-center min-h-[38px] sm:min-h-0 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full whitespace-nowrap"
                            >
                                Ir al dashboard
                            </Link>
                        ) : (
                            <Link
                                href="/auth"
                                className="pv2-btn-white text-xs font-semibold inline-flex items-center justify-center min-h-[38px] sm:min-h-0 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full whitespace-nowrap"
                            >
                                Crear cuenta
                            </Link>
                        )}
                        <button
                            ref={menuButtonRef}
                            type="button"
                            onClick={toggleMenu}
                            aria-expanded={menuOpen}
                            aria-controls="pv2-push-drawer"
                            aria-label={menuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
                            className={`min-h-[38px] sm:min-h-0 px-3.5 py-1.5 sm:py-2 rounded-full border text-xs font-medium inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-[background-color,border-color,color,transform] duration-150 ease-[var(--pv2-ease-out)] active:scale-[0.96] text-[var(--pv2-ink-strong)] ${
                                menuOpen
                                    ? 'border-[var(--pv2-champagne-border)] bg-[var(--pv2-champagne-soft)] hover:bg-[rgba(214,190,146,0.18)]'
                                    : 'border-white/[0.14] bg-white/[0.04] hover:bg-white/[0.09] hover:border-white/[0.22]'
                            }`}
                        >
                            <span aria-hidden="true" className="pv2-menu-label-viewport">
                                <span data-open={menuOpen ? 'true' : 'false'} className="pv2-menu-label-stack">
                                    <span className="h-[1.25em] leading-[1.25em] inline-flex items-center justify-center">Menú</span>
                                    <span className="h-[1.25em] leading-[1.25em] inline-flex items-center justify-center">Cerrar</span>
                                </span>
                            </span>
                            <span aria-hidden="true" className="relative w-3 h-3 inline-flex items-center justify-center shrink-0">
                                <span
                                    className={`absolute w-3 h-[1.5px] rounded-full bg-current transition-transform duration-[240ms] ease-[var(--pv2-ease-back)] ${
                                        menuOpen ? 'translate-y-0 rotate-45' : '-translate-y-[2.5px]'
                                    }`}
                                />
                                <span
                                    className={`absolute w-3 h-[1.5px] rounded-full bg-current transition-transform duration-[240ms] ease-[var(--pv2-ease-back)] ${
                                        menuOpen ? 'translate-y-0 -rotate-45' : 'translate-y-[2.5px]'
                                    }`}
                                />
                            </span>
                        </button>
                    </div>
                </div>
            </header>

            <PushDownDrawer
                mode="subpage"
                showRightRailOffset={false}
                open={menuOpen}
                expanded={drawerExpanded}
                rendered={drawerRendered}
                topOffset={drawerTopOffset}
                panelRef={drawerPanelRef}
                onClose={closeMenu}
                dolarRates={liveDolarRates ?? undefined}
                isLiveRates={liveRatesReady}
            />

            <div
                inert={menuOpen || undefined}
                data-push-active={drawerRendered ? 'true' : undefined}
                data-pushed={drawerRendered && drawerExpanded ? 'true' : 'false'}
                onTransitionEnd={(e) => {
                    if (!menuOpen && e.target === e.currentTarget && e.propertyName === 'transform') {
                        if (closeTimerRef.current !== null) {
                            window.clearTimeout(closeTimerRef.current)
                            closeTimerRef.current = null
                        }
                        setDrawerRendered(false)
                    }
                }}
                style={
                    drawerRendered
                        ? ({
                              '--pv2-push-y': `${drawerHeight}px`,
                          } as React.CSSProperties)
                        : undefined
                }
                className="pv2-push-stage relative z-10 flex-1 flex flex-col bg-[var(--pv2-bg)]"
            >
                <main className="flex-grow overflow-x-clip">{children}</main>
                {footer}
            </div>
        </div>
    )
}
