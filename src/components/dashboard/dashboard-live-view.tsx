'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import NumberFlow from '@number-flow/react'
import { ArrowRight, Clock, Newspaper, RotateCcw, SlidersHorizontal } from 'lucide-react'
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
import { usePrices, useSettings } from '@/context/price-context'
import { useSimulation } from '@/context/simulation-context'
import { usePortfolioMetrics } from '@/hooks/use-portfolio-metrics'
import { usePortfolioVariations } from '@/hooks/use-portfolio-variations'
import { EnrichedTransaction, SerializedAssetPosition, processPortfolio, serializePositions } from '@/lib/finance'
import { AssetLogo } from '@/components/ui/asset-logo'
import { PdfReportTemplate } from '@/components/dashboard/pdf-report-template'
import { PragmaMetallicCard } from '@/components/preview-v2/pragma-metallic-card'
import { AllocationRingSculptural } from '@/components/preview-v2/dashmock-widgets'
import {
    buildClassBreakdown,
    computeCompositeHealth,
    fmtDashboardMoney,
    fmtSignedPct,
    getHealthTone,
    getPerformanceTone,
    normalizeClassBucket,
    toLogoKind,
    toSculpturalRingRows,
} from '@/lib/dashboard-presenter'
import type { DemoAssetClass } from '@/components/preview-v2/demo-data'

export interface RecentThesisSummary {
    id: string
    symbol: string
    assetType: string
    strategy: string
    horizon: string
    conviction: number
    notes: string
    createdAt: string
}

interface BenchmarkPoint {
    date: string
    portfolio: number
    spy: number
    btc?: number
}

interface LiveNewsArticle {
    uuid: string
    title: string
    publisher: string
    link: string
    providerPublishTime: number
    thumbnail?: string | null
    relatedTickers?: string[]
}

function buildNewsReaderHref(art: LiveNewsArticle): string {
    const params = new URLSearchParams({
        src: art.link,
        pub: art.publisher || 'PRAGMA News',
        ts: String(art.providerPublishTime || Math.floor(Date.now() / 1000)),
        t: art.title,
    })
    if (art.thumbnail) params.set('thumb', art.thumbnail)
    return `/dashboard/news/${encodeURIComponent(art.uuid || 'article')}?${params.toString()}`
}

interface DashboardLiveViewProps {
    initialPositions: SerializedAssetPosition[]
    transactions: EnrichedTransaction[]
    portfolioName?: string
    portfolioId?: string
    hiddenClasses?: string[]
    isPro?: boolean
    recentTheses?: RecentThesisSummary[]
}

const CHART_STYLE = {
    stroke: '#34d399',
    fillTop: '#22c55e',
    muted: '#8b948e',
    grid: 'rgba(255, 255, 255, 0.06)',
    tooltipBg: '#101312',
    tooltipBorder: 'rgba(255, 255, 255, 0.16)',
    tick: '#9aa39d',
} as const

function buildMiniSparkline(symbol: string, positive: boolean): string {
    const seed = symbol.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
    const pts = Array.from({ length: 7 }, (_, i) => {
        const t = i / 6
        const drift = positive ? 13 - t * 9 : 5 + t * 9
        const wave = Math.sin(seed * 0.4 + i * 1.45) * 2.4
        const y = Math.max(2, Math.min(16, drift + wave))
        return `${(i * 8.5).toFixed(1)},${y.toFixed(1)}`
    })
    return pts.join(' ')
}

function formatRelativeAgo(epochSec: number): string {
    if (!epochSec) return 'reciente'
    const diffMin = Math.max(1, Math.floor((Date.now() - epochSec * 1000) / 60000))
    if (diffMin < 60) return `hace ${diffMin}m`
    if (diffMin < 1440) return `hace ${Math.floor(diffMin / 60)}h`
    return `hace ${Math.floor(diffMin / 1440)}d`
}

