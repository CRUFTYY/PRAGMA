'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import Decimal from 'decimal.js'
import NumberFlow from '@number-flow/react'
import {
    Activity,
    ArrowUpDown,
    BookOpen,
    Briefcase,
    Eye,
    EyeOff,
    HelpCircle,
    Home,
    LayoutGrid,
    Newspaper,
    PanelLeftClose,
    PanelLeftOpen,
    Plus,
    Search,
    ShieldAlert,
    TrendingUp,
    Upload,
    X,
    type LucideIcon,
} from 'lucide-react'
import {
    Area,
    AreaChart,
    CartesianGrid,
    ComposedChart,
    Line,
    LineChart,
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
import { PreviewLink } from './page-transition'
import { PragmaMetallicCard } from './pragma-metallic-card'
import {
    AllocationRingSculptural,
    CoherenceRadarSculptural,
    PortfolioHeatmapGrid,
} from './dashmock-widgets'
import { DashMockNewsPreviewStrip, DashMockNewsView } from './dashmock-news'
import {
    DEMO_BACKTEST_1Y,
    DEMO_CEDEAR_ARBITRAGE,
    DEMO_DIVIDENDS,
    DEMO_DOLAR_RATES,
    DEMO_GAP_HISTORY,
    DEMO_GOALS,
    DEMO_LEAKS,
    DEMO_RADAR_DATA,
    DEMO_THESES,
    DEMO_TRADING_TRADES,
    DEMO_TRANSACTIONS,
    DEMO_POSITIONS,
    computeDemoPortfolio,
    formatSignedPct,
    type DemoAssetClass,
    type DemoPositionSeed,
    type DemoThesis,
    type DemoTransaction,
} from './demo-data'

type DashRoute =
    | 'resumen'
    | 'cartera'
    | 'deep-ar'
    | 'riesgo'
    | 'gobernanza'
    | 'noticias'
    | 'diagnostico'

type SortKey = 'valueUsd' | 'weightPct' | 'plPct'

interface NavGroup {
    section: string
    items: Array<{ id: DashRoute; label: string; shortLabel: string; icon: LucideIcon }>
}

const NAV_GROUPS: NavGroup[] = [
    {
        section: 'Portafolio',
        items: [
            { id: 'resumen', label: 'Resumen', shortLabel: 'Resumen', icon: Home },
            { id: 'cartera', label: 'Cartera y Bonos', shortLabel: 'Cartera', icon: Briefcase },
            { id: 'deep-ar', label: 'Deep Argentina', shortLabel: 'Deep AR', icon: TrendingUp },
        ],
    },
    {
        section: 'Análisis',
        items: [
            { id: 'riesgo', label: 'Riesgo y Simulador', shortLabel: 'Riesgo', icon: ShieldAlert },
            { id: 'gobernanza', label: 'Tesis y Trading', shortLabel: 'Tesis', icon: BookOpen },
            { id: 'noticias', label: 'Noticias', shortLabel: 'Noticias', icon: Newspaper },
            { id: 'diagnostico', label: 'Diagnóstico', shortLabel: 'Diagnóstico', icon: Activity },
        ],
    },
]

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items)

const CLASS_LABELS: Record<DemoAssetClass, string> = {
    CEDEAR: 'CEDEAR',
    BOND: 'Bono AR',
    CRYPTO: 'Cripto',
    FIAT: 'Liquidez',
}

const CLASS_BAR_COLORS: Record<DemoAssetClass, string> = {
    CEDEAR: '#e4e8e5',
    BOND: '#d6be92',
    CRYPTO: '#739e86',
    FIAT: '#5d6662',
}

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

interface LeakEntry {
    id: string
    desc: string
    monthlyUsd: number
    level: string
    active: boolean
}

function InfoHint({ text }: { text: string }) {
    const [open, setOpen] = useState(false)
    return (
        <span className="group relative inline-flex items-center align-middle ml-1">
            <button
                type="button"
                aria-label={text}
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
                onBlur={() => setOpen(false)}
                className="w-6 h-6 sm:w-auto sm:h-auto text-[var(--pv2-faint)] hover:text-[var(--pv2-ink-strong)] inline-flex items-center justify-center rounded-full cursor-pointer"
            >
                <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span
                role="tooltip"
                className={`pointer-events-none absolute bottom-full left-0 sm:left-1/2 sm:-translate-x-1/2 mb-2 w-56 p-2.5 rounded-xl bg-[#161a18] border border-white/15 text-[#e4e8e5] text-xs font-normal leading-snug transition-opacity duration-150 z-40 shadow-xl ${
                    open
                        ? 'opacity-100'
                        : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
                }`}
            >
                {text}
            </span>
        </span>
    )
}

const CHART_STYLE = {
    stroke: '#34d399',
    fillTop: '#22c55e',
    muted: '#8b948e',
    btc: '#fbbf24',
    grid: 'rgba(255, 255, 255, 0.06)',
    tooltipBg: '#101312',
    tooltipBorder: 'rgba(255, 255, 255, 0.16)',
    tick: '#9aa39d',
} as const

