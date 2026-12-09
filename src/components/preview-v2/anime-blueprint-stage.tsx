'use client'

import { useEffect, useRef, useState } from 'react'
import { m, useReducedMotion } from 'framer-motion'
import { animate, createScope, createTimeline, stagger, svg, type Timeline } from 'animejs'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { smoothScrollToY } from './smooth-scroll'

interface BlueprintPhase {
    id: string
    tag: string
    title: string
    summary: string
    detail: string
}

const PHASES: BlueprintPhase[] = [
    {
        id: 'consolidacion',
        tag: 'Consolidación',
        title: 'Consolidá sin claves bancarias',
        summary: 'CEDEARs, bonos soberanos AL30 y GD30, acciones, cripto y liquidez en USD o ARS MEP valuados con precisión exacta.',
        detail: 'Carga manual o importación CSV de IOL, Balanz, PPI y Binance',
    },
    {
        id: 'tesis',
        tag: 'Tesis previa',
        title: 'Escribí por qué operás antes',
        summary: 'Cada operación exige registrar el motivo de entrada y las condiciones objetivas que invalidan tu hipótesis.',
        detail: 'Freno concreto contra compras por impulso y FOMO',
    },
    {
        id: 'riesgo',
        tag: 'Riesgo local',
        title: 'Medí el golpe antes de que pase',
        summary: 'Simulá caídas de acciones, paridad de bonos soberanos, cripto y saltos del dólar MEP sobre tus posiciones actuales.',
        detail: 'Sharpe, Alpha, Beta, Max Drawdown y estrés macro argentino',
    },
    {
        id: 'auditoria',
        tag: 'Auditoría',
        title: 'Contrastá método vs. suerte',
        summary: 'Auditá tesis cumplidas e invalidadas, detectá fugas mensuales y exportá reportes completos en PDF o CSV.',
        detail: 'Radar patrimonial en 6 ejes y control total sin custodia',
    },
]

/**
 * Blueprint arquitectónico dinámico impulsado por Anime.js (createTimeline + svg.createDrawable).
 * Funciona de forma fluida en escritorio Y en celular: el scroll despliega las 4 capas isométricas,
 * dibuja las líneas vectoriales, mueve el pulso de datos y responde al tacto en cualquier etapa.
 */
