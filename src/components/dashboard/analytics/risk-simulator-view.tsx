'use client'

import { useMemo, useState, useEffect } from 'react'
import Decimal from 'decimal.js'
import NumberFlow from '@number-flow/react'
import { HelpCircle } from 'lucide-react'
import {
    Area,
    AreaChart,
    CartesianGrid,
    Line,
    LineChart,
    ReferenceLine,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts'
import { usePrices, useSettings } from '@/context/price-context'
import { usePortfolioMetrics } from '@/hooks/use-portfolio-metrics'
import { calculateCompoundInterest } from '@/lib/simulation-engine'
import { EnrichedTransaction, SerializedAssetPosition, processPortfolio, serializePositions } from '@/lib/finance'
import { CoherenceRadarSculptural } from '@/components/preview-v2/dashmock-widgets'
import {
    computeCompositeHealth,
    fmtDashboardMoney,
    fmtSignedPct,
    getPerformanceTone,
    normalizeClassBucket,
} from '@/lib/dashboard-presenter'

interface BenchmarkApiResponse {
    chart: Array<{ date: string; portfolio: number; spy: number; btc?: number }>
    metrics: {
        portfolio: { sharpe: number; volatility: number; maxDrawdown: number; totalReturn: number }
        benchmark: { sharpe: number; volatility: number; maxDrawdown: number; totalReturn: number }
    } | null
}

const CHART_STYLE = {
    stroke: '#34d399',
    muted: '#8b948e',
    btc: '#fbbf24',
    grid: 'rgba(255, 255, 255, 0.06)',
    tooltipBg: '#101312',
    tooltipBorder: 'rgba(255, 255, 255, 0.16)',
    tick: '#9aa39d',
} as const

function InfoHint({ text }: { text: string }) {
    const [open, setOpen] = useState(false)
    return (
        <span className="group relative inline-flex items-center align-middle ml-1.5">
            <button
                type="button"
                aria-label={text}
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
                onBlur={() => setOpen(false)}
                className="text-[var(--pv2-faint)] hover:text-[var(--pv2-ink-strong)] inline-flex items-center justify-center rounded-full cursor-pointer"
            >
                <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span
                role="tooltip"
                className={`pointer-events-none origin-bottom absolute bottom-full left-0 sm:left-1/2 sm:-translate-x-1/2 mb-2 w-56 p-2.5 rounded-xl bg-[#161a18] border border-white/15 text-[#e4e8e5] text-xs font-normal leading-snug transition-[opacity,transform] duration-150 z-40 shadow-xl ${
                    open
                        ? 'opacity-100 scale-100'
                        : 'opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 group-focus-within:opacity-100 group-focus-within:scale-100'
                }`}
            >
                {text}
            </span>
        </span>
    )
}

interface RiskSimulatorViewProps {
    transactions: EnrichedTransaction[]
    initialPositions: SerializedAssetPosition[]
    hiddenClasses?: string[]
}

export function RiskSimulatorView({
    transactions,
    initialPositions,
    hiddenClasses = [],
}: RiskSimulatorViewProps) {
    const { prices = {}, exchangeRates = {}, dolarRates = {} } = usePrices()
    const { displayCurrency: currency, preferredFx, privacyMode } = useSettings()

    const [showSpyBench, setShowSpyBench] = useState(true)
    const [showBtcBench, setShowBtcBench] = useState(true)
    const [benchmarkState, setBenchmarkState] = useState<{
        key: string
        data: BenchmarkApiResponse | null
    } | null>(null)

    // Controles del simulador macro
    const [shockCedears, setShockCedears] = useState(0)
    const [shockBonds, setShockBonds] = useState(0)
    const [shockCrypto, setShockCrypto] = useState(0)
    const [shockMepDeval, setShockMepDeval] = useState(0)

    // Proyección de interés compuesto
    const [monthlyContrib, setMonthlyContrib] = useState(400)
    const [annualRate, setAnnualRate] = useState(9)
    const [horizonYears, setHorizonYears] = useState<5 | 10 | 20>(10)

    const sharedPositions = useMemo(() => {
        if (!transactions || transactions.length === 0) return initialPositions || []
        return serializePositions(processPortfolio(transactions, exchangeRates))
    }, [transactions, exchangeRates, initialPositions])

    const { netWorth, valuedPositions, radarData } = usePortfolioMetrics({
        transactions,
        exchangeRates,
        prices,
        dolarRates,
        currency,
        simActive: false,
        adjustments: {},
        preferredFx,
        hiddenClasses,
        precomputedPositions: sharedPositions,
    })

    const netWorthNum = netWorth.toNumber()
    const radarScore = useMemo(() => computeCompositeHealth(radarData), [radarData])

    const activeNonFiat = useMemo(
        () => sharedPositions.filter((p) => p.type !== 'FIAT' && !hiddenClasses.includes(p.type)),
        [sharedPositions, hiddenClasses],
    )

    const benchKey = useMemo(
        () =>
            activeNonFiat
                .slice()
                .sort((a, b) => b.totalCost - a.totalCost)
                .slice(0, 3)
                .map((p) => `${p.symbol}:${Math.round(p.totalCost)}`)
                .join('|'),
        [activeNonFiat],
    )

    useEffect(() => {
        if (!benchKey) return
        let cancelled = false

        fetch('/api/analytics/benchmark', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ positions: activeNonFiat }),
        })
            .then(async (res) => (res.ok ? res.json() : null))
            .then((data) => {
                if (!cancelled) setBenchmarkState({ key: benchKey, data: data ?? null })
            })
            .catch(() => {
                if (!cancelled) setBenchmarkState({ key: benchKey, data: null })
            })

        return () => {
            cancelled = true
        }
    }, [benchKey, activeNonFiat])

    const simActive =
        shockCedears !== 0 || shockBonds !== 0 || shockCrypto !== 0 || shockMepDeval !== 0

    const resetShocks = () => {
        setShockCedears(0)
        setShockBonds(0)
        setShockCrypto(0)
        setShockMepDeval(0)
    }

    // Cálculo determinista de estrés macro con Decimal.js sobre las posiciones reales
    const simulatedSummary = useMemo(() => {
        let baseTotal = new Decimal(0)
        let stressedTotal = new Decimal(0)

        for (const pos of valuedPositions) {
            const val = new Decimal(
                currency === 'ARS' ? (pos.currentValueARS ?? pos.currentValue) : pos.currentValue,
            )
            baseTotal = baseTotal.plus(val)

            const bucket = normalizeClassBucket(pos.type, pos.symbol)
            let shockPct = 0
            if (bucket === 'CEDEAR') shockPct = shockCedears
            else if (bucket === 'BOND') shockPct = shockBonds
            else if (bucket === 'CRYPTO') shockPct = shockCrypto

            const assetFactor = new Decimal(1).plus(new Decimal(shockPct).div(100))
            // Un salto cambiario en MEP aprecia activos en USD al medirse en ARS
            const fxFactor =
                currency === 'ARS' && !(bucket === 'FIAT' && pos.symbol.toUpperCase() === 'ARS')
                    ? new Decimal(1).plus(new Decimal(shockMepDeval).div(100))
                    : new Decimal(1)

            const after = val.times(assetFactor).times(fxFactor)
            stressedTotal = stressedTotal.plus(Decimal.max(0, after))
        }

        const baseNum = baseTotal.toNumber()
        const stressedNum = stressedTotal.toNumber()
        const delta = stressedTotal.minus(baseTotal).toNumber()
        const deltaPct = baseTotal.gt(0)
            ? stressedTotal.minus(baseTotal).div(baseTotal).times(100).toNumber()
            : 0

        return { baseNum, stressedNum, delta, deltaPct }
    }, [valuedPositions, currency, shockCedears, shockBonds, shockCrypto, shockMepDeval])

    const projectionSeries = useMemo(() => {
        const baseCapital = Math.max(0, Math.round(netWorthNum))
        const contribScaled =
            currency === 'ARS'
                ? Math.round(monthlyContrib * (dolarRates?.bolsa?.venta || 1200))
                : monthlyContrib
        return calculateCompoundInterest(baseCapital, contribScaled, annualRate, horizonYears)
    }, [netWorthNum, monthlyContrib, annualRate, horizonYears, currency, dolarRates])

    const finalProjection =
        projectionSeries[projectionSeries.length - 1]?.total ?? Math.round(netWorthNum)

    const benchLoading = Boolean(benchKey) && benchmarkState?.key !== benchKey
    const effectiveBenchmark =
        benchKey && benchmarkState?.key === benchKey ? benchmarkState.data : null

    const backtestChart = useMemo(() => {
        if (!effectiveBenchmark?.chart) return []
        return effectiveBenchmark.chart.map((pt) => ({
            date: pt.date.slice(5),
            portfolio: Number(pt.portfolio.toFixed(2)),
            spy: Number(pt.spy.toFixed(2)),
            btc: Number((pt.btc ?? 0).toFixed(2)),
        }))
    }, [effectiveBenchmark])

    const metrics = effectiveBenchmark?.metrics
    const excessAlpha =
        metrics ? metrics.portfolio.totalReturn - metrics.benchmark.totalReturn : null
    const backtestLastReturn =
        backtestChart.length > 0 ? backtestChart[backtestChart.length - 1].portfolio : 0
    const backtestTone = getPerformanceTone(backtestLastReturn >= 0)

    const kpiCards = [
        {
            label: 'Sharpe Ratio',
            val: metrics ? metrics.portfolio.sharpe.toFixed(2).replace('.', ',') : '—',
            toneClass: !metrics
                ? 'text-[var(--pv2-ink-strong)]'
                : metrics.portfolio.sharpe >= 1
                  ? 'text-[var(--pv2-positive)]'
                  : metrics.portfolio.sharpe >= 0
                    ? 'text-[var(--pv2-warning)]'
                    : 'text-[var(--pv2-negative)]',
            hint: 'Retorno ajustado por volatilidad asumida sobre tus principales activos.',
        },
        {
            label: 'Exceso vs. S&P 500',
            val: excessAlpha !== null ? fmtSignedPct(excessAlpha) : '—',
            toneClass: excessAlpha === null
                ? 'text-[var(--pv2-ink-strong)]'
                : excessAlpha >= 0
                  ? 'text-[var(--pv2-positive)]'
                  : 'text-[var(--pv2-negative)]',
            hint: 'Diferencia de rendimiento acumulado a 1 año frente al índice S&P 500.',
        },
        {
            label: 'Retorno 1A (Top 3)',
            val: metrics ? fmtSignedPct(metrics.portfolio.totalReturn) : '—',
            toneClass: !metrics
                ? 'text-[var(--pv2-ink-strong)]'
                : metrics.portfolio.totalReturn >= 0
                  ? 'text-[var(--pv2-positive)]'
                  : 'text-[var(--pv2-negative)]',
            hint: 'Evolución acumulada a 1 año ponderada por tus principales posiciones cotizantes.',
        },
        {
            label: 'Max Drawdown',
            val: metrics ? `-${Math.abs(metrics.portfolio.maxDrawdown).toFixed(1).replace('.', ',')}%` : '—',
            toneClass: !metrics
                ? 'text-[var(--pv2-ink-strong)]'
                : Math.abs(metrics.portfolio.maxDrawdown) >= 20
                  ? 'text-[var(--pv2-negative)]'
                  : Math.abs(metrics.portfolio.maxDrawdown) >= 10
                    ? 'text-[var(--pv2-warning)]'
                    : 'text-[var(--pv2-ink-strong)]',
            hint: 'Máxima caída histórica desde un máximo hasta el valle subsiguiente.',
        },
        {
            label: 'Volatilidad anual',
            val: metrics ? `${metrics.portfolio.volatility.toFixed(1).replace('.', ',')}%` : '—',
            toneClass: !metrics
                ? 'text-[var(--pv2-ink-strong)]'
                : metrics.portfolio.volatility >= 30
                  ? 'text-[var(--pv2-negative)]'
                  : metrics.portfolio.volatility >= 18
                    ? 'text-[var(--pv2-warning)]'
                    : 'text-[var(--pv2-ink-strong)]',
            hint: 'Desviación estándar anualizada estimada en base al último año.',
        },
    ]

    return (
        <div className="space-y-6">
            {/* Barra superior del workspace */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="pv2-heading text-lg sm:text-xl text-[var(--pv2-ink-strong)]">
                        Riesgo cuantitativo y Simulador macro
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--pv2-muted)] mt-0.5">
                        Métricas reales sobre tus posiciones, backtesting vs. S&amp;P 500 / BTC y pruebas de estrés.
                    </p>
                </div>
                {simActive && (
                    <button
                        type="button"
                        onClick={resetShocks}
                        className="px-3.5 py-1.5 rounded-lg border border-amber-400/35 bg-[var(--pv2-warning-soft)] text-xs font-medium text-[var(--pv2-warning)] hover:opacity-85 transition-opacity cursor-pointer"
                    >
                        Restablecer shocks macro
                    </button>
                )}
            </div>

            {/* 5 KPIs cuantitativos */}
            <div id="tour-analysis-section" className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
                {kpiCards.map((kpi, idx) => (
                    <div
                        key={kpi.label}
                        className={`pv2-dash-panel p-4 space-y-1 ${idx === 4 ? 'col-span-2 lg:col-span-1' : ''}`}
                    >
                        <p className="text-xs text-[var(--pv2-muted)] flex items-center">
                            {kpi.label}
                            <InfoHint text={kpi.hint} />
                        </p>
                        <p className={`pv2-mono text-xl font-semibold ${kpi.toneClass}`}>
                            {kpi.val}
                        </p>
                    </div>
                ))}
            </div>

            {/* Fila 1: Backtesting comparado + Simulador Macro */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div id="tour-tab-benchmark" className="pv2-dash-panel lg:col-span-7 p-4 sm:p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h3 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                Backtesting comparado (1 año)
                            </h3>
                            <p className="text-xs text-[var(--pv2-muted)]">
                                Rendimiento acumulado porcentual frente a S&amp;P 500 y Bitcoin.
                            </p>
                        </div>
                        <div className="flex gap-1.5">
                            <button
                                type="button"
                                onClick={() => setShowSpyBench((v) => !v)}
                                className={`px-3 py-1 rounded-lg text-xs border transition-colors cursor-pointer ${
                                    showSpyBench
                                        ? 'bg-white/[0.08] border-white/25 text-[var(--pv2-ink-strong)]'
                                        : 'border-[var(--pv2-line)] text-[var(--pv2-faint)]'
                                }`}
                            >
                                S&amp;P 500
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowBtcBench((v) => !v)}
                                className={`px-3 py-1 rounded-lg text-xs border transition-colors cursor-pointer ${
                                    showBtcBench
                                        ? 'bg-[var(--pv2-warning-soft)] border-amber-400/35 text-[var(--pv2-warning)]'
                                        : 'border-[var(--pv2-line)] text-[var(--pv2-faint)]'
                                }`}
                            >
                                Bitcoin
                            </button>
                        </div>
                    </div>

                    {benchLoading ? (
                        <div className="h-[260px] rounded-xl bg-white/[0.02] border border-[var(--pv2-line)] animate-pulse" />
                    ) : backtestChart.length === 0 ? (
                        <div className="h-[260px] rounded-xl border border-dashed border-[var(--pv2-line)] flex items-center justify-center p-6 text-center">
                            <p className="text-xs text-[var(--pv2-muted)] max-w-sm">
                                Agregá acciones, CEDEARs o cripto con historial de mercado para trazar tu backtesting contra S&amp;P 500 y Bitcoin.
                            </p>
                        </div>
                    ) : (
                        <figure
                            role="img"
                            aria-label="Backtesting comparado a 1 año entre tu cartera, S&P 500 y Bitcoin"
                            className="h-[260px] w-full min-w-0"
                        >
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={backtestChart} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={CHART_STYLE.grid} />
                                    <XAxis dataKey="date" axisLine={false} tickLine={false} minTickGap={28} tick={{ fill: CHART_STYLE.tick, fontSize: 11 }} />
                                    <YAxis width={42} axisLine={false} tickLine={false} tick={{ fill: CHART_STYLE.tick, fontSize: 11 }} tickFormatter={(v) => `${v}%`} />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: CHART_STYLE.tooltipBg,
                                            borderColor: CHART_STYLE.tooltipBorder,
                                            borderRadius: 12,
                                            fontFamily: 'var(--pv2-font-mono)',
                                            fontSize: 12,
                                            color: '#f8faf8',
                                        }}
                                        formatter={(value: unknown, name: unknown) => [`${value}%`, String(name)]}
                                    />
                                    <ReferenceLine y={0} stroke="rgba(255,255,255,0.16)" strokeDasharray="3 4" />
                                    <Line type="monotone" dataKey="portfolio" name="Cartera" stroke={backtestTone.stroke} strokeWidth={2.4} dot={false} />
                                    {showSpyBench && (
                                        <Line type="monotone" dataKey="spy" name="S&P 500" stroke={CHART_STYLE.muted} strokeWidth={1.6} strokeDasharray="4 4" dot={false} />
                                    )}
                                    {showBtcBench && (
                                        <Line type="monotone" dataKey="btc" name="Bitcoin" stroke={CHART_STYLE.btc} strokeWidth={1.5} dot={false} />
                                    )}
                                </LineChart>
                            </ResponsiveContainer>
                        </figure>
                    )}
                </div>

                {/* Simulador macro interactivo sobre tenencias reales */}
                <div id="tour-tab-stress" className="pv2-dash-panel lg:col-span-5 p-4 sm:p-6 flex flex-col justify-between space-y-5">
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                Simulador de estrés macro
                            </h3>
                            <div className="flex flex-wrap gap-1.5">
                                {[
                                    { label: 'Crisis', s: -25, b: -20, c: -45, m: 30 },
                                    { label: 'MEP +35%', s: 0, b: -10, c: 0, m: 35 },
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
                                            onClick={() => {
                                                setShockCedears(p.s)
                                                setShockBonds(p.b)
                                                setShockCrypto(p.c)
                                                setShockMepDeval(p.m)
                                            }}
                                            aria-pressed={isPresetActive}
                                            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                                                isPresetActive
                                                    ? 'bg-[#f8faf8] border-[#f8faf8] text-[#080a09] font-semibold'
                                                    : 'border-[var(--pv2-line-strong)] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                            }`}
                                        >
                                            {p.label}
                                        </button>
                                    )
                                })}
                            </div>
                        </div>

                        <div className="space-y-3.5 pt-2">
                            {[
                                { label: 'Acciones y CEDEARs', val: shockCedears, set: setShockCedears, min: -60, max: 30 },
                                { label: 'Bonos AR (AL30/GD30)', val: shockBonds, set: setShockBonds, min: -50, max: 30 },
                                { label: 'Cripto', val: shockCrypto, set: setShockCrypto, min: -70, max: 40 },
                                { label: 'Salto brecha MEP', val: shockMepDeval, set: setShockMepDeval, min: 0, max: 80 },
                            ].map((ctrl) => (
                                <div key={ctrl.label} className="space-y-1">
                                    <div className="flex justify-between text-xs">
                                        <span className="text-[var(--pv2-ink)]">{ctrl.label}</span>
                                        <span
                                            className={`pv2-mono font-semibold ${
                                                ctrl.val > 0
                                                    ? 'text-[var(--pv2-positive)]'
                                                    : ctrl.val < 0
                                                      ? 'text-[var(--pv2-negative)]'
                                                      : 'text-[var(--pv2-ink-strong)]'
                                            }`}
                                        >
                                            {ctrl.val > 0 ? `+${ctrl.val}%` : `${ctrl.val}%`}
                                        </span>
                                    </div>
                                    <input
                                        type="range"
                                        min={ctrl.min}
                                        max={ctrl.max}
                                        step={5}
                                        value={ctrl.val}
                                        onChange={(e) => ctrl.set(Number(e.target.value))}
                                        aria-label={ctrl.label}
                                        className="pv2-range"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="p-4 rounded-xl bg-black/45 border border-[var(--pv2-line)] flex items-center justify-between gap-4">
                        <div className="min-w-0">
                            <p className="text-[11px] text-[var(--pv2-faint)]">Patrimonio bajo estrés ({currency})</p>
                            <div className="pv2-sensitive-lg pv2-mono text-xl sm:text-2xl font-semibold text-[var(--pv2-ink-strong)] mt-0.5">
                                <NumberFlow
                                    value={Math.max(0, Math.round(simulatedSummary.stressedNum))}
                                    format={{ style: 'currency', currency, maximumFractionDigits: 0 }}
                                    locales="es-AR"
                                />
                            </div>
                        </div>
                        <span
                            className={`pv2-mono text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${
                                simulatedSummary.deltaPct >= 0
                                    ? 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]'
                                    : 'bg-[var(--pv2-negative-soft)] text-[var(--pv2-negative)]'
                            }`}
                        >
                            {fmtSignedPct(simulatedSummary.deltaPct)}
                        </span>
                    </div>
                </div>
            </div>

            {/* Fila 2: Radar Escultural + Proyección Compuesta real */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="pv2-dash-panel lg:col-span-5 p-4 sm:p-6">
                    <CoherenceRadarSculptural compositeScore={radarScore} axes={radarData} />
                </div>

                <div id="tour-tab-projection" className="pv2-dash-panel lg:col-span-7 p-4 sm:p-6 space-y-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <h3 className="pv2-heading text-base sm:text-lg text-[var(--pv2-ink-strong)]">
                                Proyección de riqueza compuesta
                            </h3>
                            <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                                Capital proyectado al {annualRate}% anual durante {horizonYears} años partiendo de tu patrimonio real.
                            </p>
                        </div>
                        <p className="pv2-sensitive-lg pv2-mono text-xl sm:text-2xl font-semibold text-[var(--pv2-positive)]">
                            {fmtDashboardMoney(finalProjection, currency)}
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <div className="flex justify-between text-xs mb-1">
                                <span className="text-[var(--pv2-muted)]">Aporte mensual</span>
                                <span className="pv2-mono font-semibold text-[var(--pv2-ink-strong)]">
                                    US$ {monthlyContrib}
                                </span>
                            </div>
                            <input
                                type="range"
                                min={100}
                                max={2500}
                                step={50}
                                value={monthlyContrib}
                                onChange={(e) => setMonthlyContrib(Number(e.target.value))}
                                aria-label="Aporte mensual en dólares"
                                className="pv2-range"
                            />
                        </div>
                        <div>
                            <div className="flex justify-between text-xs mb-1">
                                <span className="text-[var(--pv2-muted)]">Tasa anual</span>
                                <span className="pv2-mono font-semibold text-[var(--pv2-ink-strong)]">
                                    {annualRate}%
                                </span>
                            </div>
                            <input
                                type="range"
                                min={4}
                                max={14}
                                step={1}
                                value={annualRate}
                                onChange={(e) => setAnnualRate(Number(e.target.value))}
                                aria-label="Tasa anual esperada"
                                className="pv2-range"
                            />
                        </div>
                        <div className="flex items-end gap-1.5">
                            {([5, 10, 20] as const).map((y) => (
                                <button
                                    key={y}
                                    type="button"
                                    onClick={() => setHorizonYears(y)}
                                    className={`flex-1 py-1.5 rounded-lg pv2-mono text-xs border transition-colors cursor-pointer ${
                                        horizonYears === y
                                            ? 'bg-[#f8faf8] text-[#080a09] border-[#f8faf8] font-semibold'
                                            : 'border-[var(--pv2-line)] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                    }`}
                                >
                                    {y}a
                                </button>
                            ))}
                        </div>
                    </div>

                    <figure
                        role="img"
                        aria-label={
                            privacyMode
                                ? `Proyección de riqueza compuesta al ${annualRate}% anual durante ${horizonYears} años`
                                : `Proyección compuesta a ${horizonYears} años: ${fmtDashboardMoney(finalProjection, currency)}`
                        }
                        className="h-[220px] w-full min-w-0"
                    >
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={projectionSeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="riskProjGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#22c55e" stopOpacity={0.28} />
                                        <stop offset="100%" stopColor="#22c55e" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={CHART_STYLE.grid} />
                                <XAxis dataKey="year" axisLine={false} tickLine={false} minTickGap={24} tick={{ fill: CHART_STYLE.tick, fontSize: 11 }} />
                                <YAxis hide />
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
                                <Area type="monotone" dataKey="principal" name="Capital aportado" stroke="#7e8882" strokeDasharray="4 4" fill="none" />
                                <Area type="monotone" dataKey="total" name="Patrimonio proyectado" stroke="#34d399" strokeWidth={2.2} fill="url(#riskProjGrad)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </figure>
                </div>
            </div>
        </div>
    )
}