export default function DashMockV2() {
    const [route, setRoute] = useState<DashRoute>('resumen')
    const [carteraTab, setCarteraTab] = useState<'posiciones' | 'heatmap' | 'historial'>('posiciones')
    const [holdingsView, setHoldingsView] = useState<'visual' | 'table'>('visual')
    const [hoveredClass, setHoveredClass] = useState<DemoAssetClass | null>(null)
    const [spotlightThesisIdx, setSpotlightThesisIdx] = useState(0)
    const [govTab, setGovTab] = useState<'bitacora' | 'trading'>('bitacora')
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
    const [currency, setCurrency] = useState<'USD' | 'ARS'>('USD')
    const [privacyMode, setPrivacyMode] = useState(false)
    const [heroRange, setHeroRange] = useState<'7D' | '30D' | '90D' | '1A'>('1A')

    // Estado interactivo de la sesión demo
    const [positions, setPositions] = useState<DemoPositionSeed[]>(DEMO_POSITIONS)
    const [theses, setTheses] = useState<DemoThesis[]>(DEMO_THESES)
    const [transactions, setTransactions] = useState<DemoTransaction[]>(DEMO_TRANSACTIONS)

    // Posiciones & Heatmap filters
    const [classFilter, setClassFilter] = useState<'ALL' | DemoAssetClass>('ALL')
    const [heatmapFilter, setHeatmapFilter] = useState<'ALL' | DemoAssetClass>('ALL')
    const [sortBy, setSortBy] = useState<SortKey>('valueUsd')
    const [sortDesc, setSortDesc] = useState(true)

    // Historial filter
    const [txFilter, setTxFilter] = useState<'ALL' | 'COMPRA' | 'VENTA' | 'CON_TESIS' | 'SIN_TESIS'>('ALL')

    // Deep Argentina CEDEAR Arbitrage interactive state
    const [selectedArbitrageSymbol, setSelectedArbitrageSymbol] = useState<string>(DEMO_CEDEAR_ARBITRAGE[0].symbol)
    const [customArsPrice, setCustomArsPrice] = useState<number>(DEMO_CEDEAR_ARBITRAGE[0].priceArs)

    // Backtesting visibility toggles
    const [showSpyBench, setShowSpyBench] = useState(true)
    const [showBtcBench, setShowBtcBench] = useState(true)

    // Stress simulator
    const [shockCedears, setShockCedears] = useState(0)
    const [shockBonds, setShockBonds] = useState(0)
    const [shockCrypto, setShockCrypto] = useState(0)
    const [shockMepDeval, setShockMepDeval] = useState(0)

    // Bitácora filter & highlight
    const [thesisFilter, setThesisFilter] = useState<'ALL' | DemoThesis['status']>('ALL')
    const [highlightedThesisId, setHighlightedThesisId] = useState<string | null>(null)

    // Trading Journal filter
    const [tradingFilter, setTradingFilter] = useState<'ALL' | 'WIN' | 'LOSS' | 'OFF_PLAN'>('ALL')

    // Diagnóstico: proyección & leaks interactivos
    const [monthlyContributionUsd, setMonthlyContributionUsd] = useState(400)
    const [horizonYears, setHorizonYears] = useState<5 | 10 | 20>(10)
    const [annualRate, setAnnualRate] = useState(8)
    const [leaks, setLeaks] = useState<LeakEntry[]>(() =>
        DEMO_LEAKS.map((l, i) => ({
            id: `leak-${i}`,
            desc: l.desc,
            monthlyUsd: l.monthlyUsd,
            level: l.level,
            active: true,
        })),
    )
    const [newLeakName, setNewLeakName] = useState('')
    const [newLeakAmount, setNewLeakAmount] = useState('')

    // Modales, Command Palette (⌘K), Bottom Sheet móvil y Drawer lateral de activo
    const [opModalOpen, setOpModalOpen] = useState(false)
    const [csvModalOpen, setCsvModalOpen] = useState(false)
    const [csvFeedback, setCsvFeedback] = useState<string | null>(null)
    const [cmdOpen, setCmdOpen] = useState(false)
    const [cmdQuery, setCmdQuery] = useState('')
    const [inspectedSymbol, setInspectedSymbol] = useState<string | null>(null)
    const [mobileMoreOpen, setMobileMoreOpen] = useState(false)

    const navigateRoute = useCallback((nextRoute: DashRoute) => {
        setRoute(nextRoute)
        setMobileMoreOpen(false)
    }, [])

    useEffect(() => {
        if (window.innerWidth < 1024 && window.scrollY > 40) {
            window.scrollTo({ top: 0, behavior: 'smooth' })
        }
    }, [route])

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault()
                setCmdQuery('')
                setCmdOpen((prev) => !prev)
            } else if (e.key === 'Escape') {
                setCmdOpen(false)
                setInspectedSymbol(null)
                setMobileMoreOpen(false)
                setOpModalOpen(false)
                setCsvModalOpen(false)
            }
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [])

    const [opSymbol, setOpSymbol] = useState('SPY')
    const [opClass, setOpClass] = useState<DemoAssetClass>('CEDEAR')
    const [opType, setOpType] = useState<'COMPRA' | 'VENTA'>('COMPRA')
    const [opQty, setOpQty] = useState('2')
    const [opPrice, setOpPrice] = useState('560')
    const [opThesis, setOpThesis] = useState('')
    const [opError, setOpError] = useState<string | null>(null)

    const simActive = shockCedears !== 0 || shockBonds !== 0 || shockCrypto !== 0 || shockMepDeval !== 0

    const portfolio = useMemo(
        () =>
            computeDemoPortfolio(positions, {
                cedearsPct: shockCedears,
                bondsPct: shockBonds,
                cryptoPct: shockCrypto,
                mepDevalPct: shockMepDeval,
            }),
        [positions, shockCedears, shockBonds, shockCrypto, shockMepDeval],
    )

    const convert = useCallback(
        (usd: number) =>
            currency === 'USD'
                ? usd
                : new Decimal(usd).times(portfolio.effectiveMepRate).toDecimalPlaces(0).toNumber(),
        [currency, portfolio.effectiveMepRate],
    )

    const fmtMoney = useCallback(
        (usd: number, showSign = false) => {
            const v = convert(usd)
            const absFormatted = Math.abs(v).toLocaleString('es-AR', { maximumFractionDigits: 0 })
            const prefix = currency === 'USD' ? 'US$ ' : '$ '
            if (v < 0) return `−${prefix}${absFormatted}`
            if (showSign && v > 0) return `+${prefix}${absFormatted}`
            return `${prefix}${absFormatted}`
        },
        [convert, currency],
    )

    const fmtUnitPrice = useCallback(
        (usd: number) => {
            const decimals = usd < 2 ? 3 : 2
            return `US$ ${usd.toLocaleString('es-AR', {
                minimumFractionDigits: decimals,
                maximumFractionDigits: decimals,
            })}`
        },
        [],
    )

    const fmtQty = useCallback(
        (qty: number) => qty.toLocaleString('es-AR', { maximumFractionDigits: 4 }),
        [],
    )

    const heroSeries = useMemo(() => {
        const endVal = convert(portfolio.netWorthUsd)
        const mult = heroRange === '7D' ? 0.992 : heroRange === '30D' ? 0.978 : heroRange === '90D' ? 0.955 : 0.922
        const startVal = endVal * mult
        const spyEnd = startVal + (endVal - startVal) * 0.85
        const pts = 20
        return Array.from({ length: pts }, (_, i) => {
            const t = i / (pts - 1)
            const wave = Math.sin(i * 0.7) * 0.009 + Math.cos(i * 1.3) * 0.005
            const cartera = Math.round(startVal + (endVal - startVal) * t + endVal * wave * (1 - t * 0.5))
            const sp500 = Math.round(startVal + (spyEnd - startVal) * t + endVal * Math.sin(i * 0.5) * 0.004)
            return {
                label: i === pts - 1 ? 'Hoy' : `${i + 1}`,
                cartera: i === pts - 1 ? endVal : cartera,
                sp500,
            }
        })
    }, [portfolio.netWorthUsd, convert, heroRange])

    const usdSharePct = useMemo(() => {
        const usdTotal = portfolio.rows
            .filter((r) => !r.isArsDenominated)
            .reduce((acc, r) => acc.plus(r.valueUsd), new Decimal(0))
        if (portfolio.netWorthUsd <= 0) return 0
        return usdTotal.div(portfolio.netWorthUsd).times(100).toDecimalPlaces(1).toNumber()
    }, [portfolio.rows, portfolio.netWorthUsd])

    const bestPosition = useMemo(() => {
        if (portfolio.rows.length === 0) return null
        return portfolio.rows.reduce((best, curr) => (curr.plPct > best.plPct ? curr : best), portfolio.rows[0])
    }, [portfolio.rows])

    const classBreakdown = useMemo(() => {
        const classes: DemoAssetClass[] = ['CEDEAR', 'BOND', 'CRYPTO', 'FIAT']
        return classes.map((cls) => {
            const val = portfolio.rows
                .filter((r) => r.assetClass === cls)
                .reduce((acc, r) => acc.plus(r.valueUsd), new Decimal(0))
            const pct =
                portfolio.netWorthUsd > 0
                    ? val.div(portfolio.netWorthUsd).times(100).toDecimalPlaces(1).toNumber()
                    : 0
            return {
                cls,
                label: CLASS_LABELS[cls],
                valueUsd: val.toDecimalPlaces(0).toNumber(),
                pct,
            }
        })
    }, [portfolio.rows, portfolio.netWorthUsd])

    const filteredSortedPositions = useMemo(() => {
        const base =
            classFilter === 'ALL'
                ? portfolio.rows
                : portfolio.rows.filter((r) => r.assetClass === classFilter)
        return [...base].sort((a, b) => {
            const diff = a[sortBy] - b[sortBy]
            return sortDesc ? -diff : diff
        })
    }, [portfolio.rows, classFilter, sortBy, sortDesc])

    const heatmapPositions = useMemo(
        () =>
            heatmapFilter === 'ALL'
                ? portfolio.rows
                : portfolio.rows.filter((r) => r.assetClass === heatmapFilter),
        [portfolio.rows, heatmapFilter],
    )

    const bondRows = useMemo(
        () =>
            ARGENTINE_SOVEREIGN_BONDS.map((bond) => {
                const price = MOCK_BOND_PRICES[bond.symbol] ?? 58
                return {
                    bond,
                    price,
                    tir: estimateTIR(price, bond),
                    parity: calculateParity(price, bond.residualValue),
                }
            }),
        [],
    )

    const filteredTransactions = useMemo(() => {
        if (txFilter === 'COMPRA') return transactions.filter((t) => t.type === 'COMPRA')
        if (txFilter === 'VENTA') return transactions.filter((t) => t.type === 'VENTA')
        if (txFilter === 'CON_TESIS') return transactions.filter((t) => t.hasThesis)
        if (txFilter === 'SIN_TESIS') return transactions.filter((t) => !t.hasThesis)
        return transactions
    }, [transactions, txFilter])

    const txSummary = useMemo(() => {
        const total = transactions.length
        const withThesis = transactions.filter((t) => t.hasThesis).length
        const pct = total > 0 ? Math.round((withThesis / total) * 100) : 0
        const brokers = new Set(transactions.map((t) => t.broker)).size
        return { total, withThesis, pct, brokers }
    }, [transactions])

    const selectedCedear =
        DEMO_CEDEAR_ARBITRAGE.find((c) => c.symbol === selectedArbitrageSymbol) ?? DEMO_CEDEAR_ARBITRAGE[0]

    const arbitrageCalc = useMemo(() => {
        const refCcl = new Decimal(DEMO_DOLAR_RATES.find((d) => d.name === 'CCL')?.sell ?? 1212)
        const impliedCcl = new Decimal(customArsPrice)
            .times(selectedCedear.ratio)
            .div(selectedCedear.underlyingUsd)
        const spreadPct = impliedCcl.minus(refCcl).div(refCcl).times(100)
        return {
            refCcl: refCcl.toNumber(),
            impliedCcl: impliedCcl.toDecimalPlaces(1).toNumber(),
            spreadPct: spreadPct.toDecimalPlaces(2).toNumber(),
        }
    }, [customArsPrice, selectedCedear])

    const totalAnnualDividendsUsd = useMemo(
        () =>
            DEMO_DIVIDENDS.reduce(
                (acc, d) => acc.plus(new Decimal(d.qty).times(d.annualPerShareUsd)),
                new Decimal(0),
            )
                .toDecimalPlaces(2)
                .toNumber(),
        [],
    )

    const filteredTheses = useMemo(
        () => (thesisFilter === 'ALL' ? theses : theses.filter((t) => t.status === thesisFilter)),
        [theses, thesisFilter],
    )

    const tradingMetrics = useMemo(() => {
        const wins = DEMO_TRADING_TRADES.filter((t) => t.pnlUsd > 0)
        const losses = DEMO_TRADING_TRADES.filter((t) => t.pnlUsd < 0)
        const grossProfit = wins.reduce((acc, t) => acc.plus(t.pnlUsd), new Decimal(0))
        const grossLoss = losses.reduce((acc, t) => acc.plus(Math.abs(t.pnlUsd)), new Decimal(0))
        const netPnl = grossProfit.minus(grossLoss)
        const winRate = Math.round((wins.length / DEMO_TRADING_TRADES.length) * 100)
        const profitFactor = grossLoss.gt(0) ? grossProfit.div(grossLoss).toDecimalPlaces(2).toNumber() : 0
        const expectancy = netPnl.div(DEMO_TRADING_TRADES.length).toDecimalPlaces(0).toNumber()
        const planPct = Math.round(
            (DEMO_TRADING_TRADES.filter((t) => t.followedPlan).length / DEMO_TRADING_TRADES.length) * 100,
        )
        return {
            winRate,
            profitFactor,
            expectancy,
            planPct,
            netPnlUsd: netPnl.toNumber(),
        }
    }, [])

    const filteredTrades = useMemo(() => {
        if (tradingFilter === 'WIN') return DEMO_TRADING_TRADES.filter((t) => t.pnlUsd > 0)
        if (tradingFilter === 'LOSS') return DEMO_TRADING_TRADES.filter((t) => t.pnlUsd < 0)
        if (tradingFilter === 'OFF_PLAN') return DEMO_TRADING_TRADES.filter((t) => !t.followedPlan)
        return DEMO_TRADING_TRADES
    }, [tradingFilter])

    const projectionSeries = useMemo(() => {
        const raw = calculateCompoundInterest(
            convert(portfolio.netWorthUsd),
            convert(monthlyContributionUsd),
            annualRate,
            horizonYears,
        )
        return raw.map((pt) => ({
            year: `Año ${pt.year}`,
            capital: Math.round(pt.principal),
            total: Math.round(pt.total),
        }))
    }, [portfolio.netWorthUsd, monthlyContributionUsd, annualRate, horizonYears, convert])

    const finalProjection = projectionSeries[projectionSeries.length - 1]?.total ?? 0

    const leakTotals = useMemo(() => {
        const monthly = leaks
            .filter((l) => l.active)
            .reduce((acc, item) => acc.plus(item.monthlyUsd), new Decimal(0))
        const points = calculateCompoundInterest(0, monthly.toNumber(), 10, 10)
        const compounded10y = points[points.length - 1]?.total ?? 0
        return {
            monthlyUsd: monthly.toDecimalPlaces(0).toNumber(),
            compounded10yUsd: Math.round(compounded10y),
        }
    }, [leaks])

    const radarScore = useMemo(() => {
        const sum = DEMO_RADAR_DATA.reduce((acc, d) => acc + d.A, 0)
        return Math.round((sum / DEMO_RADAR_DATA.length) * 10) / 10
    }, [])

    const toggleSort = (key: SortKey) => {
        if (sortBy === key) {
            setSortDesc((prev) => !prev)
        } else {
            setSortBy(key)
            setSortDesc(true)
        }
    }

    const openThesisForAsset = (thesisId: string) => {
        setThesisFilter('ALL')
        setHighlightedThesisId(thesisId)
        setGovTab('bitacora')
        setRoute('gobernanza')
    }

    const updateThesisStatus = (id: string, nextStatus: DemoThesis['status']) => {
        setTheses((prev) => prev.map((t) => (t.id === id ? { ...t, status: nextStatus } : t)))
    }

    const resetShocks = () => {
        setShockCedears(0)
        setShockBonds(0)
        setShockCrypto(0)
        setShockMepDeval(0)
    }

    const handleSelectCedearArbitrage = (symbol: string) => {
        const item = DEMO_CEDEAR_ARBITRAGE.find((c) => c.symbol === symbol)
        if (!item) return
        setSelectedArbitrageSymbol(item.symbol)
        setCustomArsPrice(item.priceArs)
    }

    const handleAddCustomLeak = (e: React.FormEvent) => {
        e.preventDefault()
        const cleanDesc = newLeakName.trim()
        const amt = Number(newLeakAmount)
        if (!cleanDesc || !Number.isFinite(amt) || amt <= 0) return
        setLeaks((prev) => [
            {
                id: `leak-${Date.now()}`,
                desc: cleanDesc,
                monthlyUsd: amt,
                level: 'Eliminable',
                active: true,
            },
            ...prev,
        ])
        setNewLeakName('')
        setNewLeakAmount('')
    }

    const handleRegisterOperation = (e: React.FormEvent) => {
        e.preventDefault()
        const cleanSymbol = opSymbol.trim().toUpperCase()
        const cleanThesis = opThesis.trim()
        const qtyNum = Number(opQty)
        const priceNum = Number(opPrice)

        if (!cleanSymbol || cleanSymbol.length > 10) {
            setOpError('Ingresá un ticker válido (ej. SPY, AL30, BTC).')
            return
        }
        if (!Number.isFinite(qtyNum) || qtyNum <= 0 || !Number.isFinite(priceNum) || priceNum <= 0) {
            setOpError('La cantidad y el precio deben ser mayores a cero.')
            return
        }
        if (cleanThesis.length < 12) {
            setOpError('Escribí al menos una frase clara explicando tu tesis antes de registrar la operación.')
            return
        }

        const newThesisId = `th-${Date.now()}`
        const logoType =
            opClass === 'CRYPTO' ? 'CRYPTO' : opClass === 'BOND' ? 'BOND' : opClass === 'FIAT' ? 'FIAT' : 'STOCK'

        const todayStr = new Date().toLocaleDateString('es-AR')

        setTheses((prev) => [
            {
                id: newThesisId,
                reg: `#${113 + prev.length}`,
                symbol: cleanSymbol,
                assetName: `${cleanSymbol} (${CLASS_LABELS[opClass]})`,
                logoType,
                operation: `${qtyNum.toLocaleString('es-AR')} u., ${opType === 'COMPRA' ? 'Compra' : 'Venta'}`,
                date: todayStr,
                status: 'ACTIVA',
                pnlPct: 0,
                quote: cleanThesis,
                auditNote: 'Registrada en esta sesión demo. Pendiente de seguimiento.',
                tags: [CLASS_LABELS[opClass], 'Nueva tesis'],
            },
            ...prev,
        ])

        setTransactions((prev) => [
            {
                id: `tx-${Date.now()}`,
                symbol: cleanSymbol,
                logoType,
                type: opType,
                quantity: qtyNum,
                unitPriceUsd: priceNum,
                date: todayStr,
                broker: 'Carga manual',
                hasThesis: true,
            },
            ...prev,
        ])

        setPositions((prev) => {
            const idx = prev.findIndex((p) => p.symbol === cleanSymbol)
            if (idx >= 0) {
                const existing = prev[idx]
                const nextQty =
                    opType === 'COMPRA'
                        ? new Decimal(existing.quantity).plus(qtyNum).toNumber()
                        : Decimal.max(0, new Decimal(existing.quantity).minus(qtyNum)).toNumber()
                const updated = [...prev]
                updated[idx] = { ...existing, quantity: nextQty, thesisId: newThesisId }
                return updated.filter((p) => p.quantity > 0)
            }
            if (opType === 'VENTA') return prev
            return [
                ...prev,
                {
                    symbol: cleanSymbol,
                    name: `${cleanSymbol} (${CLASS_LABELS[opClass]})`,
                    assetClass: opClass,
                    logoType,
                    broker: 'Carga manual',
                    quantity: qtyNum,
                    averageCostUsd: priceNum,
                    currentPriceUsd: priceNum,
                    thesisId: newThesisId,
                },
            ]
        })

        setOpError(null)
        setOpThesis('')
        setOpModalOpen(false)
    }

    const handleSimulateCsvImport = (brokerName: string) => {
        const todayStr = new Date().toLocaleDateString('es-AR')
        setTransactions((prev) => [
            {
                id: `csv-${Date.now()}`,
                symbol: 'AL30',
                logoType: 'BOND',
                type: 'COMPRA',
                quantity: 1000,
                unitPriceUsd: 0.584,
                date: todayStr,
                broker: `${brokerName} (CSV)`,
                hasThesis: false,
            },
            ...prev,
        ])
        setCsvFeedback(`Se importó 1 operación de muestra desde ${brokerName}. Podés verla en Historial y Posiciones.`)
    }

    return (
        <div
            data-privacy={privacyMode ? 'true' : 'false'}
            className="min-h-screen bg-[var(--pv2-bg)] text-[var(--pv2-ink)] flex flex-col"
        >
            <div className="flex-1 flex flex-col lg:flex-row w-full">
                {/* Rail lateral de escritorio — colapsable con ancla patrimonial */}
                <aside
                    className={`hidden lg:flex sticky top-0 h-screen z-30 shrink-0 bg-[#090c0b] border-r border-[var(--pv2-line)] flex-col justify-between ${
                        sidebarCollapsed ? 'w-[76px] overflow-visible' : 'w-64 overflow-y-auto'
                    }`}
                >
                    <div>
                        <div
                            className={`border-b border-[var(--pv2-line)] flex ${
                                sidebarCollapsed
                                    ? 'flex-col items-center gap-3.5 py-4 px-2'
                                    : 'h-16 px-5 items-center justify-between'
                            }`}
                        >
                            <PreviewLink href="/preview-v2" className="flex items-center gap-2.5 overflow-hidden">
                                <Image
                                    src="/logo.svg"
                                    alt=""
                                    width={26}
                                    height={26}
                                    className="w-6 h-6 rounded-md shrink-0"
                                />
                                {!sidebarCollapsed && (
                                    <div className="leading-tight">
                                        <span className="text-sm font-semibold tracking-tight text-[var(--pv2-ink-strong)] block">
                                            PRAGMA
                                        </span>
                                        <span className="text-[11px] text-[var(--pv2-faint)]">
                                            Demo interactiva
                                        </span>
                                    </div>
                                )}
                            </PreviewLink>
                            <button
                                type="button"
                                onClick={() => setSidebarCollapsed((v) => !v)}
                                aria-label={sidebarCollapsed ? 'Expandir barra lateral' : 'Contraer barra lateral'}
                                title={sidebarCollapsed ? 'Expandir barra lateral' : 'Contraer barra lateral'}
                                className="flex items-center justify-center w-8 h-8 rounded-lg border border-white/10 bg-white/[0.03] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] hover:bg-white/[0.08] transition-colors shrink-0 cursor-pointer"
                            >
                                {sidebarCollapsed ? (
                                    <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
                                ) : (
                                    <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
                                )}
                            </button>
                        </div>

                        <nav
                            aria-label="Navegación principal del dashboard"
                            className={`py-4 space-y-5 ${sidebarCollapsed ? 'px-2.5' : 'px-3'}`}
                        >
                            {NAV_GROUPS.map((group) => (
                                <div key={group.section} role="group" aria-label={group.section} className="space-y-1">
                                    {!sidebarCollapsed && (
                                        <p className="text-[11px] font-medium text-[var(--pv2-faint)] px-3 pb-1">
                                            {group.section}
                                        </p>
                                    )}
                                    {group.items.map((item) => {
                                        const active = route === item.id
                                        const Icon = item.icon
                                        return (
                                            <button
                                                key={item.id}
                                                type="button"
                                                onClick={() => setRoute(item.id)}
                                                aria-current={active ? 'page' : undefined}
                                                aria-label={item.label}
                                                title={sidebarCollapsed ? item.label : undefined}
                                                className={`group relative w-full flex items-center rounded-xl text-left transition-[color,background-color,border-color] duration-150 cursor-pointer ${
                                                    sidebarCollapsed ? 'justify-center h-9 px-0' : 'gap-2.5 px-3 py-2'
                                                } ${
                                                    active
                                                        ? 'bg-white/[0.075] border border-white/[0.1] text-[var(--pv2-ink-strong)] font-medium'
                                                        : 'border border-transparent text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] hover:bg-white/[0.04]'
                                                }`}
                                            >
                                                <Icon
                                                    className={`w-4 h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 ${
                                                        active ? 'text-[var(--pv2-accent)]' : ''
                                                    }`}
                                                    strokeWidth={active ? 2 : 1.7}
                                                    aria-hidden="true"
                                                />
                                                {!sidebarCollapsed && (
                                                    <span className="text-[13px] truncate">
                                                        {item.label}
                                                    </span>
                                                )}
                                                {sidebarCollapsed && (
                                                    <span
                                                        role="tooltip"
                                                        className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 px-2.5 py-1.5 rounded-lg bg-[#161a18] border border-white/15 text-[#f8faf8] text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 z-50 shadow-xl"
                                                    >
                                                        {item.label}
                                                    </span>
                                                )}
                                            </button>
                                        )
                                    })}
                                </div>
                            ))}
                        </nav>
                    </div>

                    {!sidebarCollapsed && (
                        <div className="p-3.5 border-t border-[var(--pv2-line)] space-y-3">
                            <div className="py-1 space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-medium text-[var(--pv2-muted)]">
                                        Patrimonio demo
                                    </span>
                                    <span
                                        className={`pv2-mono text-[11px] font-semibold ${
                                            portfolio.globalRoiPct >= 0
                                                ? 'text-[var(--pv2-positive)]'
                                                : 'text-[var(--pv2-negative)]'
                                        }`}
                                    >
                                        {formatSignedPct(portfolio.globalRoiPct)}
                                    </span>
                                </div>
                                <p className="pv2-sensitive pv2-mono text-base font-semibold text-[var(--pv2-ink-strong)] tracking-tight">
                                    {fmtMoney(portfolio.netWorthUsd)}
                                </p>
                                <div
                                    className="h-1.5 rounded-full overflow-hidden flex gap-0.5 bg-white/[0.05]"
                                    aria-label="Composición resumida por clase de activo"
                                >
                                    {classBreakdown.map((item) => (
                                        <span
                                            key={item.cls}
                                            style={{
                                                width: `${Math.max(item.pct, 2)}%`,
                                                backgroundColor: CLASS_BAR_COLORS[item.cls],
                                            }}
                                            className="h-full"
                                        />
                                    ))}
                                </div>
                            </div>

                            <div className="pt-2 border-t border-[var(--pv2-line)] flex items-center justify-between gap-2">
                                <PreviewLink
                                    href="/preview-v2"
                                    className="text-xs text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] transition-colors"
                                >
                                    Volver a la portada
                                </PreviewLink>
                                <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-white/[0.06] text-[var(--pv2-ink)] shrink-0">
                                    Demo
                                </span>
                            </div>
                        </div>
                    )}
                </aside>

                {/* Contenido principal */}
                <main className="flex-1 min-w-0 flex flex-col">
                    {/* Header operativo flotante */}
                    <header className="sticky top-0 z-20 bg-[#080a09]/88 backdrop-blur-xl border-b border-[var(--pv2-line)]">
                        {/* Header compacto de 1 fila para celular (< lg) */}
                        <div className="lg:hidden h-14 px-3 flex items-center justify-between gap-1.5">
                            <div className="flex items-center gap-2 min-w-0">
                                <PreviewLink
                                    href="/preview-v2"
                                    aria-label="Volver a portada PRAGMA"
                                    className="w-8 h-8 rounded-lg border border-white/[0.08] bg-white/[0.03] flex items-center justify-center shrink-0"
                                >
                                    <Image src="/logo.svg" alt="" width={18} height={18} className="w-[18px] h-[18px] rounded-sm" />
                                </PreviewLink>
                                <div className="min-w-0 leading-tight">
                                    <p className="text-[13px] font-semibold text-[var(--pv2-ink-strong)] whitespace-nowrap truncate">
                                        {ALL_NAV_ITEMS.find((it) => it.id === route)?.shortLabel ?? 'Resumen'}
                                    </p>
                                    <p className="pv2-mono text-[10px] text-[var(--pv2-muted)] whitespace-nowrap">
                                        MEP ${portfolio.effectiveMepRate.toLocaleString('es-AR')}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                                <div className="inline-flex h-9 rounded-lg bg-black/45 p-0.5 border border-[var(--pv2-line)]">
                                    {(['USD', 'ARS'] as const).map((c) => (
                                        <button
                                            key={c}
                                            type="button"
                                            onClick={() => setCurrency(c)}
                                            className={`px-1.5 rounded-md pv2-mono text-[11px] transition-colors cursor-pointer ${
                                                currency === c
                                                    ? 'bg-[#f8faf8] text-[#080a09] font-semibold'
                                                    : 'text-[var(--pv2-ink)]'
                                            }`}
                                        >
                                            {c}
                                        </button>
                                    ))}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setPrivacyMode((v) => !v)}
                                    aria-pressed={privacyMode}
                                    aria-label={privacyMode ? 'Mostrar montos' : 'Ocultar montos (Modo Privacidad)'}
                                    className={`inline-flex w-10 h-10 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                                        privacyMode
                                            ? 'bg-[var(--pv2-accent-soft)] border-[var(--pv2-accent-border)] text-[var(--pv2-accent)]'
                                            : 'bg-white/[0.03] border-[var(--pv2-line-strong)] text-[var(--pv2-muted)]'
                                    }`}
                                >
                                    {privacyMode ? (
                                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                                    ) : (
                                        <Eye className="w-4 h-4" aria-hidden="true" />
                                    )}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setCmdQuery('')
                                        setCmdOpen(true)
                                    }}
                                    aria-label="Buscar activo o vista"
                                    className="inline-flex w-10 h-10 items-center justify-center rounded-lg border border-[var(--pv2-line-strong)] bg-white/[0.03] text-[var(--pv2-muted)] cursor-pointer"
                                >
                                    <Search className="w-4 h-4" aria-hidden="true" />
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setOpError(null)
                                        setOpModalOpen(true)
                                    }}
                                    aria-label="Registrar operación"
                                    className="inline-flex w-10 h-10 items-center justify-center rounded-full bg-[#f8faf8] text-[#080a09] font-semibold cursor-pointer"
                                >
                                    <Plus className="w-4 h-4" aria-hidden="true" />
                                </button>
                            </div>
                        </div>

                        {simActive && (
                            <div className="lg:hidden border-t border-amber-400/25 bg-[var(--pv2-warning-soft)] px-3.5 py-2 flex items-center justify-between gap-2">
                                <span className="pv2-mono text-[11px] font-semibold text-[var(--pv2-warning)]">
                                    Simulación macro activa
                                </span>
                                <button
                                    type="button"
                                    onClick={resetShocks}
                                    className="pv2-mono text-[11px] font-semibold px-2.5 py-1 rounded-md bg-black/40 border border-amber-400/35 text-[var(--pv2-warning)] cursor-pointer"
                                >
                                    Restablecer
                                </button>
                            </div>
                        )}

                        {/* Header desktop completo (sin cambios visuales en >= lg) */}
                        <div className="hidden lg:flex px-7 lg:px-8 py-3 flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="hidden xl:flex items-center gap-4 text-xs">
                                    {DEMO_DOLAR_RATES.slice(0, 4).map((r) => (
                                        <span key={r.name} className="text-[var(--pv2-muted)]">
                                            {r.name}{' '}
                                            <strong className="pv2-mono font-semibold text-[var(--pv2-ink-strong)]">
                                                ${r.sell.toLocaleString('es-AR')}
                                            </strong>
                                        </span>
                                    ))}
                                    <span className="text-[11px] text-[var(--pv2-faint)]">
                                        Ref. demo
                                    </span>
                                </div>
                                <div className="xl:hidden text-xs text-[var(--pv2-muted)] truncate">
                                    MEP{' '}
                                    <strong className="pv2-mono text-[var(--pv2-ink-strong)]">
                                        ${portfolio.effectiveMepRate.toLocaleString('es-AR')}
                                    </strong>
                                    {' / CCL '}
                                    <strong className="pv2-mono text-[var(--pv2-ink-strong)]">
                                        $1.212
                                    </strong>
                                </div>
                                {simActive && (
                                    <button
                                        type="button"
                                        onClick={resetShocks}
                                        className="pv2-mono text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[var(--pv2-warning-soft)] border border-amber-400/35 text-[var(--pv2-warning)] hover:opacity-85 transition-opacity shrink-0 cursor-pointer"
                                    >
                                        Simulación activa (Restablecer)
                                    </button>
                                )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setCmdQuery('')
                                        setCmdOpen(true)
                                    }}
                                    aria-label="Abrir buscador rápido Command K"
                                    className="inline-flex h-8 items-center gap-2 px-2.5 rounded-lg border border-[var(--pv2-line)] bg-white/[0.025] hover:bg-white/[0.06] text-xs text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] transition-colors cursor-pointer"
                                >
                                    <Search className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span className="hidden md:inline">Buscar…</span>
                                    <kbd className="pv2-mono text-[10px] px-1.5 py-0.5 rounded bg-black/50 border border-white/[0.08] text-[var(--pv2-faint)]">
                                        ⌘K
                                    </kbd>
                                </button>

                                <div className="inline-flex h-8 rounded-lg bg-black/45 p-0.5 border border-[var(--pv2-line)]">
                                    {(['USD', 'ARS'] as const).map((c) => (
                                        <button
                                            key={c}
                                            type="button"
                                            onClick={() => setCurrency(c)}
                                            className={`px-2.5 rounded-md pv2-mono text-xs transition-colors cursor-pointer ${
                                                currency === c
                                                    ? 'bg-[#f8faf8] text-[#080a09] font-semibold'
                                                    : 'text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                            }`}
                                        >
                                            {c}
                                        </button>
                                    ))}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setPrivacyMode((v) => !v)}
                                    aria-pressed={privacyMode}
                                    className={`inline-flex h-8 items-center gap-1.5 px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                        privacyMode
                                            ? 'bg-[var(--pv2-accent-soft)] border-[var(--pv2-accent-border)] text-[var(--pv2-accent)]'
                                            : 'bg-white/[0.03] border-[var(--pv2-line-strong)] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                    }`}
                                >
                                    {privacyMode ? (
                                        <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                                    ) : (
                                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                                    )}
                                    <span>Privacidad</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setCsvFeedback(null)
                                        setCsvModalOpen(true)
                                    }}
                                    className="inline-flex h-8 items-center gap-1.5 px-3 rounded-lg border border-[var(--pv2-line-strong)] bg-white/[0.03] hover:bg-white/[0.07] text-xs font-medium text-[var(--pv2-ink)] transition-colors cursor-pointer"
                                >
                                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Importar CSV</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setOpError(null)
                                        setOpModalOpen(true)
                                    }}
                                    className="inline-flex h-8 items-center gap-1.5 px-3.5 rounded-lg bg-[#f8faf8] hover:bg-white text-[#080a09] text-xs font-semibold transition-colors cursor-pointer"
                                >
                                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Registrar operación</span>
                                </button>
                            </div>
                        </div>
                    </header>

                    {/* Lienzo principal — expansión fluida sin márgenes muertos laterales */}
                    <div className="flex-1 px-3.5 sm:px-7 lg:px-8 py-4 sm:py-7 pb-8 w-full space-y-5 sm:space-y-6">
                        <div key={route} className="pv2-view-enter space-y-6">
                        {/* ═══════════════════════════════════════════════════════════════════
                            VISTA 1: RESUMEN
                           ═══════════════════════════════════════════════════════════════════ */}
                        {route === 'resumen' && (
                            <div className="space-y-6">
                                <div className="flex flex-wrap items-end justify-between gap-4">
                                    <div>
                                        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
                                            Resumen patrimonial
                                        </h1>
                                        <p className="text-sm text-[var(--pv2-muted)] mt-0.5">
                                            Consolidación de CEDEARs, bonos soberanos, cripto y liquidez en una sola unidad.
                                        </p>
                                    </div>
                                    <PreviewLink
                                        href="/auth"
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/[0.09] bg-white/[0.03] hover:bg-white/[0.07] text-xs font-medium text-[var(--pv2-ink-strong)] transition-colors"
                                    >
                                        Crear cuenta con mis propios datos
                                    </PreviewLink>
                                </div>

                                {/* Banda 1: Escenario Atelier 3 zonas — Patrimonio + Curva + Tarjeta Metálica Viva */}
                                <div className="pv2-dash-stage relative overflow-hidden p-4 sm:p-6 lg:p-7">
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
                                    <span
                                        aria-hidden="true"
                                        className="pointer-events-none select-none pv2-mono text-[11px] text-[var(--pv2-champagne)]/45 absolute top-3 left-3.5 leading-none z-10"
                                    >
                                        +
                                    </span>
                                    <span
                                        aria-hidden="true"
                                        className="pointer-events-none select-none pv2-mono text-[11px] text-[var(--pv2-champagne)]/45 absolute top-3 right-3.5 leading-none z-10"
                                    >
                                        +
                                    </span>
                                    <div className="relative z-10 grid grid-cols-1 xl:grid-cols-12 gap-7 xl:gap-0 items-center xl:divide-x xl:divide-[var(--pv2-line)]">
                                        <div className="xl:col-span-4 xl:pr-7 space-y-5">
                                            <div>
                                                <p className="text-xs font-medium text-[var(--pv2-muted)]">
                                                    Patrimonio neto total ({currency === 'USD' ? 'USD' : 'ARS MEP'})
                                                </p>
                                                <div className="pv2-sensitive-lg mt-1.5 pv2-mono text-4xl sm:text-5xl font-semibold text-[var(--pv2-ink-strong)] tracking-tight">
                                                    <NumberFlow
                                                        value={convert(portfolio.netWorthUsd)}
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
                                                            portfolio.globalRoiPct >= 0
                                                                ? 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]'
                                                                : 'bg-[var(--pv2-negative-soft)] text-[var(--pv2-negative)]'
                                                        }`}
                                                    >
                                                        {formatSignedPct(portfolio.globalRoiPct)} vs. costo
                                                    </span>
                                                    <span className="pv2-mono text-xs text-[var(--pv2-muted)]">
                                                        24H +0,4%, 30D +2,3%
                                                    </span>
                                                </div>

                                                {/* Barra segmentada interactiva de composición por clase */}
                                                <div className="mt-4 space-y-2">
                                                    <div className="h-2.5 rounded-full overflow-hidden flex gap-0.5 bg-white/[0.04] p-0.5 border border-white/[0.05]">
                                                        {classBreakdown.map((item, idx) => {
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
                                                                        backgroundColor: CLASS_BAR_COLORS[item.cls],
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
                                                        {classBreakdown.map((item) => {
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
                                                                        style={{ backgroundColor: CLASS_BAR_COLORS[item.cls] }}
                                                                    />
                                                                    <span>{item.label}</span>
                                                                    <span className={`pv2-mono text-[var(--pv2-ink)] ${isHovered ? 'pv2-sensitive' : ''}`}>
                                                                        {isHovered ? fmtMoney(item.valueUsd) : `${item.pct.toFixed(0)}%`}
                                                                    </span>
                                                                </button>
                                                            )
                                                        })}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 border-t border-[var(--pv2-line)] pt-2">
                                                <div className="pr-3 py-2.5 border-r border-b border-[var(--pv2-line)] space-y-1">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <p className="text-[11px] text-[var(--pv2-muted)] whitespace-nowrap">Costo base</p>
                                                        <span className="w-2 h-[2px] rounded-full bg-[var(--pv2-champagne)]/75" />
                                                    </div>
                                                    <p className="pv2-sensitive pv2-mono text-sm font-semibold text-[var(--pv2-ink-strong)]">
                                                        {fmtMoney(portfolio.totalCostUsd)}
                                                    </p>
                                                </div>
                                                <div className="pl-3 py-2.5 border-b border-[var(--pv2-line)] flex items-center justify-between gap-2">
                                                    <div className="min-w-0 space-y-1">
                                                        <p className="text-[11px] text-[var(--pv2-muted)] whitespace-nowrap">Resultado</p>
                                                        <p
                                                            className={`pv2-sensitive pv2-mono text-sm font-semibold whitespace-nowrap ${
                                                                portfolio.globalPlUsd >= 0
                                                                    ? 'text-[var(--pv2-positive)]'
                                                                    : 'text-[var(--pv2-negative)]'
                                                            }`}
                                                        >
                                                            {fmtMoney(portfolio.globalPlUsd, true)}
                                                        </p>
                                                    </div>
                                                    <svg viewBox="0 0 36 18" className="w-9 h-4 shrink-0" aria-hidden="true">
                                                        <polyline
                                                            fill="none"
                                                            stroke={portfolio.globalPlUsd >= 0 ? '#34d399' : '#f87171'}
                                                            strokeWidth="1.7"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            className="pv2-svg-draw"
                                                            points={portfolio.globalPlUsd >= 0 ? '2,15 11,11 20,12 28,5 34,3' : '2,4 11,7 20,6 28,12 34,15'}
                                                        />
                                                    </svg>
                                                </div>
                                                <div className="pr-3 pt-2.5 border-r border-[var(--pv2-line)] flex items-center justify-between gap-2">
                                                    <div className="min-w-0 space-y-1">
                                                        <p className="text-[11px] text-[var(--pv2-muted)] whitespace-nowrap">
                                                            Exposición en USD
                                                        </p>
                                                        <p className="pv2-mono text-sm font-semibold text-[var(--pv2-ink-strong)] whitespace-nowrap">
                                                            {usdSharePct.toLocaleString('es-AR')}% USD
                                                        </p>
                                                    </div>
                                                    <svg viewBox="0 0 32 32" className="w-7 h-7 sm:w-8 sm:h-8 -rotate-90 shrink-0" aria-hidden="true">
                                                        <circle cx="16" cy="16" r="12" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="2.8" />
                                                        <circle
                                                            cx="16"
                                                            cy="16"
                                                            r="12"
                                                            fill="none"
                                                            stroke="var(--pv2-champagne)"
                                                            strokeWidth="2.8"
                                                            strokeLinecap="round"
                                                            strokeDasharray={`${((usdSharePct / 100) * 75.4).toFixed(1)} 75.4`}
                                                        />
                                                    </svg>
                                                </div>
                                                <div className="pl-3 pt-2.5 flex items-center justify-between gap-2">
                                                    <div className="min-w-0 space-y-1">
                                                        <p className="text-[11px] text-[var(--pv2-muted)] whitespace-nowrap">Mejor activo</p>
                                                        <p className="pv2-mono text-sm font-semibold text-[var(--pv2-positive)] truncate">
                                                            {bestPosition ? `${bestPosition.symbol} ${formatSignedPct(bestPosition.plPct)}` : '—'}
                                                        </p>
                                                    </div>
                                                    {bestPosition && (
                                                        <AssetLogo symbol={bestPosition.symbol} type={bestPosition.logoType} className="w-6 h-6 shrink-0" />
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="xl:col-span-5 xl:px-7 space-y-3 min-w-0">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div className="flex items-center gap-5 text-xs text-[var(--pv2-muted)]">
                                                    <span className="flex items-center gap-2">
                                                        <span className="w-3 h-0.5 bg-[var(--pv2-accent)]" /> Tu cartera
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

                                            <div className="h-[235px] sm:h-[260px] w-full min-w-0">
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <ComposedChart data={heroSeries} margin={{ top: 10, right: 6, left: 0, bottom: 0 }}>
                                                        <defs>
                                                            <linearGradient id="dashHeroGrad" x1="0" y1="0" x2="0" y2="1">
                                                                <stop offset="0%" stopColor={CHART_STYLE.fillTop} stopOpacity={0.2} />
                                                                <stop offset="100%" stopColor={CHART_STYLE.fillTop} stopOpacity={0} />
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
                                                            domain={['dataMin - 400', 'dataMax + 400']}
                                                            tickFormatter={(val: number) =>
                                                                currency === 'USD'
                                                                    ? `$${(val / 1000).toFixed(1)}k`
                                                                    : `$${(val / 1000000).toFixed(1)}M`
                                                            }
                                                        />
                                                        <ReferenceLine
                                                            y={convert(portfolio.totalCostUsd)}
                                                            stroke="rgba(255,255,255,0.18)"
                                                            strokeDasharray="3 4"
                                                        />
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
                                                                `${currency === 'USD' ? 'US$ ' : '$ '}${Number(value).toLocaleString('es-AR')}`,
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
                                                            name="Tu cartera"
                                                            stroke={CHART_STYLE.stroke}
                                                            strokeWidth={2}
                                                            fill="url(#dashHeroGrad)"
                                                        />
                                                    </ComposedChart>
                                                </ResponsiveContainer>
                                            </div>
                                        </div>

                                        <div className="xl:col-span-3 xl:pl-7">
                                            <PragmaMetallicCard
                                                compact
                                                privacyMode={privacyMode}
                                                netWorthDisplay={
                                                    <NumberFlow
                                                        value={convert(portfolio.netWorthUsd)}
                                                        format={{
                                                            style: 'currency',
                                                            currency,
                                                            maximumFractionDigits: 0,
                                                        }}
                                                        locales="es-AR"
                                                    />
                                                }
                                                roiLabel={formatSignedPct(portfolio.globalRoiPct)}
                                                roiPositive={portfolio.globalRoiPct >= 0}
                                                usdSharePct={usdSharePct}
                                                healthScore={radarScore}
                                                assetCount={portfolio.rows.length}
                                                currencyLabel={currency === 'USD' ? 'USD' : 'ARS / MEP'}
                                                classSegments={classBreakdown.map((item) => ({
                                                    label: item.label,
                                                    pct: item.pct,
                                                    color: CLASS_BAR_COLORS[item.cls],
                                                }))}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Banda 2: Principales posiciones (Deck cinético o tabla) + Distribución */}
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                                    <div className="pv2-dash-panel lg:col-span-7 p-4 sm:p-6 space-y-4">
                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            <div>
                                                <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                                    Principales posiciones
                                                </h2>
                                                <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                                                    Top 5 por peso relativo y tendencia 7D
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
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setCarteraTab('posiciones')
                                                        setRoute('cartera')
                                                    }}
                                                    className="text-xs font-medium text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] transition-colors cursor-pointer"
                                                >
                                                    Ver cartera
                                                </button>
                                            </div>
                                        </div>

                                        {holdingsView === 'visual' ? (
                                            <div className="space-y-2">
                                                {portfolio.rows.slice(0, 5).map((pos, idx) => {
                                                    const accentHex = CLASS_BAR_COLORS[pos.assetClass]
                                                    const barScale = Math.min(1, Math.max(0.14, pos.weightPct / 24))
                                                    return (
                                                        <button
                                                            key={pos.symbol}
                                                            type="button"
                                                            onClick={() => setInspectedSymbol(pos.symbol)}
                                                            className="pv2-dash-well group relative w-full overflow-hidden px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:-translate-y-0.5 hover:border-white/[0.16] transition-[transform,border-color] duration-200 cursor-pointer"
                                                        >
                                                            {/* Relleno cinético proporcional al peso sin animar layout */}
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
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="pv2-mono text-xs sm:text-[13px] font-semibold text-[var(--pv2-ink-strong)]">
                                                                            {pos.symbol}
                                                                        </span>
                                                                        <span className="pv2-mono text-[10px] px-1.5 py-0.5 rounded bg-white/[0.05] text-[var(--pv2-muted)] whitespace-nowrap max-w-[98px] sm:max-w-none truncate">
                                                                            {pos.broker}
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
                                                                        stroke={pos.plPct >= 0 ? '#34d399' : '#f87171'}
                                                                        strokeWidth="1.7"
                                                                        strokeLinecap="round"
                                                                        strokeLinejoin="round"
                                                                        className="pv2-svg-draw"
                                                                        points={buildMiniSparkline(pos.symbol, pos.plPct >= 0)}
                                                                    />
                                                                </svg>
                                                                <div className="text-right">
                                                                    <p className="pv2-sensitive pv2-mono text-xs sm:text-[13px] font-semibold text-[var(--pv2-ink-strong)]">
                                                                        {fmtMoney(pos.valueUsd)}
                                                                    </p>
                                                                    <span
                                                                        className={`inline-block pv2-mono text-[11px] font-semibold px-1.5 py-0.5 rounded mt-0.5 ${
                                                                            pos.plPct >= 0
                                                                                ? 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]'
                                                                                : 'bg-[var(--pv2-negative-soft)] text-[var(--pv2-negative)]'
                                                                        }`}
                                                                    >
                                                                        {formatSignedPct(pos.plPct)}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </button>
                                                    )
                                                })}
                                            </div>
                                        ) : (
                                            <div className="overflow-x-auto">
                                                <table className="w-full text-left border-collapse">
                                                    <thead>
                                                        <tr className="border-b border-[var(--pv2-line)] text-[11px] text-[var(--pv2-faint)]">
                                                            <th className="py-2 pr-2 sm:pr-3 font-medium">Activo</th>
                                                            <th className="py-2 px-3 font-medium hidden sm:table-cell">Broker</th>
                                                            <th className="py-2 px-3 font-medium text-center hidden sm:table-cell">7D</th>
                                                            <th className="py-2 px-2 sm:px-3 font-medium text-right">Peso</th>
                                                            <th className="py-2 px-2 sm:px-3 font-medium text-right">Valor</th>
                                                            <th className="py-2 pl-2 sm:pl-3 font-medium text-right">Retorno</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-[var(--pv2-line-soft)] text-xs sm:text-sm">
                                                        {portfolio.rows.slice(0, 5).map((pos) => (
                                                            <tr
                                                                key={pos.symbol}
                                                                onClick={() => setInspectedSymbol(pos.symbol)}
                                                                className="hover:bg-white/[0.03] transition-colors cursor-pointer"
                                                            >
                                                                <td className="py-2.5 pr-2 sm:pr-3">
                                                                    <div className="flex items-center gap-2 sm:gap-2.5">
                                                                        <AssetLogo symbol={pos.symbol} type={pos.logoType} className="w-6 h-6 shrink-0" />
                                                                        <span className="pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)]">
                                                                            {pos.symbol}
                                                                        </span>
                                                                    </div>
                                                                </td>
                                                                <td className="py-2.5 px-3 text-xs text-[var(--pv2-muted)] hidden sm:table-cell">
                                                                    {pos.broker}
                                                                </td>
                                                                <td className="py-2.5 px-3 hidden sm:table-cell">
                                                                    <div className="flex justify-center">
                                                                        <svg viewBox="0 0 52 18" className="w-[52px] h-[18px]" aria-hidden="true">
                                                                            <polyline
                                                                                fill="none"
                                                                                stroke={pos.plPct >= 0 ? '#34d399' : '#f87171'}
                                                                                strokeWidth="1.6"
                                                                                strokeLinecap="round"
                                                                                strokeLinejoin="round"
                                                                                className="pv2-svg-draw"
                                                                                points={buildMiniSparkline(pos.symbol, pos.plPct >= 0)}
                                                                            />
                                                                        </svg>
                                                                    </div>
                                                                </td>
                                                                <td className="py-2.5 px-2 sm:px-3 text-right whitespace-nowrap">
                                                                    <div className="inline-flex items-center justify-end gap-2">
                                                                        <span className="hidden md:block w-10 h-1 rounded-full bg-white/[0.07] overflow-hidden">
                                                                            <span
                                                                                style={{ width: `${Math.min(100, pos.weightPct * 3.8)}%` }}
                                                                                className="block h-full rounded-full bg-white/45"
                                                                            />
                                                                        </span>
                                                                        <span className="pv2-mono text-xs text-[var(--pv2-muted)]">
                                                                            {pos.weightPct.toFixed(1)}%
                                                                        </span>
                                                                    </div>
                                                                </td>
                                                                <td className="py-2.5 px-2 sm:px-3 text-right pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)] whitespace-nowrap">
                                                                    <span className="pv2-sensitive">{fmtMoney(pos.valueUsd)}</span>
                                                                </td>
                                                                <td
                                                                    className={`py-2.5 pl-2 sm:pl-3 text-right pv2-mono text-xs font-semibold whitespace-nowrap ${
                                                                        pos.plPct >= 0 ? 'text-[var(--pv2-positive)]' : 'text-[var(--pv2-negative)]'
                                                                    }`}
                                                                >
                                                                    {formatSignedPct(pos.plPct)}
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}
                                    </div>

                                    <div className="pv2-dash-panel lg:col-span-5 p-4 sm:p-6">
                                        <AllocationRingSculptural
                                            rows={portfolio.rows}
                                            fmtMoney={(v) => fmtMoney(v)}
                                            onViewHeatmap={() => {
                                                setCarteraTab('heatmap')
                                                setRoute('cartera')
                                            }}
                                        />
                                    </div>
                                </div>

                                {/* Banda 3: Dial de Salud Patrimonial + Spotlight de Tesis + Noticias */}
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                                    <div className="pv2-dash-panel lg:col-span-5 p-4 sm:p-6 flex flex-col justify-between space-y-4">
                                        {/* Dial Radial de Salud Patrimonial */}
                                        <button
                                            type="button"
                                            onClick={() => setRoute('riesgo')}
                                            className="pv2-dash-well group w-full p-3.5 flex items-center gap-4 text-left hover:-translate-y-0.5 hover:border-white/[0.15] transition-[transform,border-color] duration-200 cursor-pointer"
                                        >
                                            <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
                                                <svg viewBox="0 0 60 60" className="w-14 h-14 -rotate-90" aria-hidden="true">
                                                    <circle cx="30" cy="30" r="24" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="4" />
                                                    <circle
                                                        cx="30"
                                                        cy="30"
                                                        r="24"
                                                        fill="none"
                                                        stroke="var(--pv2-accent)"
                                                        strokeWidth="4"
                                                        strokeLinecap="round"
                                                        className="pv2-svg-draw"
                                                        strokeDasharray={`${((radarScore / 100) * 150.8).toFixed(1)} 150.8`}
                                                    />
                                                </svg>
                                                <span className="absolute pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)]">
                                                    {radarScore.toFixed(0)}
                                                </span>
                                            </div>
                                            <div className="flex-1 min-w-0 space-y-2">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="text-xs font-semibold text-[var(--pv2-ink-strong)]">
                                                        Salud Patrimonial
                                                    </span>
                                                    <span className="pv2-mono text-[11px] font-semibold text-[var(--pv2-champagne)]">
                                                        Ver radar
                                                    </span>
                                                </div>
                                                <div className="grid grid-cols-2 sm:grid-cols-6 gap-x-4 gap-y-2 sm:gap-1.5">
                                                    {DEMO_RADAR_DATA.map((d, idx) => (
                                                        <div key={d.subject} className="space-y-1 min-w-0">
                                                            <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                                                                <div
                                                                    style={{
                                                                        width: `${d.A}%`,
                                                                        animationDelay: `${idx * 50}ms`,
                                                                    }}
                                                                    className="pv2-bar-grow-x h-full rounded-full bg-[var(--pv2-accent)]"
                                                                />
                                                            </div>
                                                            <span className="block truncate text-[10.5px] sm:text-[9.5px] text-[var(--pv2-muted)] sm:text-[var(--pv2-faint)]">
                                                                {d.subject}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </button>

                                        {/* Spotlight interactivo de Tesis */}
                                        {(() => {
                                            const activeThesis = theses[spotlightThesisIdx % theses.length] ?? theses[0]
                                            return (
                                                <div className="space-y-3 pt-1">
                                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                                        <div className="inline-flex items-center gap-1 rounded-lg bg-black/45 p-0.5 border border-[var(--pv2-line)]">
                                                            {theses.slice(0, 3).map((th, idx) => (
                                                                <button
                                                                    key={th.id}
                                                                    type="button"
                                                                    onClick={() => setSpotlightThesisIdx(idx)}
                                                                    className={`px-2 py-0.5 rounded-md pv2-mono text-[11px] transition-colors cursor-pointer ${
                                                                        spotlightThesisIdx % theses.length === idx
                                                                            ? 'bg-[#f8faf8] text-[#080a09] font-semibold'
                                                                            : 'text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                                                    }`}
                                                                >
                                                                    {th.symbol}
                                                                </button>
                                                            ))}
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setGovTab('bitacora')
                                                                setRoute('gobernanza')
                                                            }}
                                                            className="text-xs font-medium text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] transition-colors cursor-pointer"
                                                        >
                                                            Abrir bitácora
                                                        </button>
                                                    </div>

                                                    {activeThesis && (
                                                        <button
                                                            key={activeThesis.id}
                                                            type="button"
                                                            onClick={() => openThesisForAsset(activeThesis.id)}
                                                            className="pv2-view-enter pv2-dash-well w-full p-3.5 text-left hover:border-white/[0.15] transition-colors space-y-2 cursor-pointer"
                                                        >
                                                            <div className="flex items-center justify-between gap-2">
                                                                <div className="flex items-center gap-2 min-w-0">
                                                                    <AssetLogo symbol={activeThesis.symbol} type={activeThesis.logoType} className="w-5 h-5 shrink-0" />
                                                                    <span className="pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)] truncate">
                                                                        {activeThesis.symbol} ({activeThesis.reg})
                                                                    </span>
                                                                </div>
                                                                <span
                                                                    className={`text-[10.5px] font-semibold px-2 py-0.5 rounded ${
                                                                        activeThesis.status === 'INVALIDADA'
                                                                            ? 'bg-[var(--pv2-negative-soft)] text-[var(--pv2-negative)]'
                                                                            : activeThesis.status === 'EN_REVISION'
                                                                              ? 'bg-[var(--pv2-warning-soft)] text-[var(--pv2-warning)]'
                                                                              : 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]'
                                                                    }`}
                                                                >
                                                                    {activeThesis.status === 'INVALIDADA'
                                                                        ? 'Invalidada'
                                                                        : activeThesis.status === 'EN_REVISION'
                                                                          ? 'En revisión'
                                                                          : 'Activa'}
                                                                </span>
                                                            </div>
                                                            <p className="text-xs text-[var(--pv2-muted)] leading-relaxed line-clamp-2">
                                                                “{activeThesis.quote}”
                                                            </p>
                                                        </button>
                                                    )}
                                                </div>
                                            )
                                        })()}
                                    </div>

                                    <div className="lg:col-span-7">
                                        <DashMockNewsPreviewStrip
                                            theses={theses}
                                            onOpenAll={() => setRoute('noticias')}
                                            onOpenThesis={openThesisForAsset}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ═══════════════════════════════════════════════════════════════════
                            VISTA 2: CARTERA (POSICIONES / MAPA DE CALOR / HISTORIAL)
                           ═══════════════════════════════════════════════════════════════════ */}
                        {route === 'cartera' && (
                            <div className="space-y-6">
                                <div className="flex flex-wrap items-end justify-between gap-4">
                                    <div>
                                        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
                                            Cartera y bonos
                                        </h1>
                                        <p className="text-sm text-[var(--pv2-muted)] mt-0.5">
                                            Tenencias valuadas, mapa de concentración y libro de operaciones.
                                        </p>
                                    </div>
                                     <div className="inline-flex rounded-lg bg-black/45 p-0.5 border border-[var(--pv2-line)] max-w-full overflow-x-auto pv2-no-scrollbar">
                                         {(
                                             [
                                                 { id: 'posiciones', label: 'Posiciones y Bonos' },
                                                 { id: 'heatmap', label: 'Mapa de calor' },
                                                 { id: 'historial', label: 'Historial' },
                                             ] as const
                                         ).map((tab) => (
                                             <button
                                                 key={tab.id}
                                                 type="button"
                                                 onClick={() => setCarteraTab(tab.id)}
                                                 className={`shrink-0 min-h-[38px] sm:min-h-0 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                                                     carteraTab === tab.id
                                                         ? 'bg-[#f8faf8] text-[#080a09] font-semibold'
                                                         : 'text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                                 }`}
                                             >
                                                 {tab.label}
                                             </button>
                                         ))}
                                     </div>
                                 </div>

                                 {carteraTab === 'posiciones' && (
                                     <div className="space-y-5">
                                         <div className="pv2-no-scrollbar flex items-center gap-1.5 overflow-x-auto flex-nowrap sm:flex-wrap pb-0.5">
                                             {(['ALL', 'CEDEAR', 'BOND', 'CRYPTO', 'FIAT'] as const).map((cls) => (
                                                 <button
                                                     key={cls}
                                                     type="button"
                                                     onClick={() => setClassFilter(cls)}
                                                     className={`shrink-0 min-h-[38px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                                         classFilter === cls
                                                             ? 'bg-[#f8faf8] text-[#080a09] border-[#f8faf8] font-semibold'
                                                             : 'bg-white/[0.03] border-[var(--pv2-line)] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                                     }`}
                                                 >
                                                     {cls === 'ALL' ? 'Todas' : CLASS_LABELS[cls]}
                                                 </button>
                                             ))}
                                         </div>

                                         {/* Controles de orden + tarjetas móviles nativas sin overflow horizontal */}
                                         <div className="md:hidden space-y-2.5">
                                             <div className="flex items-center justify-between gap-2 text-xs">
                                                 <span className="text-[var(--pv2-faint)]">Ordenar por</span>
                                                 <div className="inline-flex rounded-lg bg-black/45 p-0.5 border border-[var(--pv2-line)]">
                                                     {(
                                                         [
                                                             { key: 'valueUsd', label: 'Valor' },
                                                             { key: 'weightPct', label: 'Peso' },
                                                             { key: 'plPct', label: 'Retorno' },
                                                         ] as const
                                                     ).map((opt) => (
                                                         <button
                                                             key={opt.key}
                                                             type="button"
                                                             onClick={() => toggleSort(opt.key)}
                                                             className={`px-2.5 py-1 rounded-md text-[11px] inline-flex items-center gap-1 cursor-pointer ${
                                                                 sortBy === opt.key
                                                                     ? 'bg-[#f8faf8] text-[#080a09] font-semibold'
                                                                     : 'text-[var(--pv2-muted)]'
                                                             }`}
                                                         >
                                                             {opt.label}
                                                             {sortBy === opt.key && (
                                                                 <span className="text-[10px]">{sortDesc ? '↓' : '↑'}</span>
                                                             )}
                                                         </button>
                                                     ))}
                                                 </div>
                                             </div>

                                             {filteredSortedPositions.map((pos) => (
                                                 <div key={pos.symbol} className="pv2-dash-panel p-4 space-y-3">
                                                     <button
                                                         type="button"
                                                         onClick={() => setInspectedSymbol(pos.symbol)}
                                                         className="w-full text-left flex items-center justify-between gap-3 cursor-pointer"
                                                     >
                                                         <div className="flex items-center gap-2.5 min-w-0">
                                                             <AssetLogo symbol={pos.symbol} type={pos.logoType} className="w-8 h-8 shrink-0" />
                                                             <div className="min-w-0">
                                                                 <div className="flex items-center gap-1.5">
                                                                     <span className="pv2-mono text-sm font-semibold text-[var(--pv2-ink-strong)]">
                                                                         {pos.symbol}
                                                                     </span>
                                                                     <span className="pv2-mono text-[10px] px-1.5 py-0.5 rounded bg-white/[0.05] text-[var(--pv2-muted)] truncate max-w-[110px]">
                                                                         {pos.broker}
                                                                     </span>
                                                                 </div>
                                                                 <p className="text-[11px] text-[var(--pv2-muted)] truncate">
                                                                     {pos.name}
                                                                 </p>
                                                             </div>
                                                         </div>
                                                         <div className="text-right shrink-0">
                                                             <p className="pv2-sensitive pv2-mono text-sm font-semibold text-[var(--pv2-ink-strong)]">
                                                                 {fmtMoney(pos.valueUsd)}
                                                             </p>
                                                             <span
                                                                 className={`inline-block pv2-mono text-[11px] font-semibold px-1.5 py-0.5 rounded mt-0.5 ${
                                                                     pos.plPct >= 0
                                                                         ? 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]'
                                                                         : 'bg-[var(--pv2-negative-soft)] text-[var(--pv2-negative)]'
                                                                 }`}
                                                             >
                                                                 {formatSignedPct(pos.plPct)}
                                                             </span>
                                                         </div>
                                                     </button>

                                                     <div className="pt-2.5 border-t border-[var(--pv2-line-soft)] flex items-center justify-between gap-2 text-xs">
                                                         <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pv2-mono text-[11px] text-[var(--pv2-muted)]">
                                                             <span className="pv2-sensitive">Cant. {fmtQty(pos.quantity)}</span>
                                                             <span className="pv2-sensitive">{fmtUnitPrice(pos.effectivePriceUsd)}</span>
                                                             <span>Peso {pos.weightPct.toFixed(1)}%</span>
                                                         </div>
                                                         {pos.thesisId && (
                                                             <button
                                                                 type="button"
                                                                 onClick={() => openThesisForAsset(pos.thesisId!)}
                                                                 className="text-xs font-medium text-[var(--pv2-accent)] shrink-0 py-1 px-1.5 cursor-pointer"
                                                             >
                                                                 Ver tesis
                                                             </button>
                                                         )}
                                                     </div>
                                                 </div>
                                             ))}
                                         </div>

                                         <div className="hidden md:block pv2-dash-panel p-0">
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left border-collapse">
                                            <thead>
                                                <tr className="border-b border-[var(--pv2-line)] text-xs text-[var(--pv2-faint)]">
                                                    <th className="py-3.5 px-5 font-medium">Activo</th>
                                                    <th className="py-3.5 px-4 font-medium">Broker</th>
                                                    <th className="py-3.5 px-4 font-medium text-right">Cantidad</th>
                                                    <th className="py-3.5 px-4 font-medium text-right">Precio USD</th>
                                                    <th className="py-3.5 px-4 font-medium text-right">
                                                        <button
                                                            type="button"
                                                            onClick={() => toggleSort('valueUsd')}
                                                            className="inline-flex items-center gap-1 hover:text-[var(--pv2-ink-strong)] cursor-pointer"
                                                        >
                                                            Valor <ArrowUpDown className="w-3 h-3" />
                                                        </button>
                                                    </th>
                                                    <th className="py-3.5 px-4 font-medium text-right">
                                                        <button
                                                            type="button"
                                                            onClick={() => toggleSort('weightPct')}
                                                            className="inline-flex items-center gap-1 hover:text-[var(--pv2-ink-strong)] cursor-pointer"
                                                        >
                                                            Peso <ArrowUpDown className="w-3 h-3" />
                                                        </button>
                                                    </th>
                                                    <th className="py-3.5 px-4 font-medium text-right">
                                                        <button
                                                            type="button"
                                                            onClick={() => toggleSort('plPct')}
                                                            className="inline-flex items-center gap-1 hover:text-[var(--pv2-ink-strong)] cursor-pointer"
                                                        >
                                                            Retorno <ArrowUpDown className="w-3 h-3" />
                                                        </button>
                                                    </th>
                                                    <th className="py-3.5 px-5 font-medium text-right">Tesis</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-[var(--pv2-line-soft)] text-xs sm:text-sm">
                                                {filteredSortedPositions.map((pos) => (
                                                    <tr key={pos.symbol} className="hover:bg-white/[0.025] transition-colors">
                                                        <td className="py-3.5 px-5">
                                                            <div className="flex items-center gap-3">
                                                                <AssetLogo symbol={pos.symbol} type={pos.logoType} className="w-7 h-7 shrink-0" />
                                                                <div>
                                                                    <p className="pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)]">
                                                                        {pos.symbol}
                                                                    </p>
                                                                    <p className="text-[11px] text-[var(--pv2-muted)]">{pos.name}</p>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="py-3.5 px-4 text-xs text-[var(--pv2-muted)]">{pos.broker}</td>
                                                        <td className="py-3.5 px-4 text-right pv2-mono text-[var(--pv2-ink)]">
                                                            <span className="pv2-sensitive">{fmtQty(pos.quantity)}</span>
                                                        </td>
                                                        <td className="py-3.5 px-4 text-right pv2-mono text-[var(--pv2-muted)]">
                                                            <span className="pv2-sensitive">{fmtUnitPrice(pos.effectivePriceUsd)}</span>
                                                        </td>
                                                        <td className="py-3.5 px-4 text-right pv2-mono font-semibold text-[var(--pv2-ink-strong)]">
                                                            <span className="pv2-sensitive">{fmtMoney(pos.valueUsd)}</span>
                                                        </td>
                                                        <td className="py-3.5 px-4 text-right pv2-mono text-[var(--pv2-muted)]">
                                                            {pos.weightPct.toFixed(1)}%
                                                        </td>
                                                        <td
                                                            className={`py-3.5 px-4 text-right pv2-mono font-semibold ${
                                                                pos.plPct >= 0 ? 'text-[var(--pv2-positive)]' : 'text-[var(--pv2-negative)]'
                                                            }`}
                                                        >
                                                            {formatSignedPct(pos.plPct)}
                                                        </td>
                                                        <td className="py-3.5 px-5 text-right">
                                                            {pos.thesisId ? (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openThesisForAsset(pos.thesisId!)}
                                                                    className="text-xs font-medium text-[var(--pv2-accent)] hover:underline cursor-pointer"
                                                                >
                                                                    Ver tesis
                                                                </button>
                                                            ) : (
                                                                <span className="text-xs text-[var(--pv2-faint)]">—</span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                <div className="pv2-dash-panel p-4 sm:p-6 space-y-4">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                                Bonos Soberanos (Paridad y TIR estimada)
                                            </h2>
                                            <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                                                Cálculo en vivo sobre amortización residual
                                            </p>
                                        </div>
                                    </div>
                                    <div className="md:hidden space-y-2.5">
                                        {bondRows.map((row) => (
                                            <div key={row.bond.symbol} className="pv2-dash-well p-3.5 space-y-2">
                                                <div className="flex items-start justify-between gap-2">
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <span className="pv2-mono text-sm font-semibold text-[var(--pv2-ink-strong)]">
                                                                {row.bond.symbol}D
                                                            </span>
                                                            <span className="text-[11px] px-2 py-0.5 rounded bg-white/[0.05] text-[var(--pv2-muted)]">
                                                                {row.bond.law === 'NY' ? 'Ley NY' : 'Ley AR'}
                                                            </span>
                                                        </div>
                                                        <p className="text-[11px] text-[var(--pv2-muted)] mt-0.5">{row.bond.name}</p>
                                                    </div>
                                                    <span className="pv2-mono text-sm font-semibold text-[var(--pv2-positive)] shrink-0">
                                                        TIR {row.tir.toFixed(2)}%
                                                    </span>
                                                </div>
                                                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.06] pv2-mono text-[11px] text-[var(--pv2-muted)]">
                                                    <span>US$ {row.price.toFixed(2)}</span>
                                                    <span>Paridad {row.parity.toFixed(1)}%</span>
                                                    <span>Cupón {row.bond.nextPaymentDate}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="hidden md:block overflow-x-auto">
                                        <table className="w-full text-left border-collapse">
                                            <thead>
                                                <tr className="border-b border-[var(--pv2-line)] text-xs text-[var(--pv2-faint)]">
                                                    <th className="py-2.5 px-3 font-medium">Especie</th>
                                                    <th className="py-2.5 px-3 font-medium">Legislación</th>
                                                    <th className="py-2.5 px-3 font-medium text-right">Precio USD</th>
                                                    <th className="py-2.5 px-3 font-medium text-right">Paridad</th>
                                                    <th className="py-2.5 px-3 font-medium text-right">TIR estimada</th>
                                                    <th className="py-2.5 px-3 font-medium text-right">Próximo cupón</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-[var(--pv2-line-soft)] pv2-mono text-xs sm:text-sm">
                                                {bondRows.map((row) => (
                                                    <tr key={row.bond.symbol} className="hover:bg-white/[0.025] transition-colors">
                                                        <td className="py-3 px-3 font-semibold text-[var(--pv2-ink-strong)]">
                                                            {row.bond.symbol}D
                                                            <span className="block font-sans font-normal text-[11px] text-[var(--pv2-muted)]">
                                                                {row.bond.name}
                                                            </span>
                                                        </td>
                                                        <td className="py-3 px-3 font-sans text-xs text-[var(--pv2-muted)]">
                                                            {row.bond.law === 'NY' ? 'Nueva York' : 'Argentina'}
                                                        </td>
                                                        <td className="py-3 px-3 text-right text-[var(--pv2-ink)]">
                                                            US$ {row.price.toFixed(2)}
                                                        </td>
                                                        <td className="py-3 px-3 text-right text-[var(--pv2-muted)]">
                                                            {row.parity.toFixed(1)}%
                                                        </td>
                                                        <td className="py-3 px-3 text-right font-semibold text-[var(--pv2-positive)]">
                                                            {row.tir.toFixed(2)}%
                                                        </td>
                                                        <td className="py-3 px-3 text-right text-xs text-[var(--pv2-muted)]">
                                                            {row.bond.nextPaymentDate}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                                    </div>
                                )}

                                {carteraTab === 'historial' && (
                                    <div className="space-y-5">
                                        <div className="flex flex-wrap items-center justify-between gap-4">
                                            <p className="text-sm text-[var(--pv2-muted)]">
                                                {txSummary.total} operaciones registradas, {txSummary.pct}% con tesis documentada ({txSummary.withThesis}/{txSummary.total}) en {txSummary.brokers} brokers.
                                            </p>
                                            <div className="pv2-no-scrollbar flex items-center gap-1.5 overflow-x-auto flex-nowrap sm:flex-wrap max-w-full pb-0.5">
                                                {(
                                                    [
                                                        { id: 'ALL', label: 'Todas' },
                                                        { id: 'COMPRA', label: 'Compras' },
                                                        { id: 'VENTA', label: 'Ventas' },
                                                        { id: 'CON_TESIS', label: 'Con tesis' },
                                                        { id: 'SIN_TESIS', label: 'Sin tesis' },
                                                    ] as const
                                                ).map((f) => (
                                                    <button
                                                        key={f.id}
                                                        type="button"
                                                        onClick={() => setTxFilter(f.id)}
                                                        className={`shrink-0 min-h-[38px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                                            txFilter === f.id
                                                                ? 'bg-[#f8faf8] text-[#080a09] border-[#f8faf8] font-semibold'
                                                                : 'bg-white/[0.03] border-[var(--pv2-line)] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                                        }`}
                                                    >
                                                        {f.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="md:hidden space-y-2.5">
                                            {filteredTransactions.map((tx) => {
                                                const notionalUsd = new Decimal(tx.unitPriceUsd)
                                                    .times(tx.quantity)
                                                    .toDecimalPlaces(2)
                                                    .toNumber()
                                                return (
                                                    <div key={tx.id} className="pv2-dash-panel p-4 space-y-2.5">
                                                        <div className="flex items-center justify-between gap-2">
                                                            <div className="flex items-center gap-2.5 min-w-0">
                                                                <AssetLogo symbol={tx.symbol} type={tx.logoType} className="w-7 h-7 shrink-0" />
                                                                <div className="min-w-0">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)]">
                                                                            {tx.symbol}
                                                                        </span>
                                                                        <span
                                                                            className={`pv2-mono text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                                                                tx.type === 'COMPRA'
                                                                                    ? 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]'
                                                                                    : 'bg-[var(--pv2-negative-soft)] text-[var(--pv2-negative)]'
                                                                            }`}
                                                                        >
                                                                            {tx.type}
                                                                        </span>
                                                                    </div>
                                                                    <p className="pv2-mono text-[11px] text-[var(--pv2-muted)] mt-0.5 truncate">
                                                                        {tx.date}, {tx.broker}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <div className="text-right shrink-0">
                                                                <p className="pv2-sensitive pv2-mono text-sm font-semibold text-[var(--pv2-ink-strong)]">
                                                                    {fmtMoney(notionalUsd)}
                                                                </p>
                                                                <span
                                                                    className={`text-[11px] font-medium ${
                                                                        tx.hasThesis ? 'text-[var(--pv2-positive)]' : 'text-[var(--pv2-warning)]'
                                                                    }`}
                                                                >
                                                                    {tx.hasThesis ? 'Con tesis' : 'Sin tesis'}
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <div className="pt-2 border-t border-[var(--pv2-line-soft)] flex items-center justify-between text-[11px] pv2-mono text-[var(--pv2-muted)]">
                                                            <span className="pv2-sensitive">Cant. {fmtQty(tx.quantity)}</span>
                                                            <span className="pv2-sensitive">Precio {fmtUnitPrice(tx.unitPriceUsd)}</span>
                                                        </div>
                                                    </div>
                                                )
                                            })}
                                        </div>

                                        <div className="hidden md:block pv2-dash-panel p-0">
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left border-collapse">
                                            <thead>
                                                <tr className="border-b border-[var(--pv2-line)] text-xs text-[var(--pv2-faint)]">
                                                    <th className="py-3.5 px-5 font-medium">Fecha</th>
                                                    <th className="py-3.5 px-4 font-medium">Activo</th>
                                                    <th className="py-3.5 px-4 font-medium">Tipo</th>
                                                    <th className="py-3.5 px-4 font-medium">Origen</th>
                                                    <th className="py-3.5 px-4 font-medium text-right">Cantidad</th>
                                                    <th className="py-3.5 px-4 font-medium text-right">Precio USD</th>
                                                    <th className="py-3.5 px-4 font-medium text-right">Monto</th>
                                                    <th className="py-3.5 px-5 font-medium text-right">Auditoría</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-[var(--pv2-line-soft)] text-xs sm:text-sm">
                                                {filteredTransactions.map((tx) => {
                                                    const notionalUsd = new Decimal(tx.unitPriceUsd)
                                                        .times(tx.quantity)
                                                        .toDecimalPlaces(2)
                                                        .toNumber()
                                                    return (
                                                        <tr key={tx.id} className="hover:bg-white/[0.025] transition-colors">
                                                            <td className="py-3.5 px-5 pv2-mono text-xs text-[var(--pv2-muted)]">
                                                                {tx.date}
                                                            </td>
                                                            <td className="py-3.5 px-4">
                                                                <div className="flex items-center gap-2.5">
                                                                    <AssetLogo symbol={tx.symbol} type={tx.logoType} className="w-6 h-6 shrink-0" />
                                                                    <span className="pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)]">
                                                                        {tx.symbol}
                                                                    </span>
                                                                </div>
                                                            </td>
                                                            <td className="py-3.5 px-4">
                                                                <span
                                                                    className={`pv2-mono text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                                                                        tx.type === 'COMPRA'
                                                                            ? 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]'
                                                                            : 'bg-[var(--pv2-negative-soft)] text-[var(--pv2-negative)]'
                                                                    }`}
                                                                >
                                                                    {tx.type}
                                                                </span>
                                                            </td>
                                                            <td className="py-3.5 px-4 text-xs text-[var(--pv2-muted)]">
                                                                {tx.broker}
                                                            </td>
                                                            <td className="py-3.5 px-4 text-right pv2-mono text-[var(--pv2-ink)]">
                                                                <span className="pv2-sensitive">{fmtQty(tx.quantity)}</span>
                                                            </td>
                                                            <td className="py-3.5 px-4 text-right pv2-mono text-[var(--pv2-muted)]">
                                                                <span className="pv2-sensitive">{fmtUnitPrice(tx.unitPriceUsd)}</span>
                                                            </td>
                                                            <td className="py-3.5 px-4 text-right pv2-mono font-semibold text-[var(--pv2-ink-strong)]">
                                                                <span className="pv2-sensitive">{fmtMoney(notionalUsd)}</span>
                                                            </td>
                                                            <td className="py-3.5 px-5 text-right">
                                                                {tx.hasThesis ? (
                                                                    <span className="text-[11px] font-medium text-[var(--pv2-positive)]">
                                                                        Con tesis
                                                                    </span>
                                                                ) : (
                                                                    <span className="text-[11px] font-medium text-[var(--pv2-warning)]">
                                                                        Sin tesis
                                                                    </span>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    )
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                                    </div>
                                )}

                                {carteraTab === 'heatmap' && (
                                    <div className="space-y-5">
                                        <div className="pv2-no-scrollbar flex items-center gap-1.5 overflow-x-auto flex-nowrap sm:flex-wrap pb-0.5">
                                            {(['ALL', 'CEDEAR', 'BOND', 'CRYPTO'] as const).map((cls) => (
                                                <button
                                                    key={cls}
                                                    type="button"
                                                    onClick={() => setHeatmapFilter(cls)}
                                                    className={`shrink-0 min-h-[38px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                                        heatmapFilter === cls
                                                            ? 'bg-[#f8faf8] text-[#080a09] border-[#f8faf8] font-semibold'
                                                            : 'bg-white/[0.03] border-[var(--pv2-line)] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                                    }`}
                                                >
                                                    {cls === 'ALL' ? 'Toda la cartera' : CLASS_LABELS[cls]}
                                                </button>
                                            ))}
                                        </div>

                                        <div className="pv2-dash-panel p-4 sm:p-6">
                                            <PortfolioHeatmapGrid
                                                rows={heatmapPositions}
                                                fmtMoney={(v) => fmtMoney(v)}
                                                onSelectThesis={openThesisForAsset}
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                            <div className="pv2-dash-panel p-6 space-y-4">
                                                <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                                    Exposición por clase de activo
                                                </h2>
                                                <div className="space-y-3">
                                                    {classBreakdown.map((item) => (
                                                        <div key={item.cls} className="space-y-1.5">
                                                            <div className="flex items-center justify-between text-xs">
                                                                <span className="text-[var(--pv2-ink)] font-medium">{item.label}</span>
                                                                <span className="pv2-mono text-[var(--pv2-muted)]">
                                                                    <span className="pv2-sensitive">{fmtMoney(item.valueUsd)}</span> (<strong className="text-[var(--pv2-ink-strong)]">{item.pct}%</strong>)
                                                                </span>
                                                            </div>
                                                            <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                                                                <div
                                                                    style={{ width: `${Math.min(100, item.pct)}%` }}
                                                                    className="h-full rounded-full bg-[var(--pv2-accent)] transition-[width] duration-300"
                                                                />
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="pv2-dash-panel p-6 space-y-4">
                                                <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                                    Cobertura monetaria (USD vs. ARS)
                                                </h2>
                                                <div className="space-y-4 pt-1">
                                                    <div className="space-y-1.5">
                                                        <div className="flex justify-between text-xs">
                                                            <span className="text-[var(--pv2-ink)]">Activos dolarizados / hard USD</span>
                                                            <span className="pv2-mono font-semibold text-[var(--pv2-positive)]">
                                                                {usdSharePct.toLocaleString('es-AR')}%
                                                            </span>
                                                        </div>
                                                        <div className="h-2.5 rounded-full bg-white/[0.06] overflow-hidden">
                                                            <div
                                                                style={{ width: `${usdSharePct}%` }}
                                                                className="h-full rounded-full bg-[#34d399]"
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className="space-y-1.5">
                                                        <div className="flex justify-between text-xs">
                                                            <span className="text-[var(--pv2-ink)]">Liquidez en pesos argentinos (FCI T+0)</span>
                                                            <span className="pv2-mono font-semibold text-[var(--pv2-warning)]">
                                                                {new Decimal(100).minus(usdSharePct).toDecimalPlaces(1).toNumber().toLocaleString('es-AR')}%
                                                            </span>
                                                        </div>
                                                        <div className="h-2.5 rounded-full bg-white/[0.06] overflow-hidden">
                                                            <div
                                                                style={{ width: `${Math.max(0, 100 - usdSharePct)}%` }}
                                                                className="h-full rounded-full bg-amber-400"
                                                            />
                                                        </div>
                                                    </div>
                                                    <p className="text-xs text-[var(--pv2-muted)] pt-2 border-t border-[var(--pv2-line)]">
                                                        Los CEDEARs, bonos Ley AR/NY en dólares y criptomonedas mantienen valuación en moneda dura ante saltos de brecha cambiaria.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ═══════════════════════════════════════════════════════════════════
                            VISTA 5: DEEP ARGENTINA
                           ═══════════════════════════════════════════════════════════════════ */}
                        {route === 'deep-ar' && (
                            <div className="space-y-6">
                                <div>
                                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
                                        Deep Argentina
                                    </h1>
                                    <p className="text-sm text-[var(--pv2-muted)] mt-0.5">
                                        Brecha cambiaria, arbitraje implícito de CEDEARs y calendario de dividendos.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                                    {/* Brecha histórica */}
                                    <div className="pv2-dash-panel lg:col-span-7 p-4 sm:p-6 space-y-4">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div>
                                                <h2 className="pv2-heading text-lg text-[var(--pv2-ink-strong)]">
                                                    Evolución de brecha cambiaria
                                                </h2>
                                                <p className="text-xs text-[var(--pv2-muted)]">
                                                    Comparativa entre Dólar Oficial, MEP y CCL durante los últimos 12 meses.
                                                </p>
                                            </div>
                                            <span className="pv2-mono text-xs px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/10 text-[var(--pv2-ink-strong)]">
                                                Brecha actual: 13,1%
                                            </span>
                                        </div>
                                        <div className="h-[250px] w-full min-w-0">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <ComposedChart data={DEMO_GAP_HISTORY} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={CHART_STYLE.grid} />
                                                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: CHART_STYLE.tick, fontSize: 11.5 }} />
                                                    <YAxis width={42} axisLine={false} tickLine={false} tick={{ fill: CHART_STYLE.tick, fontSize: 11 }} domain={[900, 1260]} />
                                                    <Tooltip
                                                        contentStyle={{
                                                            backgroundColor: CHART_STYLE.tooltipBg,
                                                            borderColor: CHART_STYLE.tooltipBorder,
                                                            borderRadius: 12,
                                                            fontFamily: 'var(--pv2-font-mono)',
                                                            fontSize: 12,
                                                            color: '#f8faf8',
                                                        }}
                                                    />
                                                    <Line type="monotone" dataKey="ccl" name="CCL ($)" stroke="#34d399" strokeWidth={2} dot={false} />
                                                    <Line type="monotone" dataKey="mep" name="MEP ($)" stroke="#e4e8e5" strokeWidth={1.6} dot={false} />
                                                    <Line type="monotone" dataKey="oficial" name="Oficial ($)" stroke="#7e8882" strokeWidth={1.4} strokeDasharray="4 4" dot={false} />
                                                </ComposedChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>

                                    {/* Calculadora de arbitraje CEDEARs */}
                                    <div className="pv2-dash-panel lg:col-span-5 p-4 sm:p-6 flex flex-col justify-between space-y-5">
                                        <div className="space-y-4">
                                            <div>
                                                <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                                    Arbitraje CEDEARs (CCL implícito)
                                                </h2>
                                                <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                                                    Elegí un CEDEAR y ajustá su precio local en pesos para ver el dólar implícito frente al CCL de referencia.
                                                </p>
                                            </div>

                                            <div className="flex flex-wrap gap-1.5">
                                                {DEMO_CEDEAR_ARBITRAGE.map((c) => (
                                                    <button
                                                        key={c.symbol}
                                                        type="button"
                                                        onClick={() => handleSelectCedearArbitrage(c.symbol)}
                                                        className={`px-3 py-1 rounded-lg pv2-mono text-xs border transition-colors cursor-pointer ${
                                                            selectedCedear.symbol === c.symbol
                                                                ? 'bg-[#f8faf8] text-[#080a09] border-[#f8faf8] font-semibold'
                                                                : 'bg-black/40 border-[var(--pv2-line)] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                                        }`}
                                                    >
                                                        {c.symbol} ({c.ratio}:1)
                                                    </button>
                                                ))}
                                            </div>

                                            <div className="grid grid-cols-2 gap-3 pt-2">
                                                <div className="p-3 rounded-xl bg-black/35 border border-[var(--pv2-line)]">
                                                    <p className="text-[11px] font-medium text-[var(--pv2-faint)]">Subyacente NYSE</p>
                                                    <p className="pv2-mono text-base font-semibold text-[var(--pv2-ink-strong)] mt-0.5">
                                                        US$ {selectedCedear.underlyingUsd.toFixed(2)}
                                                    </p>
                                                </div>
                                                <div className="p-3 rounded-xl bg-black/35 border border-[var(--pv2-line)]">
                                                    <p className="text-[11px] font-medium text-[var(--pv2-faint)]">Precio local (ARS)</p>
                                                    <input
                                                        type="number"
                                                        step="10"
                                                        min="100"
                                                        value={customArsPrice}
                                                        onChange={(e) => setCustomArsPrice(Math.max(100, Number(e.target.value) || 0))}
                                                        aria-label="Precio local del CEDEAR en pesos"
                                                        className="w-full bg-transparent pv2-mono text-base font-semibold text-[var(--pv2-ink-strong)] focus:outline-none mt-0.5"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="p-4 rounded-xl bg-black/45 border border-[var(--pv2-line)] flex items-center justify-between gap-4">
                                            <div>
                                                <p className="text-[11px] font-medium text-[var(--pv2-faint)]">CCL implícito</p>
                                                <p className="pv2-mono text-2xl font-semibold text-[var(--pv2-ink-strong)] mt-0.5">
                                                    ${arbitrageCalc.impliedCcl.toLocaleString('es-AR')}
                                                </p>
                                                <p className="text-[11px] text-[var(--pv2-muted)]">
                                                    vs. CCL ref. ${arbitrageCalc.refCcl.toLocaleString('es-AR')}
                                                </p>
                                            </div>
                                            <span
                                                className={`pv2-mono text-xs font-semibold px-3 py-1 rounded-full ${
                                                    arbitrageCalc.spreadPct <= 0
                                                        ? 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]'
                                                        : 'bg-[var(--pv2-warning-soft)] text-[var(--pv2-warning)]'
                                                }`}
                                            >
                                                {arbitrageCalc.spreadPct <= 0 ? 'Descuento ' : 'Prima +'}
                                                {Math.abs(arbitrageCalc.spreadPct).toFixed(2)}%
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Calendario de dividendos */}
                                <div className="pv2-dash-panel p-6 space-y-4">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <h2 className="pv2-heading text-lg text-[var(--pv2-ink-strong)]">
                                                Calendario estimado de dividendos
                                            </h2>
                                            <p className="text-xs text-[var(--pv2-muted)]">
                                                Flujo anual proyectado sobre tus CEDEARs y acciones pagadoras.
                                            </p>
                                        </div>
                                        <span className="pv2-sensitive pv2-mono text-sm font-semibold text-[var(--pv2-positive)]">
                                            {fmtMoney(totalAnnualDividendsUsd)} / año estimado
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                        {DEMO_DIVIDENDS.map((div) => {
                                            const estUsd = new Decimal(div.qty).times(div.annualPerShareUsd).toDecimalPlaces(2).toNumber()
                                            return (
                                                <div
                                                    key={div.symbol}
                                                    className="p-4 rounded-2xl bg-black/35 border border-[var(--pv2-line)] space-y-2"
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-2">
                                                            <AssetLogo symbol={div.symbol} type="STOCK" className="w-6 h-6" />
                                                            <span className="pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)]">
                                                                {div.symbol}
                                                            </span>
                                                        </div>
                                                        <span className="pv2-mono text-[11px] text-[var(--pv2-positive)]">
                                                            {div.yieldPct}% yield
                                                        </span>
                                                    </div>
                                                    <p className="pv2-sensitive pv2-mono text-base font-semibold text-[var(--pv2-ink-strong)]">
                                                        {`US$ ${estUsd.toFixed(2)}`}
                                                    </p>
                                                    <p className="text-[11px] text-[var(--pv2-muted)]">
                                                        Próx. pago est.: {div.nextDate}
                                                    </p>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ═══════════════════════════════════════════════════════════════════
                            VISTA 4: RIESGO Y SIMULADOR MACRO
                           ═══════════════════════════════════════════════════════════════════ */}
                        {route === 'riesgo' && (
                            <div className="space-y-6">
                                <div className="flex flex-wrap items-end justify-between gap-4">
                                    <div>
                                        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
                                            Riesgo y simulador macro
                                        </h1>
                                        <p className="text-sm text-[var(--pv2-muted)] mt-0.5">
                                            Métricas cuantitativas, backtesting comparado, radar patrimonial y pruebas de estrés.
                                        </p>
                                    </div>
                                    {simActive && (
                                        <button
                                            type="button"
                                            onClick={resetShocks}
                                            className="px-3.5 py-1.5 rounded-lg border border-[var(--pv2-line-strong)] bg-white/[0.03] hover:bg-white/[0.07] text-xs font-medium cursor-pointer"
                                        >
                                            Restablecer escenario base
                                        </button>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
                                    {[
                                        { label: 'Sharpe Ratio', val: '1,42', hint: 'Retorno ajustado por volatilidad asumida.' },
                                        { label: 'Alpha anual', val: '+1,8%', hint: 'Exceso de rendimiento frente al S&P 500.' },
                                        { label: 'Beta cartera', val: '0,78', hint: 'Sensibilidad frente a oscilaciones del índice.' },
                                        { label: 'Max Drawdown', val: '−8,4%', hint: 'Máxima caída histórica desde pico a valle.' },
                                        { label: 'Volatilidad', val: '14,2%', hint: 'Desviación estándar anualizada estimada.' },
                                    ].map((kpi, idx) => (
                                        <div
                                            key={kpi.label}
                                            className={`pv2-dash-panel p-4 space-y-1 ${
                                                idx === 4 ? 'col-span-2 lg:col-span-1' : ''
                                            }`}
                                        >
                                            <p className="text-xs text-[var(--pv2-muted)] flex items-center">
                                                {kpi.label}
                                                <InfoHint text={kpi.hint} />
                                            </p>
                                            <p className="pv2-mono text-xl font-semibold text-[var(--pv2-ink-strong)]">
                                                {kpi.val}
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                                    {/* Backtesting */}
                                    <div className="pv2-dash-panel lg:col-span-7 p-4 sm:p-6 space-y-4">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div>
                                                <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                                    Backtesting comparado (1 año)
                                                </h2>
                                                <p className="text-xs text-[var(--pv2-muted)]">
                                                    Rendimiento acumulado porcentual frente a S&amp;P 500 y Bitcoin.
                                                </p>
                                            </div>
                                            <div className="flex gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => setShowSpyBench((v) => !v)}
                                                    className={`min-h-[38px] sm:min-h-0 px-3 py-1 rounded-lg text-xs border transition-colors cursor-pointer ${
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
                                                    className={`min-h-[38px] sm:min-h-0 px-3 py-1 rounded-lg text-xs border transition-colors cursor-pointer ${
                                                        showBtcBench
                                                            ? 'bg-[var(--pv2-warning-soft)] border-amber-400/35 text-[var(--pv2-warning)]'
                                                            : 'border-[var(--pv2-line)] text-[var(--pv2-faint)]'
                                                    }`}
                                                >
                                                    Bitcoin
                                                </button>
                                            </div>
                                        </div>

                                        <div className="h-[260px] w-full min-w-0">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <LineChart data={DEMO_BACKTEST_1Y} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={CHART_STYLE.grid} />
                                                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: CHART_STYLE.tick, fontSize: 11.5 }} />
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
                                                    <Line type="monotone" dataKey="portfolio" name="Tu cartera" stroke={CHART_STYLE.stroke} strokeWidth={2.4} dot={false} />
                                                    {showSpyBench && (
                                                        <Line type="monotone" dataKey="spy" name="S&P 500" stroke={CHART_STYLE.muted} strokeWidth={1.6} strokeDasharray="4 4" dot={false} />
                                                    )}
                                                    {showBtcBench && (
                                                        <Line type="monotone" dataKey="btc" name="Bitcoin" stroke={CHART_STYLE.btc} strokeWidth={1.5} dot={false} />
                                                    )}
                                                </LineChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>

                                    {/* Simulador macro interactivo */}
                                    <div className="pv2-dash-panel lg:col-span-5 p-4 sm:p-6 flex flex-col justify-between space-y-5">
                                        <div className="space-y-4">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                                    Simulador macro
                                                </h2>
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
                                                                className={`min-h-[38px] sm:min-h-0 px-3 sm:px-2.5 py-1.5 sm:py-1 rounded-lg text-[11px] font-medium border transition-[color,border-color,background-color] duration-200 cursor-pointer ${
                                                                    isPresetActive
                                                                        ? 'bg-[#f8faf8] border-[#f8faf8] text-[#080a09] font-semibold'
                                                                        : 'border-[var(--pv2-line-strong)] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] hover:border-white/40'
                                                                }`}
                                                            >
                                                                {p.label}
                                                            </button>
                                                        )
                                                    })}
                                                </div>
                                            </div>

                                            <div className="space-y-2.5 sm:space-y-3.5 pt-2">
                                                {[
                                                    { label: 'Acciones y CEDEARs', val: shockCedears, set: setShockCedears, min: -60, max: 30, warn: false },
                                                    { label: 'Bonos AR (AL30/GD30)', val: shockBonds, set: setShockBonds, min: -50, max: 30, warn: false },
                                                    { label: 'Cripto (BTC)', val: shockCrypto, set: setShockCrypto, min: -70, max: 40, warn: false },
                                                    { label: 'Salto brecha MEP', val: shockMepDeval, set: setShockMepDeval, min: 0, max: 80, warn: true },
                                                ].map((ctrl) => {
                                                    const pct = Math.max(0, Math.min(100, ((ctrl.val - ctrl.min) / Math.max(1, ctrl.max - ctrl.min)) * 100))
                                                    const barColor = ctrl.warn
                                                        ? 'bg-amber-400'
                                                        : ctrl.val < 0
                                                          ? 'bg-red-400'
                                                          : 'bg-[var(--pv2-accent)]'
                                                    const ringColor = ctrl.warn
                                                        ? 'border-amber-400'
                                                        : ctrl.val < 0
                                                          ? 'border-red-400'
                                                          : 'border-[var(--pv2-accent)]'
                                                    return (
                                                        <div key={ctrl.label} className="group/dslider space-y-1">
                                                            <div className="flex justify-between text-xs">
                                                                <span className="text-[var(--pv2-ink)]">{ctrl.label}</span>
                                                                <span className="pv2-mono font-semibold text-[var(--pv2-ink-strong)]">
                                                                    <NumberFlow
                                                                        value={ctrl.val}
                                                                        format={{ signDisplay: 'exceptZero' }}
                                                                        suffix="%"
                                                                    />
                                                                </span>
                                                            </div>
                                                            <div className="relative h-11 sm:h-5 flex items-center">
                                                                <div className="w-full h-2 sm:h-1.5 rounded-full bg-white/10 overflow-hidden">
                                                                    <div
                                                                        style={{ width: `${pct}%` }}
                                                                        className={`h-full rounded-full transition-[width,background-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${barColor}`}
                                                                    />
                                                                </div>
                                                                <span
                                                                    aria-hidden="true"
                                                                    style={{ left: `${pct}%` }}
                                                                    className={`pointer-events-none absolute -translate-x-1/2 w-6 h-6 sm:w-4 sm:h-4 rounded-full bg-[#f8faf8] border-2 shadow-sm transition-[left,transform,border-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/dslider:scale-110 ${ringColor}`}
                                                                />
                                                                <input
                                                                    type="range"
                                                                    min={ctrl.min}
                                                                    max={ctrl.max}
                                                                    step={5}
                                                                    value={ctrl.val}
                                                                    onChange={(e) => ctrl.set(Number(e.target.value))}
                                                                    aria-label={ctrl.label}
                                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer touch-pan-y"
                                                                />
                                                            </div>
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                        </div>

                                        <div className="pt-4 border-t border-[var(--pv2-line)] flex items-baseline justify-between gap-3">
                                            <div>
                                                <p className="text-xs font-medium text-[var(--pv2-faint)]">Patrimonio simulado</p>
                                                <div className="pv2-sensitive-lg pv2-mono text-2xl font-semibold text-[var(--pv2-ink-strong)] mt-0.5">
                                                    <NumberFlow
                                                        value={convert(portfolio.netWorthUsd)}
                                                        locales="es-AR"
                                                        format={{ maximumFractionDigits: 0 }}
                                                        prefix={currency === 'USD' ? 'US$ ' : '$ '}
                                                    />
                                                </div>
                                            </div>
                                            <span className="pv2-mono text-xs font-semibold text-[var(--pv2-muted)]">
                                                MEP{' '}
                                                <NumberFlow
                                                    value={portfolio.effectiveMepRate}
                                                    locales="es-AR"
                                                    format={{ maximumFractionDigits: 0 }}
                                                    prefix="$"
                                                />
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="pv2-dash-panel p-4 sm:p-6">
                                    <CoherenceRadarSculptural compositeScore={radarScore} />
                                </div>
                            </div>
                        )}

                        {/* ═══════════════════════════════════════════════════════════════════
                            VISTA 5: TESIS Y DIARIO DE TRADING
                           ═══════════════════════════════════════════════════════════════════ */}
                        {route === 'gobernanza' && (
                            <div className="space-y-6">
                                <div className="flex flex-wrap items-end justify-between gap-4">
                                    <div>
                                        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
                                            Tesis y diario de trading
                                        </h1>
                                        <p className="text-sm text-[var(--pv2-muted)] mt-0.5">
                                            Registro de hipótesis de entrada, revisión de criterio y métricas operativas.
                                        </p>
                                    </div>
                                    <div className="inline-flex rounded-lg bg-black/45 p-0.5 border border-[var(--pv2-line)]">
                                        {(
                                            [
                                                { id: 'bitacora', label: 'Bitácora de tesis' },
                                                { id: 'trading', label: 'Diario de trading' },
                                            ] as const
                                        ).map((tab) => (
                                            <button
                                                key={tab.id}
                                                type="button"
                                                onClick={() => setGovTab(tab.id)}
                                                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                                                    govTab === tab.id
                                                        ? 'bg-[#f8faf8] text-[#080a09] font-semibold'
                                                        : 'text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                                }`}
                                            >
                                                {tab.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {govTab === 'bitacora' && (
                                    <div className="space-y-5">
                                        <div className="pv2-no-scrollbar flex items-center gap-1.5 overflow-x-auto flex-nowrap sm:flex-wrap pb-0.5">
                                            {(
                                                [
                                                    { id: 'ALL', label: 'Todas' },
                                                    { id: 'ACTIVA', label: 'Activas' },
                                                    { id: 'EN_REVISION', label: 'En revisión' },
                                                    { id: 'INVALIDADA', label: 'Invalidadas' },
                                                ] as const
                                            ).map((st) => (
                                                <button
                                                    key={st.id}
                                                    type="button"
                                                    onClick={() => setThesisFilter(st.id)}
                                                    className={`shrink-0 min-h-[38px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                                        thesisFilter === st.id
                                                            ? 'bg-[#f8faf8] text-[#080a09] border-[#f8faf8] font-semibold'
                                                            : 'bg-white/[0.03] border-[var(--pv2-line)] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                                    }`}
                                                >
                                                    {st.label}
                                                </button>
                                            ))}
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                            {filteredTheses.map((th) => {
                                                const isHl = highlightedThesisId === th.id
                                                return (
                                                    <div
                                                        key={th.id}
                                                        className={`pv2-dash-panel p-6 flex flex-col justify-between space-y-5 ${
                                                            isHl ? 'border-[var(--pv2-accent)]' : ''
                                                        }`}
                                                    >
                                                <div className="space-y-4">
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div className="flex items-center gap-3">
                                                            <AssetLogo symbol={th.symbol} type={th.logoType} className="w-9 h-9 shrink-0" />
                                                            <div>
                                                                <p className="text-sm font-semibold text-[var(--pv2-ink-strong)]">
                                                                    {th.assetName}
                                                                </p>
                                                                <p className="pv2-mono text-xs text-[var(--pv2-muted)]">
                                                                    {th.reg}, {th.operation} ({th.date})
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <span
                                                            className={`pv2-mono text-base font-semibold ${
                                                                th.pnlPct >= 0 ? 'text-[var(--pv2-positive)]' : 'text-[var(--pv2-negative)]'
                                                            }`}
                                                        >
                                                            {formatSignedPct(th.pnlPct)}
                                                        </span>
                                                    </div>

                                                    <blockquote className="text-sm sm:text-base text-[var(--pv2-ink)] leading-relaxed py-0.5">
                                                        “{th.quote}”
                                                    </blockquote>

                                                    <p className="text-xs sm:text-sm text-[var(--pv2-muted)]">
                                                        <strong className="text-[var(--pv2-ink-strong)]">Auditoría: </strong>
                                                        {th.auditNote}
                                                    </p>
                                                </div>

                                                <div className="pt-4 border-t border-[var(--pv2-line)] flex flex-wrap items-center justify-between gap-2">
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {th.tags.map((tag) => (
                                                            <span
                                                                key={tag}
                                                                className="text-[11px] px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.08] text-[var(--pv2-muted)]"
                                                            >
                                                                {tag}
                                                            </span>
                                                        ))}
                                                    </div>
                                                    <div className="inline-flex rounded-lg bg-black/45 p-0.5 border border-[var(--pv2-line)]">
                                                        {(
                                                            [
                                                                { key: 'ACTIVA', label: 'Activa' },
                                                                { key: 'EN_REVISION', label: 'Revisión' },
                                                                { key: 'INVALIDADA', label: 'Invalidada' },
                                                            ] as const
                                                        ).map((opt) => (
                                                            <button
                                                                key={opt.key}
                                                                type="button"
                                                                onClick={() => updateThesisStatus(th.id, opt.key)}
                                                                className={`px-2.5 py-0.5 rounded-md text-[11px] transition-colors cursor-pointer ${
                                                                    th.status === opt.key
                                                                        ? opt.key === 'INVALIDADA'
                                                                            ? 'bg-[var(--pv2-negative-soft)] text-[var(--pv2-negative)] font-semibold'
                                                                            : opt.key === 'EN_REVISION'
                                                                              ? 'bg-[var(--pv2-warning-soft)] text-[var(--pv2-warning)] font-semibold'
                                                                              : 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)] font-semibold'
                                                                        : 'text-[var(--pv2-faint)] hover:text-[var(--pv2-ink-strong)]'
                                                                }`}
                                                            >
                                                                {opt.label}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    })}
                                        </div>
                                    </div>
                                )}

                                {govTab === 'trading' && (
                                    <div className="space-y-5">
                                        <div className="pv2-no-scrollbar flex items-center gap-1.5 overflow-x-auto flex-nowrap sm:flex-wrap pb-0.5">
                                            {(
                                                [
                                                    { id: 'ALL', label: 'Todos' },
                                                    { id: 'WIN', label: 'Ganadores' },
                                                    { id: 'LOSS', label: 'Perdedores' },
                                                    { id: 'OFF_PLAN', label: 'Fuera de plan' },
                                                ] as const
                                            ).map((f) => (
                                                <button
                                                    key={f.id}
                                                    type="button"
                                                    onClick={() => setTradingFilter(f.id)}
                                                    className={`shrink-0 min-h-[38px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                                        tradingFilter === f.id
                                                            ? 'bg-[#f8faf8] text-[#080a09] border-[#f8faf8] font-semibold'
                                                            : 'bg-white/[0.03] border-[var(--pv2-line)] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                                    }`}
                                                >
                                                    {f.label}
                                                </button>
                                            ))}
                                        </div>

                                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                                            <div className="pv2-dash-panel p-4 sm:p-5">
                                                <p className="text-xs text-[var(--pv2-muted)]">Win rate</p>
                                                <p className="pv2-mono text-2xl font-semibold text-[var(--pv2-positive)] mt-1">
                                                    {tradingMetrics.winRate}%
                                                </p>
                                            </div>
                                            <div className="pv2-dash-panel p-4 sm:p-5">
                                                <p className="text-xs text-[var(--pv2-muted)]">Profit factor</p>
                                                <p className="pv2-mono text-2xl font-semibold text-[var(--pv2-ink-strong)] mt-1">
                                                    {tradingMetrics.profitFactor}
                                                </p>
                                            </div>
                                            <div className="pv2-dash-panel p-4 sm:p-5">
                                                <p className="text-xs text-[var(--pv2-muted)]">Expectancy prom.</p>
                                                <p className="pv2-sensitive pv2-mono text-2xl font-semibold text-[var(--pv2-positive)] mt-1">
                                                    {fmtMoney(tradingMetrics.expectancy, true)}
                                                </p>
                                            </div>
                                            <div className="pv2-dash-panel p-4 sm:p-5">
                                                <p className="text-xs text-[var(--pv2-muted)]">Disciplina de plan</p>
                                                <p className="pv2-mono text-2xl font-semibold text-[var(--pv2-ink-strong)] mt-1">
                                                    {tradingMetrics.planPct}%
                                                </p>
                                            </div>
                                        </div>

                                        <div className="pv2-dash-panel p-4 sm:p-6 space-y-4">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <h2 className="pv2-heading text-base sm:text-lg text-[var(--pv2-ink-strong)]">
                                            Curva acumulada de operaciones cerradas
                                        </h2>
                                        <span className="pv2-sensitive pv2-mono text-sm font-semibold text-[var(--pv2-positive)]">
                                            {fmtMoney(tradingMetrics.netPnlUsd, true)} neto
                                        </span>
                                    </div>
                                    <div className="h-[210px] w-full min-w-0">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <AreaChart data={DEMO_TRADING_TRADES} margin={{ top: 8, right: 12, left: 12, bottom: 0 }}>
                                                <defs>
                                                    <linearGradient id="tradingEquityGrad" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="0%" stopColor="#22c55e" stopOpacity={0.26} />
                                                        <stop offset="100%" stopColor="#22c55e" stopOpacity={0} />
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={CHART_STYLE.grid} />
                                                <XAxis
                                                    dataKey="date"
                                                    axisLine={false}
                                                    tickLine={false}
                                                    tick={{ fill: CHART_STYLE.tick, fontSize: 11 }}
                                                    padding={{ left: 20, right: 20 }}
                                                    interval="preserveStartEnd"
                                                />
                                                <YAxis hide />
                                                <Tooltip
                                                    contentStyle={{
                                                        backgroundColor: CHART_STYLE.tooltipBg,
                                                        borderColor: CHART_STYLE.tooltipBorder,
                                                        borderRadius: 12,
                                                        fontFamily: 'var(--pv2-font-mono)',
                                                        fontSize: 12,
                                                        color: '#f8faf8',
                                                        filter: privacyMode ? 'blur(5px)' : undefined,
                                                    }}
                                                    formatter={(v: unknown) => [`US$ ${Number(v).toLocaleString('es-AR')}`, 'Equity']}
                                                />
                                                <Area type="monotone" dataKey="equityAfterUsd" stroke="#34d399" strokeWidth={2.2} fill="url(#tradingEquityGrad)" isAnimationActive={false} />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                <div className="md:hidden space-y-2.5">
                                    {filteredTrades.map((tr) => (
                                        <div key={tr.id} className="pv2-dash-panel p-4 space-y-2">
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2.5 min-w-0">
                                                    <AssetLogo symbol={tr.symbol} type={tr.logoType} className="w-7 h-7 shrink-0" />
                                                    <div className="min-w-0">
                                                        <div className="flex items-center gap-2">
                                                            <span className="pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)]">
                                                                {tr.symbol}
                                                            </span>
                                                            <span className="pv2-mono text-[10.5px] text-[var(--pv2-muted)]">
                                                                {tr.side}
                                                            </span>
                                                        </div>
                                                        <p className="text-[11px] text-[var(--pv2-muted)] truncate">
                                                            {tr.date}, {tr.setup}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="text-right shrink-0">
                                                    <p
                                                        className={`pv2-sensitive pv2-mono text-sm font-semibold ${
                                                            tr.pnlUsd >= 0 ? 'text-[var(--pv2-positive)]' : 'text-[var(--pv2-negative)]'
                                                        }`}
                                                    >
                                                        {fmtMoney(tr.pnlUsd, true)}
                                                    </p>
                                                    <span
                                                        className={`pv2-mono text-[11px] font-semibold ${
                                                            tr.rMultiple >= 0 ? 'text-[var(--pv2-positive)]' : 'text-[var(--pv2-negative)]'
                                                        }`}
                                                    >
                                                        {tr.rMultiple >= 0 ? `+${tr.rMultiple}R` : `${tr.rMultiple}R`}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="pt-2 border-t border-[var(--pv2-line-soft)] flex items-center justify-between">
                                                <span
                                                    className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full ${
                                                        tr.followedPlan
                                                            ? 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]'
                                                            : 'bg-[var(--pv2-negative-soft)] text-[var(--pv2-negative)]'
                                                    }`}
                                                >
                                                    {tr.followedPlan ? 'En plan' : 'Fuera de plan'}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="hidden md:block pv2-dash-panel p-0">
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left border-collapse">
                                            <thead>
                                                <tr className="border-b border-[var(--pv2-line)] text-xs text-[var(--pv2-faint)]">
                                                    <th className="py-3.5 px-5 font-medium">Fecha</th>
                                                    <th className="py-3.5 px-4 font-medium">Activo</th>
                                                    <th className="py-3.5 px-4 font-medium">Dirección</th>
                                                    <th className="py-3.5 px-4 font-medium">Setup</th>
                                                    <th className="py-3.5 px-4 font-medium text-right">R-Múltiplo</th>
                                                    <th className="py-3.5 px-4 font-medium text-right">Resultado</th>
                                                    <th className="py-3.5 px-5 font-medium text-right">Plan</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-[var(--pv2-line-soft)] text-xs sm:text-sm">
                                                {filteredTrades.map((tr) => (
                                                    <tr key={tr.id} className="hover:bg-white/[0.025] transition-colors">
                                                        <td className="py-3 px-5 pv2-mono text-xs text-[var(--pv2-muted)]">{tr.date}</td>
                                                        <td className="py-3 px-4">
                                                            <div className="flex items-center gap-2">
                                                                <AssetLogo symbol={tr.symbol} type={tr.logoType} className="w-6 h-6 shrink-0" />
                                                                <span className="pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)]">
                                                                    {tr.symbol}
                                                                </span>
                                                            </div>
                                                        </td>
                                                        <td className="py-3 px-4 pv2-mono text-xs text-[var(--pv2-muted)]">{tr.side}</td>
                                                        <td className="py-3 px-4 text-xs text-[var(--pv2-ink)]">{tr.setup}</td>
                                                        <td
                                                            className={`py-3 px-4 text-right pv2-mono font-semibold ${
                                                                tr.rMultiple >= 0 ? 'text-[var(--pv2-positive)]' : 'text-[var(--pv2-negative)]'
                                                            }`}
                                                        >
                                                            {tr.rMultiple >= 0 ? `+${tr.rMultiple}R` : `${tr.rMultiple}R`}
                                                        </td>
                                                        <td
                                                            className={`py-3 px-4 text-right pv2-mono font-semibold ${
                                                                tr.pnlUsd >= 0 ? 'text-[var(--pv2-positive)]' : 'text-[var(--pv2-negative)]'
                                                            }`}
                                                        >
                                                            <span className="pv2-sensitive">{fmtMoney(tr.pnlUsd, true)}</span>
                                                        </td>
                                                        <td className="py-3 px-5 text-right">
                                                            <span
                                                                className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full ${
                                                                    tr.followedPlan
                                                                        ? 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]'
                                                                        : 'bg-[var(--pv2-negative-soft)] text-[var(--pv2-negative)]'
                                                                }`}
                                                            >
                                                                {tr.followedPlan ? 'En plan' : 'Fuera de plan'}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ═══════════════════════════════════════════════════════════════════
                            VISTA 7: DIAGNÓSTICO, METAS Y LEAK FINDER INTERACTIVO
                           ═══════════════════════════════════════════════════════════════════ */}
                        {route === 'diagnostico' && (
                            <div className="space-y-6">
                                <div>
                                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
                                        Diagnóstico y fugas de capital
                                    </h1>
                                    <p className="text-sm text-[var(--pv2-muted)] mt-0.5">
                                        Proyección de interés compuesto, gastos evitables y seguimiento de metas.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                                    {/* Proyección de interés compuesto */}
                                    <div className="pv2-dash-panel lg:col-span-7 min-w-0 overflow-hidden p-4 sm:p-6 space-y-5">
                                        <div className="flex flex-wrap items-start justify-between gap-4">
                                            <div>
                                                <h2 className="pv2-heading text-lg text-[var(--pv2-ink-strong)]">
                                                    Proyección de riqueza compuesta
                                                </h2>
                                                <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                                                    Capital proyectado al {annualRate}% anual durante {horizonYears} años desde tu cartera actual.
                                                </p>
                                            </div>
                                            <p className="pv2-sensitive-lg pv2-mono text-2xl font-semibold text-[var(--pv2-positive)]">
                                                {`${currency === 'USD' ? 'US$ ' : '$ '}${finalProjection.toLocaleString('es-AR')}`}
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                                            <div>
                                                <div className="flex justify-between text-xs mb-1">
                                                    <span className="text-[var(--pv2-muted)]">Aporte mensual</span>
                                                    <span className="pv2-mono font-semibold text-[var(--pv2-ink-strong)]">
                                                        US$ {monthlyContributionUsd}
                                                    </span>
                                                </div>
                                                <input
                                                    type="range"
                                                    min={100}
                                                    max={2500}
                                                    step={50}
                                                    value={monthlyContributionUsd}
                                                    onChange={(e) => setMonthlyContributionUsd(Number(e.target.value))}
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
                                                        className={`flex-1 min-h-[40px] sm:min-h-0 py-2 sm:py-1.5 rounded-lg pv2-mono text-xs border transition-colors cursor-pointer ${
                                                            horizonYears === y
                                                                ? 'bg-[#f8faf8] text-[#080a09] border-[#f8faf8] font-semibold'
                                                                : 'border-[var(--pv2-line)] text-[var(--pv2-muted)]'
                                                        }`}
                                                    >
                                                        {y}a
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="h-[220px] w-full min-w-0 overflow-hidden">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <AreaChart data={projectionSeries} margin={{ top: 8, right: 12, left: 12, bottom: 0 }}>
                                                    <defs>
                                                        <linearGradient id="projGrad" x1="0" y1="0" x2="0" y2="1">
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
                                                        }}
                                                    />
                                                    <Area type="monotone" dataKey="capital" name="Capital aportado" stroke="#7e8882" strokeDasharray="4 4" fill="none" />
                                                    <Area type="monotone" dataKey="total" name="Patrimonio proyectado" stroke="#34d399" strokeWidth={2.2} fill="url(#projGrad)" />
                                                </AreaChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>

                                    {/* Leak Finder interactivo */}
                                    <div className="pv2-dash-panel lg:col-span-5 min-w-0 p-4 sm:p-6 flex flex-col justify-between space-y-5">
                                        <div className="space-y-4">
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <h2 className="pv2-heading text-lg text-[var(--pv2-ink-strong)]">
                                                        Leak Finder interactivo
                                                    </h2>
                                                    <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                                                        Activá o sumá fugas mensuales para medir su costo compuesto a 10 años (10% anual).
                                                    </p>
                                                </div>
                                                <span className="pv2-mono text-xs font-semibold text-[var(--pv2-warning)] shrink-0">
                                                    US$ {leakTotals.monthlyUsd}/mes
                                                </span>
                                            </div>

                                            <div className="p-4 rounded-xl bg-black/45 border border-[var(--pv2-line)]">
                                                <p className="text-xs font-medium text-[var(--pv2-faint)]">
                                                    Costo de oportunidad a 10 años
                                                </p>
                                                <p className="pv2-sensitive-lg pv2-mono text-2xl font-semibold text-[var(--pv2-ink-strong)] mt-1">
                                                    {fmtMoney(leakTotals.compounded10yUsd)}
                                                </p>
                                            </div>

                                            <div className="space-y-2">
                                                {leaks.map((l) => (
                                                    <button
                                                        key={l.id}
                                                        type="button"
                                                        onClick={() =>
                                                            setLeaks((prev) =>
                                                                prev.map((x) => (x.id === l.id ? { ...x, active: !x.active } : x)),
                                                            )
                                                        }
                                                        className={`w-full px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                                                            l.active
                                                                ? 'bg-black/35 border-white/15 text-[var(--pv2-ink-strong)]'
                                                                : 'bg-black/15 border-white/[0.05] text-[var(--pv2-faint)] opacity-60'
                                                        }`}
                                                    >
                                                        <div className="min-w-0">
                                                            <p className="text-xs font-medium truncate">{l.desc}</p>
                                                            <p className="text-[11px] text-[var(--pv2-muted)]">{l.level}</p>
                                                        </div>
                                                        <span className="pv2-mono text-xs font-semibold shrink-0">
                                                            US$ {l.monthlyUsd}
                                                        </span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <form onSubmit={handleAddCustomLeak} className="flex flex-wrap sm:flex-nowrap gap-2 pt-2 border-t border-[var(--pv2-line)]">
                                            <input
                                                type="text"
                                                placeholder="Sumar fuga (ej. Streaming)"
                                                aria-label="Descripción de fuga mensual"
                                                value={newLeakName}
                                                onChange={(e) => setNewLeakName(e.target.value)}
                                                className="w-full sm:w-auto sm:flex-1 min-w-0 min-h-[42px] sm:min-h-0 bg-black/40 border border-[var(--pv2-line-strong)] rounded-lg px-3 py-2 sm:py-1.5 text-base sm:text-xs text-[var(--pv2-ink-strong)] placeholder:text-[var(--pv2-faint)] focus:outline-none focus:border-[var(--pv2-accent)]"
                                            />
                                            <div className="flex gap-2 w-full sm:w-auto">
                                                <input
                                                    type="number"
                                                    min="1"
                                                    placeholder="US$"
                                                    aria-label="Monto mensual en dólares"
                                                    value={newLeakAmount}
                                                    onChange={(e) => setNewLeakAmount(e.target.value)}
                                                    className="flex-1 sm:w-20 min-h-[42px] sm:min-h-0 bg-black/40 border border-[var(--pv2-line-strong)] rounded-lg px-3 py-2 sm:py-1.5 pv2-mono text-base sm:text-xs text-[var(--pv2-ink-strong)] placeholder:text-[var(--pv2-faint)] focus:outline-none focus:border-[var(--pv2-accent)]"
                                                />
                                                <button
                                                    type="submit"
                                                    aria-label="Agregar fuga mensual"
                                                    className="min-h-[42px] min-w-[44px] sm:min-h-0 sm:min-w-0 bg-[#f8faf8] hover:bg-white text-[#080a09] px-4 sm:px-3.5 py-2 sm:py-1.5 rounded-lg text-sm sm:text-xs font-semibold shrink-0 cursor-pointer"
                                                >
                                                    +
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                </div>

                                {/* Metas patrimoniales */}
                                <div className="pv2-dash-panel p-6 space-y-4">
                                    <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                        Metas patrimoniales
                                    </h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {DEMO_GOALS.map((g) => {
                                            const pct = Math.min(100, Math.round((g.currentUsd / g.targetUsd) * 100))
                                            return (
                                                <div
                                                    key={g.id}
                                                    className="p-4 rounded-xl bg-black/35 border border-[var(--pv2-line)] space-y-2.5"
                                                >
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="text-sm font-semibold text-[var(--pv2-ink-strong)]">
                                                            {g.name}
                                                        </span>
                                                        <span className="pv2-mono text-xs text-[var(--pv2-positive)] font-semibold">
                                                            {pct}% ({g.targetDate})
                                                        </span>
                                                    </div>
                                                    <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                                                        <div
                                                            style={{ width: `${pct}%` }}
                                                            className="h-full rounded-full bg-[var(--pv2-accent)]"
                                                        />
                                                    </div>
                                                    <p className="pv2-mono text-xs text-[var(--pv2-muted)]">
                                                        <span className="pv2-sensitive">{fmtMoney(g.currentUsd)} de {fmtMoney(g.targetUsd)}</span> objetivo
                                                    </p>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ═══════════════════════════════════════════════════════════════════
                            VISTA 10: NOTICIAS DE MERCADO Y CARTERA
                           ═══════════════════════════════════════════════════════════════════ */}
                        {route === 'noticias' && (
                            <DashMockNewsView
                                portfolioSymbols={portfolio.rows.map((r) => r.symbol)}
                                theses={theses}
                                onOpenThesis={openThesisForAsset}
                            />
                        )}
                        </div>
                    </div>
                </main>
            </div>

            {/* Barra inferior fija estilo app nativa (solo < lg) */}
            <nav
                aria-label="Navegación móvil del dashboard"
                className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#090c0b]/95 backdrop-blur-xl border-t border-[var(--pv2-line)] pv2-safe-bottom-nav"
            >
                <div className="grid grid-cols-5 h-16">
                    {(
                        [
                            { id: 'resumen' as const, label: 'Resumen', icon: Home },
                            { id: 'cartera' as const, label: 'Cartera', icon: Briefcase },
                            { id: 'riesgo' as const, label: 'Riesgo', icon: ShieldAlert },
                            { id: 'gobernanza' as const, label: 'Tesis', icon: BookOpen },
                        ] as const
                    ).map((item) => {
                        const active = route === item.id && !mobileMoreOpen
                        const Icon = item.icon
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => navigateRoute(item.id)}
                                aria-current={active ? 'page' : undefined}
                                className={`relative flex flex-col items-center justify-center gap-1 text-[10.5px] transition-colors cursor-pointer ${
                                    active ? 'text-[var(--pv2-ink-strong)] font-semibold' : 'text-[var(--pv2-muted)]'
                                }`}
                            >
                                {active && (
                                    <span
                                        aria-hidden="true"
                                        className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2px] rounded-full bg-[var(--pv2-accent)]"
                                    />
                                )}
                                <Icon
                                    className={`w-[18px] h-[18px] ${active ? 'text-[var(--pv2-accent)]' : ''}`}
                                    strokeWidth={active ? 2.1 : 1.7}
                                    aria-hidden="true"
                                />
                                <span>{item.label}</span>
                            </button>
                        )
                    })}

                    {(() => {
                        const isMoreActive =
                            mobileMoreOpen ||
                            route === 'deep-ar' ||
                            route === 'noticias' ||
                            route === 'diagnostico'
                        return (
                            <button
                                type="button"
                                onClick={() => setMobileMoreOpen((v) => !v)}
                                aria-expanded={mobileMoreOpen}
                                aria-label="Más herramientas y vistas"
                                className={`relative flex flex-col items-center justify-center gap-1 text-[10.5px] transition-colors cursor-pointer ${
                                    isMoreActive ? 'text-[var(--pv2-ink-strong)] font-semibold' : 'text-[var(--pv2-muted)]'
                                }`}
                            >
                                {isMoreActive && (
                                    <span
                                        aria-hidden="true"
                                        className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2px] rounded-full bg-[var(--pv2-champagne)]"
                                    />
                                )}
                                <LayoutGrid
                                    className={`w-[18px] h-[18px] ${isMoreActive ? 'text-[var(--pv2-champagne)]' : ''}`}
                                    strokeWidth={isMoreActive ? 2.1 : 1.7}
                                    aria-hidden="true"
                                />
                                <span>Más</span>
                            </button>
                        )
                    })()}
                </div>
            </nav>

            {/* Bottom Sheet móvil: Más vistas, acciones y portada */}
            {mobileMoreOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Más herramientas y vistas"
                    className="lg:hidden pv2-modal-backdrop fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end"
                    onClick={() => setMobileMoreOpen(false)}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="pv2-sheet-panel w-full rounded-t-[24px] border-t border-white/[0.12] bg-[#0b0e0d] p-5 space-y-5 max-h-[85dvh] overflow-y-auto pv2-safe-bottom"
                    >
                        <div aria-hidden="true" className="w-10 h-1 rounded-full bg-white/20 mx-auto -mt-1" />

                        <div className="flex items-center justify-between gap-2">
                            <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                Más herramientas y vistas
                            </h2>
                            <button
                                type="button"
                                onClick={() => setMobileMoreOpen(false)}
                                aria-label="Cerrar menú"
                                className="w-10 h-10 rounded-full bg-white/[0.06] text-[var(--pv2-muted)] flex items-center justify-center cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="space-y-2">
                            {(
                                [
                                    {
                                        id: 'deep-ar' as const,
                                        title: 'Deep Argentina',
                                        desc: 'Brecha MEP/CCL, arbitraje CEDEARs y dividendos',
                                        icon: TrendingUp,
                                    },
                                    {
                                        id: 'noticias' as const,
                                        title: 'Noticias de mercado',
                                        desc: 'Titulares filtrados por tus activos y tesis',
                                        icon: Newspaper,
                                    },
                                    {
                                        id: 'diagnostico' as const,
                                        title: 'Diagnóstico y fugas',
                                        desc: 'Interés compuesto, Leak Finder y metas',
                                        icon: Activity,
                                    },
                                ] as const
                            ).map((item) => {
                                const Icon = item.icon
                                const isSel = route === item.id
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => navigateRoute(item.id)}
                                        className={`pv2-dash-well w-full min-h-[56px] p-3.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                                            isSel ? 'border-[var(--pv2-accent)] bg-[var(--pv2-accent-soft)]' : ''
                                        }`}
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <span className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center justify-center shrink-0">
                                                <Icon
                                                    className={`w-4 h-4 ${isSel ? 'text-[var(--pv2-accent)]' : 'text-[var(--pv2-champagne)]'}`}
                                                    aria-hidden="true"
                                                />
                                            </span>
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium text-[var(--pv2-ink-strong)]">
                                                    {item.title}
                                                </p>
                                                <p className="text-xs text-[var(--pv2-muted)] truncate">
                                                    {item.desc}
                                                </p>
                                            </div>
                                        </div>
                                    </button>
                                )
                            })}
                        </div>

                        <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[var(--pv2-line)]">
                            <button
                                type="button"
                                onClick={() => {
                                    setMobileMoreOpen(false)
                                    setCsvFeedback(null)
                                    setCsvModalOpen(true)
                                }}
                                className="min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[var(--pv2-line-strong)] bg-white/[0.03] text-xs font-medium text-[var(--pv2-ink-strong)] inline-flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                                Importar CSV
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setMobileMoreOpen(false)
                                    setOpError(null)
                                    setOpModalOpen(true)
                                }}
                                className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#f8faf8] text-[#080a09] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                                Registrar orden
                            </button>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--pv2-line)] text-xs">
                            <PreviewLink
                                href="/preview-v2"
                                onClick={() => setMobileMoreOpen(false)}
                                className="py-2 text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]"
                            >
                                Volver a la portada
                            </PreviewLink>
                            <PreviewLink
                                href="/auth"
                                onClick={() => setMobileMoreOpen(false)}
                                className="py-2 font-semibold text-[var(--pv2-accent)]"
                            >
                                Crear tu cuenta
                            </PreviewLink>
                        </div>
                    </div>
                </div>
            )}

            {/* Drawer lateral cinético / Bottom Sheet en celular: Inspector de activo y tesis */}
            {inspectedSymbol && (() => {
                const inspectedPos = portfolio.rows.find((r) => r.symbol === inspectedSymbol)
                if (!inspectedPos) return null
                const linkedThesis = inspectedPos.thesisId
                    ? theses.find((t) => t.id === inspectedPos.thesisId)
                    : undefined
                return (
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="pv2-drawer-title"
                        className="pv2-modal-backdrop fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-stretch sm:justify-end p-0"
                        onClick={() => setInspectedSymbol(null)}
                    >
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="pv2-sheet-panel sm:pv2-drawer-panel w-full sm:max-w-md max-h-[88dvh] sm:max-h-none sm:h-full bg-[#0b0e0d] rounded-t-[24px] sm:rounded-none border-t sm:border-t-0 sm:border-l border-white/[0.12] p-5 sm:p-7 pv2-safe-bottom flex flex-col justify-between overflow-y-auto shadow-[-24px_0_60px_rgba(0,0,0,0.85)]"
                        >
                            <div className="space-y-5 sm:space-y-6">
                                <div aria-hidden="true" className="w-10 h-1 rounded-full bg-white/20 mx-auto -mt-1 sm:hidden" />
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <AssetLogo symbol={inspectedPos.symbol} type={inspectedPos.logoType} className="w-10 h-10 shrink-0" />
                                        <div>
                                            <h2 id="pv2-drawer-title" className="pv2-mono text-lg font-semibold text-[var(--pv2-ink-strong)]">
                                                {inspectedPos.symbol}
                                            </h2>
                                            <p className="text-xs text-[var(--pv2-muted)]">
                                                {inspectedPos.name}, {inspectedPos.broker}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setInspectedSymbol(null)}
                                        aria-label="Cerrar inspector"
                                        className="w-10 h-10 sm:w-8 sm:h-8 rounded-full sm:rounded-lg bg-white/[0.06] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] flex items-center justify-center shrink-0 cursor-pointer"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>

                                <div className="pv2-dash-well p-4 space-y-3">
                                    <div className="flex items-baseline justify-between gap-2">
                                        <div>
                                            <p className="text-[11px] text-[var(--pv2-muted)]">Valuación actual</p>
                                            <p className="pv2-sensitive-lg pv2-mono text-2xl font-semibold text-[var(--pv2-ink-strong)] mt-0.5">
                                                {fmtMoney(inspectedPos.valueUsd)}
                                            </p>
                                        </div>
                                        <span
                                            className={`pv2-mono text-xs font-semibold px-2.5 py-1 rounded-md ${
                                                inspectedPos.plPct >= 0
                                                    ? 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]'
                                                    : 'bg-[var(--pv2-negative-soft)] text-[var(--pv2-negative)]'
                                            }`}
                                        >
                                            {formatSignedPct(inspectedPos.plPct)}
                                        </span>
                                    </div>

                                    <svg viewBox="0 0 220 44" className="w-full h-11" aria-hidden="true">
                                        <polyline
                                            fill="none"
                                            stroke={inspectedPos.plPct >= 0 ? '#34d399' : '#f87171'}
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            className="pv2-svg-draw"
                                            points={buildMiniSparkline(inspectedPos.symbol, inspectedPos.plPct >= 0)
                                                .split(' ')
                                                .map((pair) => {
                                                    const [px, py] = pair.split(',').map(Number)
                                                    return `${(px * 4.1).toFixed(1)},${(py * 2.2).toFixed(1)}`
                                                })
                                                .join(' ')}
                                        />
                                    </svg>

                                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/[0.06] text-xs">
                                        <div>
                                            <p className="text-[10px] text-[var(--pv2-faint)]">Tenencia</p>
                                            <p className="pv2-sensitive pv2-mono font-medium text-[var(--pv2-ink-strong)] mt-0.5">
                                                {fmtQty(inspectedPos.quantity)}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-[var(--pv2-faint)]">Precio</p>
                                            <p className="pv2-sensitive pv2-mono font-medium text-[var(--pv2-ink-strong)] mt-0.5">
                                                {fmtUnitPrice(inspectedPos.effectivePriceUsd)}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-[var(--pv2-faint)]">Peso</p>
                                            <p className="pv2-mono font-medium text-[var(--pv2-champagne)] mt-0.5">
                                                {inspectedPos.weightPct.toFixed(1)}%
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {linkedThesis ? (
                                    <div className="pv2-dash-well p-4 space-y-2.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)]">
                                                Tesis vinculada ({linkedThesis.reg})
                                            </span>
                                            <span
                                                className={`text-[10.5px] font-semibold px-2 py-0.5 rounded ${
                                                    linkedThesis.status === 'INVALIDADA'
                                                        ? 'bg-[var(--pv2-negative-soft)] text-[var(--pv2-negative)]'
                                                        : linkedThesis.status === 'EN_REVISION'
                                                          ? 'bg-[var(--pv2-warning-soft)] text-[var(--pv2-warning)]'
                                                          : 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]'
                                                }`}
                                            >
                                                {linkedThesis.status === 'INVALIDADA'
                                                    ? 'Invalidada'
                                                    : linkedThesis.status === 'EN_REVISION'
                                                      ? 'En revisión'
                                                      : 'Activa'}
                                            </span>
                                        </div>
                                        <p className="text-xs text-[var(--pv2-ink)] leading-relaxed">
                                            “{linkedThesis.quote}”
                                        </p>
                                        <p className="text-[11px] text-[var(--pv2-muted)] leading-relaxed">
                                            {linkedThesis.auditNote}
                                        </p>
                                    </div>
                                ) : (
                                    <div className="pv2-dash-well p-4 text-xs text-[var(--pv2-muted)]">
                                        Posición de liquidez/reserva sin tesis especulativa asignada.
                                    </div>
                                )}
                            </div>

                            <div className="pt-5 border-t border-[var(--pv2-line)] space-y-2">
                                {linkedThesis && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setInspectedSymbol(null)
                                            openThesisForAsset(linkedThesis.id)
                                        }}
                                        className="w-full min-h-[44px] py-2.5 rounded-xl bg-[#f8faf8] hover:bg-white text-[#080a09] text-xs font-semibold transition-colors cursor-pointer"
                                    >
                                        Abrir tesis en Bitácora
                                    </button>
                                )}
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setInspectedSymbol(null)
                                            setCarteraTab('posiciones')
                                            navigateRoute('cartera')
                                        }}
                                        className="min-h-[44px] py-2.5 sm:py-2 rounded-xl border border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.07] text-xs font-medium text-[var(--pv2-ink)] transition-colors cursor-pointer"
                                    >
                                        Ver en Cartera
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setInspectedSymbol(null)
                                            navigateRoute('riesgo')
                                        }}
                                        className="min-h-[44px] py-2.5 sm:py-2 rounded-xl border border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.07] text-xs font-medium text-[var(--pv2-ink)] transition-colors cursor-pointer"
                                    >
                                        Simular shock
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )
            })()}

            {/* Command Palette cinética (⌘K / Ctrl+K) */}
            {cmdOpen && (() => {
                const q = cmdQuery.trim().toLowerCase()
                const matchedViews = ALL_NAV_ITEMS.filter(
                    (it) => !q || it.label.toLowerCase().includes(q) || it.shortLabel.toLowerCase().includes(q),
                )
                const matchedAssets = portfolio.rows.filter(
                    (r) => !q || r.symbol.toLowerCase().includes(q) || r.name.toLowerCase().includes(q) || r.broker.toLowerCase().includes(q),
                )
                return (
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Paleta de comandos PRAGMA"
                        className="pv2-modal-backdrop fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-start justify-center pt-3 sm:pt-[12vh] p-3 sm:p-4"
                        onClick={() => setCmdOpen(false)}
                    >
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="pv2-modal-sheet pv2-dash-panel bg-[#0e1210] w-full max-w-lg overflow-hidden shadow-2xl"
                        >
                            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--pv2-line)]">
                                <Search className="w-4 h-4 text-[var(--pv2-muted)] shrink-0" aria-hidden="true" />
                                <input
                                    type="text"
                                    autoFocus
                                    value={cmdQuery}
                                    onChange={(e) => setCmdQuery(e.target.value)}
                                    aria-label="Buscar activo, vista o acción"
                                    placeholder="Buscar activo (SPY, AL30, BTC), vista o acción…"
                                    className="flex-1 bg-transparent text-base sm:text-sm text-[var(--pv2-ink-strong)] placeholder:text-[var(--pv2-faint)] focus:outline-none"
                                />
                                <kbd className="hidden sm:inline pv2-mono text-[10px] px-1.5 py-0.5 rounded bg-white/[0.06] text-[var(--pv2-faint)]">
                                    ESC
                                </kbd>
                                <button
                                    type="button"
                                    onClick={() => setCmdOpen(false)}
                                    aria-label="Cerrar buscador"
                                    className="sm:hidden w-9 h-9 rounded-lg bg-white/[0.06] text-[var(--pv2-muted)] flex items-center justify-center shrink-0 cursor-pointer"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="max-h-[62dvh] sm:max-h-[54vh] overflow-y-auto p-2 space-y-3">
                                {matchedAssets.length > 0 && (
                                    <div>
                                        <p className="text-xs font-medium text-[var(--pv2-faint)] px-2.5 py-1">
                                            Activos en cartera
                                        </p>
                                        <div className="space-y-0.5">
                                            {matchedAssets.slice(0, 5).map((pos) => (
                                                <button
                                                    key={pos.symbol}
                                                    type="button"
                                                    onClick={() => {
                                                        setCmdOpen(false)
                                                        setInspectedSymbol(pos.symbol)
                                                    }}
                                                    className="w-full min-h-[44px] px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 text-left hover:bg-white/[0.06] transition-colors cursor-pointer"
                                                >
                                                    <span className="flex items-center gap-2.5 min-w-0">
                                                        <AssetLogo symbol={pos.symbol} type={pos.logoType} className="w-5 h-5 shrink-0" />
                                                        <span className="pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)]">
                                                            {pos.symbol}
                                                        </span>
                                                        <span className="text-xs text-[var(--pv2-muted)] truncate">
                                                            {pos.name}
                                                        </span>
                                                    </span>
                                                    <span className="pv2-sensitive pv2-mono text-xs text-[var(--pv2-ink)] shrink-0">
                                                        {fmtMoney(pos.valueUsd)}
                                                    </span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {matchedViews.length > 0 && (
                                    <div>
                                        <p className="text-xs font-medium text-[var(--pv2-faint)] px-2.5 py-1">
                                            Vistas del tablero
                                        </p>
                                        <div className="space-y-0.5">
                                            {matchedViews.map((item) => {
                                                const Icon = item.icon
                                                return (
                                                    <button
                                                        key={item.id}
                                                        type="button"
                                                        onClick={() => {
                                                            setCmdOpen(false)
                                                            navigateRoute(item.id)
                                                        }}
                                                        className="w-full min-h-[44px] px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 text-left hover:bg-white/[0.06] transition-colors cursor-pointer"
                                                    >
                                                        <span className="flex items-center gap-2.5">
                                                            <Icon className="w-3.5 h-3.5 text-[var(--pv2-muted)]" aria-hidden="true" />
                                                            <span className="text-xs font-medium text-[var(--pv2-ink-strong)]">
                                                                {item.label}
                                                            </span>
                                                        </span>
                                                        <span className="text-[11px] text-[var(--pv2-faint)]">Ir</span>
                                                    </button>
                                                )
                                            })}
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <p className="text-xs font-medium text-[var(--pv2-faint)] px-2.5 py-1">
                                        Acciones rápidas
                                    </p>
                                    <div className="space-y-0.5">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setPrivacyMode((v) => !v)
                                                setCmdOpen(false)
                                            }}
                                            className="w-full min-h-[44px] px-2.5 py-2 rounded-lg flex items-center justify-between text-xs text-[var(--pv2-ink)] hover:bg-white/[0.06] transition-colors cursor-pointer"
                                        >
                                            <span>{privacyMode ? 'Desactivar Modo Privacidad' : 'Activar Modo Privacidad'}</span>
                                            <span className="text-[11px] text-[var(--pv2-faint)]">Blur</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setCurrency((c) => (c === 'USD' ? 'ARS' : 'USD'))
                                                setCmdOpen(false)
                                            }}
                                            className="w-full min-h-[44px] px-2.5 py-2 rounded-lg flex items-center justify-between text-xs text-[var(--pv2-ink)] hover:bg-white/[0.06] transition-colors cursor-pointer"
                                        >
                                            <span>Cambiar unidad a {currency === 'USD' ? 'ARS MEP' : 'USD'}</span>
                                            <span className="pv2-mono text-[11px] text-[var(--pv2-faint)]">{currency === 'USD' ? 'ARS' : 'USD'}</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )
            })()}

            {/* Modal: Registrar operación + tesis obligatoria */}
            {opModalOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="pv2-op-modal-title"
                    className="pv2-modal-backdrop fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
                    onClick={() => setOpModalOpen(false)}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="pv2-sheet-panel sm:pv2-modal-sheet pv2-dash-panel bg-[#0f1311] w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-t-[24px] sm:rounded-2xl p-5 sm:p-7 pv2-safe-bottom space-y-5"
                    >
                        <div aria-hidden="true" className="w-10 h-1 rounded-full bg-white/20 mx-auto -mt-1 sm:hidden" />
                        <div className="flex items-center justify-between gap-2">
                            <h2 id="pv2-op-modal-title" className="pv2-heading text-lg text-[var(--pv2-ink-strong)]">
                                Registrar operación
                            </h2>
                            <button
                                type="button"
                                onClick={() => setOpModalOpen(false)}
                                aria-label="Cerrar"
                                className="w-10 h-10 sm:w-8 sm:h-8 rounded-full sm:rounded-lg bg-white/[0.06] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] flex items-center justify-center cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <form onSubmit={handleRegisterOperation} className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label htmlFor="pv2-op-symbol" className="text-xs font-medium text-[var(--pv2-muted)] block mb-1.5">
                                        Ticker
                                    </label>
                                    <input
                                        id="pv2-op-symbol"
                                        type="text"
                                        value={opSymbol}
                                        onChange={(e) => setOpSymbol(e.target.value)}
                                        className="w-full min-h-[44px] rounded-xl bg-black/50 border border-[var(--pv2-line-strong)] px-3.5 py-2 pv2-mono text-base sm:text-sm text-[var(--pv2-ink-strong)] focus:outline-none focus:border-[var(--pv2-accent)]"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="pv2-op-class" className="text-xs font-medium text-[var(--pv2-muted)] block mb-1.5">
                                        Clase
                                    </label>
                                    <select
                                        id="pv2-op-class"
                                        value={opClass}
                                        onChange={(e) => setOpClass(e.target.value as DemoAssetClass)}
                                        className="w-full min-h-[44px] rounded-xl bg-[#101312] border border-[var(--pv2-line-strong)] px-3.5 py-2 text-base sm:text-sm text-[var(--pv2-ink-strong)] focus:outline-none focus:border-[var(--pv2-accent)]"
                                    >
                                        <option value="CEDEAR">CEDEAR</option>
                                        <option value="BOND">Bono AR</option>
                                        <option value="CRYPTO">Cripto</option>
                                        <option value="FIAT">Liquidez</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                <div className="col-span-2 sm:col-span-1">
                                    <label htmlFor="pv2-op-type" className="text-xs font-medium text-[var(--pv2-muted)] block mb-1.5">
                                        Tipo
                                    </label>
                                    <select
                                        id="pv2-op-type"
                                        value={opType}
                                        onChange={(e) => setOpType(e.target.value as 'COMPRA' | 'VENTA')}
                                        className="w-full min-h-[44px] rounded-xl bg-[#101312] border border-[var(--pv2-line-strong)] px-3 py-2 text-base sm:text-sm text-[var(--pv2-ink-strong)]"
                                    >
                                        <option value="COMPRA">Compra</option>
                                        <option value="VENTA">Venta</option>
                                    </select>
                                </div>
                                <div>
                                    <label htmlFor="pv2-op-qty" className="text-xs font-medium text-[var(--pv2-muted)] block mb-1.5">
                                        Cantidad
                                    </label>
                                    <input
                                        id="pv2-op-qty"
                                        type="number"
                                        step="any"
                                        value={opQty}
                                        onChange={(e) => setOpQty(e.target.value)}
                                        className="w-full min-h-[44px] rounded-xl bg-black/50 border border-[var(--pv2-line-strong)] px-3 py-2 pv2-mono text-base sm:text-sm text-[var(--pv2-ink-strong)]"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="pv2-op-price" className="text-xs font-medium text-[var(--pv2-muted)] block mb-1.5">
                                        Precio USD
                                    </label>
                                    <input
                                        id="pv2-op-price"
                                        type="number"
                                        step="any"
                                        value={opPrice}
                                        onChange={(e) => setOpPrice(e.target.value)}
                                        className="w-full min-h-[44px] rounded-xl bg-black/50 border border-[var(--pv2-line-strong)] px-3 py-2 pv2-mono text-base sm:text-sm text-[var(--pv2-ink-strong)]"
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="pv2-op-thesis" className="text-xs font-medium text-[var(--pv2-accent)] block mb-1.5">
                                    Tesis obligatoria (motivo y criterio de salida)
                                </label>
                                <textarea
                                    id="pv2-op-thesis"
                                    rows={3}
                                    placeholder="Ej. Sumo SPY escalonado para bajar beta total; mantengo horizonte mayor a 3 años."
                                    value={opThesis}
                                    onChange={(e) => setOpThesis(e.target.value)}
                                    className="w-full rounded-xl bg-black/50 border border-[var(--pv2-line-strong)] px-3.5 py-2.5 text-base sm:text-sm text-[var(--pv2-ink-strong)] placeholder:text-[var(--pv2-faint)] focus:outline-none focus:border-[var(--pv2-accent)]"
                                />
                            </div>

                            {opError && (
                                <p role="alert" className="text-xs text-[var(--pv2-negative)] font-medium">{opError}</p>
                            )}

                            <div className="flex items-center justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setOpModalOpen(false)}
                                    className="flex-1 sm:flex-none min-h-[44px] sm:min-h-0 px-4 py-2.5 sm:py-2 rounded-lg border border-[var(--pv2-line)] bg-white/[0.03] hover:bg-white/[0.07] text-xs font-medium cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 sm:flex-none min-h-[44px] sm:min-h-0 bg-[#f8faf8] hover:bg-white text-[#080a09] px-5 py-2.5 sm:py-2 rounded-lg text-xs font-semibold cursor-pointer"
                                >
                                    Guardar con tesis
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal: Simulador de importación CSV */}
            {csvModalOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="pv2-csv-modal-title"
                    className="pv2-modal-backdrop fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
                    onClick={() => setCsvModalOpen(false)}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="pv2-sheet-panel sm:pv2-modal-sheet pv2-dash-panel bg-[#0f1311] w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-t-[24px] sm:rounded-2xl p-5 sm:p-7 pv2-safe-bottom space-y-5"
                    >
                        <div aria-hidden="true" className="w-10 h-1 rounded-full bg-white/20 mx-auto -mt-1 sm:hidden" />
                        <div className="flex items-center justify-between gap-2">
                            <h2 id="pv2-csv-modal-title" className="pv2-heading text-lg text-[var(--pv2-ink-strong)]">
                                Importar CSV de broker
                            </h2>
                            <button
                                type="button"
                                onClick={() => setCsvModalOpen(false)}
                                aria-label="Cerrar"
                                className="w-10 h-10 sm:w-8 sm:h-8 rounded-full sm:rounded-lg bg-white/[0.06] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] flex items-center justify-center cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <p className="text-xs sm:text-sm text-[var(--pv2-muted)] leading-relaxed">
                            Elegí un broker compatible para simular una importación instantánea sin conectar contraseñas ni permisos de comitente.
                        </p>

                        <div className="grid grid-cols-2 gap-2.5">
                            {['IOL', 'Balanz', 'PPI', 'Binance'].map((broker) => (
                                <button
                                    key={broker}
                                    type="button"
                                    onClick={() => handleSimulateCsvImport(broker)}
                                    className="min-h-[48px] p-3 rounded-lg bg-black/40 border border-[var(--pv2-line-strong)] hover:border-[var(--pv2-accent)] text-sm font-semibold text-[var(--pv2-ink-strong)] transition-colors cursor-pointer"
                                >
                                    {broker}
                                </button>
                            ))}
                        </div>

                        {csvFeedback && (
                            <p className="text-xs text-[var(--pv2-positive)] bg-[var(--pv2-positive-soft)] px-3.5 py-2.5 rounded-lg">
                                {csvFeedback}
                            </p>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