export function AnimeBlueprintStage() {
    const wrapperRef = useRef<HTMLDivElement>(null)
    const stageRef = useRef<HTMLDivElement>(null)
    const tlRef = useRef<Timeline | null>(null)
    const progressFillRef = useRef<HTMLDivElement>(null)
    const prefersReduced = Boolean(useReducedMotion())

    const [phaseIdx, setPhaseIdx] = useState(0)
    const [isCompact, setIsCompact] = useState(false)
    const phaseIdxRef = useRef(0)

    // Viewport listener para ajustar viewBox de precisión en pantallas chicas (<768px)
    useEffect(() => {
        const mq = window.matchMedia('(max-width: 767px)')
        const sync = () => setIsCompact(mq.matches)
        sync()
        mq.addEventListener('change', sync)
        return () => mq.removeEventListener('change', sync)
    }, [])

    useEffect(() => {
        phaseIdxRef.current = phaseIdx
    }, [phaseIdx])

    // Timeline determinista de Anime.js vinculada al scroll en desktop (>=1024px) y al estado táctil en celular
    useEffect(() => {
        const rootEl = stageRef.current
        if (!rootEl) return

        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        if (reduced) return

        const scope = createScope({ root: rootEl }).add(() => {
            const drawables = svg.createDrawable('.bp-draw-line')

            const tl = createTimeline({
                autoplay: false,
                defaults: { ease: 'outQuart' },
            })

            // Fase 1 (0 -> 900ms): Trazado vectorial del plano base
            tl.add(
                drawables,
                {
                    draw: ['0 0', '0 1'],
                    duration: 850,
                    delay: stagger(32),
                },
                0,
            )
            tl.add(
                '.bp-callout-1',
                {
                    opacity: [0.3, 1],
                    translateX: [-12, 0],
                    duration: 450,
                },
                180,
            )

            // Fase 2 (900 -> 1800ms): Despliegue vertical de las 4 capas isométricas (desktop + mobile)
            tl.add('.bp-layer-1', { translateY: [0, -78], duration: 850 }, 900)
            tl.add('.bp-layer-2', { translateY: [0, -26], duration: 850 }, 900)
            tl.add('.bp-layer-3', { translateY: [0, 26], duration: 850 }, 900)
            tl.add('.bp-layer-4', { translateY: [0, 78], duration: 850 }, 900)
            tl.add(
                '.bp-axis-spine',
                {
                    opacity: [0, 0.92],
                    scaleY: [0.22, 1],
                    duration: 750,
                },
                950,
            )
            tl.add(
                '.bp-pulse-dot',
                {
                    opacity: [0, 1, 1, 0],
                    translateY: [-76, 78],
                    duration: 2400,
                },
                1000,
            )
            tl.add(
                '.bp-callout-2',
                {
                    opacity: [0.25, 1],
                    translateX: [12, 0],
                    duration: 450,
                },
                1150,
            )

            // Fase 3 (1800 -> 2700ms): Onda de estrés sobre capa 3
            tl.add(
                '.bp-shock-wave',
                {
                    scale: [0.7, 1.12],
                    opacity: [0, 0.95],
                    duration: 800,
                },
                1800,
            )
            tl.add(
                '.bp-callout-3',
                {
                    opacity: [0.25, 1],
                    translateX: [-12, 0],
                    duration: 450,
                },
                1950,
            )

            // Fase 4 (2700 -> 3600ms): Retícula de auditoría y circuito de retorno
            tl.add(
                '.bp-seal-ring',
                {
                    rotate: [0, 135],
                    opacity: [0.35, 1],
                    duration: 850,
                },
                2700,
            )
            tl.add(
                '.bp-return-loop',
                {
                    opacity: [0.15, 0.9],
                    duration: 600,
                },
                2750,
            )
            tl.add(
                '.bp-callout-4',
                {
                    opacity: [0.25, 1],
                    translateX: [12, 0],
                    duration: 450,
                },
                2850,
            )

            tlRef.current = tl
            if (window.innerWidth < 1024) {
                tl.seek(Math.min(tl.duration, Math.max(1500, (phaseIdxRef.current + 1) * 900)))
            }
        })

        return () => {
            scope.revert()
            tlRef.current = null
        }
    }, [])

    // Scrub continuo solo en desktop (>= 1024px); en celular funciona sin trampa sticky
    useEffect(() => {
        let rafId = 0

        const update = () => {
            rafId = 0
            if (window.innerWidth < 1024) {
                if (progressFillRef.current) {
                    progressFillRef.current.style.transform = `scaleX(${(phaseIdxRef.current + 1) / PHASES.length})`
                }
                if (tlRef.current) {
                    const targetTime = Math.min(tlRef.current.duration, Math.max(1500, (phaseIdxRef.current + 1) * 900))
                    tlRef.current.seek(targetTime)
                }
                return
            }

            const wrap = wrapperRef.current
            if (!wrap) return

            const rect = wrap.getBoundingClientRect()
            const scrollable = Math.max(1, wrap.offsetHeight - window.innerHeight)
            const raw = -rect.top / scrollable
            const clamped = Math.max(0, Math.min(1, raw))

            const nextPhase = Math.min(3, Math.floor(clamped * 3.999))
            setPhaseIdx((prev) => (prev === nextPhase ? prev : nextPhase))

            if (progressFillRef.current) {
                progressFillRef.current.style.transform = `scaleX(${clamped})`
            }

            if (tlRef.current) {
                tlRef.current.seek(clamped * tlRef.current.duration)
            }
        }

        const onScroll = () => {
            if (rafId) return
            rafId = window.requestAnimationFrame(update)
        }

        update()
        window.addEventListener('scroll', onScroll, { passive: true })
        window.addEventListener('resize', onScroll, { passive: true })
        return () => {
            if (rafId) window.cancelAnimationFrame(rafId)
            window.removeEventListener('scroll', onScroll)
            window.removeEventListener('resize', onScroll)
        }
    }, [])

    useEffect(() => {
        if (window.innerWidth >= 1024) return
        if (progressFillRef.current) {
            progressFillRef.current.style.transform = `scaleX(${(phaseIdx + 1) / PHASES.length})`
        }
        if (tlRef.current) {
            const targetTime = Math.min(tlRef.current.duration, Math.max(1500, (phaseIdx + 1) * 900))
            tlRef.current.seek(targetTime)
        }
    }, [phaseIdx])

    const pulseLayer = (idx: number) => {
        const reduced =
            window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
            document.documentElement.dataset.perf === 'lite'
        if (reduced || !stageRef.current) return
        const target = stageRef.current.querySelector(`.bp-layer-${idx + 1}`)
        if (target) {
            animate(target, {
                scale: [1, 1.03, 1],
                duration: 280,
                ease: 'outQuad',
            })
        }
    }

    const scrubToPhase = (targetIdx: number) => {
        setPhaseIdx(targetIdx)
        pulseLayer(targetIdx)
        if (window.innerWidth < 1024) return
        const wrap = wrapperRef.current
        if (!wrap) return
        const wrapTop = wrap.getBoundingClientRect().top + window.scrollY
        const scrollable = Math.max(1, wrap.offsetHeight - window.innerHeight)
        const targetRatio = Math.min(0.96, targetIdx / 3.4 + 0.06)
        smoothScrollToY(wrapTop + targetRatio * scrollable, 700)
    }

    const active = PHASES[phaseIdx]

    return (
        <section
            id="sistema"
            ref={wrapperRef}
            className="relative h-auto lg:h-[250vh] border-y border-[var(--pv2-line)] bg-[var(--pv2-bg-sunken)]"
        >
            <div
                ref={stageRef}
                className="relative lg:sticky lg:top-16 h-auto lg:h-[calc(100svh-4rem)] flex flex-col justify-between pv2-blueprint-stage-bg overflow-hidden"
            >
                {/* Barra técnica superior */}
                <div className="border-b border-[var(--pv2-line)] bg-[var(--pv2-bg-panel)]/95 shrink-0">
                    <div className="max-w-[1160px] mx-auto px-4 sm:px-8 h-11 flex items-center justify-between gap-3">
                        <span className="text-xs font-medium text-[var(--pv2-muted)]">
                            <span className="sm:hidden">Arquitectura en cuatro capas</span>
                            <span className="hidden sm:inline">Arquitectura PRAGMA en cuatro capas</span>
                        </span>
                        <span className="text-xs font-medium text-[var(--pv2-accent)] shrink-0">
                            {active.tag}
                        </span>
                    </div>
                </div>

                {/* Escenario principal (diagrama arriba en móvil para impacto visual + narrativa debajo) */}
                <div className="flex-1 min-h-0 max-w-[1160px] w-full mx-auto px-4 sm:px-8 py-5 sm:py-6 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-center content-center">
                    {/* Diagrama Blueprint SVG con Anime.js */}
                    <div className="lg:col-span-7 lg:order-2 flex items-center justify-center min-h-0">
                        <div className="pv2-card-sculptural w-full max-w-[640px] p-2 sm:p-4 lg:p-5">
                            <svg
                                viewBox={isCompact ? '118 46 404 334' : '0 0 640 420'}
                                className="w-full max-h-[220px] sm:max-h-[290px] lg:max-h-[410px] h-auto select-none block mx-auto"
                                role="img"
                                aria-label="Plano técnico interactivo de las cuatro capas de gobernanza de PRAGMA"
                            >
                                <defs>
                                    <linearGradient id="pv2PlateIdle" x1="0" y1="0" x2="1" y2="1">
                                        <stop offset="0%" stopColor="#161d1a" />
                                        <stop offset="100%" stopColor="#0c100e" />
                                    </linearGradient>
                                    <linearGradient id="pv2PlateActive" x1="0" y1="0" x2="1" y2="1">
                                        <stop offset="0%" stopColor="rgba(34, 197, 94, 0.24)" />
                                        <stop offset="100%" stopColor="rgba(16, 185, 129, 0.08)" />
                                    </linearGradient>
                                    <linearGradient id="pv2PlateWarn" x1="0" y1="0" x2="1" y2="1">
                                        <stop offset="0%" stopColor="rgba(251, 191, 36, 0.2)" />
                                        <stop offset="100%" stopColor="rgba(251, 191, 36, 0.06)" />
                                    </linearGradient>
                                </defs>

                                {/* Marco técnico desktop */}
                                <g className="hidden md:inline">
                                    <rect
                                        x="14"
                                        y="14"
                                        width="612"
                                        height="392"
                                        rx="10"
                                        fill="none"
                                        stroke="rgba(255,255,255,0.12)"
                                        strokeWidth="1"
                                        className="bp-draw-line"
                                    />
                                    <line
                                        x1="14"
                                        y1="44"
                                        x2="626"
                                        y2="44"
                                        stroke="rgba(255,255,255,0.08)"
                                        strokeWidth="1"
                                        className="bp-draw-line"
                                    />
                                    {/* Marcas de registro en esquinas */}
                                    <path d="M 24 24 h 8 M 28 20 v 8" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
                                    <path d="M 608 24 h 8 M 612 20 v 8" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
                                    <text
                                        x="44"
                                        y="33"
                                        fill="#7e8882"
                                        fontSize="10.5"
                                        fontFamily="var(--pv2-font-mono)"
                                        letterSpacing="0.06em"
                                    >
                                        PRAGMA / PLANO PATRIMONIAL
                                    </text>
                                    <text
                                        x="596"
                                        y="33"
                                        textAnchor="end"
                                        fill="#34d399"
                                        fontSize="10.5"
                                        fontWeight="600"
                                        fontFamily="var(--pv2-font-mono)"
                                    >
                                        DECIMAL EXACTA
                                    </text>
                                </g>

                                {/* Eje vertical conector + pulso de datos iluminado */}
                                <line
                                    x1="320"
                                    y1="68"
                                    x2="320"
                                    y2="362"
                                    stroke="rgba(52, 211, 153, 0.35)"
                                    strokeWidth="1.25"
                                    strokeDasharray="4 4"
                                    style={{ transformOrigin: '320px 215px' }}
                                    className="bp-axis-spine"
                                />
                                <circle
                                    cx="320"
                                    cy="215"
                                    r="4.5"
                                    fill="#34d399"
                                    className="bp-pulse-dot"
                                />

                                {/* Circuito de retorno (Auditoría -> próxima decisión) */}
                                <path
                                    d="M 465 300 L 586 300 L 586 130 L 465 130"
                                    fill="none"
                                    stroke="rgba(52, 211, 153, 0.45)"
                                    strokeWidth="1.1"
                                    strokeDasharray="4 4"
                                    className="bp-return-loop hidden md:inline"
                                />

                                {/* CAPA 4: Auditoría, Radar & Exportación PDF */}
                                <g
                                    className="bp-layer-4"
                                    onClick={() => scrubToPhase(3)}
                                    style={{ cursor: 'pointer', transformOrigin: '320px 215px' }}
                                >
                                    <polygon
                                        points="320,170 460,215 320,260 180,215"
                                        fill={phaseIdx === 3 ? 'url(#pv2PlateActive)' : 'url(#pv2PlateIdle)'}
                                        stroke={phaseIdx === 3 ? '#34d399' : 'rgba(255,255,255,0.18)'}
                                        strokeWidth={phaseIdx === 3 ? '1.8' : '1'}
                                        className="bp-draw-line"
                                    />
                                    {/* Mini hexágono de Radar Patrimonial */}
                                    <polygon
                                        points="320,196 352,208 340,230 300,230 288,208"
                                        fill={phaseIdx === 3 ? 'rgba(52,211,153,0.16)' : 'none'}
                                        stroke={phaseIdx === 3 ? '#34d399' : '#9aa39d'}
                                        strokeWidth="1.2"
                                        className="bp-draw-line"
                                    />
                                    <g className="bp-callout-4 hidden md:inline">
                                        <line x1="460" y1="215" x2="508" y2="215" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
                                        <circle cx="460" cy="215" r="3" fill={phaseIdx === 3 ? '#34d399' : '#7e8882'} />
                                        <text x="516" y="211" fill="#f8faf8" fontSize="11.5" fontWeight="600" fontFamily="var(--pv2-font-sans)">
                                            Auditoría
                                        </text>
                                        <text x="516" y="226" fill="#9aa39d" fontSize="10.5" fontFamily="var(--pv2-font-sans)">
                                            Radar y PDF
                                        </text>
                                    </g>
                                </g>

                                {/* CAPA 3: Simulador de Estrés Macro */}
                                <g
                                    className="bp-layer-3"
                                    onClick={() => scrubToPhase(2)}
                                    style={{ cursor: 'pointer', transformOrigin: '320px 215px' }}
                                >
                                    <polygon
                                        points="320,170 460,215 320,260 180,215"
                                        fill={phaseIdx === 2 ? 'url(#pv2PlateWarn)' : 'url(#pv2PlateIdle)'}
                                        stroke={phaseIdx === 2 ? '#fbbf24' : 'rgba(255,255,255,0.18)'}
                                        strokeWidth={phaseIdx === 2 ? '1.8' : '1'}
                                        className="bp-draw-line"
                                    />
                                    <ellipse
                                        cx="320"
                                        cy="215"
                                        rx="56"
                                        ry="18"
                                        fill="none"
                                        stroke="#fbbf24"
                                        strokeWidth="1.2"
                                        strokeDasharray="3 3"
                                        style={{ transformOrigin: '320px 215px' }}
                                        className="bp-shock-wave"
                                    />
                                    <path
                                        d="M270 212 L302 208 L322 225 L350 218 L372 204"
                                        fill="none"
                                        stroke="#f87171"
                                        strokeWidth="1.6"
                                        className="bp-draw-line"
                                    />
                                    <g className="bp-callout-3 hidden md:inline">
                                        <line x1="180" y1="215" x2="132" y2="215" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
                                        <circle cx="180" cy="215" r="3" fill={phaseIdx === 2 ? '#fbbf24' : '#7e8882'} />
                                        <text x="124" y="211" textAnchor="end" fill="#f8faf8" fontSize="11.5" fontWeight="600" fontFamily="var(--pv2-font-sans)">
                                            Riesgo local
                                        </text>
                                        <text x="124" y="226" textAnchor="end" fill="#9aa39d" fontSize="10.5" fontFamily="var(--pv2-font-sans)">
                                            Shocks y MEP
                                        </text>
                                    </g>
                                </g>

                                {/* CAPA 2: Bitácora de Tesis */}
                                <g
                                    className="bp-layer-2"
                                    onClick={() => scrubToPhase(1)}
                                    style={{ cursor: 'pointer', transformOrigin: '320px 215px' }}
                                >
                                    <polygon
                                        points="320,170 460,215 320,260 180,215"
                                        fill={phaseIdx === 1 ? 'url(#pv2PlateActive)' : 'url(#pv2PlateIdle)'}
                                        stroke={phaseIdx === 1 ? '#34d399' : 'rgba(255,255,255,0.18)'}
                                        strokeWidth={phaseIdx === 1 ? '1.8' : '1'}
                                        className="bp-draw-line"
                                    />
                                    <line x1="278" y1="208" x2="362" y2="208" stroke="#e4e8e5" strokeWidth="1.4" className="bp-draw-line" />
                                    <line x1="268" y1="217" x2="372" y2="217" stroke="#9aa39d" strokeWidth="1" className="bp-draw-line" />
                                    <line x1="288" y1="226" x2="352" y2="226" stroke="#9aa39d" strokeWidth="1" className="bp-draw-line" />
                                    <g className="bp-callout-2 hidden md:inline">
                                        <line x1="460" y1="215" x2="508" y2="215" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
                                        <circle cx="460" cy="215" r="3" fill={phaseIdx === 1 ? '#34d399' : '#7e8882'} />
                                        <text x="516" y="211" fill="#f8faf8" fontSize="11.5" fontWeight="600" fontFamily="var(--pv2-font-sans)">
                                            Tesis previa
                                        </text>
                                        <text x="516" y="226" fill="#9aa39d" fontSize="10.5" fontFamily="var(--pv2-font-sans)">
                                            Motivo de entrada
                                        </text>
                                    </g>
                                </g>

                                {/* CAPA 1: Consolidación Multi-activo */}
                                <g
                                    className="bp-layer-1"
                                    onClick={() => scrubToPhase(0)}
                                    style={{ cursor: 'pointer', transformOrigin: '320px 215px' }}
                                >
                                    <polygon
                                        points="320,170 460,215 320,260 180,215"
                                        fill={phaseIdx === 0 ? 'url(#pv2PlateActive)' : 'url(#pv2PlateIdle)'}
                                        stroke={phaseIdx === 0 ? '#34d399' : 'rgba(255,255,255,0.26)'}
                                        strokeWidth={phaseIdx === 0 ? '1.8' : '1.1'}
                                        className="bp-draw-line"
                                    />
                                    {/* Emblema geométrico PRAGMA integrado */}
                                    <path d="M308 227 L324 202 L334 202 L318 227 Z" fill="#22c55e" />
                                    <rect x="304" y="202" width="7" height="7" fill="#f8faf8" />
                                    <g className="bp-callout-1 hidden md:inline">
                                        <line x1="180" y1="215" x2="132" y2="215" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
                                        <circle cx="180" cy="215" r="3" fill={phaseIdx === 0 ? '#34d399' : '#7e8882'} />
                                        <text x="124" y="211" textAnchor="end" fill="#f8faf8" fontSize="11.5" fontWeight="600" fontFamily="var(--pv2-font-sans)">
                                            Consolidación
                                        </text>
                                        <text x="124" y="226" textAnchor="end" fill="#9aa39d" fontSize="10.5" fontFamily="var(--pv2-font-sans)">
                                            CSV y carga manual
                                        </text>
                                    </g>
                                </g>

                                {/* Retícula giratoria CICLO (escritorio) */}
                                <g className="bp-seal-ring hidden md:inline" style={{ transformOrigin: '574px 92px' }}>
                                    <circle
                                        cx="574"
                                        cy="92"
                                        r="24"
                                        fill="none"
                                        stroke="rgba(255,255,255,0.2)"
                                        strokeWidth="1"
                                        strokeDasharray="3 3"
                                    />
                                    <line x1="574" y1="64" x2="574" y2="72" stroke="#34d399" strokeWidth="1.5" />
                                    <line x1="574" y1="112" x2="574" y2="120" stroke="#34d399" strokeWidth="1.5" />
                                </g>
                                <text
                                    x="574"
                                    y="95"
                                    textAnchor="middle"
                                    fill="#7e8882"
                                    fontSize="9"
                                    fontWeight="600"
                                    fontFamily="var(--pv2-font-mono)"
                                    className="hidden md:inline"
                                >
                                    CICLO
                                </text>
                            </svg>
                        </div>
                    </div>

                    {/* Narrativa y selector interactivo */}
                    <div className="lg:col-span-5 lg:order-1 space-y-3 sm:space-y-4">
                        <m.div
                            key={active.id}
                            initial={
                                prefersReduced
                                    ? { opacity: 0 }
                                    : { opacity: 0, transform: 'translate3d(0, 6px, 0)' }
                            }
                            animate={
                                prefersReduced
                                    ? { opacity: 1 }
                                    : { opacity: 1, transform: 'translate3d(0, 0, 0)' }
                            }
                            transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                            className="space-y-2.5 sm:space-y-3.5"
                        >
                            <p className="text-xs font-medium text-[var(--pv2-accent)]">
                                {active.tag}
                            </p>

                            <h2 className="pv2-editorial text-[clamp(1.65rem,3.6vw,3.1rem)] text-[var(--pv2-ink-strong)]">
                                {active.title}
                            </h2>

                            <p className="text-sm sm:text-base text-[var(--pv2-muted)] leading-relaxed max-w-md">
                                {active.summary}
                            </p>

                            <p className="pv2-mono text-[11px] sm:text-xs text-[var(--pv2-ink)] pt-0.5">
                                {active.detail}
                            </p>
                        </m.div>

                        {/* Selector táctil / click para saltar entre capas (clases estables sin recorte por layoutId) */}
                        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-2 pt-1">
                            {PHASES.map((p, idx) => {
                                const isCurrent = idx === phaseIdx
                                return (
                                    <button
                                        key={p.id}
                                        type="button"
                                        onClick={() => scrubToPhase(idx)}
                                        aria-pressed={isCurrent}
                                        className={`min-h-[44px] sm:min-h-[38px] px-3.5 py-2.5 sm:py-1.5 rounded-full text-xs border transition-[color,background-color,border-color,transform] duration-200 text-left sm:text-center truncate cursor-pointer active:scale-[0.98] ${
                                            isCurrent
                                                ? 'bg-[#f8faf8] text-[#080a09] border-[#f8faf8] font-semibold'
                                                : 'bg-[var(--pv2-bg-panel)] border-[var(--pv2-line-strong)] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] hover:border-white/35'
                                        }`}
                                    >
                                        {p.tag}
                                    </button>
                                )
                            })}
                        </div>
                    </div>
                </div>

                {/* Barra de progreso inferior visible en móvil y escritorio */}
                <div className="border-t border-[var(--pv2-line)] bg-[var(--pv2-bg-panel)]/90 backdrop-blur-md shrink-0">
                    <div className="max-w-[1160px] mx-auto px-4 sm:px-8 py-2.5 sm:py-3 flex items-center justify-between gap-3">
                        <span className="text-[11px] sm:text-xs text-[var(--pv2-muted)]">
                            <span className="lg:hidden">Tocá una capa para explorar</span>
                            <span className="hidden lg:inline">Deslizá para desplegar las 4 capas o tocá una capa</span>
                        </span>
                        <div className="flex items-center gap-2.5 shrink-0">
                            <div className="flex lg:hidden items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => scrubToPhase(Math.max(0, phaseIdx - 1))}
                                    disabled={phaseIdx === 0}
                                    aria-label="Capa anterior"
                                    className="w-10 h-10 rounded-full border border-[var(--pv2-line-strong)] bg-white/[0.04] text-[var(--pv2-ink-strong)] disabled:opacity-35 flex items-center justify-center cursor-pointer"
                                >
                                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => scrubToPhase(Math.min(PHASES.length - 1, phaseIdx + 1))}
                                    disabled={phaseIdx === PHASES.length - 1}
                                    aria-label="Capa siguiente"
                                    className="w-10 h-10 rounded-full border border-[var(--pv2-line-strong)] bg-white/[0.04] text-[var(--pv2-ink-strong)] disabled:opacity-35 flex items-center justify-center cursor-pointer"
                                >
                                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                                </button>
                            </div>
                            <div className="w-20 sm:w-44 lg:w-64 h-1.5 rounded-full bg-white/10 overflow-hidden shrink-0">
                                <div
                                    ref={progressFillRef}
                                    style={{ transform: 'scaleX(0.25)', transformOrigin: '0% 50%' }}
                                    className="h-full w-full bg-[var(--pv2-accent)] will-change-transform transition-transform duration-200 lg:transition-none"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
