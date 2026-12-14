'use client'

import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent, type RefObject } from 'react'
import { PreviewLink } from './page-transition'
import { useLiveDolarRates } from '@/hooks/use-live-dolar-rates'

export interface PushDrawerSectionLink {
    id: string
    label: string
}

const SECTION_LINKS: PushDrawerSectionLink[] = [
    { id: 'sistema', label: 'Blueprint en 4 capas' },
    { id: 'plataforma', label: 'Plataforma y Bonos' },
    { id: 'gobernanza', label: 'Bitácora & Simulador' },
    { id: 'herramientas', label: 'Privacidad & Datos' },
    { id: 'planes', label: 'Planes y FAQ' },
]

const PRODUCT_ROUTES = [
    { href: '/dashmock', label: 'Demo interactiva' },
    { href: '/herramientas', label: 'Calculadoras' },
    { href: '/faq', label: 'Preguntas' },
    { href: '/blog', label: 'Blog editorial' },
    { href: '/contact', label: 'Contacto' },
    { href: '/legal', label: 'Legales' },
]

interface PushDownDrawerProps {
    open: boolean
    expanded: boolean
    rendered: boolean
    topOffset: number
    panelRef: RefObject<HTMLDivElement | null>
    onClose: (opts?: { restoreFocus?: boolean }) => void
    onNavigateSection?: (sectionId: string) => void
    mode?: 'landing' | 'subpage'
    dolarRates?: ReadonlyArray<{ name: string; sell: number }>
    isLiveRates?: boolean
    showRightRailOffset?: boolean
}

const DISPLAY_RATE_NAMES = ['MEP', 'CCL', 'Blue'] as const

function PushSlotContent({ index, label }: { index: number; label: string }) {
    return (
        <>
            <span
                aria-hidden="true"
                className="pv2-push-idx pv2-mono absolute left-0 top-1/2 text-[10px] font-medium tracking-[0.06em] text-[var(--pv2-champagne)] pointer-events-none"
            >
                {String(index + 1).padStart(2, '0')}
            </span>
            <span className="pv2-slot-wrap min-w-0 flex-1">
                <span className="pv2-slot-primary truncate">{label}</span>
                <span aria-hidden="true" className="pv2-slot-italic pv2-editorial italic truncate">
                    {label}
                </span>
            </span>
        </>
    )
}

/**
 * Push-down navigation drawer para PRAGMA:
 * se revela por debajo del header fijo mientras el contenido de la página
 * se desplaza físicamente hacia abajo en el compositor (transform + opacity).
 */
