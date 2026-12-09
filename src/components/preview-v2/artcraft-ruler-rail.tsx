'use client'

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { smoothScrollToId } from './smooth-scroll'

export interface RulerChapter {
    id: string
    label: string
}

interface ArtcraftRulerRailProps {
    chapters: RulerChapter[]
}

const TOTAL_TICKS = 101 // 0..100
const TOP_PAD = 68
const BOTTOM_PAD = 24

function RollingDigit({ digit }: { digit: number }) {
    return (
        <span className="inline-block overflow-hidden h-[1em] leading-none align-top">
            <span
                className="pv2-digit-col"
                style={{ transform: `translate3d(0, -${digit}em, 0)` }}
            >
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                    <span key={n} className="block h-[1em] leading-none">
                        {n}
                    </span>
                ))}
            </span>
        </span>
    )
}

export function ArtcraftRulerRail({ chapters }: ArtcraftRulerRailProps) {
    const [activeIdx, setActiveIdx] = useState(0)
    const [percent, setPercent] = useState(0)
    const [docHeight, setDocHeight] = useState(4000)
    const [vh, setVh] = useState(800)
    const [sectionRatios, setSectionRatios] = useState<number[]>(() =>
        chapters.map((_, i) => i / Math.max(1, chapters.length)),
    )

    const [isHovered, setIsHovered] = useState(false)
    const [isDragging, setIsDragging] = useState(false)
    const [prefersReduced, setPrefersReduced] = useState(false)

    const railRef = useRef<HTMLDivElement>(null)
    const trackRef = useRef<HTMLDivElement>(null)
    const viewportWindowRef = useRef<HTMLDivElement>(null)
    const indicatorRef = useRef<HTMLDivElement>(null)
    const cursorLineRef = useRef<HTMLSpanElement>(null)
    const metricsRef = useRef({ scrollY: 0, docHeight: 4000, vh: 800, expanded: false })

    const applyTransforms = useCallback(() => {
        const { scrollY, docHeight: h, vh: v, expanded } = metricsRef.current
        const usableH = Math.max(100, v - TOP_PAD - BOTTOM_PAD)
        const maxScroll = Math.max(1, h - v)
        const ratio = Math.max(0, Math.min(1, scrollY / maxScroll))

        const trackTranslateY = expanded ? TOP_PAD : TOP_PAD - scrollY
        if (trackRef.current) {
            trackRef.current.style.transform = `translate3d(0, ${trackTranslateY}px, 0)`
        }

        const vpWinH = Math.max(24, (v / h) * usableH)
        const vpWinY = TOP_PAD + ratio * Math.max(0, usableH - vpWinH)
        if (viewportWindowRef.current) {
            viewportWindowRef.current.style.transform = `translate3d(0, ${vpWinY}px, 0)`
        }

        const indicatorY = TOP_PAD + ratio * usableH
        if (indicatorRef.current) {
            indicatorRef.current.style.transform = `translate3d(0, ${indicatorY}px, 0)`
        }
    }, [])

    useEffect(() => {
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
        const syncMq = () => setPrefersReduced(mq.matches)
        syncMq()
        mq.addEventListener('change', syncMq)
        return () => mq.removeEventListener('change', syncMq)
    }, [])

    useEffect(() => {
        metricsRef.current.expanded = isHovered || isDragging
        applyTransforms()
    }, [isHovered, isDragging, applyTransforms])

    useEffect(() => {
        let rafId = 0

        const measure = () => {
            rafId = 0
            const y = window.scrollY || document.documentElement.scrollTop
            const h = Math.max(1, document.documentElement.scrollHeight)
            const v = Math.max(1, window.innerHeight)
            const maxScroll = Math.max(1, h - v)
            const ratio = Math.max(0, Math.min(1, y / maxScroll))
            const nextPct = Math.round(ratio * 100)

            metricsRef.current.scrollY = y
            metricsRef.current.docHeight = h
            metricsRef.current.vh = v
            applyTransforms()

            setDocHeight((prev) => (prev === h ? prev : h))
            setVh((prev) => (prev === v ? prev : v))
            setPercent((prev) => (prev === nextPct ? prev : nextPct))

            const probeY = y + v * 0.34
            let current = 0
            const nextRatios: number[] = []
            chapters.forEach((ch, idx) => {
                const el = document.getElementById(ch.id)
                if (el) {
                    if (el.offsetTop <= probeY) current = idx
                    nextRatios.push(Math.max(0, Math.min(1, el.offsetTop / maxScroll)))
                } else {
                    nextRatios.push(idx / Math.max(1, chapters.length))
                }
            })
            setActiveIdx((prev) => (prev === current ? prev : current))
            setSectionRatios((prev) => {
                if (prev.length === nextRatios.length && prev.every((val, i) => Math.abs(val - nextRatios[i]) < 0.002)) {
                    return prev
                }
                return nextRatios
            })
        }

        const onScroll = () => {
            if (rafId) return
            rafId = window.requestAnimationFrame(measure)
        }

        measure()
        window.addEventListener('scroll', onScroll, { passive: true })
        window.addEventListener('resize', onScroll, { passive: true })
        return () => {
            if (rafId) window.cancelAnimationFrame(rafId)
            window.removeEventListener('scroll', onScroll)
            window.removeEventListener('resize', onScroll)
        }
    }, [chapters, applyTransforms])

    const scrubFromClientY = useCallback((clientY: number) => {
        const topOffset = 64
        const { docHeight: h, vh: v } = metricsRef.current
        const usableH = Math.max(1, v - topOffset - 24)
        const ratio = Math.max(0, Math.min(1, (clientY - topOffset) / usableH))
        const maxScroll = Math.max(1, h - v)
        window.scrollTo({ top: ratio * maxScroll, behavior: 'auto' })
    }, [])

    const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        setIsDragging(true)
        scrubFromClientY(e.clientY)
    }

    const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
        if (cursorLineRef.current) {
            cursorLineRef.current.style.transform = `translate3d(0, ${e.clientY}px, 0)`
        }
        if (isDragging) {
            scrubFromClientY(e.clientY)
        }
    }

    const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId)
        }
        setIsDragging(false)
    }

    const scrollToChapter = (id: string) => {
        smoothScrollToId(id)
    }

    const usableHeight = Math.max(100, vh - TOP_PAD - BOTTOM_PAD)
    const expanded = isHovered || isDragging
    const trackHeight = expanded ? usableHeight : Math.max(usableHeight, docHeight - TOP_PAD)
    const viewportWindowHeight = Math.max(24, (vh / docHeight) * usableHeight)
    const padded = String(percent).padStart(3, '0')

    return (
        <>
            {/* Regla fija de 60px en el borde derecho */}
            <div
                ref={railRef}
                role="scrollbar"
                aria-controls="pv2-main-scroll"
                aria-label="Posición de página"
                aria-orientation="vertical"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                tabIndex={0}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                style={{ width: '60px' }}
                className="hidden lg:block fixed inset-y-0 right-0 z-40 cursor-crosshair overflow-hidden select-none touch-none"
            >
                {/* Capa 1: Backdrop blur + fade mask hacia la izquierda */}
                <div aria-hidden="true" className="pv2-ruler-backdrop absolute inset-0 pointer-events-none" />

                {/* Capa 2: Pista de 101 ticks (0..100) */}
                <div
                    ref={trackRef}
                    aria-hidden="true"
                    style={{
                        height: `${trackHeight}px`,
                        transform: `translate3d(0, ${TOP_PAD}px, 0)`,
                        transition: prefersReduced ? 'none' : 'transform 220ms var(--pv2-ease-out)',
                    }}
                    className="absolute inset-x-0 top-0 pointer-events-none will-change-transform"
                >
                    {Array.from({ length: TOTAL_TICKS }, (_, i) => {
                        const isMajor = i % 5 === 0
                        const pctTop = (i / (TOTAL_TICKS - 1)) * 100
                        return (
                            <div
                                key={i}
                                style={{ top: `${pctTop}%` }}
                                className="absolute inset-x-0 h-0"
                            >
                                <span
                                    style={{
                                        width: isMajor ? '20px' : '10px',
                                        height: '1px',
                                        opacity: isMajor ? 0.8 : 0.38,
                                    }}
                                    className="absolute right-0 top-0 block bg-[var(--pv2-ink)]"
                                />
                                {isMajor && (
                                    <span
                                        style={{ right: '24px', fontSize: '9px', letterSpacing: '0.08em' }}
                                        className="absolute top-0 -translate-y-1/2 pv2-mono text-[var(--pv2-ink)] opacity-55"
                                    >
                                        {i}
                                    </span>
                                )}
                            </div>
                        )
                    })}
                </div>

                {/* Capa 3: Caja translúcida de viewport visible (aparece en hover / minimapa) */}
                <div
                    ref={viewportWindowRef}
                    aria-hidden="true"
                    style={{
                        height: `${viewportWindowHeight}px`,
                        transform: `translate3d(0, ${TOP_PAD}px, 0)`,
                        opacity: expanded ? 1 : 0,
                        transition: 'opacity 180ms var(--pv2-ease-out)',
                    }}
                    className="absolute inset-x-0 top-0 pointer-events-none"
                >
                    <div className="absolute inset-0 bg-[var(--pv2-ink)] opacity-10" />
                    <span className="absolute inset-x-0 top-0 block h-px bg-[var(--pv2-ink)] opacity-45" />
                    <span className="absolute inset-x-0 bottom-0 block h-px bg-[var(--pv2-ink)] opacity-45" />
                </div>

                {/* Línea de cursor horizontal al hacer hover */}
                <span
                    ref={cursorLineRef}
                    aria-hidden="true"
                    style={{
                        transform: 'translate3d(0, -100px, 0)',
                        opacity: expanded ? 0.55 : 0,
                        transition: 'opacity 150ms var(--pv2-ease-out)',
                    }}
                    className="absolute inset-x-0 top-0 block h-px bg-[var(--pv2-ink)] pointer-events-none"
                />

                {/* Capa 4: Línea indicadora activa en verde PRAGMA + odómetro 000 % */}
                <div
                    ref={indicatorRef}
                    aria-hidden="true"
                    style={{ transform: `translate3d(0, ${TOP_PAD}px, 0)` }}
                    className="absolute inset-x-0 top-0 h-0 pointer-events-none will-change-transform"
                >
                    <span
                        style={{ height: '1.5px' }}
                        className="absolute inset-x-0 top-0 block bg-[var(--pv2-accent)]"
                    />
                    <div
                        style={{ right: '4px', top: '5px', fontSize: '9.5px', letterSpacing: '0.08em' }}
                        className="absolute pv2-mono font-semibold text-[var(--pv2-accent)] flex items-center whitespace-nowrap leading-none"
                    >
                        <RollingDigit digit={Number(padded[0])} />
                        <RollingDigit digit={Number(padded[1])} />
                        <RollingDigit digit={Number(padded[2])} />
                        <span className="ml-0.5">%</span>
                    </div>
                </div>
            </div>

            {/* Overlay hermano: etiquetas de salto por sección alineadas a la izquierda de los 60px */}
            <div
                aria-label="Capítulos de la página"
                className="hidden lg:block pointer-events-none fixed inset-0 z-40 overflow-hidden"
            >
                {chapters.map((ch, idx) => {
                    const isActive = idx === activeIdx
                    const isPassed = idx < activeIdx
                    const upcomingOrder = idx - activeIdx

                    let targetY = TOP_PAD + (sectionRatios[idx] ?? 0) * usableHeight
                    if (!expanded) {
                        if (isPassed || isActive) {
                            targetY = TOP_PAD + idx * 24
                        } else {
                            const totalUpcoming = chapters.length - 1 - activeIdx
                            const fromBottom = totalUpcoming - upcomingOrder
                            targetY = vh - BOTTOM_PAD - fromBottom * 24 - 16
                        }
                    }

                    const scale = isActive ? 1 : 0.78

                    return (
                        <button
                            key={ch.id}
                            type="button"
                            onClick={() => scrollToChapter(ch.id)}
                            style={{
                                right: '68px',
                                top: '0px',
                                transform: `translate3d(0, ${targetY}px, 0) scale(${scale})`,
                                transformOrigin: 'right center',
                                transition: prefersReduced
                                    ? 'opacity 180ms var(--pv2-ease-out), color 180ms var(--pv2-ease-out)'
                                    : 'transform 260ms var(--pv2-ease-out), opacity 200ms var(--pv2-ease-out), color 200ms var(--pv2-ease-out)',
                                opacity: isActive ? 1 : expanded ? 0.85 : 0.42,
                            }}
                            className={`pointer-events-auto absolute text-right pv2-ruler-label-shadow text-sm font-semibold tracking-tight whitespace-nowrap cursor-pointer ${
                                isActive
                                    ? 'text-[var(--pv2-ink-strong)]'
                                    : 'text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] hover:opacity-100'
                            }`}
                        >
                            {ch.label}
                        </button>
                    )
                })}
            </div>
        </>
    )
}