export function DashboardLiveView({
    initialPositions,
    transactions,
    portfolioName,
    hiddenClasses = [],
    isPro = false,
    recentTheses = [],
}: DashboardLiveViewProps) {
    const router = useRouter()
    const { prices = {}, exchangeRates = {}, dolarRates = {} } = usePrices()
    const {
        privacyMode,
        preferredFx,
        displayCurrency: currency,
    } = useSettings()
    const { active: simActive, toggleSimulation, adjustments, resetSimulation } = useSimulation()

    const [mounted, setMounted] = useState(false)
    const [heroRange, setHeroRange] = useState<'7D' | '30D' | '90D' | '1A'>('1A')
    const [holdingsView, setHoldingsView] = useState<'visual' | 'table'>('visual')
    const [hoveredClass, setHoveredClass] = useState<DemoAssetClass | null>(null)
    const [spotlightThesisIdx, setSpotlightThesisIdx] = useState(0)

    const [benchmarkRaw, setBenchmarkRaw] = useState<BenchmarkPoint[]>([])
    const [benchmarkLoading, setBenchmarkLoading] = useState(false)
    const [newsArticles, setNewsArticles] = useState<LiveNewsArticle[]>([])
    const [newsLoading, setNewsLoading] = useState(true)

    useEffect(() => {
        setMounted(true)
    }, [])

    // Snapshot estable de precios para el radar/anillo (evita saltos en cada tick de 1s)
    const [priceSnapshot, setPriceSnapshot] = useState<Record<string, number>>({})
    useEffect(() => {
        if (Object.keys(prices).length > 0) {
            setPriceSnapshot(prices)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [transactions])

    const hasPrices = Object.keys(prices).length > 0
    useEffect(() => {
        if (hasPrices && Object.keys(priceSnapshot).length === 0) {
            setPriceSnapshot(prices)
        }
    }, [hasPrices, priceSnapshot, prices])

    const sharedPositions = useMemo(() => {
        if (!transactions || transactions.length === 0) return initialPositions || []
        return serializePositions(processPortfolio(transactions, exchangeRates))
    }, [transactions, exchangeRates, initialPositions])

    const { radarData: stableRadarData } = usePortfolioMetrics({
        transactions,
        exchangeRates,
        prices: priceSnapshot,
        dolarRates,
        currency,
        simActive,
        adjustments,
        preferredFx,
        hiddenClasses,
        precomputedPositions: sharedPositions,
    })

    const {
        netWorth,
        totalCost,
        globalROI,
        globalUnrealizedPL,
        valuedPositions,
    } = usePortfolioMetrics({
        transactions,
        exchangeRates,
        prices,
        dolarRates,
        currency,
        simActive,
        adjustments,
        preferredFx,
        hiddenClasses,
        precomputedPositions: sharedPositions,
    })

    const netWorthNum = netWorth.toNumber()
    const totalCostNum = totalCost.toNumber()
    const unrealizedPlNum = globalUnrealizedPL.toNumber()

    const { variations } = usePortfolioVariations({
        transactions,
        exchangeRates,
        dolarRates,
        liveNetWorth: netWorthNum,
        currency,
        preferredFx,
        isPro,
    })

    const activeBenchmarkPositions = useMemo(() => {
        return sharedPositions.filter((p) => p.type !== 'FIAT' && !hiddenClasses.includes(p.type))
    }, [sharedPositions, hiddenClasses])

    const benchmarkKey = useMemo(() => {
        return activeBenchmarkPositions
            .slice()
            .sort((a, b) => b.totalCost - a.totalCost)
            .slice(0, 3)
            .map((p) => `${p.symbol}:${Math.round(p.totalCost)}`)
            .join('|')
    }, [activeBenchmarkPositions])

    useEffect(() => {
        if (!benchmarkKey) {
            setBenchmarkRaw([])
            return
        }
        let cancelled = false
        setBenchmarkLoading(true)

        fetch('/api/analytics/benchmark', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ positions: activeBenchmarkPositions }),
        })
            .then(async (res) => {
                if (!res.ok) return null
                return res.json()
            })
            .then((data) => {
                if (!cancelled && data?.chart && Array.isArray(data.chart)) {
                    setBenchmarkRaw(data.chart)
                }
            })
            .catch(() => {
                if (!cancelled) setBenchmarkRaw([])
            })
            .finally(() => {
                if (!cancelled) setBenchmarkLoading(false)
            })

        return () => {
            cancelled = true
        }
    }, [benchmarkKey, activeBenchmarkPositions])

    const topSymbolsParam = useMemo(() => {
        const syms = valuedPositions
            .filter((p) => p.type !== 'FIAT' && p.symbol !== 'LIQUIDEZ')
            .slice(0, 5)
            .map((p) => p.symbol)
        return syms.length > 0 ? syms.join(',') : '_GLOBAL'
    }, [valuedPositions])

    useEffect(() => {
        let cancelled = false
        setNewsLoading(true)

        fetch(`/api/news?symbols=${encodeURIComponent(topSymbolsParam)}`)
            .then(async (res) => {
                if (!res.ok) return { news: [] }
                return res.json()
            })
            .then((data) => {
                if (!cancelled && Array.isArray(data?.news)) {
                    setNewsArticles(data.news.slice(0, 4))
                }
            })
            .catch(() => {
                if (!cancelled) setNewsArticles([])
            })
            .finally(() => {
                if (!cancelled) setNewsLoading(false)
            })

        return () => {
            cancelled = true
        }
    }, [topSymbolsParam])

    const classSummary = useMemo(
        () => buildClassBreakdown(valuedPositions, currency),
        [valuedPositions, currency],
    )

    const ringRows = useMemo(
        () => toSculpturalRingRows(valuedPositions, currency),
        [valuedPositions, currency],
    )

    const radarScore = useMemo(
        () => computeCompositeHealth(stableRadarData),
        [stableRadarData],
    )
    const healthTone = getHealthTone(radarScore)

    const topPositions = useMemo(() => {
        const total = ringRows.reduce((acc, r) => acc + r.valueUsd, 0) || 1
        return [...valuedPositions]
            .sort((a, b) => {
                const va = currency === 'ARS' ? (a.currentValueARS ?? a.currentValue) : a.currentValue
                const vb = currency === 'ARS' ? (b.currentValueARS ?? b.currentValue) : b.currentValue
                return vb - va
            })
            .slice(0, 5)
            .map((pos) => {
                const displayValue = currency === 'ARS' ? (pos.currentValueARS ?? pos.currentValue) : pos.currentValue
                const bucket = normalizeClassBucket(pos.type, pos.symbol)
                return {
                    ...pos,
                    displayValue,
                    weightPct: (displayValue / total) * 100,
                    bucket,
                    logoType: toLogoKind(pos.type, pos.symbol),
                }
            })
    }, [valuedPositions, ringRows, currency])

    const bestPosition = useMemo(() => {
        const candidates = valuedPositions.filter((p) => p.type !== 'FIAT' && p.symbol !== 'LIQUIDEZ')
        if (candidates.length === 0) return null
        return candidates.reduce((best, cur) =>
            cur.unrealizedPLPercent > best.unrealizedPLPercent ? cur : best,
        )
    }, [valuedPositions])

    const heroSeries = useMemo(() => {
        const baseAnchor = totalCostNum > 0 ? totalCostNum : Math.max(netWorthNum, 1)
        const sliceByRange: Record<'7D' | '30D' | '90D' | '1A', number> = {
            '7D': 6,
            '30D': 22,
            '90D': 64,
            '1A': 365,
        }
        if (benchmarkRaw.length > 1) {
            const count = sliceByRange[heroRange]
            const sliced = benchmarkRaw.slice(-count)
            const firstPt = sliced[0]
            const basePortRet = firstPt ? firstPt.portfolio : 0
            const baseSpyRet = firstPt ? firstPt.spy : 0
            return sliced.map((pt, idx) => {
                const isLast = idx === sliced.length - 1
                const relPort = ((1 + pt.portfolio / 100) / Math.max(0.01, 1 + basePortRet / 100)) - 1
                const relSpy = ((1 + pt.spy / 100) / Math.max(0.01, 1 + baseSpyRet / 100)) - 1
                const dateObj = new Date(pt.date)
                const label = isLast
                    ? 'Hoy'
                    : Number.isNaN(dateObj.getTime())
                        ? String(idx + 1)
                        : dateObj.toLocaleDateString('es-AR', { day: '2-digit', month: 'short' })
                return {
                    label,
                    cartera: isLast ? Math.round(netWorthNum) : Math.round(baseAnchor * (1 + relPort)),
                    sp500: Math.round(baseAnchor * (1 + relSpy)),
                }
            })
        }
        return [
            { label: 'Base', cartera: Math.round(baseAnchor), sp500: Math.round(baseAnchor) },
            { label: 'Hoy', cartera: Math.round(netWorthNum), sp500: Math.round(baseAnchor) },
        ]
    }, [benchmarkRaw, heroRange, totalCostNum, netWorthNum])

    const formatMoney = useCallback(
        (v: number, signed = false) => {
            const formatted = fmtDashboardMoney(Math.abs(v), currency)
            if (v < 0) return `-${formatted}`
            if (signed && v > 0) return `+${formatted}`
            return formatted
        },
        [currency],
    )

    const heroDelta =
        heroSeries.length >= 2
            ? heroSeries[heroSeries.length - 1].cartera - heroSeries[0].cartera
            : unrealizedPlNum
    const heroPositive = heroDelta > 0 ? true : heroDelta < 0 ? false : globalROI >= 0
    const heroTone = getPerformanceTone(heroPositive)

    const variationSummary = useMemo(() => {
        const parts: string[] = []
        if (variations['1D']) parts.push(`24H ${fmtSignedPct(variations['1D'].pct)}`)
        if (variations['7D']) parts.push(`7D ${fmtSignedPct(variations['7D'].pct)}`)
        if (variations['1M']) parts.push(`30D ${fmtSignedPct(variations['1M'].pct)}`)
        return parts.join(' · ')
    }, [variations])

    if (!mounted) {
        return (
            <div className="space-y-6 animate-pulse" suppressHydrationWarning>
                <div className="h-72 rounded-2xl bg-[#101312] border border-[var(--pv2-line)]" />
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    <div className="lg:col-span-7 h-80 rounded-2xl bg-[#101312] border border-[var(--pv2-line)]" />
                    <div className="lg:col-span-5 h-80 rounded-2xl bg-[#101312] border border-[var(--pv2-line)]" />
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6" suppressHydrationWarning>
            {/* Hidden PDF Report Payload Template (consumido por TopHeader -> Exportar PDF) */}
            <PdfReportTemplate
                netWorth={netWorthNum}
                totalCost={totalCostNum}
                globalROI={globalROI}
                globalUnrealizedPL={unrealizedPlNum}
                currency={currency}
                positions={valuedPositions}
                portfolioName={portfolioName}
            />

            {/* Header de sección */}
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
                        Resumen patrimonial
                    </h1>
                    <p className="text-sm text-[var(--pv2-muted)] mt-0.5">
                        {portfolioName && portfolioName !== 'Global'
                            ? `Cuenta activa: ${portfolioName} · CEDEARs, bonos soberanos, cripto y liquidez.`
                            : 'Consolidación de CEDEARs, bonos soberanos, cripto y liquidez en una sola unidad.'}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={toggleSimulation}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                            simActive
                                ? 'bg-[var(--pv2-warning-soft)] border-amber-400/35 text-[var(--pv2-warning)]'
                                : 'border-white/[0.09] bg-white/[0.03] hover:bg-white/[0.07] text-[var(--pv2-ink-strong)]'
                        }`}
                    >
                        <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{simActive ? 'Simulación activa' : 'Simular escenario'}</span>
                    </button>

                    {simActive && (
                        <button
                            type="button"
                            onClick={resetSimulation}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-400/30 bg-black/40 text-[11px] pv2-mono font-semibold text-[var(--pv2-warning)] hover:opacity-85 transition-opacity cursor-pointer"
                        >
                            <RotateCcw className="w-3 h-3" aria-hidden="true" />
                            <span>Restablecer</span>
                        </button>
                    )}

                    <Link
                        href="/dashboard/positions"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/[0.09] bg-white/[0.03] hover:bg-white/[0.07] text-xs font-medium text-[var(--pv2-ink-strong)] transition-colors"
                    >
                        <span>Ver cartera</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                </div>
            </div>

            {/* Banda 1: Escenario Atelier 3 zonas — Patrimonio + Curva vs S&P 500 + Tarjeta Metálica */}
            <div id="tour-net-worth" className="pv2-dash-stage relative overflow-hidden p-4 sm:p-6 lg:p-7">
                <Image
                    src="/preview-v2/sculpture-monolith-gold.jpg"
                    alt=""
                    fill
                    sizes="(max-width: 1280px) 100vw, 1440px"
                    className="object-cover object-right opacity-[0.15] pointer-events-none"
                />
                <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none"
                    style={{
                        background:
                            'linear-gradient(98deg, rgba(11,14,13,0.92) 0%, rgba(11,14,13,0.78) 56%, rgba(11,14,13,0.86) 100%)',
                    }}
                />
                <div className="relative z-10 grid grid-cols-1 xl:grid-cols-12 gap-7 xl:gap-0 items-center xl:divide-x xl:divide-[var(--pv2-line)]">
                    {/* Columna izquierda: Patrimonio, variaciones, barra segmentada y KPIs */}
                    <div className="xl:col-span-4 xl:pr-7 space-y-5 min-w-0">
                        <div className="min-w-0">
                            <p className="text-xs font-medium text-[var(--pv2-muted)]">
                                Patrimonio neto total ({currency})
                            </p>
                            <div className="pv2-sensitive-lg mt-1.5 pv2-mono text-[clamp(1.7rem,2.35vw,2.65rem)] leading-tight font-semibold text-[var(--pv2-ink-strong)] tracking-tight whitespace-nowrap overflow-hidden">
                                <NumberFlow
                                    value={Math.max(0, Math.round(netWorthNum))}
                                    format={{
                                        style: 'currency',
                                        currency,
                                        maximumFractionDigits: 0,
                                    }}
                                    locales="es-AR"
                                />
                            </div>
                            <div className="flex flex-wrap items-center gap-2.5 mt-3">
                                <span
                                    className={`pv2-mono text-xs font-semibold px-2.5 py-0.5 rounded-md ${
                                        globalROI >= 0
                                            ? 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]'
                                            : 'bg-[var(--pv2-negative-soft)] text-[var(--pv2-negative)]'
                                    }`}
                                >
                                    {fmtSignedPct(globalROI)} vs. costo
                                </span>
                                {variationSummary && (
                                    <span className="pv2-mono text-xs text-[var(--pv2-muted)]">
                                        {variationSummary}
                                    </span>
                                )}
                            </div>

                            {classSummary.items.length > 0 && (
                                <div className="mt-4 space-y-2">
                                    <div className="h-2.5 rounded-full overflow-hidden flex gap-0.5 bg-white/[0.04] p-0.5 border border-white/[0.05]">
                                        {classSummary.items.map((item, idx) => {
                                            const dimmed = hoveredClass !== null && hoveredClass !== item.cls
                                            return (
                                                <button
                                                    key={item.cls}
                                                    type="button"
                                                    onMouseEnter={() => setHoveredClass(item.cls)}
                                                    onMouseLeave={() => setHoveredClass(null)}
                                                    onClick={() =>
                                                        setHoveredClass((prev) => (prev === item.cls ? null : item.cls))
                                                    }
                                                    style={{
                                                        width: `${Math.max(item.pct, 2)}%`,
                                                        backgroundColor: item.color,
                                                        animationDelay: `${idx * 60}ms`,
                                                    }}
                                                    className={`pv2-bar-grow-x h-full rounded-full transition-opacity duration-150 cursor-pointer ${
                                                        dimmed ? 'opacity-30' : 'opacity-100'
                                                    }`}
                                                    aria-label={`${item.label}: ${item.pct.toFixed(1)}%`}
                                                />
                                            )
                                        })}
                                    </div>
                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--pv2-muted)]">
                                        {classSummary.items.map((item) => {
                                            const isHovered = hoveredClass === item.cls
                                            return (
                                                <button
                                                    key={item.cls}
                                                    type="button"
                                                    onMouseEnter={() => setHoveredClass(item.cls)}
                                                    onMouseLeave={() => setHoveredClass(null)}
                                                    onClick={() =>
                                                        setHoveredClass((prev) => (prev === item.cls ? null : item.cls))
                                                    }
                                                    className={`inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 sm:py-0.5 transition-colors cursor-pointer ${
                                                        isHovered ? 'bg-white/[0.07] text-[var(--pv2-ink-strong)]' : ''
                                                    }`}
                                                >
                                                    <span
                                                        className="w-1.5 h-1.5 rounded-full"
                                                        style={{ backgroundColor: item.color }}
                                                    />
                                                    <span>{item.label}</span>
                                                    <span className={`pv2-mono text-[var(--pv2-ink)] ${isHovered ? 'pv2-sensitive' : ''}`}>
                                                        {isHovered ? formatMoney(item.value) : `${item.pct.toFixed(0)}%`}
                                                    </span>
                                                </button>
                                            )
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-1 min-[360px]:grid-cols-2 border-t border-[var(--pv2-line)] pt-2">
                            <div className="min-w-0 py-2.5 min-[360px]:pr-3 min-[360px]:border-r border-b border-[var(--pv2-line)] space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                    <p className="text-[11px] text-[var(--pv2-muted)] whitespace-nowrap">Costo base</p>
                                    <span className="w-2 h-[2px] rounded-full bg-[var(--pv2-champagne)]/75 shrink-0" />
                                </div>
                                <p className="pv2-sensitive pv2-mono text-sm font-semibold text-[var(--pv2-ink-strong)] whitespace-nowrap">
                                    {formatMoney(totalCostNum)}
                                </p>
                            </div>
                            <div className="min-w-0 py-2.5 min-[360px]:pl-3 border-b border-[var(--pv2-line)] flex items-center justify-between gap-2">
                                <div className="min-w-0 space-y-1">
                                    <p className="text-[11px] text-[var(--pv2-muted)] whitespace-nowrap">Resultado</p>
                                    <p
                                        className={`pv2-sensitive pv2-mono text-sm font-semibold whitespace-nowrap ${
                                            unrealizedPlNum >= 0
                                                ? 'text-[var(--pv2-positive)]'
                                                : 'text-[var(--pv2-negative)]'
                                        }`}
                                    >
                                        {formatMoney(unrealizedPlNum, true)}
                                    </p>
                                </div>
                                <svg viewBox="0 0 36 18" className="hidden min-[380px]:block w-9 h-4 shrink-0" aria-hidden="true">
                                    <polyline
                                        fill="none"
                                        stroke={unrealizedPlNum >= 0 ? '#34d399' : '#f87171'}
                                        strokeWidth="1.7"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        className="pv2-svg-draw"
                                        points={unrealizedPlNum >= 0 ? '2,15 11,11 20,12 28,5 34,3' : '2,4 11,7 20,6 28,12 34,15'}
                                    />
                                </svg>
                            </div>
                            <div className="min-w-0 py-2.5 min-[360px]:pt-2.5 min-[360px]:pb-0 min-[360px]:pr-3 min-[360px]:border-r border-b min-[360px]:border-b-0 border-[var(--pv2-line)] flex items-center justify-between gap-2">
                                <div className="min-w-0 space-y-1">
                                    <p className="text-[11px] text-[var(--pv2-muted)] whitespace-nowrap">Exposición USD</p>
                                    <p className="pv2-mono text-sm font-semibold text-[var(--pv2-ink-strong)] whitespace-nowrap">
                                        {classSummary.usdSharePct.toLocaleString('es-AR')}% USD
                                    </p>
                                </div>
                                <svg viewBox="0 0 32 32" className="hidden min-[380px]:block w-7 h-7 sm:w-8 sm:h-8 -rotate-90 shrink-0" aria-hidden="true">
                                    <circle cx="16" cy="16" r="12" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="2.8" />
                                    <circle
                                        cx="16"
                                        cy="16"
                                        r="12"
                                        fill="none"
                                        stroke="var(--pv2-champagne)"
                                        strokeWidth="2.8"
                                        strokeLinecap="round"
                                        strokeDasharray={`${((classSummary.usdSharePct / 100) * 75.4).toFixed(1)} 75.4`}
                                    />
                                </svg>
                            </div>
                            <div className="min-w-0 pt-2.5 min-[360px]:pl-3 flex items-center justify-between gap-2">
                                <div className="min-w-0 space-y-1">
                                    <p className="text-[11px] text-[var(--pv2-muted)] whitespace-nowrap">Mejor activo</p>
                                    <p
                                        title={bestPosition ? `${bestPosition.symbol} ${fmtSignedPct(bestPosition.unrealizedPLPercent)}` : undefined}
                                        className={`pv2-mono text-sm font-semibold truncate ${
                                            bestPosition && bestPosition.unrealizedPLPercent < 0
                                                ? 'text-[var(--pv2-negative)]'
                                                : 'text-[var(--pv2-positive)]'
                                        }`}
                                    >
                                        {bestPosition ? `${bestPosition.symbol} ${fmtSignedPct(bestPosition.unrealizedPLPercent)}` : '—'}
                                    </p>
                                </div>
                                {bestPosition && (
                                    <AssetLogo
                                        symbol={bestPosition.symbol}
                                        type={toLogoKind(bestPosition.type, bestPosition.symbol)}
                                        className="w-6 h-6 shrink-0"
                                    />
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Centro: Gráfico comparativo Cartera vs S&P 500 */}
                    <div className="xl:col-span-5 xl:px-7 space-y-3 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-5 text-xs text-[var(--pv2-muted)]">
                                <span className="flex items-center gap-2">
                                    <span className={`w-3 h-0.5 ${heroTone.legendClass}`} /> Cartera
                                </span>
                                <span className="flex items-center gap-2">
                                    <span className="w-3 h-0.5 bg-[var(--pv2-chart-muted)]" /> S&amp;P 500
                                </span>
                                <span className="hidden sm:flex items-center gap-2">
                                    <span className="w-3 border-t border-dashed border-white/30" /> Costo base
                                </span>
                            </div>
                            <div className="inline-flex rounded-lg bg-black/45 p-0.5 border border-[var(--pv2-line)]">
                                {(['7D', '30D', '90D', '1A'] as const).map((r) => (
                                    <button
                                        key={r}
                                        type="button"
                                        onClick={() => setHeroRange(r)}
                                        className={`relative px-2.5 py-1 rounded-md pv2-mono text-xs transition-colors cursor-pointer ${
                                            heroRange === r
                                                ? 'bg-[#f8faf8] text-[#080a09] font-semibold'
                                                : 'text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                        }`}
                                    >
                                        {r}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <figure
                            role="img"
                            aria-label={`Evolución ${heroRange} de cartera comparada con S&P 500`}
                            className="h-[235px] sm:h-[260px] w-full min-w-0 relative"
                        >
                            {benchmarkLoading && benchmarkRaw.length === 0 && (
                                <span className="absolute top-2 left-2 z-10 pv2-mono text-[10px] px-2 py-0.5 rounded bg-black/60 border border-[var(--pv2-line)] text-[var(--pv2-muted)]">
                                    Sincronizando histórico…
                                </span>
                            )}
                            <ResponsiveContainer width="100%" height="100%">
                                <ComposedChart data={heroSeries} margin={{ top: 10, right: 6, left: 0, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="dashLiveHeroGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor={heroTone.fillTop} stopOpacity={0.22} />
                                            <stop offset="100%" stopColor={heroTone.fillTop} stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={CHART_STYLE.grid} />
                                    <XAxis
                                        dataKey="label"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: CHART_STYLE.tick, fontSize: 11.5 }}
                                        interval="preserveStartEnd"
                                    />
                                    <YAxis
                                        orientation="right"
                                        width={56}
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{
                                            fill: CHART_STYLE.tick,
                                            fontSize: 10.5,
                                            opacity: privacyMode ? 0.14 : 1,
                                        }}
                                        domain={['auto', 'auto']}
                                        tickFormatter={(val: number) =>
                                            currency === 'USD'
                                                ? val >= 1000 ? `$${(val / 1000).toFixed(1)}k` : `$${val}`
                                                : val >= 1000000 ? `$${(val / 1000000).toFixed(1)}M` : `$${Math.round(val / 1000)}k`
                                        }
                                    />
                                    {totalCostNum > 0 && (
                                        <ReferenceLine
                                            y={totalCostNum}
                                            stroke="rgba(255,255,255,0.18)"
                                            strokeDasharray="3 4"
                                        />
                                    )}
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: CHART_STYLE.tooltipBg,
                                            borderColor: CHART_STYLE.tooltipBorder,
                                            borderRadius: 10,
                                            fontFamily: 'var(--pv2-font-mono)',
                                            fontSize: 12,
                                            color: '#f8faf8',
                                            filter: privacyMode ? 'blur(5px)' : undefined,
                                        }}
                                        formatter={(value: unknown, name: unknown) => [
                                            fmtDashboardMoney(Number(value), currency),
                                            String(name),
                                        ]}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="sp500"
                                        name="S&P 500"
                                        stroke={CHART_STYLE.muted}
                                        strokeWidth={1.5}
                                        strokeDasharray="4 4"
                                        dot={false}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="cartera"
                                        name="Cartera"
                                        stroke={heroTone.stroke}
                                        strokeWidth={2}
                                        fill="url(#dashLiveHeroGrad)"
                                    />
                                </ComposedChart>
                            </ResponsiveContainer>
                        </figure>
                    </div>

                    {/* Derecha: Tarjeta Metálica PRAGMA viva */}
                    <div className="xl:col-span-3 xl:pl-7">
                        <PragmaMetallicCard
                            compact
                            privacyMode={privacyMode}
                            netWorthDisplay={
                                <NumberFlow
                                    value={Math.max(0, Math.round(netWorthNum))}
                                    format={{
                                        style: 'currency',
                                        currency,
                                        maximumFractionDigits: 0,
                                    }}
                                    locales="es-AR"
                                />
                            }
                            roiLabel={fmtSignedPct(globalROI)}
                            roiPositive={globalROI >= 0}
                            usdSharePct={classSummary.usdSharePct}
                            healthScore={radarScore}
                            assetCount={valuedPositions.length}
                            currencyLabel={currency === 'USD' ? 'USD' : 'ARS / MEP'}
                            classSegments={classSummary.items.map((item) => ({
                                label: item.label,
                                pct: item.pct,
                                color: item.color,
                            }))}
                        />
                    </div>
                </div>
            </div>

            {/* Banda 2: Principales posiciones + Distribución escultural */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                <div className="pv2-dash-panel lg:col-span-7 p-4 sm:p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                Principales posiciones
                            </h2>
                            <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                                Top 5 por peso relativo y tendencia
                            </p>
                        </div>
                        <div className="flex items-center gap-2.5">
                            <div className="inline-flex rounded-lg bg-white/[0.04] p-0.5 border border-[var(--pv2-line)]">
                                {(['visual', 'table'] as const).map((mode) => (
                                    <button
                                        key={mode}
                                        type="button"
                                        onClick={() => setHoldingsView(mode)}
                                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                                            holdingsView === mode
                                                ? 'bg-[#f8faf8] text-[#080a09] font-semibold'
                                                : 'text-[var(--pv2-ink)] hover:text-[var(--pv2-ink-strong)]'
                                        }`}
                                    >
                                        {mode === 'visual' ? 'Visual' : 'Tabla'}
                                    </button>
                                ))}
                            </div>
                            <Link
                                href="/dashboard/positions"
                                className="text-xs font-medium text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] transition-colors"
                            >
                                Ver cartera
                            </Link>
                        </div>
                    </div>

                    {topPositions.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-[var(--pv2-line)] bg-white/[0.02] p-6 text-center space-y-3">
                            <p className="text-sm font-medium text-[var(--pv2-ink-strong)]">
                                Todavía no tenés posiciones activas
                            </p>
                            <p className="text-xs text-[var(--pv2-muted)] max-w-sm mx-auto">
                                Cargá tu primera operación o importá movimientos desde tu broker para valuar tu cartera en vivo.
                            </p>
                            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                                <button
                                    type="button"
                                    onClick={() => window.dispatchEvent(new CustomEvent('open-quick-add-modal'))}
                                    className="pv2-btn-white px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                                >
                                    Registrar operación
                                </button>
                                <Link
                                    href="/dashboard/transactions"
                                    className="pv2-btn-secondary px-4 py-2 rounded-lg text-xs font-medium"
                                >
                                    Importar CSV
                                </Link>
                            </div>
                        </div>
                    ) : holdingsView === 'visual' ? (
                        <div className="space-y-2">
                            {topPositions.map((pos, idx) => {
                                const accentHex =
                                    pos.bucket === 'BOND'
                                        ? '#d6be92'
                                        : pos.bucket === 'CRYPTO'
                                          ? '#739e86'
                                          : pos.bucket === 'FIAT'
                                            ? '#5d6662'
                                            : '#e4e8e5'
                                const barScale = Math.min(1, Math.max(0.14, pos.weightPct / 24))
                                const classTag =
                                    pos.bucket === 'BOND'
                                        ? 'Bono AR'
                                        : pos.bucket === 'CRYPTO'
                                          ? 'Cripto'
                                          : pos.bucket === 'FIAT'
                                            ? 'Liquidez'
                                            : 'CEDEAR / Acción'

                                return (
                                    <Link
                                        key={pos.symbol}
                                        href={`/dashboard/positions?symbol=${encodeURIComponent(pos.symbol)}`}
                                        className="pv2-dash-well group relative w-full overflow-hidden px-3.5 py-2.5 flex items-center justify-between gap-3 text-left [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 hover:border-white/[0.16] transition-[transform,border-color] duration-150 ease-[var(--pv2-ease-out)]"
                                    >
                                        <span
                                            aria-hidden="true"
                                            style={{
                                                transform: `scaleX(${barScale})`,
                                                backgroundColor: accentHex,
                                                animationDelay: `${idx * 55}ms`,
                                            }}
                                            className="pv2-bar-grow-x pointer-events-none absolute inset-y-0 left-0 w-full origin-left opacity-[0.08]"
                                        />
                                        <div className="relative z-10 flex items-center gap-3 min-w-0">
                                            <AssetLogo symbol={pos.symbol} type={pos.logoType} className="w-7 h-7 shrink-0" />
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <span className="pv2-mono text-xs sm:text-[13px] font-semibold text-[var(--pv2-ink-strong)] whitespace-nowrap truncate max-w-[130px]">
                                                        {pos.symbol}
                                                    </span>
                                                    <span className="pv2-mono text-[0.6875rem] px-1.5 py-0.5 rounded bg-white/[0.05] text-[var(--pv2-muted)] whitespace-nowrap">
                                                        {classTag}
                                                    </span>
                                                </div>
                                                <p className="pv2-mono text-[11px] text-[var(--pv2-muted)] mt-0.5">
                                                    {pos.weightPct.toFixed(1)}% de cartera
                                                </p>
                                            </div>
                                        </div>

                                        <div className="relative z-10 flex items-center gap-4 shrink-0">
                                            <svg viewBox="0 0 64 22" className="hidden sm:block w-16 h-[22px]" aria-hidden="true">
                                                <polyline
                                                    fill="none"
                                                    stroke={pos.unrealizedPLPercent >= 0 ? '#34d399' : '#f87171'}
                                                    strokeWidth="1.7"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    className="pv2-svg-draw"
                                                    points={buildMiniSparkline(pos.symbol, pos.unrealizedPLPercent >= 0)}
                                                />
                                            </svg>
                                            <div className="text-right">
                                                <p className="pv2-sensitive pv2-mono text-xs sm:text-[13px] font-semibold text-[var(--pv2-ink-strong)] whitespace-nowrap">
                                                    {formatMoney(pos.displayValue)}
                                                </p>
                                                <span
                                                    className={`inline-block pv2-mono text-[11px] font-semibold px-1.5 py-0.5 rounded mt-0.5 ${
                                                        pos.unrealizedPLPercent >= 0
                                                            ? 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]'
                                                            : 'bg-[var(--pv2-negative-soft)] text-[var(--pv2-negative)]'
                                                    }`}
                                                >
                                                    {fmtSignedPct(pos.unrealizedPLPercent)}
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                )
                            })}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-[var(--pv2-line)] text-[11px] text-[var(--pv2-faint)]">
                                        <th className="py-2 pr-2 sm:pr-3 font-medium">Activo</th>
                                        <th className="py-2 px-3 font-medium text-center hidden sm:table-cell">7D</th>
                                        <th className="py-2 px-2 sm:px-3 font-medium text-right">Peso</th>
                                        <th className="py-2 px-2 sm:px-3 font-medium text-right">Valor</th>
                                        <th className="py-2 pl-2 sm:pl-3 font-medium text-right">Retorno</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[var(--pv2-line-soft)] text-xs sm:text-sm">
                                    {topPositions.map((pos) => (
                                        <tr
                                            key={pos.symbol}
                                            onClick={() => router.push(`/dashboard/positions?symbol=${encodeURIComponent(pos.symbol)}`)}
                                            className="hover:bg-white/[0.03] transition-colors cursor-pointer"
                                        >
                                            <td className="py-2.5 pr-2 sm:pr-3">
                                                <div className="flex items-center gap-2 sm:gap-2.5">
                                                    <AssetLogo symbol={pos.symbol} type={pos.logoType} className="w-6 h-6 shrink-0" />
                                                    <span className="pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)] whitespace-nowrap max-w-[125px] truncate">
                                                        {pos.symbol}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="py-2.5 px-3 hidden sm:table-cell">
                                                <div className="flex justify-center">
                                                    <svg viewBox="0 0 52 18" className="w-[52px] h-[18px]" aria-hidden="true">
                                                        <polyline
                                                            fill="none"
                                                            stroke={pos.unrealizedPLPercent >= 0 ? '#34d399' : '#f87171'}
                                                            strokeWidth="1.6"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            className="pv2-svg-draw"
                                                            points={buildMiniSparkline(pos.symbol, pos.unrealizedPLPercent >= 0)}
                                                        />
                                                    </svg>
                                                </div>
                                            </td>
                                            <td className="py-2.5 px-2 sm:px-3 text-right whitespace-nowrap">
                                                <span className="pv2-mono text-xs text-[var(--pv2-muted)]">
                                                    {pos.weightPct.toFixed(1)}%
                                                </span>
                                            </td>
                                            <td className="py-2.5 px-2 sm:px-3 text-right pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)] whitespace-nowrap">
                                                <span className="pv2-sensitive">{formatMoney(pos.displayValue)}</span>
                                            </td>
                                            <td
                                                className={`py-2.5 pl-2 sm:pl-3 text-right pv2-mono text-xs font-semibold whitespace-nowrap ${
                                                    pos.unrealizedPLPercent >= 0 ? 'text-[var(--pv2-positive)]' : 'text-[var(--pv2-negative)]'
                                                }`}
                                            >
                                                {fmtSignedPct(pos.unrealizedPLPercent)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div id="tour-allocation-chart" className="pv2-dash-panel lg:col-span-5 p-4 sm:p-6">
                    <AllocationRingSculptural
                        rows={ringRows}
                        fmtMoney={(v) => formatMoney(v)}
                        onViewHeatmap={() => router.push('/dashboard/heatmap')}
                    />
                </div>
            </div>

            {/* Banda 3: Salud Patrimonial + Spotlight de Tesis + Noticias Reales */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                <div className="pv2-dash-panel lg:col-span-5 p-4 sm:p-6 flex flex-col justify-between space-y-4">
                    <Link
                        id="tour-coherence-radar"
                        href="/dashboard/analytics"
                        className="pv2-dash-well group w-full p-3.5 flex items-center gap-4 text-left [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 hover:border-white/[0.15] transition-[transform,border-color] duration-150 ease-[var(--pv2-ease-out)]"
                    >
                        <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
                            <svg viewBox="0 0 60 60" className="w-14 h-14 -rotate-90" aria-hidden="true">
                                <circle cx="30" cy="30" r="24" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="4" />
                                <circle
                                    cx="30"
                                    cy="30"
                                    r="24"
                                    fill="none"
                                    stroke={valuedPositions.length > 0 ? healthTone.hex : 'rgba(255,255,255,0.18)'}
                                    strokeWidth="4"
                                    strokeLinecap="round"
                                    className="pv2-svg-draw"
                                    strokeDasharray={`${((radarScore / 100) * 150.8).toFixed(1)} 150.8`}
                                />
                            </svg>
                            <span
                                className={`absolute pv2-mono text-xs font-semibold ${
                                    valuedPositions.length > 0 ? healthTone.textClass : 'text-[var(--pv2-ink-strong)]'
                                }`}
                            >
                                {valuedPositions.length > 0 ? radarScore.toFixed(0) : '—'}
                            </span>
                        </div>
                        <div className="flex-1 min-w-0 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-[var(--pv2-ink-strong)]">
                                    Salud patrimonial
                                </span>
                                <span className="inline-flex items-center gap-1.5 shrink-0">
                                    {valuedPositions.length > 0 && (
                                        <span className={`pv2-mono text-[10px] font-semibold px-1.5 py-0.5 rounded ${healthTone.softClass}`}>
                                            {healthTone.label}
                                        </span>
                                    )}
                                    <span className="pv2-mono text-[11px] font-semibold text-[var(--pv2-champagne)]">
                                        {valuedPositions.length > 0 ? 'Ver radar' : 'Sin datos'}
                                    </span>
                                </span>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-5 gap-x-3 gap-y-2 sm:gap-1.5">
                                {stableRadarData.map((d, idx) => (
                                    <div key={d.subject} className="space-y-1 min-w-0">
                                        <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                                            <div
                                                style={{
                                                    width: valuedPositions.length > 0 ? `${d.A}%` : '0%',
                                                    animationDelay: `${idx * 50}ms`,
                                                }}
                                                className={`pv2-bar-grow-x h-full rounded-full ${getHealthTone(d.A).bgClass}`}
                                            />
                                        </div>
                                        <span className="block truncate text-[0.6875rem] text-[var(--pv2-muted)] sm:text-[var(--pv2-faint)]">
                                            {d.subject}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </Link>

                    {recentTheses.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-[var(--pv2-line)] bg-white/[0.02] p-4 space-y-2">
                            <p className="text-xs font-medium text-[var(--pv2-ink-strong)]">
                                Sin tesis registradas aún
                            </p>
                            <p className="text-xs text-[var(--pv2-muted)]">
                                Documentá el motivo y convicción de tu próxima operación para auditar tu disciplina.
                            </p>
                            <button
                                type="button"
                                onClick={() => window.dispatchEvent(new CustomEvent('open-quick-add-modal'))}
                                className="text-xs font-medium text-[var(--pv2-accent)] hover:underline cursor-pointer"
                            >
                                Registrar primera tesis
                            </button>
                        </div>
                    ) : (() => {
                        const activeThesis = recentTheses[spotlightThesisIdx % recentTheses.length] ?? recentTheses[0]
                        return (
                            <div className="space-y-3 pt-1">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="inline-flex items-center gap-1 rounded-lg bg-black/45 p-0.5 border border-[var(--pv2-line)]">
                                        {recentTheses.slice(0, 3).map((th, idx) => (
                                            <button
                                                key={th.id}
                                                type="button"
                                                onClick={() => setSpotlightThesisIdx(idx)}
                                                className={`px-2 py-0.5 rounded-md pv2-mono text-[11px] max-w-[96px] truncate transition-colors cursor-pointer ${
                                                    spotlightThesisIdx % recentTheses.length === idx
                                                        ? 'bg-[#f8faf8] text-[#080a09] font-semibold'
                                                        : 'text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                                }`}
                                            >
                                                {th.symbol}
                                            </button>
                                        ))}
                                    </div>
                                    <Link
                                        href="/dashboard/audit"
                                        className="text-xs font-medium text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] transition-colors"
                                    >
                                        Abrir bitácora
                                    </Link>
                                </div>

                                {activeThesis && (
                                    <Link
                                        href={`/dashboard/audit?q=${encodeURIComponent(activeThesis.symbol)}`}
                                        className="pv2-dash-well block w-full p-3.5 text-left hover:border-white/[0.15] transition-colors space-y-2"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <AssetLogo
                                                    symbol={activeThesis.symbol}
                                                    type={toLogoKind(activeThesis.assetType, activeThesis.symbol)}
                                                    className="w-5 h-5 shrink-0"
                                                />
                                                <span className="pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)] truncate">
                                                    {activeThesis.symbol} · {activeThesis.strategy}
                                                </span>
                                            </div>
                                            <span className="pv2-mono text-[0.6875rem] font-semibold px-2 py-0.5 rounded bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)] shrink-0">
                                                Convicción {activeThesis.conviction}/5
                                            </span>
                                        </div>
                                        <p className="text-xs text-[var(--pv2-muted)] leading-relaxed line-clamp-2">
                                            “{activeThesis.notes || `${activeThesis.horizon} · Registrada el ${new Date(activeThesis.createdAt).toLocaleDateString('es-AR')}`}”
                                        </p>
                                    </Link>
                                )}
                            </div>
                        )
                    })()}
                </div>

                {/* Noticias filtradas por los símbolos reales de tu cartera */}
                <div id="tour-news-feed" className="pv2-dash-panel lg:col-span-7 p-4 sm:p-6 flex flex-col justify-between space-y-4">
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                            <Newspaper className="w-4 h-4 text-[var(--pv2-accent)] shrink-0" aria-hidden="true" />
                            <div>
                                <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                    Últimas noticias de tu cartera
                                </h2>
                                <p className="text-xs text-[var(--pv2-muted)]">
                                    Titulares en vivo vinculados a tus activos
                                </p>
                            </div>
                        </div>
                        <Link
                            href="/dashboard/news"
                            className="text-xs font-medium text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] transition-colors shrink-0"
                        >
                            Ver todas
                        </Link>
                    </div>

                    {newsLoading ? (
                        <div className="space-y-2.5">
                            {[1, 2, 3].map((n) => (
                                <div key={n} className="h-16 rounded-xl bg-white/[0.03] border border-[var(--pv2-line)] animate-pulse" />
                            ))}
                        </div>
                    ) : newsArticles.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-[var(--pv2-line)] bg-white/[0.02] p-6 text-center space-y-2 my-auto">
                            <p className="text-xs font-medium text-[var(--pv2-ink-strong)]">Sin titulares disponibles en este momento</p>
                            <p className="text-xs text-[var(--pv2-muted)]">Podés explorar noticias generales desde la sección Noticias.</p>
                            <Link href="/dashboard/news" className="inline-block text-xs font-medium text-[var(--pv2-accent)] hover:underline">
                                Ir a Noticias de mercado
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {newsArticles.map((art) => (
                                <Link
                                    key={art.uuid}
                                    href={buildNewsReaderHref(art)}
                                    className="pv2-dash-well group p-3 flex flex-col justify-between gap-2 hover:border-white/[0.16] transition-colors"
                                >
                                    <div className="flex items-center justify-between gap-2 text-[11px]">
                                        <span className="font-medium text-[var(--pv2-muted)] truncate">{art.publisher}</span>
                                        <span className="inline-flex items-center gap-1 pv2-mono text-[var(--pv2-faint)] shrink-0">
                                            <Clock className="w-3 h-3" aria-hidden="true" />
                                            {formatRelativeAgo(art.providerPublishTime)}
                                        </span>
                                    </div>
                                    <p className="text-xs font-medium text-[var(--pv2-ink-strong)] group-hover:text-[var(--pv2-accent)] leading-snug line-clamp-2 transition-colors">
                                        {art.title}
                                    </p>
                                    {art.relatedTickers && art.relatedTickers.length > 0 && (
                                        <div className="flex flex-wrap gap-1 pt-0.5">
                                            {art.relatedTickers.slice(0, 3).map((t) => (
                                                <span key={t} className="pv2-mono text-[10px] px-1.5 py-0.5 rounded bg-white/[0.05] text-[var(--pv2-accent)]">
                                                    {t}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