export function PushDownDrawer({
    open,
    expanded,
    rendered,
    topOffset,
    panelRef,
    onClose,
    onNavigateSection,
    mode = 'landing',
    dolarRates,
    isLiveRates = false,
    showRightRailOffset = true,
}: PushDownDrawerProps) {
    const sheenRef = useRef<HTMLDivElement | null>(null)
    const sheenRafRef = useRef<number | null>(null)

    const { rates: liveRates, isLive: ratesReady } = useLiveDolarRates(
        dolarRates,
        isLiveRates,
        open || rendered,
    )

    useEffect(() => {
        if (!open) return
        const raf = window.requestAnimationFrame(() => {
            panelRef.current?.focus({ preventScroll: true })
        })
        return () => window.cancelAnimationFrame(raf)
    }, [open, panelRef])

    useEffect(() => {
        return () => {
            if (sheenRafRef.current !== null) {
                window.cancelAnimationFrame(sheenRafRef.current)
                sheenRafRef.current = null
            }
        }
    }, [])

    const handlePointerMove = useCallback(
        (e: ReactPointerEvent<HTMLDivElement>) => {
            if (e.pointerType !== 'mouse') return
            if (document.documentElement.dataset.perf === 'lite') return
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
            const clientX = e.clientX
            const clientY = e.clientY
            if (sheenRafRef.current !== null) return
            sheenRafRef.current = window.requestAnimationFrame(() => {
                sheenRafRef.current = null
                const panel = panelRef.current
                const sheen = sheenRef.current
                if (!panel || !sheen) return
                const rect = panel.getBoundingClientRect()
                const x = Math.round(clientX - rect.left)
                const y = Math.round(clientY - rect.top)
                sheen.style.transform = `translate3d(${x}px, ${y}px, 0)`
            })
        },
        [panelRef],
    )

    if (!rendered) return null

    const visible = open && expanded
    const displayRates = DISPLAY_RATE_NAMES.map((label) => ({
        name: label,
        sell: ratesReady ? (liveRates?.find((r) => r.name === label)?.sell ?? null) : null,
    }))
    const rightOffsetCls = showRightRailOffset ? 'lg:right-[60px]' : ''

    return (
        <>
            {/* Velo sobre el área empujada hacia abajo: tap/click cierra el drawer */}
            <div
                aria-hidden="true"
                data-open={visible ? 'true' : 'false'}
                style={{ top: `${topOffset}px` }}
                onClick={() => onClose({ restoreFocus: false })}
                className={`pv2-push-veil fixed left-0 right-0 ${rightOffsetCls} bottom-0 z-[32] bg-black/50`}
            />

            <div
                ref={panelRef}
                id="pv2-push-drawer"
                role="dialog"
                aria-modal="true"
                aria-label="Navegación principal"
                tabIndex={-1}
                data-open={visible ? 'true' : 'false'}
                style={{ top: `${topOffset}px` }}
                onPointerMove={handlePointerMove}
                className={`pv2-push-drawer focus:outline-none fixed left-0 right-0 ${rightOffsetCls} z-[35] bg-[#070908] border-b border-[var(--pv2-line-strong)] shadow-[0_28px_60px_-24px_rgba(0,0,0,0.88)] max-h-[64dvh] md:max-h-[calc(100dvh-116px)] overflow-y-auto overscroll-contain`}
            >
                <div aria-hidden="true" className="pv2-push-sheen-wrap">
                    <div ref={sheenRef} className="pv2-push-sheen" />
                </div>
                <div aria-hidden="true" className="pv2-push-beam" />
                <div className="relative z-10 max-w-[1160px] mx-auto px-4 sm:px-8 py-4 sm:py-6 md:py-9">
                    <div className="grid grid-cols-2 md:grid-cols-[1.15fr_1fr_0.95fr] gap-x-4 gap-y-4 sm:gap-8 md:gap-10">
                        {/* Columna 1: Secciones dentro de la landing */}
                        <nav aria-label="Secciones de la página" className="pv2-push-col pv2-push-col-1 min-w-0">
                            <ul className="pv2-push-list space-y-0.5">
                                {SECTION_LINKS.map((item, idx) => (
                                    <li key={item.id} className="pv2-push-item-clip">
                                        <div className="pv2-push-item">
                                            {mode === 'landing' && onNavigateSection ? (
                                                <button
                                                    type="button"
                                                    onClick={() => onNavigateSection(item.id)}
                                                    className="pv2-push-link group relative w-full min-h-[38px] py-1 text-left flex items-center text-[14.5px] sm:text-[16px] md:text-[18px] font-medium tracking-[-0.02em] text-[var(--pv2-ink)] cursor-pointer"
                                                >
                                                    <PushSlotContent index={idx} label={item.label} />
                                                </button>
                                            ) : (
                                                <PreviewLink
                                                    href={`/#${item.id}`}
                                                    onClick={() => onClose({ restoreFocus: false })}
                                                    className="pv2-push-link group relative w-full min-h-[38px] py-1 flex items-center text-[14.5px] sm:text-[16px] md:text-[18px] font-medium tracking-[-0.02em] text-[var(--pv2-ink)]"
                                                >
                                                    <PushSlotContent index={idx} label={item.label} />
                                                </PreviewLink>
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </nav>

                        {/* Columna 2: Rutas de producto y páginas públicas */}
                        <nav aria-label="Páginas y herramientas" className="pv2-push-col pv2-push-col-2 min-w-0">
                            <ul className="pv2-push-list space-y-0.5">
                                {PRODUCT_ROUTES.map((route, idx) => (
                                    <li key={route.href} className="pv2-push-item-clip">
                                        <div className="pv2-push-item">
                                            <PreviewLink
                                                href={route.href}
                                                onClick={() => onClose({ restoreFocus: false })}
                                                className="pv2-push-link group relative w-full min-h-[38px] py-1 flex items-center text-[14.5px] sm:text-[16px] md:text-[18px] font-medium tracking-[-0.02em] text-[var(--pv2-ink)]"
                                            >
                                                <PushSlotContent index={idx} label={route.label} />
                                            </PreviewLink>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </nav>

                        {/* Columna 3: Acciones principales y referencias cambiarias */}
                        <div className="pv2-push-col pv2-push-col-3 col-span-2 md:col-span-1 pt-3.5 md:pt-0 border-t md:border-t-0 md:border-l border-[var(--pv2-line)] md:pl-8 flex flex-col justify-between gap-3 md:gap-5">
                            <div className="grid grid-cols-2 md:grid-cols-1 gap-2">
                                <PreviewLink
                                    href="/auth"
                                    onClick={() => onClose({ restoreFocus: false })}
                                    className="pv2-push-cta-pop pv2-btn-white text-xs sm:text-[13px] font-semibold rounded-full w-full min-h-[42px] md:min-h-[44px] px-4 py-2 inline-flex items-center justify-center"
                                >
                                    Crear cuenta gratis
                                </PreviewLink>
                                <PreviewLink
                                    href="/dashmock"
                                    onClick={() => onClose({ restoreFocus: false })}
                                    className="pv2-push-cta-pop pv2-btn-secondary text-xs sm:text-[13px] font-semibold rounded-full w-full min-h-[42px] md:min-h-[44px] px-4 py-2 inline-flex items-center justify-center"
                                >
                                    Explorar demo
                                </PreviewLink>
                            </div>

                            <div className="space-y-1.5 md:space-y-2.5">
                                <div
                                    aria-busy={!ratesReady ? 'true' : undefined}
                                    className="border-t border-b border-[var(--pv2-line)] grid grid-cols-3 divide-x divide-[var(--pv2-line)] py-2"
                                >
                                    {displayRates.map((rate) => (
                                        <div key={rate.name} className="pv2-push-rate-pop px-2 first:pl-0 last:pr-0">
                                            <p className="text-[11px] text-[var(--pv2-faint)]">{rate.name}</p>
                                            <p className="pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)] mt-0.5 tabular-nums">
                                                {rate.sell !== null
                                                    ? `$${Math.round(rate.sell).toLocaleString('es-AR')}`
                                                    : '—'}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                                <p className="pv2-push-note-pop hidden md:block text-xs text-[var(--pv2-muted)]">
                                    Sin custodia ni claves de broker.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}
