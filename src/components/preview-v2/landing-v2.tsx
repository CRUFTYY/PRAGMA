'use client'

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import Image from 'next/image'
import Decimal from 'decimal.js'
import NumberFlow from '@number-flow/react'
import { AnimatePresence, m, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { Check, Eye, EyeOff, Lock, Plus } from 'lucide-react'
import {
    Area,
    CartesianGrid,
    ComposedChart,
    Line,
    ReferenceLine,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts'
import { AssetLogo } from '@/components/ui/asset-logo'
import { MOCK_BOND_PRICES } from '@/app/dashmock/_mock-views'
import { calculateParity, estimateTIR } from '@/lib/bonds'
import { ARGENTINE_SOVEREIGN_BONDS } from '@/lib/bonds_data'
import { calculateCompoundInterest } from '@/lib/simulation-engine'
import { transitions } from '@/lib/motion'
import { AnimeBlueprintStage } from './anime-blueprint-stage'
import { ArtcraftRulerRail, type RulerChapter } from './artcraft-ruler-rail'
import { CinematicArtCurtain } from './cinematic-art-curtain'
import { PreviewLink } from './page-transition'
import { PragmaMetallicCard } from './pragma-metallic-card'
import { PushDownDrawer } from './push-down-drawer'
import { smoothScrollToId } from './smooth-scroll'
import { SpotlightCard } from './spotlight-card'
import { useLiveDolarRates } from '@/hooks/use-live-dolar-rates'
import type { LiveLandingMarketData } from '@/lib/live-landing-market'
import {
    DEMO_BACKTEST_1Y,
    DEMO_DOLAR_RATES,
    DEMO_LEAKS,
    DEMO_MEP_RATE,
    DEMO_POSITIONS,
    DEMO_RADAR_DATA,
    DEMO_THESES,
    computeDemoPortfolio,
    formatSignedPct,
} from './demo-data'

interface LandingV2Props {
    pricing: {
        priceMonthlyUsd: number
        priceQuarterlyUsd: number
        quarterlyDiscountPct: number
    }
    liveMarket?: LiveLandingMarketData
    footer?: ReactNode
}

type HeroRange = '1M' | '3M' | '1A'

const CHAPTERS: RulerChapter[] = [
    { id: 'inicio', label: 'Inicio' },
    { id: 'sistema', label: 'Blueprint' },
    { id: 'plataforma', label: 'Plataforma' },
    { id: 'gobernanza', label: 'Tesis & Shock' },
    { id: 'herramientas', label: 'Privacidad' },
    { id: 'planes', label: 'Planes' },
]

const TICKER_ITEMS = [
    { label: 'DÓLAR MEP', value: '$1.185', tone: 'neutral' as const },
    { label: 'DÓLAR CCL', value: '$1.212', tone: 'neutral' as const },
    { label: 'DÓLAR BLUE', value: '$1.230', tone: 'neutral' as const },
    { label: 'AL30D', value: 'US$ 58,40', tone: 'pos' as const },
    { label: 'GD30D', value: 'US$ 60,10', tone: 'pos' as const },
    { label: 'SPY (CEDEAR)', value: 'US$ 560', tone: 'pos' as const },
    { label: 'BTC / USD', value: 'US$ 95.000', tone: 'pos' as const },
    { label: 'NVDA (CEDEAR)', value: 'US$ 135', tone: 'neg' as const },
]

const PUBLIC_CALCULATORS = [
    {
        slug: 'calculadora-riesgo-portafolio',
        tag: 'RIESGO SISTÉMICO',
        title: 'Calculadora de Riesgo de Portafolio',
        description: 'Medí volatilidad histórica y Maximum Drawdown potencial sobre tus pesos y dólares antes de un shock.',
    },
    {
        slug: 'calculadora-arbitraje-cedears',
        tag: 'ARBITRAJE LOCAL',
        title: 'Calculadora de Arbitraje CEDEARs',
        description: 'Compará el precio en pesos de cada CEDEAR contra su subyacente en NYSE y el CCL para detectar primas o descuentos.',
    },
    {
        slug: 'calculadora-tipo-cambio-implicito',
        tag: 'DÓLAR IMPLÍCITO',
        title: 'Tipo de Cambio Implícito',
        description: 'Calculá el dólar CCL implícito en bonos, CEDEARs o cripto y contrastalo contra MEP, Oficial y Blue.',
    },
    {
        slug: 'calculadora-rebalanceo-portafolio',
        tag: 'ALLOCACIÓN',
        title: 'Rebalanceo de Portafolio',
        description: 'Ingresá tu cartera actual y porcentajes objetivo para saber exactamente cuánto comprar o recortar.',
    },
] as const

const FAQS = [
    {
        q: '¿Cómo cargo mis operaciones si no conecto el broker?',
        a: 'Podés registrar cada compra o venta a mano en segundos o importar el CSV que descargás de IOL, Balanz, PPI o Binance. PRAGMA nunca pide contraseñas, tokens ni acceso a tu comitente.',
    },
    {
        q: '¿En qué moneda se cobra el plan PRO?',
        a: 'La referencia está expresada en USD, pero el pago se procesa en pesos argentinos (ARS) a través de Mercado Pago al tipo de cambio cripto del momento. No necesitás tarjeta internacional ni pagás percepciones.',
    },
    {
        q: '¿Cómo cancelo la suscripción si dejo de usarla?',
        a: 'Desde Configuración, en la sección Suscripción, seleccionás Cancelar renovación automática. Mantenés el acceso PRO hasta que termine el período abonado, sin trámites por mail ni llamadas.',
    },
    {
        q: '¿Qué pasa si quiero llevarme mis datos o borrar mi cuenta?',
        a: 'Podés exportar todo tu historial y bitácora de tesis en CSV o PDF cuando quieras, y eliminar tu cuenta y tus registros de forma permanente en un clic.',
    },
    {
        q: '¿Qué incluye el plan Gratis?',
        a: 'Hasta 3 portafolios con CEDEARs, bonos soberanos argentinos, acciones, cripto y liquidez en USD/ARS, además de bitácora de tesis obligatoria, delay de 60s y exportación CSV.',
    },
] as const

const PRIVACY_PILLARS = [
    {
        title: 'Carga manual o CSV de brokers AR',
        body: 'Importá operaciones desde IOL, Balanz, PPI o Binance sin otorgar acceso en vivo a ninguna cuenta.',
    },
    {
        title: 'Cero claves bancarias ni permisos',
        body: 'No guardamos credenciales, tokens de lectura ni claves de comitente. PRAGMA jamás puede mover ni tocar tus fondos.',
    },
    {
        title: 'Aislamiento por usuario y exportación',
        body: 'Reglas RLS por cuenta en PostgreSQL, Modo Privacidad para ocultar montos en pantalla y borrado permanente en 1 clic.',
    },
] as const

function buildRealisticSeries(range: HeroRange, finalVal: number) {
    const count = range === '1M' ? 16 : range === '3M' ? 20 : 24
    const startFactor = range === '1M' ? 0.985 : range === '3M' ? 0.965 : 0.922
    const spyEndFactor = range === '1M' ? 0.994 : range === '3M' ? 0.982 : 0.978
    const startVal = finalVal * startFactor
    const spyEnd = finalVal * spyEndFactor

    return Array.from({ length: count }, (_, i) => {
        const t = i / (count - 1)
        const wave = Math.sin(i * 0.85) * 0.008 + Math.cos(i * 1.4) * 0.005
        const portfolio = Math.round(
            startVal + (finalVal - startVal) * t + finalVal * wave * (1 - t * 0.5),
        )
        const spy = Math.round(
            startVal + (spyEnd - startVal) * t + finalVal * Math.sin(i * 0.6) * 0.004,
        )
        return {
            label: i === count - 1 ? 'Hoy' : range === '1M' ? `D${i + 1}` : range === '3M' ? `S${i + 1}` : `M${i + 1}`,
            portfolio: i === count - 1 ? finalVal : portfolio,
            spy,
        }
    })
}

const REVEAL_EASE = [0.23, 1, 0.32, 1] as const

const HERO_CLASS_META = [
    { cls: 'CEDEAR' as const, label: 'CEDEARs', color: '#e4e8e5' },
    { cls: 'BOND' as const, label: 'Bonos AR', color: '#d6be92' },
    { cls: 'CRYPTO' as const, label: 'Cripto', color: '#739e86' },
    { cls: 'FIAT' as const, label: 'Liquidez', color: '#5d6662' },
]

function buildHeroSparkline(symbol: string, positive: boolean): string {
    const seed = symbol.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
    return Array.from({ length: 6 }, (_, i) => {
        const t = i / 5
        const drift = positive ? 11 - t * 7 : 4 + t * 7
        const wave = Math.sin(seed * 0.45 + i * 1.5) * 1.9
        const y = Math.max(2, Math.min(13, drift + wave))
        return `${(i * 7.6).toFixed(1)},${y.toFixed(1)}`
    }).join(' ')
}

interface ScenarioRangeBarProps {
    label: string
    ariaLabel: string
    value: number
    min: number
    max: number
    step: number
    tone: 'negative' | 'warning'
    extraSuffix?: ReactNode
    onChange: (nextVal: number) => void
}

function ScenarioRangeBar({
    label,
    ariaLabel,
    value,
    min,
    max,
    step,
    tone,
    extraSuffix,
    onChange,
}: ScenarioRangeBarProps) {
    const [isDragging, setIsDragging] = useState(false)
    const pct = Math.max(0, Math.min(100, ((value - min) / Math.max(1, max - min)) * 100))
    const fillColor =
        tone === 'warning'
            ? 'bg-amber-400'
            : value < 0
              ? 'bg-red-400'
              : 'bg-[var(--pv2-accent)]'
    const ringColor =
        tone === 'warning'
            ? 'border-amber-400'
            : value < 0
              ? 'border-red-400'
              : 'border-[var(--pv2-accent)]'
    const textColor =
        tone === 'warning'
            ? 'text-[var(--pv2-warning)]'
            : value < 0
              ? 'text-[var(--pv2-negative)]'
              : 'text-[var(--pv2-ink-strong)]'
    const trackEaseClass = isDragging
        ? 'transition-[background-color,border-color] duration-75 ease-[var(--pv2-ease-out)]'
        : 'transition-[transform,background-color,border-color] duration-200 ease-[var(--pv2-ease-out)]'

    return (
        <div className="group/slider space-y-2">
            <div className="flex justify-between items-baseline gap-2 text-xs">
                <span className="text-[var(--pv2-ink)] font-medium">{label}</span>
                <span className={`pv2-mono font-semibold flex items-center gap-1 transition-colors duration-200 ${textColor}`}>
                    <NumberFlow
                        value={value}
                        format={{ signDisplay: 'exceptZero' }}
                        suffix="%"
                    />
                    {extraSuffix}
                </span>
            </div>
            <div className="relative h-11 sm:h-6 flex items-center">
                <div className="w-full h-2 sm:h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                        style={{ transform: `scaleX(${pct / 100})` }}
                        className={`w-full h-full origin-left rounded-full ${trackEaseClass} ${fillColor}`}
                    />
                </div>
                <div
                    aria-hidden="true"
                    style={{ transform: `translate3d(${pct}%, 0, 0)` }}
                    className={`pointer-events-none absolute inset-0 flex items-center ${isDragging ? '' : 'transition-transform duration-200 ease-[var(--pv2-ease-out)]'}`}
                >
                    <span
                        className={`-translate-x-1/2 w-6 h-6 sm:w-[18px] sm:h-[18px] rounded-full bg-[#f8faf8] border-[2.5px] shadow-md transition-[transform,border-color] duration-150 ease-[var(--pv2-ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover/slider:scale-110 group-focus-within/slider:scale-125 ${ringColor}`}
                    />
                </div>
                <input
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={value}
                    onPointerDown={() => setIsDragging(true)}
                    onPointerUp={() => setIsDragging(false)}
                    onPointerCancel={() => setIsDragging(false)}
                    onBlur={() => setIsDragging(false)}
                    onChange={(e) => onChange(Number(e.target.value))}
                    aria-label={ariaLabel}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer touch-pan-y"
                />
            </div>
        </div>
    )
}

export default function LandingV2({ pricing, liveMarket, footer }: LandingV2Props) {
    const pageRef = useRef<HTMLDivElement>(null)
    const heroSectionRef = useRef<HTMLElement>(null)
    const horizonCtaRef = useRef<HTMLDivElement>(null)
    const topProgressRef = useRef<HTMLDivElement>(null)
    const splitDriftLeftRef = useRef<HTMLDivElement>(null)
    const splitDriftRightRef = useRef<HTMLDivElement>(null)
    const headerRef = useRef<HTMLElement>(null)
    const menuButtonRef = useRef<HTMLButtonElement>(null)
    const drawerPanelRef = useRef<HTMLDivElement>(null)
    const closeTimerRef = useRef<number | null>(null)

    const shouldReduceMotion = useReducedMotion()

    const [heroUnit, setHeroUnit] = useState<'USD' | 'ARS'>('USD')
    const [heroRange, setHeroRange] = useState<HeroRange>('1A')
    const [heroStressOn, setHeroStressOn] = useState(false)
    const [selectedThesisIdx, setSelectedThesisIdx] = useState(0)
    const [privacyDemoHidden, setPrivacyDemoHidden] = useState(false)

    const [shockCedears, setShockCedears] = useState(-20)
    const [shockBonds, setShockBonds] = useState(-15)
    const [shockCrypto, setShockCrypto] = useState(-35)
    const [shockMepDeval, setShockMepDeval] = useState(25)

    const [isQuarterly, setIsQuarterly] = useState(true)
    const [openFaq, setOpenFaq] = useState<number | null>(null)
    const [menuOpen, setMenuOpen] = useState(false)
    const [drawerRendered, setDrawerRendered] = useState(false)
    const [drawerExpanded, setDrawerExpanded] = useState(false)
    const [drawerTopOffset, setDrawerTopOffset] = useState(100)
    const [drawerHeight, setDrawerHeight] = useState(0)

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

    const handleDrawerNavigateSection = useCallback(
        (sectionId: string) => {
            closeMenu({ restoreFocus: false })
            smoothScrollToId(sectionId)
        },
        [closeMenu],
    )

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

    // Scroll choreography: Parallax hero backdrop + 3D portfolio card un-tilt
    const { scrollYProgress: heroScrollProgress } = useScroll({
        target: heroSectionRef,
        offset: ['start start', 'end start'],
    })
    const heroBackdropY = useTransform(heroScrollProgress, [0, 1], ['0%', '14%'])
    const heroStageRotateX = useTransform(heroScrollProgress, [0, 0.38], [8, 0])
    const heroStageScale = useTransform(heroScrollProgress, [0, 0.38], [0.968, 1])

    // Scroll choreography: Subtle scale-in on closing emerald landscape banner
    const { scrollYProgress: horizonProgress } = useScroll({
        target: horizonCtaRef,
        offset: ['start end', 'end start'],
    })
    const horizonScale = useTransform(horizonProgress, [0, 1], [1.08, 1])

    const basePortfolio = useMemo(
        () =>
            computeDemoPortfolio(DEMO_POSITIONS, {
                cedearsPct: 0,
                bondsPct: 0,
                cryptoPct: 0,
                mepDevalPct: 0,
            }),
        [],
    )

    const stressedPortfolio = useMemo(
        () =>
            computeDemoPortfolio(DEMO_POSITIONS, {
                cedearsPct: shockCedears,
                bondsPct: shockBonds,
                cryptoPct: shockCrypto,
                mepDevalPct: shockMepDeval,
            }),
        [shockCedears, shockBonds, shockCrypto, shockMepDeval],
    )

    const { rates: syncedDolarRates, isLive: hasSyncedDolarRates } = useLiveDolarRates(
        liveMarket?.dolarRates,
        liveMarket?.isLive ?? false,
    )
    const liveDolarRates = syncedDolarRates ?? liveMarket?.dolarRates ?? DEMO_DOLAR_RATES
    const liveMepRate =
        syncedDolarRates?.find((r) => r.name === 'MEP')?.sell ??
        liveMarket?.mepRate ??
        DEMO_MEP_RATE
    const liveCclRate =
        syncedDolarRates?.find((r) => r.name === 'CCL')?.sell ??
        liveMarket?.cclRate ??
        1212
    const liveBlueRate =
        syncedDolarRates?.find((r) => r.name === 'Blue')?.sell ??
        liveMarket?.blueRate ??
        1230
    const liveCriptoRate =
        syncedDolarRates?.find((r) => r.name === 'Cripto')?.sell ??
        liveMarket?.criptoRate ??
        liveMepRate

    const tickerItems = useMemo(() => {
        if (!liveMarket && !syncedDolarRates) return TICKER_ITEMS
        return [
            { label: 'DÓLAR MEP', value: `$${liveMepRate.toLocaleString('es-AR')}`, tone: 'neutral' as const },
            { label: 'DÓLAR CCL', value: `$${liveCclRate.toLocaleString('es-AR')}`, tone: 'neutral' as const },
            { label: 'DÓLAR BLUE', value: `$${liveBlueRate.toLocaleString('es-AR')}`, tone: 'neutral' as const },
            { label: 'AL30D', value: `US$ ${(liveMarket?.quotes.al30d ?? 58.4).toFixed(2).replace('.', ',')}`, tone: 'pos' as const },
            { label: 'GD30D', value: `US$ ${(liveMarket?.quotes.gd30d ?? 60.1).toFixed(2).replace('.', ',')}`, tone: 'pos' as const },
            { label: 'SPY (CEDEAR)', value: `US$ ${(liveMarket?.quotes.spy ?? 560).toLocaleString('es-AR')}`, tone: 'pos' as const },
            { label: 'BTC / USD', value: `US$ ${(liveMarket?.quotes.btc ?? 95000).toLocaleString('es-AR')}`, tone: 'pos' as const },
            { label: 'NVDA (CEDEAR)', value: `US$ ${(liveMarket?.quotes.nvda ?? 135).toLocaleString('es-AR')}`, tone: 'neutral' as const },
        ]
    }, [liveMarket, syncedDolarRates, liveMepRate, liveCclRate, liveBlueRate])

    const stressDelta = useMemo(() => {
        const diff = new Decimal(stressedPortfolio.netWorthUsd).minus(basePortfolio.netWorthUsd)
        const pct = basePortfolio.netWorthUsd > 0
            ? diff.div(basePortfolio.netWorthUsd).times(100).toDecimalPlaces(1).toNumber()
            : 0
        const mepMult = new Decimal(1).plus(new Decimal(shockMepDeval).div(100))
        const effectiveMep = new Decimal(liveMepRate).times(mepMult)
        const projectedArs = new Decimal(stressedPortfolio.netWorthUsd)
            .times(effectiveMep)
            .toDecimalPlaces(0)
            .toNumber()
        return {
            deltaUsd: diff.toDecimalPlaces(0).toNumber(),
            deltaPct: pct,
            projectedArs,
        }
    }, [basePortfolio.netWorthUsd, stressedPortfolio.netWorthUsd, shockMepDeval, liveMepRate])

    const heroStressedPortfolio = useMemo(
        () =>
            computeDemoPortfolio(DEMO_POSITIONS, {
                cedearsPct: -25,
                bondsPct: -20,
                cryptoPct: -40,
                mepDevalPct: 30,
            }),
        [],
    )

    const activeHeroPortfolio = heroStressOn ? heroStressedPortfolio : basePortfolio
    const activeHeroMepRate = heroStressOn
        ? new Decimal(liveMepRate).times(1.3).toDecimalPlaces(0).toNumber()
        : liveMepRate

    const heroAmount = useMemo(
        () =>
            heroUnit === 'USD'
                ? activeHeroPortfolio.netWorthUsd
                : new Decimal(activeHeroPortfolio.netWorthUsd).times(activeHeroMepRate).toDecimalPlaces(0).toNumber(),
        [activeHeroPortfolio.netWorthUsd, activeHeroMepRate, heroUnit],
    )

    const heroSeries = useMemo(() => buildRealisticSeries(heroRange, heroAmount), [heroRange, heroAmount])

    const heroClassMix = useMemo(
        () =>
            HERO_CLASS_META.map((item) => {
                const total = activeHeroPortfolio.rows
                    .filter((r) => r.assetClass === item.cls)
                    .reduce((acc, r) => acc.plus(r.valueUsd), new Decimal(0))
                const pct =
                    activeHeroPortfolio.netWorthUsd > 0
                        ? total.div(activeHeroPortfolio.netWorthUsd).times(100).toDecimalPlaces(0).toNumber()
                        : 0
                return { ...item, pct }
            }),
        [activeHeroPortfolio.rows, activeHeroPortfolio.netWorthUsd],
    )

    const landingHealthScore = useMemo(() => {
        const sum = DEMO_RADAR_DATA.reduce((acc, d) => acc + d.A, 0)
        return Math.round((sum / DEMO_RADAR_DATA.length) * 10) / 10
    }, [])

    const landingUsdSharePct = useMemo(() => {
        const usdTotal = basePortfolio.rows
            .filter((r) => !r.isArsDenominated)
            .reduce((acc, r) => acc.plus(r.valueUsd), new Decimal(0))
        if (basePortfolio.netWorthUsd <= 0) return 0
        return usdTotal.div(basePortfolio.netWorthUsd).times(100).toDecimalPlaces(1).toNumber()
    }, [basePortfolio.rows, basePortfolio.netWorthUsd])

    const bondRows = useMemo(
        () =>
            ARGENTINE_SOVEREIGN_BONDS.map((bond) => {
                const livePrice =
                    bond.symbol === 'AL30'
                        ? liveMarket?.quotes.al30d
                        : bond.symbol === 'GD30'
                          ? liveMarket?.quotes.gd30d
                          : undefined
                const price = livePrice ?? MOCK_BOND_PRICES[bond.symbol] ?? 58.0
                return {
                    symbol: bond.symbol,
                    law: bond.law === 'NY' ? 'Ley NY' : 'Ley AR',
                    price,
                    parity: calculateParity(price, bond.residualValue),
                    tir: estimateTIR(price, bond),
                }
            }),
        [liveMarket],
    )

    const leakProjection10Y = useMemo(() => {
        const monthlyTotal = DEMO_LEAKS.reduce(
            (acc, l) => acc.plus(l.monthlyUsd),
            new Decimal(0),
        ).toNumber()
        const points = calculateCompoundInterest(0, monthlyTotal, 8, 10)
        const last = points[points.length - 1]
        return {
            monthlyTotal,
            total10YUsd: last ? Math.round(last.total) : 25400,
        }
    }, [])

    const backtestSpark = useMemo(() => {
        const minVal = -4
        const maxVal = 12
        const toCoord = (idx: number, val: number) => {
            const x = (idx / (DEMO_BACKTEST_1Y.length - 1)) * 260 + 10
            const y = 92 - ((val - minVal) / (maxVal - minVal)) * 78
            return `${x.toFixed(1)},${y.toFixed(1)}`
        }
        const portPoints = DEMO_BACKTEST_1Y.map((d, i) => toCoord(i, d.portfolio)).join(' L ')
        const spyPoints = DEMO_BACKTEST_1Y.map((d, i) => toCoord(i, d.spy)).join(' L ')
        return {
            portfolioPath: `M ${portPoints}`,
            spyPath: `M ${spyPoints}`,
        }
    }, [])

    const proDisplayedPrice = isQuarterly
        ? Number(new Decimal(pricing.priceQuarterlyUsd).div(3).toDecimalPlaces(2).toNumber())
        : pricing.priceMonthlyUsd

    const proArsEstimate = useMemo(() => {
        const totalUsd = isQuarterly ? pricing.priceQuarterlyUsd : pricing.priceMonthlyUsd
        return new Decimal(totalUsd).times(liveCriptoRate).toDecimalPlaces(0).toNumber()
    }, [isQuarterly, pricing.priceMonthlyUsd, pricing.priceQuarterlyUsd, liveCriptoRate])

    const applyScenarioPreset = (target: { s: number; b: number; c: number; m: number }) => {
        setShockCedears(target.s)
        setShockBonds(target.b)
        setShockCrypto(target.c)
        setShockMepDeval(target.m)
    }

    // Barra superior de progreso (CSS Scroll-Driven nativo con respaldo JS) y contra-desplazamiento en escritorio
    useEffect(() => {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        if (reduced) return
        const isLite = document.documentElement.dataset.perf === 'lite'
        const supportsScrollTimeline =
            typeof CSS !== 'undefined' &&
            typeof CSS.supports === 'function' &&
            CSS.supports('animation-timeline', 'scroll()')
        const supportsViewTimeline =
            typeof CSS !== 'undefined' &&
            typeof CSS.supports === 'function' &&
            CSS.supports('animation-timeline', 'view()')

        if (!isLite && supportsScrollTimeline && topProgressRef.current) {
            topProgressRef.current.style.transform = ''
        }
        if (!isLite && supportsViewTimeline) {
            if (splitDriftLeftRef.current) splitDriftLeftRef.current.style.transform = ''
            if (splitDriftRightRef.current) splitDriftRightRef.current.style.transform = ''
        }

        let rafId = 0
        const updateScrollEffects = () => {
            rafId = 0
            if (topProgressRef.current && (isLite || !supportsScrollTimeline)) {
                const y = window.scrollY || 0
                const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
                const progress = Math.max(0, Math.min(1, y / maxScroll))
                topProgressRef.current.style.transform = `scaleX(${progress})`
            }

            if (!isLite && !supportsViewTimeline && window.innerWidth >= 1024) {
                if (splitDriftLeftRef.current) {
                    const r = splitDriftLeftRef.current.getBoundingClientRect()
                    const shift = Math.max(-16, Math.min(16, (r.top - window.innerHeight * 0.48) * 0.04))
                    splitDriftLeftRef.current.style.transform = `translate3d(0, ${shift}px, 0)`
                }
                if (splitDriftRightRef.current) {
                    const r = splitDriftRightRef.current.getBoundingClientRect()
                    const shift = Math.max(-16, Math.min(16, -(r.top - window.innerHeight * 0.48) * 0.04))
                    splitDriftRightRef.current.style.transform = `translate3d(0, ${shift}px, 0)`
                }
            }
        }

        const onScroll = () => {
            if (rafId) return
            rafId = window.requestAnimationFrame(updateScrollEffects)
        }

        updateScrollEffects()
        window.addEventListener('scroll', onScroll, { passive: true })
        return () => {
            if (rafId) window.cancelAnimationFrame(rafId)
            window.removeEventListener('scroll', onScroll)
        }
    }, [])

    const currentThesis = DEMO_THESES[selectedThesisIdx]
    const heroHighlights = useMemo(
        () => activeHeroPortfolio.rows.filter((r) => ['SPY', 'AL30', 'BTC', 'NVDA'].includes(r.symbol)),
        [activeHeroPortfolio.rows],
    )

    return (
        <div id="pv2-main-scroll" ref={pageRef} className="pv2-has-ruler min-h-screen bg-[var(--pv2-bg)] text-[var(--pv2-ink)] lg:pr-[60px]">
            <ArtcraftRulerRail chapters={CHAPTERS} />

            {/* Banda superior de referencias del mercado argentino */}
            <div className="pv2-ticker-wrap relative z-30 h-9 bg-[var(--pv2-bg-sunken)] border-b border-[var(--pv2-line)] overflow-hidden flex items-center">
                <div className="hidden sm:flex items-center px-4 h-full border-r border-[var(--pv2-line)] bg-[var(--pv2-bg-sunken)] z-10 shrink-0">
                    <span className="text-[11px] font-medium text-[var(--pv2-muted)]">Mercado AR</span>
                </div>
                <div className="flex-1 overflow-hidden">
                    <div className="pv2-ticker-track items-center gap-8 px-6">
                        {[...tickerItems, ...tickerItems].map((item, idx) => (
                            <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-2 whitespace-nowrap">
                                <span className="text-[11px] font-medium text-[var(--pv2-faint)]">{item.label}</span>
                                <span
                                    className={`pv2-mono text-xs font-medium ${
                                        item.tone === 'pos'
                                            ? 'text-[var(--pv2-positive)]'
                                            : item.tone === 'neg'
                                              ? 'text-[var(--pv2-negative)]'
                                              : 'text-[var(--pv2-ink-strong)]'
                                    }`}
                                >
                                    {item.value}
                                </span>
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            {/* Header flotante de cristal ahumado */}
            <header ref={headerRef} className="sticky top-0 z-40 h-16 bg-[#080a09]/88 backdrop-blur-xl backdrop-saturate-150 border-b border-[var(--pv2-line)] relative">
                <div
                    ref={topProgressRef}
                    style={{ transform: 'scaleX(0)', transformOrigin: '0% 50%' }}
                    className="pv2-sd-progress absolute bottom-0 left-0 right-0 h-[1.5px] bg-[var(--pv2-accent)] will-change-transform pointer-events-none"
                />
                <div className="max-w-[1160px] mx-auto h-full px-3.5 sm:px-8 flex items-center justify-between gap-2 sm:gap-4">
                    <PreviewLink href="/" className="flex items-center gap-2 sm:gap-2.5 shrink-0 group">
                        <Image
                            src="/logo.svg"
                            alt=""
                            width={24}
                            height={24}
                            className="w-6 h-6 rounded-md shrink-0 transition-transform duration-150 ease-[var(--pv2-ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-105"
                        />
                        <span className="text-sm font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
                            PRAGMA<span className="hidden sm:inline text-[var(--pv2-muted)] font-normal">.investments</span>
                        </span>
                    </PreviewLink>

                    <nav
                        aria-label="Secciones principales"
                        className="hidden lg:flex items-center gap-1.5"
                    >
                        {[
                            { id: 'sistema', label: 'Blueprint' },
                            { id: 'plataforma', label: 'Plataforma' },
                            { id: 'gobernanza', label: 'Tesis & Shock' },
                            { id: 'herramientas', label: 'Calculadoras' },
                            { id: 'planes', label: 'Planes' },
                        ].map((link) => (
                            <a
                                key={link.id}
                                href={`#${link.id}`}
                                onClick={(e) => {
                                    e.preventDefault()
                                    smoothScrollToId(link.id)
                                }}
                                className="pv2-nav-pill text-xs font-medium px-3 lg:px-3.5 py-1.5 rounded-full whitespace-nowrap text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] cursor-pointer"
                            >
                                {link.label}
                            </a>
                        ))}
                    </nav>

                    <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
                        <PreviewLink
                            href="/dashmock"
                            className="text-xs font-medium hidden sm:inline-flex items-center px-3.5 py-2 rounded-full whitespace-nowrap text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] hover:bg-white/[0.06] transition-[color,background-color,transform] duration-200 active:scale-[0.97]"
                        >
                            Demo
                        </PreviewLink>
                        <PreviewLink
                            href="/auth"
                            className="pv2-btn-white text-xs font-semibold inline-flex items-center justify-center min-h-[40px] sm:min-h-0 px-3.5 sm:px-4 py-2 rounded-full whitespace-nowrap"
                        >
                            Crear cuenta
                        </PreviewLink>
                        <button
                            ref={menuButtonRef}
                            type="button"
                            onClick={toggleMenu}
                            aria-expanded={menuOpen}
                            aria-controls="pv2-push-drawer"
                            aria-label={menuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
                            className={`min-h-[40px] sm:min-h-0 px-3.5 py-2 rounded-full border text-xs font-medium inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-[background-color,border-color,color,transform] duration-150 ease-[var(--pv2-ease-out)] active:scale-[0.96] text-[var(--pv2-ink-strong)] ${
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
                open={menuOpen}
                expanded={drawerExpanded}
                rendered={drawerRendered}
                topOffset={drawerTopOffset}
                panelRef={drawerPanelRef}
                onClose={closeMenu}
                onNavigateSection={handleDrawerNavigateSection}
                dolarRates={liveDolarRates}
                isLiveRates={hasSyncedDolarRates}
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
                className="pv2-push-stage relative z-10 bg-[var(--pv2-bg)]"
            >
            <main>
                {/* ═══════════════════════════════════════════════════════════════════
                    1. HERO EDITORIAL CON CORDILLERA OBSIDIANA Y CARTERA 3D INCLINADA
                   ═══════════════════════════════════════════════════════════════════ */}
                <section ref={heroSectionRef} id="inicio" className="relative overflow-hidden border-b border-[var(--pv2-line)]">
                    {/* Fotografía fine-art con parallax sutil */}
                    <m.div
                        aria-hidden="true"
                        style={shouldReduceMotion ? undefined : { y: heroBackdropY }}
                        className="pointer-events-none absolute inset-x-0 -top-8 h-[840px] sm:h-[920px]"
                    >
                        <Image
                            src="/preview-v2/hero-andes-obsidian.jpg"
                            alt=""
                            fill
                            priority
                            sizes="100vw"
                            className="pv2-hero-settle object-cover object-center opacity-85"
                        />
                        <div
                            className="absolute inset-0"
                            style={{
                                background:
                                    'linear-gradient(180deg, rgba(8,10,9,0.45) 0%, rgba(8,10,9,0.28) 38%, rgba(8,10,9,0.92) 78%, #080a09 100%)',
                            }}
                        />
                    </m.div>

                    <div className="relative max-w-[1160px] mx-auto px-4 sm:px-8 pt-8 sm:pt-20 pb-14 sm:pb-20 lg:pb-24 space-y-8 sm:space-y-14">
                        <div className="relative max-w-4xl mx-auto text-center space-y-5 sm:space-y-6">
                            {/* Dial relojero concéntrico CPU-safe detrás del título editorial */}
                            <svg
                                viewBox="0 0 640 320"
                                aria-hidden="true"
                                className="pv2-sd-dial-scrub pointer-events-none select-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] sm:w-[680px] h-auto opacity-80"
                            >
                                <g className="pv2-dial-spin" style={{ transformOrigin: '320px 160px' }}>
                                    <circle
                                        cx="320"
                                        cy="160"
                                        r="142"
                                        fill="none"
                                        stroke="rgba(214, 190, 146, 0.14)"
                                        strokeWidth="1"
                                        strokeDasharray="3 9"
                                    />
                                    <line x1="320" y1="10" x2="320" y2="24" stroke="rgba(214, 190, 146, 0.36)" strokeWidth="1.2" />
                                    <line x1="320" y1="296" x2="320" y2="310" stroke="rgba(214, 190, 146, 0.36)" strokeWidth="1.2" />
                                    <line x1="170" y1="160" x2="184" y2="160" stroke="rgba(214, 190, 146, 0.25)" strokeWidth="1" />
                                    <line x1="456" y1="160" x2="470" y2="160" stroke="rgba(214, 190, 146, 0.25)" strokeWidth="1" />
                                </g>
                                <g className="pv2-dial-spin-reverse" style={{ transformOrigin: '320px 160px' }}>
                                    <circle
                                        cx="320"
                                        cy="160"
                                        r="108"
                                        fill="none"
                                        stroke="rgba(52, 211, 153, 0.14)"
                                        strokeWidth="1"
                                        strokeDasharray="18 14 2 14"
                                    />
                                </g>
                            </svg>

                            <h1 className="pv2-headline-glide relative z-10 pv2-editorial text-[clamp(2.25rem,8.4vw,3.1rem)] sm:text-[clamp(3.15rem,6.8vw,5.75rem)] leading-[1.03] sm:leading-[1.02] tracking-[-0.03em] text-[var(--pv2-ink-strong)]">
                                Toda tu cartera,
                                <br />
                                en un solo lugar.
                            </h1>

                            <p className="relative z-10 text-sm sm:text-lg text-[#c7d0ca] max-w-2xl mx-auto leading-relaxed">
                                CEDEARs, bonos argentinos, dólares y cripto valuados al día, con tus tesis y riesgo siempre bajo control.
                            </p>

                            <div className="relative z-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1 max-w-sm sm:max-w-none mx-auto">
                                <PreviewLink
                                    href="/auth"
                                    className="pv2-btn-white text-xs sm:text-[13px] font-semibold rounded-full w-full sm:w-auto min-h-[46px] px-7 py-3.5 inline-flex items-center justify-center"
                                >
                                    Crear cuenta gratis
                                </PreviewLink>
                                <PreviewLink
                                    href="/dashmock"
                                    className="pv2-btn-glass text-xs sm:text-[13px] font-semibold rounded-full w-full sm:w-auto min-h-[46px] px-7 py-3.5 inline-flex items-center justify-center"
                                >
                                    Explorar demo en vivo
                                </PreviewLink>
                            </div>
                        </div>

                        {/* Escenario 3D que se nivela progresivamente al scrollear */}
                        <m.div
                            style={
                                shouldReduceMotion
                                    ? undefined
                                    : {
                                          rotateX: heroStageRotateX,
                                          scale: heroStageScale,
                                          transformPerspective: 1400,
                                      }
                            }
                            className="pv2-card-sculptural pv2-metallic-sheen relative"
                        >
                            <div className="px-5 sm:px-8 py-5 border-b border-[var(--pv2-line)] flex flex-wrap items-center justify-between gap-4">
                                <div>
                                    <p className="text-xs font-medium text-[var(--pv2-muted)]">
                                        Cartera mixta de ejemplo (Dólar MEP ${activeHeroMepRate.toLocaleString('es-AR')})
                                    </p>
                                    <div className="flex flex-wrap items-baseline gap-3 mt-1.5">
                                        <div className="pv2-mono text-3xl sm:text-4xl font-semibold text-[var(--pv2-ink-strong)] tracking-tight">
                                            <NumberFlow
                                                value={heroAmount}
                                                format={{ style: 'currency', currency: heroUnit, maximumFractionDigits: 0 }}
                                                locales="es-AR"
                                            />
                                        </div>
                                        <span
                                            className={`pv2-mono text-xs font-semibold px-2.5 py-1 rounded-full ${
                                                activeHeroPortfolio.globalRoiPct >= 0
                                                    ? 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]'
                                                    : 'bg-[var(--pv2-negative-soft)] text-[var(--pv2-negative)]'
                                            }`}
                                        >
                                            {formatSignedPct(activeHeroPortfolio.globalRoiPct)} vs. costo
                                        </span>
                                    </div>
                                </div>

                                <div className="w-full lg:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
                                    <div className="grid grid-cols-2 sm:inline-flex rounded-full bg-black/45 p-1 border border-[var(--pv2-line)]">
                                        {(
                                            [
                                                { id: false, label: 'Base' },
                                                { id: true, label: 'Estrés −25%' },
                                            ] as const
                                        ).map((opt) => (
                                            <button
                                                key={opt.label}
                                                type="button"
                                                onClick={() => setHeroStressOn(opt.id)}
                                                aria-pressed={heroStressOn === opt.id}
                                                className={`relative min-h-[38px] sm:min-h-0 px-3 py-1.5 sm:py-1 rounded-full pv2-mono text-xs text-center transition-colors cursor-pointer ${
                                                    heroStressOn === opt.id
                                                        ? opt.id
                                                            ? 'text-[#080a09] font-semibold bg-[var(--pv2-champagne)]'
                                                            : 'text-[#080a09] font-semibold bg-[#f8faf8]'
                                                        : 'text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                                }`}
                                            >
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>

                                    <div className="grid grid-cols-2 sm:flex items-center gap-2">
                                        <div className="grid grid-cols-3 sm:inline-flex rounded-full bg-black/45 p-1 border border-[var(--pv2-line)]">
                                            {(['1M', '3M', '1A'] as const).map((r) => (
                                                <button
                                                    key={r}
                                                    type="button"
                                                    onClick={() => setHeroRange(r)}
                                                    className={`relative min-h-[38px] sm:min-h-0 px-2 sm:px-3.5 py-1.5 sm:py-1 rounded-full pv2-mono text-xs text-center transition-colors cursor-pointer ${
                                                        heroRange === r
                                                            ? 'text-[#080a09] font-semibold'
                                                            : 'text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                                    }`}
                                                >
                                                    {heroRange === r && (
                                                        <m.span
                                                            layoutId="hero-range-pill"
                                                            transition={shouldReduceMotion ? { duration: 0 } : transitions.spring}
                                                            className="absolute inset-0 rounded-full bg-[#f8faf8]"
                                                        />
                                                    )}
                                                    <span className="relative z-10">{r}</span>
                                                </button>
                                            ))}
                                        </div>

                                        <div className="grid grid-cols-2 sm:inline-flex rounded-full bg-black/45 p-1 border border-[var(--pv2-line)]">
                                            {(['USD', 'ARS'] as const).map((u) => (
                                                <button
                                                    key={u}
                                                    type="button"
                                                    onClick={() => setHeroUnit(u)}
                                                    className={`relative min-h-[38px] sm:min-h-0 px-2 sm:px-3.5 py-1.5 sm:py-1 rounded-full pv2-mono text-[11px] sm:text-xs text-center whitespace-nowrap transition-colors cursor-pointer ${
                                                        heroUnit === u
                                                            ? 'text-[var(--pv2-ink-strong)] font-semibold'
                                                            : 'text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                                    }`}
                                                >
                                                    {heroUnit === u && (
                                                        <m.span
                                                            layoutId="hero-unit-pill"
                                                            transition={shouldReduceMotion ? { duration: 0 } : transitions.spring}
                                                            className="absolute inset-0 rounded-full bg-[var(--pv2-bg-raised)] border border-[var(--pv2-line-strong)]"
                                                        />
                                                    )}
                                                    <span className="relative z-10">{u === 'USD' ? 'USD' : 'ARS MEP'}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[var(--pv2-line)]">
                                <div className="lg:col-span-8 px-4 sm:px-7 pt-5 pb-4 space-y-3">
                                    <div className="space-y-2">
                                        <div className="h-1.5 rounded-full overflow-hidden flex gap-0.5 bg-white/[0.04]">
                                            {heroClassMix.map((seg, idx) => (
                                                <span
                                                    key={seg.cls}
                                                    style={{
                                                        width: `${Math.max(seg.pct, 2)}%`,
                                                        backgroundColor: seg.color,
                                                        animationDelay: `${idx * 65}ms`,
                                                    }}
                                                    className="pv2-bar-grow-x h-full"
                                                />
                                            ))}
                                        </div>
                                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--pv2-muted)]">
                                            <div className="flex flex-wrap items-center gap-4">
                                                <span className="flex items-center gap-2">
                                                    <span className="w-3 h-0.5 bg-[var(--pv2-accent)]" /> Cartera consolidada
                                                </span>
                                                <span className="flex items-center gap-2">
                                                    <span className="w-3 h-0.5 bg-[var(--pv2-chart-muted)]" /> Referencia S&amp;P 500
                                                </span>
                                                <span className="hidden sm:flex items-center gap-2">
                                                    <span className="w-3 border-t border-dashed border-white/30" /> Costo base
                                                </span>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                                                {heroClassMix.map((seg) => (
                                                    <span key={seg.cls} className="inline-flex items-center gap-1">
                                                        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: seg.color }} />
                                                        <span>{seg.label}</span>
                                                        <span className="pv2-mono text-[var(--pv2-ink)]">{seg.pct}%</span>
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    <figure
                                        role="img"
                                        aria-label={`Evolución ${heroRange} de cartera de ejemplo en ${heroUnit}: ${heroUnit === 'USD' ? 'US$ ' : '$ '}${Math.round(heroAmount).toLocaleString('es-AR')} (${formatSignedPct(activeHeroPortfolio.globalRoiPct)} vs. costo), comparada con S&P 500`}
                                        className="h-[220px] sm:h-[245px] w-full"
                                    >
                                        <ResponsiveContainer width="100%" height="100%">
                                            <ComposedChart data={heroSeries} margin={{ top: 6, right: 6, left: 0, bottom: 0 }}>
                                                <defs>
                                                    <linearGradient id="pv2HeroFill" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="0%" stopColor="#22c55e" stopOpacity={0.22} />
                                                        <stop offset="100%" stopColor="#22c55e" stopOpacity={0} />
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.06)" />
                                                <XAxis
                                                    dataKey="label"
                                                    axisLine={false}
                                                    tickLine={false}
                                                    tick={{ fill: '#9aa39d', fontSize: 11.5 }}
                                                    interval="preserveStartEnd"
                                                />
                                                <YAxis
                                                    orientation="right"
                                                    width={52}
                                                    axisLine={false}
                                                    tickLine={false}
                                                    tick={{ fill: '#7e8882', fontSize: 10.5 }}
                                                    domain={['dataMin - 400', 'dataMax + 400']}
                                                    tickFormatter={(val: number) =>
                                                        heroUnit === 'USD'
                                                            ? `$${(val / 1000).toFixed(1)}k`
                                                            : `$${(val / 1000000).toFixed(1)}M`
                                                    }
                                                />
                                                <ReferenceLine
                                                    y={
                                                        heroUnit === 'USD'
                                                            ? activeHeroPortfolio.totalCostUsd
                                                            : new Decimal(activeHeroPortfolio.totalCostUsd)
                                                                  .times(activeHeroMepRate)
                                                                  .toDecimalPlaces(0)
                                                                  .toNumber()
                                                    }
                                                    stroke="rgba(255,255,255,0.18)"
                                                    strokeDasharray="3 4"
                                                />
                                                <Tooltip
                                                    contentStyle={{
                                                        backgroundColor: '#101312',
                                                        borderColor: 'rgba(255,255,255,0.16)',
                                                        borderRadius: 12,
                                                        fontFamily: 'var(--pv2-font-mono)',
                                                        fontSize: 12,
                                                        color: '#f8faf8',
                                                    }}
                                                    formatter={(value: unknown, name: unknown) => [
                                                        `${heroUnit === 'USD' ? 'US$ ' : '$ '}${Number(value).toLocaleString('es-AR')}`,
                                                        String(name),
                                                    ]}
                                                />
                                                <Line
                                                    type="monotone"
                                                    dataKey="spy"
                                                    name="S&P 500"
                                                    stroke="#7e8882"
                                                    strokeWidth={1.5}
                                                    strokeDasharray="4 4"
                                                    dot={false}
                                                />
                                                <Area
                                                    type="monotone"
                                                    dataKey="portfolio"
                                                    name="Cartera"
                                                    stroke="#34d399"
                                                    strokeWidth={2}
                                                    fill="url(#pv2HeroFill)"
                                                />
                                            </ComposedChart>
                                        </ResponsiveContainer>
                                    </figure>
                                </div>

                                <div className="lg:col-span-4 p-5 sm:p-7 flex flex-col justify-between bg-white/[0.02] space-y-4">
                                    <div className="space-y-3.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-medium text-[var(--pv2-muted)]">
                                                Auditoría de tesis
                                            </span>
                                            <span className="pv2-mono text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--pv2-negative-soft)] text-[var(--pv2-negative)]">
                                                Invalidada
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2.5">
                                                <AssetLogo symbol="NVDA" type="STOCK" className="w-7 h-7" />
                                                <div>
                                                    <p className="text-sm font-semibold text-[var(--pv2-ink-strong)]">NVDA (CEDEAR)</p>
                                                    <p className="pv2-mono text-[11px] text-[var(--pv2-faint)]">Registro #112, IOL</p>
                                                </div>
                                            </div>
                                            <span className="pv2-mono text-sm font-semibold text-[var(--pv2-negative)]">
                                                −12,1%
                                            </span>
                                        </div>
                                        <blockquote className="text-sm text-[var(--pv2-ink)] leading-relaxed">
                                            “Entré después del balance por miedo a quedarme afuera, sin esperar retroceso ni fijar salida.”
                                        </blockquote>
                                    </div>
                                    <p className="text-xs text-[var(--pv2-muted)] pt-3 border-t border-[var(--pv2-line)]">
                                        PRAGMA contrasta cada resultado contra el motivo que escribiste antes de ejecutar la orden.
                                    </p>
                                </div>
                            </div>

                            <div className="border-t border-[var(--pv2-line)] bg-black/30 grid grid-cols-2 lg:grid-cols-4">
                                {heroHighlights.map((pos, idx) => (
                                    <div
                                        key={pos.symbol}
                                        className={`px-3.5 py-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 hover:bg-white/[0.03] transition-colors border-[var(--pv2-line)] ${
                                            idx % 2 === 0 ? 'border-r' : 'lg:border-r'
                                        } ${idx < 2 ? 'border-b lg:border-b-0' : ''} lg:last:border-r-0`}
                                    >
                                        <div className="flex items-center justify-between sm:justify-start gap-2 min-w-0">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <AssetLogo symbol={pos.symbol} type={pos.logoType} className="w-6 h-6 sm:w-7 sm:h-7 shrink-0" />
                                                <div className="min-w-0">
                                                    <p className="pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)]">
                                                        {pos.symbol}
                                                    </p>
                                                    <p className="hidden sm:block pv2-mono text-xs text-[var(--pv2-muted)] whitespace-nowrap">
                                                        {heroUnit === 'USD'
                                                            ? `US$ ${Math.round(pos.valueUsd).toLocaleString('es-AR')}`
                                                            : `$ ${Math.round(pos.valueUsd * activeHeroMepRate).toLocaleString('es-AR')}`}
                                                    </p>
                                                </div>
                                            </div>
                                            <span
                                                className={`sm:hidden pv2-mono text-xs font-semibold shrink-0 ${
                                                    pos.plPct >= 0 ? 'text-[var(--pv2-positive)]' : 'text-[var(--pv2-negative)]'
                                                }`}
                                            >
                                                {formatSignedPct(pos.plPct)}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                                            <span className="sm:hidden pv2-mono text-xs font-medium text-[var(--pv2-ink)]">
                                                {heroUnit === 'USD'
                                                    ? `US$ ${Math.round(pos.valueUsd).toLocaleString('es-AR')}`
                                                    : `$ ${Math.round(pos.valueUsd * activeHeroMepRate).toLocaleString('es-AR')}`}
                                            </span>
                                            <svg viewBox="0 0 40 15" className="hidden sm:block w-10 h-3.5" aria-hidden="true">
                                                <polyline
                                                    fill="none"
                                                    stroke={pos.plPct >= 0 ? '#34d399' : '#f87171'}
                                                    strokeWidth="1.6"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    className="pv2-svg-draw"
                                                    points={buildHeroSparkline(pos.symbol, pos.plPct >= 0)}
                                                />
                                            </svg>
                                            <span
                                                className={`hidden sm:inline pv2-mono text-xs font-semibold ${
                                                    pos.plPct >= 0 ? 'text-[var(--pv2-positive)]' : 'text-[var(--pv2-negative)]'
                                                }`}
                                            >
                                                {formatSignedPct(pos.plPct)}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </m.div>

                        {/* Flujo abierto en 3 columnas con divisor hairline (sin cards repetidas) */}
                        <div className="border-t border-[var(--pv2-line)] pt-8">
                            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--pv2-line)]">
                                {[
                                    {
                                        title: 'Cargás tu cartera',
                                        body: 'Importás el CSV de IOL, Balanz, PPI o Binance, o registrás cada compra en segundos.',
                                    },
                                    {
                                        title: 'Medís tu patrimonio consolidado',
                                        body: 'Consolidás pesos y dólares al tipo de cambio MEP o CCL junto a la paridad y TIR de bonos locales.',
                                    },
                                    {
                                        title: 'Auditás criterio y riesgo',
                                        body: 'Anotás por qué compraste cada activo y simulás shocks macroeconómicos antes de tomar decisiones.',
                                    },
                                ].map((step) => (
                                    <div
                                        key={step.title}
                                        className="py-5 first:pt-0 last:pb-0 md:py-1 md:px-7 md:first:pl-0 md:last:pr-0 space-y-1.5"
                                    >
                                        <h2 className="text-sm font-semibold text-[var(--pv2-ink-strong)]">
                                            {step.title}
                                        </h2>
                                        <p className="text-sm text-[var(--pv2-muted)] leading-relaxed">
                                            {step.body}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* ═══════════════════════════════════════════════════════════════════
                    1B. GALERÍA EDITORIAL ESCULTÓRICA + TARJETA METÁLICA VIVA
                   ═══════════════════════════════════════════════════════════════════ */}
                <section className="border-b border-[var(--pv2-line)] bg-[#060807] py-12 sm:py-24">
                    <div className="max-w-[1160px] mx-auto px-4 sm:px-8">
                        <CinematicArtCurtain className="pv2-sd-cinema-reveal rounded-[22px] sm:rounded-[28px] border border-white/[0.1] bg-[#0b0e0d] shadow-[0_32px_70px_-30px_rgba(0,0,0,0.92)]">
                            <div className="relative min-h-[360px] sm:min-h-[490px] flex items-center">
                                <Image
                                    src="/preview-v2/sculpture-monolith-gold.jpg"
                                    alt="Escultura minimalista en basalto y cristal esmeralda intersectada por luz dorada"
                                    fill
                                    sizes="(max-width: 1160px) 100vw, 1160px"
                                    className="pv2-art-curtain-media pv2-sd-parallax-deep object-cover object-right opacity-90 pointer-events-none"
                                />
                                <div
                                    aria-hidden="true"
                                    className="absolute inset-0 pointer-events-none"
                                    style={{
                                        background:
                                            'linear-gradient(96deg, rgba(8,10,9,0.94) 0%, rgba(8,10,9,0.72) 48%, rgba(8,10,9,0.38) 100%)',
                                    }}
                                />

                                <div className="relative z-10 w-full p-5 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center">
                                    <div className="lg:col-span-7 space-y-4">
                                        <h2 className="pv2-editorial pv2-sd-title-reveal text-[clamp(2.2rem,4.6vw,4.1rem)] leading-[1.05] text-[var(--pv2-ink-strong)]">
                                            Medí tu capital entero y auditá cada decisión.
                                        </h2>
                                        <p className="text-sm sm:text-base text-[#c7d0ca] max-w-lg leading-relaxed">
                                            Valuación con precisión decimal para el mercado argentino y global, sin conectar claves bancarias.
                                        </p>
                                    </div>

                                    <div className="lg:col-span-5 pv2-sd-metallic-orbit">
                                        <PragmaMetallicCard
                                            netWorthDisplay={
                                                <NumberFlow
                                                    value={heroAmount}
                                                    format={{
                                                        style: 'currency',
                                                        currency: heroUnit,
                                                        maximumFractionDigits: 0,
                                                    }}
                                                    locales="es-AR"
                                                />
                                            }
                                            roiLabel={`${formatSignedPct(basePortfolio.globalRoiPct)} vs. costo`}
                                            roiPositive={basePortfolio.globalRoiPct >= 0}
                                            usdSharePct={landingUsdSharePct}
                                            healthScore={landingHealthScore}
                                            assetCount={basePortfolio.rows.length}
                                            currencyLabel={heroUnit === 'USD' ? 'USD / MEP' : 'ARS / MEP'}
                                            classSegments={heroClassMix.map((m) => ({
                                                label: m.label,
                                                pct: m.pct,
                                                color: m.color,
                                            }))}
                                        />
                                    </div>
                                </div>
                            </div>
                        </CinematicArtCurtain>
                    </div>
                </section>

                {/* ═══════════════════════════════════════════════════════════════════
                    2. BLUEPRINT ANIME.JS — Funciona fluido en celular y escritorio
                   ═══════════════════════════════════════════════════════════════════ */}
                <AnimeBlueprintStage />

                {/* ═══════════════════════════════════════════════════════════════════
                    3. PLATAFORMA — Arte Editorial + Motor Financiero AR
                   ═══════════════════════════════════════════════════════════════════ */}
                <section id="plataforma" className="border-b border-[var(--pv2-line)]">
                    <div className="max-w-[1160px] mx-auto px-4 sm:px-8 py-14 sm:py-20 lg:py-28 space-y-10 sm:space-y-12">
                        <div className="max-w-2xl space-y-3">
                            <h2 className="pv2-editorial pv2-sd-title-reveal text-[clamp(2.2rem,4.5vw,3.6rem)] text-[var(--pv2-ink-strong)]">
                                Mirá más allá del saldo total.
                            </h2>
                            <p className="text-base text-[var(--pv2-muted)] leading-relaxed">
                                Un tablero pensado para inversores argentinos que operan entre dos monedas, bonos soberanos, CEDEARs y renta variable global.
                            </p>
                        </div>

                        {/* Split editorial con contra-desplazamiento al scrollear */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                            {/* Tarjeta artística mineral/botánica */}
                            <div
                                ref={splitDriftLeftRef}
                                className="lg:col-span-5 pv2-sd-from-left relative overflow-hidden rounded-[20px] border border-[var(--pv2-line)] hover:border-white/25 transition-colors duration-200 min-h-[380px] flex flex-col justify-between p-7 sm:p-8 group"
                            >
                                <Image
                                    src="/preview-v2/editorial-mineral-emerald.jpg"
                                    alt=""
                                    fill
                                    sizes="(max-width: 1024px) 100vw, 42vw"
                                    className="object-cover object-center transition-transform duration-300 ease-[var(--pv2-ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-105"
                                />
                                <div
                                    aria-hidden="true"
                                    className="absolute inset-0"
                                    style={{
                                        background:
                                            'linear-gradient(180deg, rgba(8,10,9,0.58) 0%, rgba(8,10,9,0.34) 45%, rgba(8,10,9,0.92) 100%)',
                                    }}
                                />
                                <div className="relative z-10">
                                    <span className="text-xs font-medium text-[#d4ddd7]">
                                        Valuación multimoneda al día
                                    </span>
                                </div>

                                <div className="relative z-10 space-y-5 mt-16">
                                    <h3 className="pv2-editorial text-2xl sm:text-3xl text-[var(--pv2-ink-strong)]">
                                        Mercado local y global, bajo una sola unidad de cuenta.
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {liveDolarRates.map((rate) => (
                                            <span
                                                key={rate.name}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#080a09]/88 border border-white/15 text-xs"
                                            >
                                                <span className="text-[var(--pv2-muted)]">{rate.name}</span>
                                                <span className="pv2-mono font-semibold text-[var(--pv2-ink-strong)]">
                                                    ${rate.sell.toLocaleString('es-AR')}
                                                </span>
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Monitor de Bonos AR & Deep Argentina */}
                            <div
                                ref={splitDriftRightRef}
                                className="lg:col-span-7 flex pv2-sd-from-right"
                            >
                                <SpotlightCard className="p-6 sm:p-8 flex flex-col justify-between w-full space-y-6">
                                    <div className="space-y-4">
                                        <div>
                                            <h3 className="pv2-heading text-xl text-[var(--pv2-ink-strong)]">
                                                Bonos soberanos: paridad, TIR estimada y brecha
                                            </h3>
                                            <p className="text-sm text-[var(--pv2-muted)] mt-1">
                                                Incluye arbitraje de CEDEARs, seguimiento de inflación vs. dólar y calendario de cupones.
                                            </p>
                                        </div>

                                        {/* Tarjetas móviles para bonos soberanos (cero scroll horizontal en celular) */}
                                        <div className="sm:hidden space-y-2.5">
                                            {bondRows.map((row) => (
                                                <div
                                                    key={row.symbol}
                                                    className="pv2-dash-well p-3.5 space-y-2"
                                                >
                                                    <div className="flex items-center justify-between gap-2">
                                                        <div className="flex items-center gap-2">
                                                            <span className="pv2-mono text-sm font-semibold text-[var(--pv2-ink-strong)]">
                                                                {row.symbol}D
                                                            </span>
                                                            <span className="text-[11px] px-2 py-0.5 rounded bg-white/[0.06] text-[var(--pv2-muted)]">
                                                                {row.law}
                                                            </span>
                                                        </div>
                                                        <span className="pv2-mono text-sm font-semibold text-[var(--pv2-positive)]">
                                                            TIR {row.tir.toFixed(1)}%
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center justify-between gap-2 text-xs pv2-mono text-[var(--pv2-muted)]">
                                                        <span>Precio US$ {row.price.toFixed(2)}</span>
                                                        <span>Paridad {row.parity.toFixed(1)}%</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="hidden sm:block overflow-x-auto">
                                            <table className="w-full text-left border-collapse">
                                                <thead>
                                                    <tr className="border-b border-[var(--pv2-line)] text-xs text-[var(--pv2-faint)]">
                                                        <th className="py-2.5 pr-3 font-medium">Bono</th>
                                                        <th className="py-2.5 px-3 font-medium">Ley</th>
                                                        <th className="py-2.5 px-3 font-medium text-right">Precio USD</th>
                                                        <th className="py-2.5 px-3 font-medium text-right">Paridad</th>
                                                        <th className="py-2.5 pl-3 font-medium text-right">TIR est.</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-[var(--pv2-line-soft)] pv2-mono text-xs sm:text-sm">
                                                    {bondRows.map((row) => (
                                                        <tr
                                                            key={row.symbol}
                                                            className="hover:bg-white/[0.03] transition-colors"
                                                        >
                                                            <td className="py-3 pr-3 font-semibold text-[var(--pv2-ink-strong)]">
                                                                {row.symbol}D
                                                            </td>
                                                            <td className="py-3 px-3 text-xs text-[var(--pv2-muted)] font-sans">
                                                                {row.law}
                                                            </td>
                                                            <td className="py-3 px-3 text-right text-[var(--pv2-ink)]">
                                                                US$ {row.price.toFixed(2)}
                                                            </td>
                                                            <td className="py-3 px-3 text-right text-[var(--pv2-muted)]">
                                                                {row.parity.toFixed(1)}%
                                                            </td>
                                                            <td className="py-3 pl-3 text-right font-semibold text-[var(--pv2-positive)]">
                                                                {row.tir.toFixed(1)}%
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </SpotlightCard>
                            </div>
                        </div>

                        {/* Banda editorial abierta de capacidades analíticas (sin tarjetas repetidas ni stats sueltas) */}
                        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--pv2-line)] border-t border-[var(--pv2-line)] pt-10">
                            {/* 1. Rendimiento vs S&P 500 */}
                            <div className="pv2-sd-calc-rise pv2-sd-calc-1 py-6 first:pt-0 md:py-1 md:pr-7 flex flex-col justify-between space-y-5">
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <h3 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                            Rendimiento vs. S&amp;P 500
                                        </h3>
                                        <span className="text-[11px] text-[var(--pv2-faint)]">
                                            Cartera demo
                                        </span>
                                    </div>
                                    <svg viewBox="0 0 280 96" className="w-full h-24 overflow-visible pt-1" aria-hidden="true">
                                        <line x1="10" y1="64" x2="270" y2="64" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
                                        <path
                                            d={backtestSpark.spyPath}
                                            fill="none"
                                            stroke="#7e8882"
                                            strokeWidth="1.5"
                                            strokeDasharray="4 4"
                                        />
                                        <path
                                            d={backtestSpark.portfolioPath}
                                            fill="none"
                                            stroke="#34d399"
                                            strokeWidth="2.2"
                                            className="pv2-svg-draw pv2-sd-svg-scrub"
                                        />
                                        <circle cx="270" cy="24" r="3.2" fill="#f8faf8" stroke="#34d399" strokeWidth="1.5" />
                                    </svg>
                                </div>
                                <p className="text-sm text-[var(--pv2-muted)] leading-relaxed">
                                    Medí tu retorno neto frente al mercado con Sharpe Ratio, Alpha, Beta y Maximum Drawdown.
                                </p>
                            </div>

                            {/* 2. Salud y concentración */}
                            <div className="pv2-sd-calc-rise pv2-sd-calc-2 py-6 md:py-1 md:px-7 flex flex-col justify-between space-y-5">
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between gap-2">
                                        <h3 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                            Salud y concentración
                                        </h3>
                                        <span className="text-[11px] text-[var(--pv2-faint)]">
                                            Ejemplo demo
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                                            <svg viewBox="0 0 68 68" className="w-16 h-16 -rotate-90" aria-hidden="true">
                                                <circle cx="34" cy="34" r="27" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="4.5" />
                                                <circle
                                                    cx="34"
                                                    cy="34"
                                                    r="27"
                                                    fill="none"
                                                    stroke="var(--pv2-accent)"
                                                    strokeWidth="4.5"
                                                    strokeLinecap="round"
                                                    className="pv2-svg-draw pv2-sd-ring-scrub"
                                                    strokeDasharray="131.8 169.6"
                                                />
                                            </svg>
                                            <span className="absolute pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)]">
                                                77,7
                                            </span>
                                        </div>
                                        <div className="flex-1 space-y-2 min-w-0">
                                            {DEMO_RADAR_DATA.slice(0, 4).map((axis, idx) => (
                                                <div key={axis.subject} className="space-y-1">
                                                    <div className="flex items-center justify-between text-[11px]">
                                                        <span className="text-[var(--pv2-muted)] truncate">{axis.subject}</span>
                                                        <span className="pv2-mono text-[var(--pv2-ink-strong)]">{axis.A}</span>
                                                    </div>
                                                    <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                                                        <div
                                                            style={{ width: `${axis.A}%`, animationDelay: `${idx * 70}ms` }}
                                                            className={`pv2-bar-grow-x pv2-sd-bar-scrub pv2-sd-calc-${idx + 1} h-full rounded-full bg-[var(--pv2-accent)]`}
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <p className="text-sm text-[var(--pv2-muted)] leading-relaxed">
                                    Detectá sobreexposición por activo, moneda o broker antes de sumar riesgo.
                                </p>
                            </div>

                            {/* 3. Fugas de capital a 10 años */}
                            <div className="pv2-sd-calc-rise pv2-sd-calc-3 py-6 last:pb-0 md:py-1 md:pl-7 flex flex-col justify-between space-y-5">
                                <div className="space-y-3">
                                    <div className="flex items-baseline justify-between gap-2">
                                        <h3 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                            Fugas de capital a 10 años
                                        </h3>
                                        <span className="pv2-mono text-xs font-semibold text-[var(--pv2-champagne)]">
                                            US$ {leakProjection10Y.monthlyTotal.toLocaleString('es-AR')}/mes
                                        </span>
                                    </div>
                                    <div className="flex items-end justify-between gap-4 pt-1">
                                        <div className="space-y-1">
                                            <p className="pv2-mono text-3xl font-semibold text-[var(--pv2-ink-strong)]">
                                                US$ {leakProjection10Y.total10YUsd.toLocaleString('es-AR')}
                                            </p>
                                            <p className="text-[11px] text-[var(--pv2-faint)]">
                                                Ejemplo compuesto al 8% anual ({DEMO_LEAKS.length} gastos)
                                            </p>
                                        </div>
                                        <div className="flex items-end gap-1.5 h-16 shrink-0" aria-hidden="true">
                                            {[24, 38, 56, 78, 100].map((h, idx) => (
                                                <div key={h} className="flex flex-col items-center gap-1 h-full justify-end">
                                                    <span
                                                        style={{
                                                            height: `${h}%`,
                                                            animationDelay: `${idx * 80}ms`,
                                                            backgroundColor: idx === 4 ? 'var(--pv2-champagne)' : 'rgba(251, 191, 36, 0.55)',
                                                        }}
                                                        className={`pv2-bar-grow-y pv2-sd-bar-y-scrub pv2-sd-calc-${Math.min(4, idx + 1)} w-2.5 rounded-t-sm block`}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <p className="text-sm text-[var(--pv2-muted)] leading-relaxed">
                                    Visualizá cuánto capital ganás redirigiendo gastos evitables hacia metas con alertas e informes PDF.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ═══════════════════════════════════════════════════════════════════
                    4. GOBERNANZA INTERACTIVA — Bitácora de Tesis + Simulador Macro
                   ═══════════════════════════════════════════════════════════════════ */}
                <section id="gobernanza" className="border-b border-[var(--pv2-line)] bg-[var(--pv2-bg-sunken)]">
                    <div className="max-w-[1160px] mx-auto px-4 sm:px-8 py-14 sm:py-20 lg:py-28 space-y-10 sm:space-y-12">
                        <CinematicArtCurtain className="pv2-sd-cinema-reveal rounded-[22px] sm:rounded-[26px] border border-white/[0.1] bg-[#0a0d0c] shadow-[0_28px_60px_-28px_rgba(0,0,0,0.9)]">
                            <div className="relative min-h-[200px] sm:min-h-[280px] flex items-end">
                                <Image
                                    src="/preview-v2/sculpture-glass-prism.jpg"
                                    alt="Prismas ópticos en cristal esmeralda y obsidiana sobre pizarra oscura"
                                    fill
                                    sizes="(max-width: 1160px) 100vw, 1160px"
                                    className="pv2-art-curtain-media pv2-sd-parallax-deep object-cover object-right opacity-90 pointer-events-none"
                                />
                                <div
                                    aria-hidden="true"
                                    className="absolute inset-0 pointer-events-none"
                                    style={{
                                        background:
                                            'linear-gradient(92deg, rgba(8,10,9,0.94) 0%, rgba(8,10,9,0.68) 54%, rgba(8,10,9,0.22) 100%)',
                                    }}
                                />
                                <div className="relative z-10 p-5 sm:p-11 max-w-2xl space-y-3">
                                    <h2 className="pv2-editorial pv2-sd-title-reveal text-[clamp(2.1rem,4.3vw,3.55rem)] leading-[1.06] text-[var(--pv2-ink-strong)]">
                                        Documentá por qué entrás y simulá el impacto antes de operar.
                                    </h2>
                                    <p className="text-sm sm:text-base text-[#c7d0ca] leading-relaxed">
                                        Contrastá tus hipótesis de entrada en la bitácora y testeá escenarios locales sobre tus propias posiciones sin alterar tu cuenta.
                                    </p>
                                </div>
                            </div>
                        </CinematicArtCurtain>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                            {/* Bitácora de Tesis + Diario de Trading */}
                            <div className="flex pv2-sd-from-left">
                                <SpotlightCard className="w-full p-6 sm:p-8 flex flex-col justify-between space-y-6">
                                    <div className="space-y-5">
                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            <h3 className="pv2-heading text-lg text-[var(--pv2-ink-strong)]">
                                                Bitácora de Tesis
                                            </h3>
                                            <div className="inline-flex gap-1 p-1 rounded-full bg-black/45 border border-[var(--pv2-line)]">
                                                {DEMO_THESES.map((t, idx) => {
                                                    const isSelected = selectedThesisIdx === idx
                                                    return (
                                                        <button
                                                            key={t.id}
                                                            type="button"
                                                            onClick={() => setSelectedThesisIdx(idx)}
                                                            className={`relative min-h-[38px] sm:min-h-0 px-3 py-1.5 sm:py-1 rounded-full pv2-mono text-xs transition-colors duration-200 cursor-pointer ${
                                                                isSelected
                                                                    ? 'text-[#080a09] font-semibold'
                                                                    : 'text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                                            }`}
                                                        >
                                                            {isSelected && (
                                                                <m.span
                                                                    layoutId="thesis-tab-pill"
                                                                    transition={shouldReduceMotion ? { duration: 0 } : transitions.spring}
                                                                    className="absolute inset-0 rounded-full bg-[#f8faf8]"
                                                                />
                                                            )}
                                                            <span className="relative z-10">{t.symbol}</span>
                                                        </button>
                                                    )
                                                })}
                                            </div>
                                        </div>

                                        <m.div
                                            key={currentThesis.id}
                                            initial={
                                                shouldReduceMotion
                                                    ? { opacity: 0 }
                                                    : { opacity: 0, transform: 'translate3d(0, 6px, 0)' }
                                            }
                                            animate={
                                                shouldReduceMotion
                                                    ? { opacity: 1 }
                                                    : { opacity: 1, transform: 'translate3d(0, 0, 0)' }
                                            }
                                            transition={{ duration: 0.2, ease: REVEAL_EASE }}
                                            className="space-y-4"
                                        >
                                            <div className="flex items-center justify-between pt-4 border-t border-[var(--pv2-line)]">
                                                <div className="flex items-center gap-3">
                                                    <AssetLogo
                                                        symbol={currentThesis.symbol}
                                                        type={currentThesis.logoType}
                                                        className="w-9 h-9"
                                                    />
                                                    <div>
                                                        <p className="text-sm font-semibold text-[var(--pv2-ink-strong)]">
                                                            {currentThesis.assetName}
                                                        </p>
                                                        <p className="pv2-mono text-xs text-[var(--pv2-muted)]">
                                                            {currentThesis.operation}, {currentThesis.reg}
                                                        </p>
                                                    </div>
                                                </div>
                                                <span
                                                    className={`pv2-mono text-xl font-semibold ${
                                                        currentThesis.pnlPct >= 0
                                                            ? 'text-[var(--pv2-positive)]'
                                                            : 'text-[var(--pv2-negative)]'
                                                    }`}
                                                >
                                                    {formatSignedPct(currentThesis.pnlPct)}
                                                </span>
                                            </div>

                                            {/* Línea de trazabilidad de la decisión */}
                                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-3 gap-y-2 sm:gap-2 py-3 sm:py-2.5 border-y border-white/[0.06] text-[0.6875rem] sm:text-xs">
                                                {(['Entrada', 'Tesis escrita', 'Seguimiento', 'Veredicto'] as const).map((step, idx) => {
                                                    const isVerdict = idx === 3
                                                    const dotColor = isVerdict
                                                        ? currentThesis.status === 'INVALIDADA'
                                                            ? 'bg-[var(--pv2-negative)]'
                                                            : currentThesis.status === 'EN_REVISION'
                                                              ? 'bg-[var(--pv2-warning)]'
                                                              : 'bg-[var(--pv2-positive)]'
                                                        : 'bg-[var(--pv2-champagne)]'
                                                    return (
                                                        <div key={step} className="flex items-center gap-1.5 min-w-0">
                                                            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} />
                                                            <span
                                                                className={`truncate ${
                                                                    isVerdict ? 'font-semibold text-[var(--pv2-ink-strong)]' : 'text-[var(--pv2-muted)]'
                                                                }`}
                                                            >
                                                                {step}
                                                            </span>
                                                        </div>
                                                    )
                                                })}
                                            </div>

                                            <blockquote className="text-base text-[var(--pv2-ink)] leading-relaxed py-1">
                                                “{currentThesis.quote}”
                                            </blockquote>

                                            <p className="text-sm text-[var(--pv2-muted)] leading-relaxed">
                                                <strong className="font-semibold text-[var(--pv2-ink-strong)]">Revisión: </strong>
                                                {currentThesis.auditNote}
                                            </p>
                                        </m.div>
                                    </div>

                                    <div className="pt-4 border-t border-[var(--pv2-line)] flex flex-wrap items-center justify-between gap-2">
                                        <p className="pv2-mono text-xs text-[var(--pv2-muted)]">
                                            {currentThesis.tags.slice(0, 2).join(', ')}
                                        </p>
                                        <span
                                            className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                                                currentThesis.status === 'INVALIDADA'
                                                    ? 'bg-[var(--pv2-negative-soft)] text-[var(--pv2-negative)]'
                                                    : currentThesis.status === 'EN_REVISION'
                                                      ? 'bg-[var(--pv2-warning-soft)] text-[var(--pv2-warning)]'
                                                      : 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]'
                                            }`}
                                        >
                                            {currentThesis.status === 'INVALIDADA'
                                                ? 'Tesis invalidada'
                                                : currentThesis.status === 'EN_REVISION'
                                                  ? 'En revisión'
                                                  : 'Tesis activa'}
                                        </span>
                                    </div>
                                </SpotlightCard>
                            </div>

                            {/* Simulador de Escenarios Macro */}
                            <div className="flex pv2-sd-from-right">
                                <SpotlightCard className="w-full p-6 sm:p-8 flex flex-col justify-between space-y-6">
                                    <div className="space-y-5">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <h3 className="pv2-heading text-lg text-[var(--pv2-ink-strong)]">
                                                Simulador de Escenarios
                                            </h3>
                                            <div className="flex flex-wrap gap-1.5">
                                                {[
                                                    { label: 'Crisis global', s: -25, b: -20, c: -45, m: 30 },
                                                    { label: 'Salto MEP +35%', s: 0, b: -10, c: 0, m: 35 },
                                                    { label: 'Base', s: 0, b: 0, c: 0, m: 0 },
                                                ].map((p) => {
                                                    const isPresetActive =
                                                        shockCedears === p.s &&
                                                        shockBonds === p.b &&
                                                        shockCrypto === p.c &&
                                                        shockMepDeval === p.m
                                                    return (
                                                        <button
                                                            key={p.label}
                                                            type="button"
                                                            onClick={() => applyScenarioPreset(p)}
                                                            aria-pressed={isPresetActive}
                                                            className={`relative min-h-[38px] sm:min-h-0 px-3 py-1.5 sm:py-1 rounded-full text-xs font-medium border transition-[color,border-color,transform] duration-150 ease-[var(--pv2-ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 active:scale-[0.97] cursor-pointer ${
                                                                isPresetActive
                                                                    ? 'border-white/50 text-[#080a09] font-semibold'
                                                                    : 'border-[var(--pv2-line-strong)] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] hover:border-white/40 hover:bg-white/[0.04]'
                                                            }`}
                                                        >
                                                            {isPresetActive && (
                                                                <m.span
                                                                    layoutId="stress-preset-pill"
                                                                    transition={shouldReduceMotion ? { duration: 0 } : transitions.spring}
                                                                    className="absolute inset-0 rounded-full bg-[#f8faf8]"
                                                                />
                                                            )}
                                                            <span className="relative z-10">{p.label}</span>
                                                        </button>
                                                    )
                                                })}
                                            </div>
                                        </div>

                                        <div className="space-y-4 pt-4 border-t border-[var(--pv2-line)]">
                                            <ScenarioRangeBar
                                                label="Acciones y CEDEARs"
                                                ariaLabel="Variación de acciones y CEDEARs"
                                                value={shockCedears}
                                                min={-60}
                                                max={30}
                                                step={5}
                                                tone="negative"
                                                onChange={setShockCedears}
                                            />

                                            <ScenarioRangeBar
                                                label="Bonos soberanos (AL30 / GD30)"
                                                ariaLabel="Variación de bonos soberanos argentinos"
                                                value={shockBonds}
                                                min={-50}
                                                max={30}
                                                step={5}
                                                tone="negative"
                                                onChange={setShockBonds}
                                            />

                                            <ScenarioRangeBar
                                                label="Cripto (BTC)"
                                                ariaLabel="Variación de cripto"
                                                value={shockCrypto}
                                                min={-70}
                                                max={40}
                                                step={5}
                                                tone="negative"
                                                onChange={setShockCrypto}
                                            />

                                            <ScenarioRangeBar
                                                label="Devaluación / Brecha MEP"
                                                ariaLabel="Devaluación del dólar MEP"
                                                value={shockMepDeval}
                                                min={0}
                                                max={80}
                                                step={5}
                                                tone="warning"
                                                extraSuffix={
                                                    <span className="text-[var(--pv2-warning)]">
                                                        (MEP{' '}
                                                        <NumberFlow
                                                            value={stressedPortfolio.effectiveMepRate}
                                                            locales="es-AR"
                                                            format={{ maximumFractionDigits: 0 }}
                                                            prefix="$"
                                                        />
                                                        )
                                                    </span>
                                                }
                                                onChange={setShockMepDeval}
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 divide-x divide-[var(--pv2-line)] pt-5 border-t border-[var(--pv2-line)]">
                                        <div className="pr-3 sm:pr-4 min-w-0">
                                            <p className="text-xs text-[var(--pv2-muted)]">Patrimonio proyectado</p>
                                            <div className="pv2-mono text-xl sm:text-2xl font-semibold text-[var(--pv2-ink-strong)] mt-1 whitespace-nowrap">
                                                <NumberFlow
                                                    value={stressedPortfolio.netWorthUsd}
                                                    format={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
                                                    locales="es-AR"
                                                />
                                            </div>
                                            <p className="pv2-mono text-[11px] sm:text-xs text-[var(--pv2-faint)] mt-0.5 whitespace-nowrap">
                                                <NumberFlow
                                                    value={stressDelta.projectedArs}
                                                    locales="es-AR"
                                                    format={{ maximumFractionDigits: 0 }}
                                                    prefix="$ "
                                                    suffix=" ARS"
                                                />
                                            </p>
                                        </div>
                                        <div className="pl-3 sm:pl-4 min-w-0">
                                            <p className="text-xs text-[var(--pv2-muted)]">Impacto neto en USD</p>
                                            <div
                                                className={`pv2-mono text-xl sm:text-2xl font-semibold mt-1 whitespace-nowrap transition-colors duration-300 ${
                                                    stressDelta.deltaPct < 0
                                                        ? 'text-[var(--pv2-negative)]'
                                                        : 'text-[var(--pv2-positive)]'
                                                }`}
                                            >
                                                <NumberFlow
                                                    value={stressDelta.deltaPct}
                                                    locales="es-AR"
                                                    format={{
                                                        signDisplay: 'exceptZero',
                                                        minimumFractionDigits: 1,
                                                        maximumFractionDigits: 1,
                                                    }}
                                                    suffix="%"
                                                />
                                            </div>
                                            <p className="pv2-mono text-xs text-[var(--pv2-faint)] mt-0.5 whitespace-nowrap">
                                                {stressDelta.deltaUsd >= 0 ? '+US$ ' : '−US$ '}
                                                <NumberFlow
                                                    value={Math.abs(stressDelta.deltaUsd)}
                                                    locales="es-AR"
                                                    format={{ maximumFractionDigits: 0 }}
                                                />
                                            </p>
                                        </div>
                                    </div>
                                </SpotlightCard>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ═══════════════════════════════════════════════════════════════════
                    5. CUSTODIA CERO, MODO PRIVACIDAD EN VIVO & 4 CALCULADORAS ABIERTAS
                   ═══════════════════════════════════════════════════════════════════ */}
                <section id="herramientas" className="border-b border-[var(--pv2-line)]">
                    <div className="max-w-[1160px] mx-auto px-4 sm:px-8 py-14 sm:py-20 lg:py-24 space-y-12 sm:space-y-16">
                        {/* Bloque Custodia Cero + Demo interactiva de Modo Privacidad */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                            <div className="lg:col-span-6 space-y-6 pv2-sd-from-left">
                                <div className="space-y-3">
                                    <h2 className="pv2-editorial pv2-sd-title-reveal text-[clamp(2rem,3.8vw,3.1rem)] text-[var(--pv2-ink-strong)]">
                                        Tus claves nunca salen de tu broker.
                                    </h2>
                                    <p className="text-base text-[var(--pv2-muted)] leading-relaxed">
                                        PRAGMA no conecta bancos ni comitentes. Solo analiza lo que cargás o importás en CSV.
                                    </p>
                                </div>

                                <div className="divide-y divide-[var(--pv2-line)] border-y border-[var(--pv2-line)]">
                                    {PRIVACY_PILLARS.map((item) => (
                                        <div key={item.title} className="py-4 space-y-1">
                                            <h3 className="text-sm font-semibold text-[var(--pv2-ink-strong)]">
                                                {item.title}
                                            </h3>
                                            <p className="text-xs sm:text-sm text-[var(--pv2-muted)] leading-relaxed">
                                                {item.body}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="lg:col-span-6 pv2-sd-from-right">
                                <SpotlightCard className="p-6 sm:p-8 space-y-6">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div className="flex items-center gap-2">
                                            <Lock className="w-4 h-4 text-[var(--pv2-accent)]" aria-hidden="true" />
                                            <span className="text-xs font-semibold text-[var(--pv2-ink-strong)]">
                                                Modo Privacidad en vivo
                                            </span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setPrivacyDemoHidden((prev) => !prev)}
                                            aria-pressed={privacyDemoHidden}
                                            className="pv2-btn-glass min-h-[42px] sm:min-h-0 px-4 py-2 sm:px-3.5 sm:py-1.5 rounded-full text-xs font-medium inline-flex items-center gap-2 cursor-pointer"
                                        >
                                            {privacyDemoHidden ? (
                                                <>
                                                    <Eye className="w-3.5 h-3.5 text-[var(--pv2-accent)]" aria-hidden="true" />
                                                    Mostrar saldos
                                                </>
                                            ) : (
                                                <>
                                                    <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                                                    Ocultar montos
                                                </>
                                            )}
                                        </button>
                                    </div>

                                    <div className="rounded-2xl bg-black/45 border border-[var(--pv2-line)] p-5 space-y-4">
                                        <div>
                                            <p className="text-xs font-medium text-[var(--pv2-faint)]">
                                                Patrimonio consolidado
                                            </p>
                                            <p
                                                className={`pv2-mono text-3xl font-semibold text-[var(--pv2-ink-strong)] mt-1 transition-[filter,opacity] duration-200 select-none ${
                                                    privacyDemoHidden ? 'blur-md opacity-70' : ''
                                                }`}
                                            >
                                                US$ 28.500
                                            </p>
                                        </div>

                                        <div className="divide-y divide-[var(--pv2-line)]">
                                            {[
                                                { sym: 'SPY', kind: 'STOCK' as const, qty: '10 CEDEARs', val: 'US$ 5.600' },
                                                { sym: 'AL30', kind: 'BOND' as const, qty: '7.500 VN', val: 'US$ 4.380' },
                                                { sym: 'BTC', kind: 'CRYPTO' as const, qty: '0,033 BTC', val: 'US$ 3.135' },
                                            ].map((row) => (
                                                <div key={row.sym} className="py-3 flex items-center justify-between gap-3">
                                                    <div className="flex items-center gap-2.5">
                                                        <AssetLogo symbol={row.sym} type={row.kind} className="w-7 h-7" />
                                                        <div>
                                                            <p className="pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)]">
                                                                {row.sym}
                                                            </p>
                                                            <p
                                                                className={`pv2-mono text-[11px] text-[var(--pv2-muted)] transition-[filter,opacity] duration-200 ${
                                                                    privacyDemoHidden ? 'blur-sm opacity-60' : ''
                                                                }`}
                                                            >
                                                                {row.qty}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <span
                                                        className={`pv2-mono text-sm font-medium text-[var(--pv2-ink-strong)] transition-[filter,opacity] duration-200 ${
                                                            privacyDemoHidden ? 'blur-sm opacity-60' : ''
                                                        }`}
                                                    >
                                                        {row.val}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <p className="text-xs text-[var(--pv2-muted)]">
                                        Probá tocar <strong className="text-[var(--pv2-ink-strong)]">Ocultar montos</strong>: funciona igual dentro de todo el dashboard si abrís tu cartera en público.
                                    </p>
                                </SpotlightCard>
                            </div>
                        </div>

                        {/* 4 Calculadoras gratuitas sin registro (grilla arquitectónica abierta) */}
                        <div className="space-y-6 pt-6 relative">
                            <div aria-hidden="true" className="pv2-sd-rule-expand absolute top-0 inset-x-0 h-px bg-[var(--pv2-line)]" />
                            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                                <div>
                                    <h3 className="pv2-editorial pv2-sd-title-reveal text-2xl sm:text-3xl text-[var(--pv2-ink-strong)]">
                                        Cuatro calculadoras abiertas sin registro.
                                    </h3>
                                </div>
                                <PreviewLink
                                    href="/herramientas"
                                    className="text-xs font-medium text-[var(--pv2-ink-strong)] hover:text-[var(--pv2-accent)] inline-flex items-center transition-colors duration-200"
                                >
                                    Ver todas las herramientas
                                </PreviewLink>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-y border-[var(--pv2-line)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--pv2-line)]">
                                {PUBLIC_CALCULATORS.map((calc, idx) => (
                                    <PreviewLink
                                        key={calc.slug}
                                        href={`/herramientas/${calc.slug}`}
                                        className={`pv2-sd-calc-rise pv2-sd-calc-${idx + 1} group p-5 sm:p-6 flex flex-col justify-between space-y-5 hover:bg-white/[0.025] transition-colors`}
                                    >
                                        <div className="space-y-3">
                                            <svg viewBox="0 0 40 22" className="w-10 h-[22px]" aria-hidden="true">
                                                {idx === 0 && (
                                                    <>
                                                        <path d="M2 16 Q12 6 20 12 T38 6" fill="none" stroke="var(--pv2-champagne)" strokeWidth="1.7" className="pv2-svg-draw pv2-sd-svg-scrub" />
                                                        <circle cx="38" cy="6" r="2" fill="#34d399" />
                                                    </>
                                                )}
                                                {idx === 1 && (
                                                    <>
                                                        <line x1="6" y1="18" x2="34" y2="18" stroke="rgba(255,255,255,0.22)" strokeWidth="1.4" />
                                                        <line x1="20" y1="5" x2="20" y2="18" stroke="rgba(255,255,255,0.28)" strokeWidth="1.4" />
                                                        <line x1="7" y1="10" x2="33" y2="7" stroke="var(--pv2-champagne)" strokeWidth="1.6" />
                                                    </>
                                                )}
                                                {idx === 2 && (
                                                    <>
                                                        <rect x="4" y="9" width="12" height="4" rx="1" fill="#34d399" className="pv2-bar-grow-x pv2-sd-bar-scrub" />
                                                        <rect x="20" y="9" width="16" height="4" rx="1" fill="var(--pv2-champagne)" className="pv2-bar-grow-x pv2-sd-bar-scrub" />
                                                    </>
                                                )}
                                                {idx === 3 && (
                                                    <>
                                                        <circle cx="14" cy="11" r="7" fill="none" stroke="rgba(255,255,255,0.24)" strokeWidth="2.2" />
                                                        <circle cx="14" cy="11" r="7" fill="none" stroke="#34d399" strokeWidth="2.2" strokeDasharray="28 44" className="pv2-sd-ring-scrub" />
                                                        <circle cx="28" cy="11" r="4" fill="none" stroke="var(--pv2-champagne)" strokeWidth="1.6" />
                                                    </>
                                                )}
                                            </svg>
                                            <div className="space-y-1.5">
                                                <h4 className="text-sm font-semibold text-[var(--pv2-ink-strong)] leading-snug">
                                                    {calc.title}
                                                </h4>
                                                <p className="text-xs text-[var(--pv2-muted)] leading-relaxed">
                                                    {calc.description}
                                                </p>
                                            </div>
                                        </div>
                                        <span className="text-xs font-medium text-[var(--pv2-ink)] group-hover:text-[var(--pv2-champagne)] transition-colors">
                                            Abrir calculadora
                                        </span>
                                    </PreviewLink>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* ═══════════════════════════════════════════════════════════════════
                    6. PLANES EN UN SOLO VIEWPORT + FAQs + CIERRE HORIZONTE ESMERALDA
                   ═══════════════════════════════════════════════════════════════════ */}
                <section id="planes" className="bg-[var(--pv2-bg-sunken)]">
                    <div className="max-w-[1160px] mx-auto px-4 sm:px-8 pt-10 pb-14 lg:pt-12 lg:pb-16 space-y-12">
                        {/* Bloque de 3 planes calibrado para entrar entero en 1 pantalla de escritorio */}
                        <div className="space-y-6">
                            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                                <div>
                                    <h2 className="pv2-editorial pv2-sd-title-reveal text-[clamp(1.9rem,3.4vw,2.75rem)] text-[var(--pv2-ink-strong)]">
                                        Tres planes claros, sin letra chica.
                                    </h2>
                                    <p className="text-xs sm:text-sm text-[var(--pv2-muted)] mt-1">
                                        Valores expresados en USD con cobro local en pesos por Mercado Pago.
                                    </p>
                                </div>

                                <div className="inline-flex rounded-full bg-[var(--pv2-bg-panel)] p-1 border border-[var(--pv2-line)] self-start md:self-auto shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => setIsQuarterly(false)}
                                        className={`relative min-h-[40px] sm:min-h-0 px-4 py-2 sm:py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                                            !isQuarterly
                                                ? 'text-[#080a09]'
                                                : 'text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                        }`}
                                    >
                                        {!isQuarterly && (
                                            <m.span
                                                layoutId="pricing-period-pill"
                                                transition={shouldReduceMotion ? { duration: 0 } : transitions.spring}
                                                className="absolute inset-0 rounded-full bg-[#f8faf8]"
                                            />
                                        )}
                                        <span className="relative z-10">Mensual</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setIsQuarterly(true)}
                                        className={`relative min-h-[40px] sm:min-h-0 px-4 py-2 sm:py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                                            isQuarterly
                                                ? 'text-[#080a09]'
                                                : 'text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                        }`}
                                    >
                                        {isQuarterly && (
                                            <m.span
                                                layoutId="pricing-period-pill"
                                                transition={shouldReduceMotion ? { duration: 0 } : transitions.spring}
                                                className="absolute inset-0 rounded-full bg-[#f8faf8]"
                                            />
                                        )}
                                        <span className="relative z-10">
                                            Trimestral (−{pricing.quarterlyDiscountPct}%)
                                        </span>
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
                                {/* Plan Gratis */}
                                <div className="flex pv2-sd-tier-left">
                                    <div className="w-full pv2-panel pv2-panel-interactive p-5 sm:p-6 flex flex-col justify-between">
                                        <div>
                                            <div className="flex items-center justify-between gap-2">
                                                <h3 className="text-base font-semibold text-[var(--pv2-ink-strong)]">Gratis</h3>
                                                <span className="text-[11px] font-medium text-[var(--pv2-faint)]">Inicial</span>
                                            </div>
                                            <p className="text-xs text-[var(--pv2-muted)] mt-1">
                                                Para ordenar tu cartera y empezar a documentar cada operación.
                                            </p>

                                            <div className="mt-4 pb-4 border-b border-[var(--pv2-line)]">
                                                <div className="pv2-mono text-3xl font-semibold text-[var(--pv2-ink-strong)]">
                                                    US$ 0
                                                    <span className="text-xs font-normal text-[var(--pv2-muted)]"> / mes</span>
                                                </div>
                                                <p className="text-[11px] text-[var(--pv2-faint)] mt-1">
                                                    Sin fecha de vencimiento ni tarjeta requerida.
                                                </p>
                                            </div>

                                            <ul className="mt-4 space-y-2 text-xs text-[var(--pv2-ink)]">
                                                {[
                                                    'Hasta 3 portafolios de activos',
                                                    'CEDEARs, bonos, acciones, cripto y liquidez',
                                                    'Bitácora de tesis obligatoria',
                                                    'Cotizaciones con delay de 60s',
                                                    'Importación y exportación CSV',
                                                ].map((item) => (
                                                    <li key={item} className="flex items-start gap-2">
                                                        <Check className="w-3.5 h-3.5 text-[var(--pv2-muted)] shrink-0 mt-0.5" aria-hidden="true" />
                                                        <span>{item}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        <PreviewLink
                                            href="/auth"
                                            className="pv2-btn-secondary rounded-full w-full min-h-[44px] py-3 sm:py-2.5 text-center text-xs font-semibold mt-5 inline-flex items-center justify-center"
                                        >
                                            Comenzar gratis
                                        </PreviewLink>
                                    </div>
                                </div>

                                {/* Plan PRO */}
                                <div className="flex md:-my-3 md:z-10 pv2-sd-tier-center">
                                    <div className="w-full pv2-pro-frame flex">
                                        <div className="w-full pv2-panel-pro pv2-metallic-sheen p-6 sm:p-7 flex flex-col justify-between">
                                            <span
                                                aria-hidden="true"
                                                className="pv2-sd-pro-glint pointer-events-none absolute inset-y-0 -left-1/3 w-2/3 z-[3]"
                                            />
                                            <div className="relative z-10">
                                                <div className="flex items-center justify-between gap-2">
                                                    <h3 className="pv2-editorial text-[26px] leading-none text-[var(--pv2-ink-strong)]">PRO</h3>
                                                    <span className="text-[11px] font-semibold tracking-[-0.01em] px-3 py-1 rounded-full bg-[var(--pv2-accent)] text-[var(--pv2-accent-ink)]">
                                                        Recomendado
                                                    </span>
                                                </div>
                                                <p className="text-xs text-[var(--pv2-muted)] mt-2">
                                                    Motor completo de riesgo, Deep Argentina y reportes PDF.
                                                </p>

                                                <div className="mt-5 pb-4 border-b border-white/[0.12]">
                                                    <div className="pv2-mono text-[36px] sm:text-[40px] leading-none font-semibold text-white flex items-baseline gap-1.5">
                                                        <span>US$</span>
                                                        <NumberFlow
                                                            value={proDisplayedPrice}
                                                            format={{ minimumFractionDigits: isQuarterly ? 2 : 0, maximumFractionDigits: 2 }}
                                                        />
                                                        <span className="text-xs font-normal text-[var(--pv2-muted)]">/ mes</span>
                                                    </div>
                                                    <p className="pv2-mono text-[11px] text-[var(--pv2-positive)] font-medium mt-2">
                                                        {isQuarterly
                                                            ? `US$ ${pricing.priceQuarterlyUsd} cada 3 meses (≈ $${proArsEstimate.toLocaleString('es-AR')} ARS)`
                                                            : `US$ ${pricing.priceMonthlyUsd} por mes (≈ $${proArsEstimate.toLocaleString('es-AR')} ARS)`}
                                                    </p>
                                                    <p className="text-[11px] text-[var(--pv2-faint)] mt-0.5">
                                                        En pesos vía Mercado Pago, sin dólar tarjeta.
                                                    </p>
                                                </div>

                                                <ul className="mt-4 space-y-2.5 text-xs text-[var(--pv2-ink-strong)]">
                                                    {[
                                                        'Portafolios ilimitados con actualización cada 3s',
                                                        'Sharpe, Alpha, Beta, Drawdown y Radar',
                                                        'Simulador macro y Deep Argentina',
                                                        'Leak Finder y calendario de dividendos',
                                                        'Alertas ilimitadas por email y exportación PDF',
                                                    ].map((item) => (
                                                        <li key={item} className="flex items-start gap-2">
                                                            <Check className="w-3.5 h-3.5 text-[var(--pv2-accent)] shrink-0 mt-0.5" aria-hidden="true" />
                                                            <span>{item}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>

                                            <PreviewLink
                                                href="/auth?plan=pro"
                                                className="relative z-10 pv2-btn-white text-xs rounded-full w-full min-h-[46px] py-3 text-center font-semibold mt-6 inline-flex items-center justify-center"
                                            >
                                                Activar PRO
                                            </PreviewLink>
                                        </div>
                                    </div>
                                </div>

                                {/* Plan Enterprise */}
                                <div className="flex pv2-sd-tier-right">
                                    <div className="w-full pv2-panel pv2-panel-interactive p-5 sm:p-6 flex flex-col justify-between">
                                        <div>
                                            <div className="flex items-center justify-between gap-2">
                                                <h3 className="text-base font-semibold text-[var(--pv2-ink-strong)]">Enterprise</h3>
                                                <span className="text-[11px] font-medium text-[var(--pv2-faint)]">Equipos</span>
                                            </div>
                                            <p className="text-xs text-[var(--pv2-muted)] mt-1">
                                                Para asesorías independientes, gestoras y family offices.
                                            </p>

                                            <div className="mt-4 pb-4 border-b border-[var(--pv2-line)]">
                                                <div className="pv2-mono text-2xl sm:text-3xl font-semibold text-[var(--pv2-ink-strong)]">
                                                    A medida
                                                </div>
                                                <p className="text-[11px] text-[var(--pv2-faint)] mt-1.5">
                                                    Presupuesto según carteras y volumen.
                                                </p>
                                            </div>

                                            <ul className="mt-4 space-y-2 text-xs text-[var(--pv2-ink)]">
                                                {[
                                                    'Todo lo incluido en PRO',
                                                    'Gestión multi-cliente aislada',
                                                    'Reportes institucionales en PDF',
                                                    'Integración con brokers AR y API',
                                                    'Onboarding dedicado y SLA',
                                                ].map((item) => (
                                                    <li key={item} className="flex items-start gap-2">
                                                        <Check className="w-3.5 h-3.5 text-[var(--pv2-muted)] shrink-0 mt-0.5" aria-hidden="true" />
                                                        <span>{item}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        <PreviewLink
                                            href="/contact"
                                            className="pv2-btn-secondary rounded-full w-full min-h-[44px] py-3 sm:py-2.5 text-center text-xs font-semibold mt-5 inline-flex items-center justify-center"
                                        >
                                            Contactar equipo
                                        </PreviewLink>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Preguntas frecuentes */}
                        <div className="pt-12 relative grid grid-cols-1 lg:grid-cols-12 gap-8">
                            <div aria-hidden="true" className="pv2-sd-rule-expand absolute top-0 inset-x-0 h-px bg-[var(--pv2-line)]" />
                            <div className="lg:col-span-4 space-y-2">
                                <h3 className="pv2-heading pv2-sd-title-reveal text-xl text-[var(--pv2-ink-strong)]">
                                    Preguntas frecuentes
                                </h3>
                                <p className="text-sm text-[var(--pv2-muted)]">
                                    Cobro local en pesos, baja en 1 clic y resguardo total de tus datos.
                                </p>
                            </div>
                            <div className="lg:col-span-8 divide-y divide-[var(--pv2-line)] border-y border-[var(--pv2-line)]">
                                {FAQS.map((faq, idx) => {
                                    const isOpen = openFaq === idx
                                    return (
                                        <div key={faq.q} className="group/faq pv2-sd-faq-row">
                                            <button
                                                type="button"
                                                aria-expanded={isOpen}
                                                onClick={() => setOpenFaq(isOpen ? null : idx)}
                                                className="w-full py-4 px-2 -mx-2 rounded-lg flex items-center justify-between gap-4 text-left cursor-pointer transition-colors duration-200 hover:bg-white/[0.025]"
                                            >
                                                <span className="text-sm sm:text-base font-medium text-[var(--pv2-ink-strong)] group-hover/faq:text-white transition-colors">
                                                    {faq.q}
                                                </span>
                                                <span
                                                    aria-hidden="true"
                                                    className={`inline-flex items-center justify-center w-6 h-6 rounded-full border border-white/10 text-[var(--pv2-ink-strong)] shrink-0 transition-[transform,border-color,background-color] duration-200 ease-[var(--pv2-ease-out)] group-hover/faq:border-white/30 ${
                                                        isOpen ? 'rotate-45 bg-white/10 border-white/30' : ''
                                                    }`}
                                                >
                                                    <Plus className="w-3.5 h-3.5" />
                                                </span>
                                            </button>
                                            <AnimatePresence initial={false}>
                                                {isOpen && (
                                                    <m.div
                                                        key="faq-body"
                                                        initial={{ height: 0, opacity: 0 }}
                                                        animate={{ height: 'auto', opacity: 1 }}
                                                        exit={{ height: 0, opacity: 0 }}
                                                        transition={
                                                            shouldReduceMotion
                                                                ? { duration: 0.14, ease: REVEAL_EASE }
                                                                : { duration: 0.24, ease: REVEAL_EASE }
                                                        }
                                                        className="overflow-hidden"
                                                    >
                                                        <p className="pb-4 text-sm text-[var(--pv2-muted)] leading-relaxed max-w-[68ch]">
                                                            {faq.a}
                                                        </p>
                                                    </m.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>

                        {/* Cierre artístico con horizonte esmeralda */}
                        <div
                            ref={horizonCtaRef}
                            className="pv2-sd-cinema-reveal relative overflow-hidden rounded-[28px] border border-[var(--pv2-line)] px-6 py-16 sm:px-12 sm:py-24 text-center"
                        >
                            <m.div
                                aria-hidden="true"
                                style={shouldReduceMotion ? undefined : { scale: horizonScale }}
                                className="pointer-events-none absolute inset-0"
                            >
                                <Image
                                    src="/preview-v2/cta-horizon-emerald.jpg"
                                    alt=""
                                    fill
                                    sizes="100vw"
                                    className="object-cover object-center opacity-85"
                                />
                                <div
                                    className="absolute inset-0"
                                    style={{
                                        background:
                                            'linear-gradient(180deg, rgba(8,10,9,0.52) 0%, rgba(8,10,9,0.72) 100%)',
                                    }}
                                />
                            </m.div>

                            <div className="relative z-10 max-w-2xl mx-auto space-y-6">
                                <h2 className="pv2-editorial pv2-sd-title-reveal text-[clamp(2.2rem,5vw,3.9rem)] text-[var(--pv2-ink-strong)]">
                                    Dejá de invertir de memoria.
                                </h2>
                                <p className="text-sm sm:text-base text-[#c7d0ca] max-w-lg mx-auto leading-relaxed">
                                    Cargá tu primera cartera en menos de dos minutos o recorré el dashboard interactivo con datos de ejemplo.
                                </p>
                                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1 max-w-sm sm:max-w-none mx-auto">
                                    <PreviewLink
                                        href="/auth"
                                        className="pv2-btn-white text-xs sm:text-[13px] font-semibold rounded-full w-full sm:w-auto min-h-[46px] px-7 py-3.5 inline-flex items-center justify-center"
                                    >
                                        Crear cuenta gratis
                                    </PreviewLink>
                                    <PreviewLink
                                        href="/dashmock"
                                        className="pv2-btn-glass text-xs sm:text-[13px] font-semibold rounded-full w-full sm:w-auto min-h-[46px] px-7 py-3.5 inline-flex items-center justify-center"
                                    >
                                        Abrir dashboard demo
                                    </PreviewLink>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>
            {footer && (
                <div className="bg-[var(--pv2-bg)] border-t border-[var(--pv2-line)]">
                    {footer}
                </div>
            )}
            </div>
        </div>
    )
}
