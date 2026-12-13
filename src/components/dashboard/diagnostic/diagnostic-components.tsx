'use client'

import { useMemo, useState } from 'react'
import Decimal from 'decimal.js'
import {
    AlertCircle,
    ArrowRightLeft,
    Calendar as CalendarIcon,
    Check,
    Download,
    Edit2,
    HelpCircle,
    Plus,
    Search,
    Store,
    Trash2,
    Wallet,
    X,
} from 'lucide-react'
import {
    Bar,
    CartesianGrid,
    ComposedChart,
    Line,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts'
import { format, isAfter, isSameDay, startOfYear, subMonths } from 'date-fns'
import { es } from 'date-fns/locale'
import { sileo as toast } from 'sileo'
import {
    addCommercialProduct,
    addDiagnosticWallet,
    addExpense,
    deleteCommercialProduct,
    deleteDiagnosticWallet,
    deleteExpense,
    setDiagnosticSyncPref,
    sweepToLiquidity,
    updateCommercialProduct,
    updateExpense,
} from '@/app/dashboard/diagnostic/actions'
import { useRates, useSettings } from '@/context/price-context'
import { Calendar } from '@/components/ui/calendar'
import { fmtDashboardMoney } from '@/lib/dashboard-presenter'

export type DiagnosticExpense = {
    id: string
    amount: number | string
    currency: string
    executed_at: Date | string
    description: string
    category: string
    importance_level: 'VITAL' | 'ESTRATEGICO' | 'FLEXIBLE' | 'ELIMINABLE'
    is_income: boolean
    context?: string | null
    wallet_id?: string | null
}

export type DiagnosticWallet = {
    id: string
    name: string
    currency: string
}

export type CommercialProduct = {
    id: string
    name: string
    cost: number
    price_full: number
    is_fractioned: boolean
    parts?: number | null
    price_part?: number | null
    currency: string
}

const IMPORTANCE_META: Record<
    DiagnosticExpense['importance_level'],
    { label: string; color: string; hint: string }
> = {
    VITAL: { label: 'Vital', color: '#3b82f6', hint: 'Necesidades esenciales' },
    ESTRATEGICO: { label: 'Estratégico', color: '#34d399', hint: 'Ahorro, educación o salud preventiva' },
    FLEXIBLE: { label: 'Flexible', color: '#d6be92', hint: 'Ajustable ante cambios de flujo' },
    ELIMINABLE: { label: 'Eliminable', color: '#f87171', hint: 'Fuga directa prescindible' },
}

const EXPENSE_CATEGORIES = [
    'Alimentación',
    'Vivienda',
    'Transporte',
    'Servicios Públicos',
    'Salud',
    'Suscripciones',
    'Entretenimiento',
    'Educación',
    'Impuestos',
    'Otros',
]

const INCOME_CATEGORIES = [
    'Salario',
    'Honorarios',
    'Ventas Comerciales',
    'Rendimientos',
    'Otros ingresos',
]

type DiagTab = 'resumen' | 'movimientos' | 'billeteras' | 'comercio'
type PeriodKey = '1M' | '3M' | '6M' | '12M' | 'YTD' | 'ALL'

export function DiagnosticView({
    expenses: initialExpenses,
    initialProducts = [],
    initialWallets = [],
    initialSyncEnabled = false,
}: {
    expenses: DiagnosticExpense[]
    initialProducts?: CommercialProduct[]
    initialWallets?: DiagnosticWallet[]
    initialSyncEnabled?: boolean
}) {
    const { dolarRates, exchangeRates } = useRates()
    const { privacyMode } = useSettings()

    const [activeTab, setActiveTab] = useState<DiagTab>('resumen')
    const [expenses, setExpenses] = useState<DiagnosticExpense[]>(initialExpenses)
    const [wallets, setWallets] = useState<DiagnosticWallet[]>(initialWallets)
    const [products, setProducts] = useState<CommercialProduct[]>(initialProducts)
    const [period, setPeriod] = useState<PeriodKey>('1M')
    const [viewCurrency, setViewCurrency] = useState<'ARS' | 'USD'>('ARS')
    const [syncEnabled, setSyncEnabled] = useState(initialSyncEnabled)
    const [isSweeping, setIsSweeping] = useState(false)
    const [isExporting, setIsExporting] = useState(false)
    const [selectedDay, setSelectedDay] = useState<Date | undefined>(new Date())

    // Filtros & paginación de movimientos
    const [ledgerQuery, setLedgerQuery] = useState('')
    const [ledgerKind, setLedgerKind] = useState<'all' | 'income' | 'expense'>('all')
    const [page, setPage] = useState(1)
    const PAGE_SIZE = 12

    // Formulario de movimiento
    const [isIncome, setIsIncome] = useState(false)
    const [desc, setDesc] = useState('')
    const [amount, setAmount] = useState('')
    const [txCurrency, setTxCurrency] = useState<'ARS' | 'USD'>('ARS')
    const [category, setCategory] = useState('Alimentación')
    const [importance, setImportance] = useState<DiagnosticExpense['importance_level']>('VITAL')
    const [walletId, setWalletId] = useState<string>(initialWallets[0]?.id ?? '')
    const [txDate, setTxDate] = useState(() => new Date().toISOString().split('T')[0])
    const [savingTx, setSavingTx] = useState(false)

    // Edición inline en movimientos
    const [editingId, setEditingId] = useState<string | null>(null)
    const [editDesc, setEditDesc] = useState('')
    const [editAmount, setEditAmount] = useState('')

    // Formulario de billetera
    const [walletName, setWalletName] = useState('')
    const [walletCurr, setWalletCurr] = useState<'ARS' | 'USD'>('ARS')

    // Formulario de producto comercial
    const [editingProdId, setEditingProdId] = useState<string | null>(null)
    const [prodName, setProdName] = useState('')
    const [prodCost, setProdCost] = useState('')
    const [prodPrice, setProdPrice] = useState('')
    const [prodCurr, setProdCurr] = useState<'ARS' | 'USD'>('ARS')
    const [prodFractioned, setProdFractioned] = useState(false)
    const [prodParts, setProdParts] = useState('')
    const [prodPartPrice, setProdPartPrice] = useState('')

    const arsPerUsd = useMemo(() => {
        const mep = dolarRates?.bolsa?.venta || dolarRates?.blue?.venta
        if (mep && mep > 0) return mep
        const inv = exchangeRates?.ARS
        return inv && inv > 0 ? 1 / inv : 1200
    }, [dolarRates, exchangeRates])

    const convertAmount = useMemo(() => {
        return (raw: number | string, fromCurr: string): number => {
            const val = new Decimal(raw || 0)
            if (fromCurr === viewCurrency) return val.toNumber()
            if (fromCurr === 'ARS' && viewCurrency === 'USD') {
                return val.div(arsPerUsd).toNumber()
            }
            if (fromCurr === 'USD' && viewCurrency === 'ARS') {
                return val.times(arsPerUsd).toNumber()
            }
            return val.toNumber()
        }
    }, [viewCurrency, arsPerUsd])

    const filteredByPeriod = useMemo(() => {
        if (period === 'ALL') return expenses
        const now = new Date()
        let cutoff = subMonths(now, 1)
        if (period === '3M') cutoff = subMonths(now, 3)
        else if (period === '6M') cutoff = subMonths(now, 6)
        else if (period === '12M') cutoff = subMonths(now, 12)
        else if (period === 'YTD') cutoff = startOfYear(now)
        return expenses.filter((e) => isAfter(new Date(e.executed_at), cutoff))
    }, [expenses, period])

    const metrics = useMemo(() => {
        let incomeDec = new Decimal(0)
        let expenseDec = new Decimal(0)
        const byImportance: Record<DiagnosticExpense['importance_level'], number> = {
            VITAL: 0,
            ESTRATEGICO: 0,
            FLEXIBLE: 0,
            ELIMINABLE: 0,
        }

        for (const e of filteredByPeriod) {
            const val = convertAmount(e.amount, e.currency)
            if (e.is_income) {
                incomeDec = incomeDec.plus(val)
            } else {
                expenseDec = expenseDec.plus(val)
                const lvl = e.importance_level in byImportance ? e.importance_level : 'FLEXIBLE'
                byImportance[lvl] = new Decimal(byImportance[lvl]).plus(val).toNumber()
            }
        }

        const totalIncome = incomeDec.toNumber()
        const totalExpense = expenseDec.toNumber()
        const capitalLibre = incomeDec.minus(expenseDec).toNumber()
        const savingsRate = incomeDec.gt(0)
            ? Decimal.max(-100, incomeDec.minus(expenseDec).div(incomeDec).times(100)).toNumber()
            : 0

        return { totalIncome, totalExpense, capitalLibre, savingsRate, byImportance }
    }, [filteredByPeriod, convertAmount])

    const monthlySeries = useMemo(() => {
        const buckets = new Map<string, { label: string; ingresos: number; gastos: number; neto: number; ts: number }>()
        for (const e of filteredByPeriod) {
            const d = new Date(e.executed_at)
            if (Number.isNaN(d.getTime())) continue
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
            const existing = buckets.get(key) ?? {
                label: format(d, 'MMM yy', { locale: es }),
                ingresos: 0,
                gastos: 0,
                neto: 0,
                ts: new Date(d.getFullYear(), d.getMonth(), 1).getTime(),
            }
            const val = convertAmount(e.amount, e.currency)
            if (e.is_income) existing.ingresos += val
            else existing.gastos += val
            existing.neto = existing.ingresos - existing.gastos
            buckets.set(key, existing)
        }
        return Array.from(buckets.values())
            .sort((a, b) => a.ts - b.ts)
            .map((b) => ({
                ...b,
                ingresos: Math.round(b.ingresos),
                gastos: Math.round(b.gastos),
                neto: Math.round(b.neto),
            }))
    }, [filteredByPeriod, convertAmount])

    const walletBalances = useMemo(() => {
        const map = new Map<string, InstanceType<typeof Decimal>>()
        for (const e of expenses) {
            if (!e.wallet_id) continue
            const prev = map.get(e.wallet_id) ?? new Decimal(0)
            const amt = new Decimal(e.amount || 0)
            map.set(e.wallet_id, e.is_income ? prev.plus(amt) : prev.minus(amt))
        }
        return map
    }, [expenses])

    const ledgerFiltered = useMemo(() => {
        const q = ledgerQuery.trim().toLowerCase()
        return filteredByPeriod.filter((e) => {
            if (ledgerKind === 'income' && !e.is_income) return false
            if (ledgerKind === 'expense' && e.is_income) return false
            if (!q) return true
            return (
                e.description.toLowerCase().includes(q) ||
                e.category.toLowerCase().includes(q)
            )
        })
    }, [filteredByPeriod, ledgerQuery, ledgerKind])

    const totalPages = Math.max(1, Math.ceil(ledgerFiltered.length / PAGE_SIZE))
    const safePage = Math.min(page, totalPages)
    const pagedLedger = ledgerFiltered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

    const dayActivity = useMemo(() => {
        if (!selectedDay) return []
        return expenses.filter((e) => isSameDay(new Date(e.executed_at), selectedDay))
    }, [expenses, selectedDay])

    const incomeDates = useMemo(
        () => expenses.filter((e) => e.is_income).map((e) => new Date(e.executed_at)),
        [expenses],
    )
    const expenseDates = useMemo(
        () => expenses.filter((e) => !e.is_income).map((e) => new Date(e.executed_at)),
        [expenses],
    )

    const handleAddTx = async (ev: React.FormEvent) => {
        ev.preventDefault()
        const num = Number(amount)
        if (!desc.trim() || !Number.isFinite(num) || num <= 0) {
            toast.error({ title: 'Completá descripción y un monto válido' })
            return
        }
        setSavingTx(true)
        const id = crypto.randomUUID()
        const newRow: DiagnosticExpense = {
            id,
            amount: num,
            currency: txCurrency,
            executed_at: new Date(`${txDate}T12:00:00`),
            description: desc.trim(),
            category,
            importance_level: isIncome ? 'ESTRATEGICO' : importance,
            is_income: isIncome,
            wallet_id: walletId || null,
        }
        setExpenses((prev) => [newRow, ...prev])
        const res = await addExpense({
            id,
            amount: num,
            currency: txCurrency,
            executed_at: newRow.executed_at,
            description: newRow.description,
            category: newRow.category,
            importance_level: newRow.importance_level,
            is_income: newRow.is_income,
            wallet_id: walletId || null,
        })
        setSavingTx(false)
        if (!res.success) {
            setExpenses((prev) => prev.filter((item) => item.id !== id))
            toast.error({ title: res.error || 'No se pudo guardar' })
            return
        }
        toast.success({ title: isIncome ? 'Ingreso registrado' : 'Gasto registrado' })
        setDesc('')
        setAmount('')
    }

    const handleDeleteTx = async (id: string) => {
        const snapshot = expenses
        setExpenses((prev) => prev.filter((e) => e.id !== id))
        const res = await deleteExpense(id)
        if (!res.success) {
            setExpenses(snapshot)
            toast.error({ title: res.error || 'Error al eliminar' })
        }
    }

    const handleSaveEdit = async (id: string) => {
        const num = Number(editAmount)
        if (!editDesc.trim() || !Number.isFinite(num) || num <= 0) return
        const snapshot = expenses
        setExpenses((prev) =>
            prev.map((e) => (e.id === id ? { ...e, description: editDesc.trim(), amount: num } : e)),
        )
        setEditingId(null)
        const res = await updateExpense(id, { description: editDesc.trim(), amount: num })
        if (!res.success) {
            setExpenses(snapshot)
            toast.error({ title: res.error || 'Error al actualizar' })
        }
    }

    const handleSweep = async () => {
        if (metrics.capitalLibre <= 0) {
            toast.error({ title: 'No hay excedente positivo en el período para barrer a liquidez.' })
            return
        }
        setIsSweeping(true)
        let rawARS = new Decimal(0)
        let rawUSD = new Decimal(0)
        for (const e of filteredByPeriod) {
            const amt = new Decimal(e.amount || 0)
            if (e.currency === 'ARS') rawARS = e.is_income ? rawARS.plus(amt) : rawARS.minus(amt)
            if (e.currency === 'USD') rawUSD = e.is_income ? rawUSD.plus(amt) : rawUSD.minus(amt)
        }
        const res = await sweepToLiquidity({
            ARS: Math.max(0, rawARS.toNumber()),
            USD: Math.max(0, rawUSD.toNumber()),
        })
        setIsSweeping(false)
        if (res.success) toast.success({ title: 'Excedente sincronizado a liquidez del portafolio.' })
        else toast.error({ title: res.error || 'Error al barrer liquidez' })
    }

    const handleToggleSync = async () => {
        const next = !syncEnabled
        setSyncEnabled(next)
        const res = await setDiagnosticSyncPref(next)
        if (!res.success) {
            setSyncEnabled(!next)
            toast.error({ title: 'No se pudo actualizar la preferencia de auto-sync' })
        }
    }

    const handleExportExcel = async () => {
        setIsExporting(true)
        try {
            const res = await fetch('/api/export-diagnostic')
            if (!res.ok) throw new Error('Error')
            const blob = await res.blob()
            const url = window.URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `PRAGMA_Diagnostico_${new Date().toISOString().split('T')[0]}.xlsx`
            a.click()
            window.URL.revokeObjectURL(url)
            toast.success({ title: 'Planilla Excel descargada' })
        } catch {
            toast.error({ title: 'No se pudo exportar Excel' })
        } finally {
            setIsExporting(false)
        }
    }

    const handleAddWallet = async (ev: React.FormEvent) => {
        ev.preventDefault()
        if (!walletName.trim()) return
        const res = await addDiagnosticWallet({ name: walletName.trim(), currency: walletCurr })
        if (res.success && res.wallet) {
            setWallets((prev) => [...prev, res.wallet])
            setWalletName('')
            toast.success({ title: 'Billetera operativa creada' })
        } else {
            toast.error({ title: res.error || 'Error creando billetera' })
        }
    }

    const handleDeleteWallet = async (id: string) => {
        const res = await deleteDiagnosticWallet(id)
        if (res.success) {
            setWallets((prev) => prev.filter((w) => w.id !== id))
            toast.success({ title: 'Billetera eliminada' })
        } else {
            toast.error({ title: res.error || 'No se pudo eliminar' })
        }
    }

    const openProductForm = (p?: CommercialProduct) => {
        if (p) {
            setEditingProdId(p.id)
            setProdName(p.name)
            setProdCost(String(p.cost))
            setProdPrice(String(p.price_full))
            setProdCurr((p.currency === 'USD' ? 'USD' : 'ARS'))
            setProdFractioned(Boolean(p.is_fractioned))
            setProdParts(p.parts ? String(p.parts) : '')
            setProdPartPrice(p.price_part ? String(p.price_part) : '')
        } else {
            setEditingProdId('new')
            setProdName('')
            setProdCost('')
            setProdPrice('')
            setProdCurr('ARS')
            setProdFractioned(false)
            setProdParts('')
            setProdPartPrice('')
        }
    }

    const handleSaveProduct = async (ev: React.FormEvent) => {
        ev.preventDefault()
        if (!prodName.trim() || !prodCost || !prodPrice) return
        const id = editingProdId === 'new' || !editingProdId ? crypto.randomUUID() : editingProdId
        const payload = {
            name: prodName.trim(),
            cost: Number(prodCost),
            price_full: Number(prodPrice),
            is_fractioned: prodFractioned,
            parts: prodParts ? Number(prodParts) : undefined,
            price_part: prodPartPrice ? Number(prodPartPrice) : undefined,
            currency: prodCurr,
        }
        if (editingProdId === 'new') {
            const res = await addCommercialProduct({ id, ...payload })
            if (res.success) {
                setProducts((prev) => [...prev, { id, ...payload }])
                setEditingProdId(null)
                toast.success({ title: 'Producto agregado' })
            } else toast.error({ title: res.error || 'Error' })
        } else {
            const res = await updateCommercialProduct(id, payload)
            if (res.success) {
                setProducts((prev) => prev.map((p) => (p.id === id ? { id, ...payload } : p)))
                setEditingProdId(null)
                toast.success({ title: 'Producto actualizado' })
            } else toast.error({ title: res.error || 'Error' })
        }
    }

    const handleQuickSale = async (p: CommercialProduct, partSale = false) => {
        const saleAmt = partSale && p.price_part ? Number(p.price_part) : Number(p.price_full)
        if (!Number.isFinite(saleAmt) || saleAmt <= 0) return
        const id = crypto.randomUUID()
        const row: DiagnosticExpense = {
            id,
            amount: saleAmt,
            currency: p.currency,
            executed_at: new Date(),
            description: partSale ? `Venta fracción · ${p.name}` : `Venta · ${p.name}`,
            category: 'Ventas Comerciales',
            importance_level: 'ESTRATEGICO',
            is_income: true,
            wallet_id: wallets[0]?.id ?? null,
        }
        setExpenses((prev) => [row, ...prev])
        const res = await addExpense({
            id,
            amount: saleAmt,
            currency: p.currency,
            executed_at: row.executed_at,
            description: row.description,
            category: row.category,
            importance_level: 'ESTRATEGICO',
            is_income: true,
            wallet_id: row.wallet_id,
        })
        if (res.success) toast.success({ title: `Venta registrada (+${saleAmt} ${p.currency})` })
        else toast.error({ title: res.error || 'Error al registrar venta' })
    }

    return (
        <div className="space-y-6">
            {/* Barra de controles superior limpia */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded-xl bg-[#101312] p-1 border border-[var(--pv2-line)]">
                        {(['1M', '3M', '6M', '12M', 'YTD', 'ALL'] as PeriodKey[]).map((p) => (
                            <button
                                key={p}
                                type="button"
                                onClick={() => {
                                    setPeriod(p)
                                    setPage(1)
                                }}
                                className={`px-2.5 py-1 rounded-lg pv2-mono text-xs transition-colors cursor-pointer ${
                                    period === p
                                        ? 'bg-[#f8faf8] text-[#080a09] font-semibold'
                                        : 'text-[var(--pv2-muted)] hover:text-white'
                                }`}
                            >
                                {p}
                            </button>
                        ))}
                    </div>

                    <div className="inline-flex rounded-xl bg-[#101312] p-1 border border-[var(--pv2-line)]">
                        {(['ARS', 'USD'] as const).map((c) => (
                            <button
                                key={c}
                                type="button"
                                onClick={() => setViewCurrency(c)}
                                className={`px-2.5 py-1 rounded-lg pv2-mono text-xs transition-colors cursor-pointer ${
                                    viewCurrency === c
                                        ? 'bg-[#f8faf8] text-[#080a09] font-semibold'
                                        : 'text-[var(--pv2-muted)] hover:text-white'
                                }`}
                            >
                                {c}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={handleToggleSync}
                        aria-pressed={syncEnabled}
                        className={`inline-flex h-9 items-center gap-1.5 px-3 rounded-lg border text-xs transition-colors cursor-pointer ${
                            syncEnabled
                                ? 'bg-[var(--pv2-accent-soft)] border-[var(--pv2-accent-border)] text-[var(--pv2-accent)]'
                                : 'bg-white/[0.03] border-[var(--pv2-line)] text-[var(--pv2-muted)] hover:text-white'
                        }`}
                    >
                        <ArrowRightLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Auto-sync {syncEnabled ? 'ON' : 'OFF'}</span>
                    </button>

                    <button
                        type="button"
                        onClick={handleSweep}
                        disabled={isSweeping}
                        className="inline-flex h-9 items-center gap-1.5 px-3 rounded-lg border border-[var(--pv2-line-strong)] bg-white/[0.04] hover:bg-white/[0.08] text-xs font-medium text-[var(--pv2-ink-strong)] transition-colors cursor-pointer disabled:opacity-50"
                    >
                        <span>{isSweeping ? 'Sincronizando…' : 'Barrer a liquidez'}</span>
                    </button>

                    <button
                        type="button"
                        onClick={handleExportExcel}
                        disabled={isExporting}
                        className="inline-flex h-9 items-center gap-1.5 px-3 rounded-lg border border-[var(--pv2-line)] bg-white/[0.03] hover:bg-white/[0.07] text-xs text-[var(--pv2-ink)] transition-colors cursor-pointer disabled:opacity-50"
                    >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Excel</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => window.dispatchEvent(new Event('restart-tour'))}
                        aria-label="Abrir guía interactiva"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--pv2-line)] bg-white/[0.03] text-[var(--pv2-muted)] hover:text-white transition-colors cursor-pointer"
                    >
                        <HelpCircle className="w-4 h-4" aria-hidden="true" />
                    </button>
                </div>
            </div>

            {/* 4 KPIs claros */}
            <div id="tour-hero-capital" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="pv2-dash-stage p-5 space-y-1">
                    <p className="text-xs text-[var(--pv2-muted)]">Capital Libre ({viewCurrency})</p>
                    <p className={`pv2-sensitive-lg pv2-mono text-2xl font-semibold ${metrics.capitalLibre >= 0 ? 'text-[var(--pv2-positive)]' : 'text-[var(--pv2-negative)]'}`}>
                        {fmtDashboardMoney(metrics.capitalLibre, viewCurrency)}
                    </p>
                </div>
                <div className="pv2-dash-panel p-5 space-y-1">
                    <p className="text-xs text-[var(--pv2-muted)]">Ingresos</p>
                    <p className="pv2-sensitive pv2-mono text-2xl font-semibold text-[var(--pv2-ink-strong)]">
                        {fmtDashboardMoney(metrics.totalIncome, viewCurrency)}
                    </p>
                </div>
                <div className="pv2-dash-panel p-5 space-y-1">
                    <p className="text-xs text-[var(--pv2-muted)]">Egresos</p>
                    <p className="pv2-sensitive pv2-mono text-2xl font-semibold text-[var(--pv2-ink-strong)]">
                        {fmtDashboardMoney(metrics.totalExpense, viewCurrency)}
                    </p>
                </div>
                <div className="pv2-dash-panel p-5 space-y-1">
                    <p className="text-xs text-[var(--pv2-muted)]">Tasa de ahorro</p>
                    <p className={`pv2-mono text-2xl font-semibold ${
                        metrics.savingsRate < 0
                            ? 'text-[var(--pv2-negative)]'
                            : metrics.savingsRate >= 20
                              ? 'text-[var(--pv2-positive)]'
                              : 'text-[var(--pv2-warning)]'
                    }`}>
                        {metrics.savingsRate.toFixed(1).replace('.', ',')}%
                    </p>
                </div>
            </div>

            {/* Sub-navegación interna limpia por revelación progresiva */}
            <div role="tablist" aria-label="Vistas del diagnóstico" className="pv2-no-scrollbar flex items-center gap-1.5 overflow-x-auto">
                <div className="inline-flex rounded-xl bg-[#101312] p-1 border border-[var(--pv2-line)]">
                    {([
                        { id: 'resumen', label: 'Resumen y Flujo' },
                        { id: 'movimientos', label: `Movimientos (${filteredByPeriod.length})` },
                        { id: 'billeteras', label: `Billeteras (${wallets.length})` },
                        { id: 'comercio', label: `Actividad Comercial (${products.length})` },
                    ] as const).map((t) => (
                        <button
                            key={t.id}
                            type="button"
                            role="tab"
                            aria-selected={activeTab === t.id}
                            onClick={() => setActiveTab(t.id)}
                            className={`px-3.5 py-1.5 rounded-lg text-xs whitespace-nowrap transition-colors cursor-pointer ${
                                activeTab === t.id
                                    ? 'bg-[#f8faf8] text-[#080a09] font-semibold'
                                    : 'text-[var(--pv2-muted)] hover:text-white'
                            }`}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* TAB 1: RESUMEN Y FLUJO */}
            {activeTab === 'resumen' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    <div id="tour-sankey" className="pv2-dash-panel lg:col-span-7 p-5 sm:p-6 space-y-5">
                        <div>
                            <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                Flujo mensual: ingresos, egresos y saldo neto
                            </h2>
                            <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                                Evolución en {viewCurrency} según los movimientos del período seleccionado.
                            </p>
                        </div>

                        {monthlySeries.length === 0 ? (
                            <div className="h-[240px] rounded-xl border border-dashed border-[var(--pv2-line)] flex flex-col items-center justify-center p-6 text-center gap-2">
                                <p className="text-sm font-medium text-[var(--pv2-ink-strong)]">Todavía no cargaste movimientos en este período</p>
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('movimientos')}
                                    className="px-3.5 py-1.5 rounded-lg bg-[#f8faf8] text-[#080a09] text-xs font-semibold cursor-pointer"
                                >
                                    Cargar primer movimiento
                                </button>
                            </div>
                        ) : (
                            <figure className="h-[240px] w-full min-w-0">
                                <ResponsiveContainer width="100%" height="100%">
                                    <ComposedChart data={monthlySeries} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.06)" />
                                        <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#9aa39d', fontSize: 11 }} />
                                        <YAxis hide />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: '#101312',
                                                borderColor: 'rgba(255,255,255,0.16)',
                                                borderRadius: 10,
                                                fontFamily: 'var(--pv2-font-mono)',
                                                fontSize: 12,
                                                color: '#f8faf8',
                                            }}
                                            formatter={(v: unknown, n: unknown) => [fmtDashboardMoney(Number(v), viewCurrency), String(n)]}
                                        />
                                        <Bar dataKey="ingresos" name="Ingresos" fill="#34d399" radius={[4, 4, 0, 0]} />
                                        <Bar dataKey="gastos" name="Gastos" fill="#f87171" radius={[4, 4, 0, 0]} />
                                        <Line type="monotone" dataKey="neto" name="Saldo neto" stroke="#d6be92" strokeWidth={2} />
                                    </ComposedChart>
                                </ResponsiveContainer>
                            </figure>
                        )}

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[var(--pv2-line)]">
                            {(Object.keys(IMPORTANCE_META) as DiagnosticExpense['importance_level'][]).map((lvl) => {
                                const val = metrics.byImportance[lvl] || 0
                                const pct = metrics.totalExpense > 0 ? (val / metrics.totalExpense) * 100 : 0
                                const meta = IMPORTANCE_META[lvl]
                                return (
                                    <div key={lvl} className="pv2-dash-well p-3 space-y-1.5">
                                        <div className="flex items-center justify-between text-[11px]">
                                            <span className="text-[var(--pv2-muted)]">{meta.label}</span>
                                            <span className="pv2-mono text-[var(--pv2-ink)]">{pct.toFixed(0)}%</span>
                                        </div>
                                        <p className="pv2-sensitive pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)]">
                                            {fmtDashboardMoney(val, viewCurrency)}
                                        </p>
                                        <div className="h-1 rounded-full bg-white/[0.06] overflow-hidden">
                                            <div
                                                style={{ width: `${Math.min(100, pct)}%`, backgroundColor: meta.color }}
                                                className="h-full rounded-full"
                                            />
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                    <div id="tour-calendar" className="pv2-dash-panel lg:col-span-5 p-5 sm:p-6 space-y-4">
                        <div className="flex items-center justify-between gap-2">
                            <div>
                                <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)] flex items-center gap-2">
                                    <CalendarIcon className="w-4 h-4 text-[var(--pv2-accent)]" aria-hidden="true" />
                                    <span>Calendario financiero</span>
                                </h2>
                                <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                                    Tocá cualquier día para auditar sus ingresos y egresos.
                                </p>
                            </div>
                        </div>

                        <div className="flex justify-center">
                            <Calendar
                                mode="single"
                                selected={selectedDay}
                                onSelect={setSelectedDay}
                                modifiers={{ income: incomeDates, expense: expenseDates }}
                                modifiersStyles={{
                                    income: { borderBottom: '2px solid #34d399' },
                                    expense: { borderTop: '2px solid #f87171' },
                                }}
                                className="rounded-xl border border-[var(--pv2-line)] bg-black/30 p-3"
                            />
                        </div>

                        <div className="pt-2 border-t border-[var(--pv2-line)] space-y-2">
                            <p className="text-xs pv2-mono text-[var(--pv2-faint)]">
                                {selectedDay ? format(selectedDay, "dd 'de' MMMM", { locale: es }) : 'Seleccioná un día'}
                            </p>
                            {dayActivity.length === 0 ? (
                                <p className="text-xs text-[var(--pv2-muted)]">Sin movimientos registrados en esta fecha.</p>
                            ) : (
                                <div className="space-y-1.5 max-h-32 overflow-y-auto">
                                    {dayActivity.map((e) => (
                                        <div key={e.id} className="flex items-center justify-between text-xs py-1">
                                            <span className="text-[var(--pv2-ink-strong)] truncate pr-2">{e.description}</span>
                                            <span className={`pv2-sensitive pv2-mono font-semibold shrink-0 ${e.is_income ? 'text-[var(--pv2-positive)]' : 'text-red-400'}`}>
                                                {e.is_income ? '+' : '-'}{Number(e.amount).toLocaleString('es-AR')} {e.currency}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 2: MOVIMIENTOS */}
            {activeTab === 'movimientos' && (
                <div id="tour-bitacora" className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    <form onSubmit={handleAddTx} className="pv2-dash-panel lg:col-span-4 p-5 space-y-4 self-start">
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">Nuevo movimiento</h2>
                            <div className="inline-flex rounded-lg bg-black/50 p-0.5 border border-[var(--pv2-line)]">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsIncome(false)
                                        setCategory(EXPENSE_CATEGORIES[0])
                                    }}
                                    className={`px-2.5 py-1 rounded-md text-xs cursor-pointer ${!isIncome ? 'bg-[#f8faf8] text-[#080a09] font-semibold' : 'text-[var(--pv2-muted)]'}`}
                                >
                                    Gasto
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsIncome(true)
                                        setCategory(INCOME_CATEGORIES[0])
                                    }}
                                    className={`px-2.5 py-1 rounded-md text-xs cursor-pointer ${isIncome ? 'bg-[#16c172] text-[#080a09] font-semibold' : 'text-[var(--pv2-muted)]'}`}
                                >
                                    Ingreso
                                </button>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div>
                                <label className="block text-[11px] pv2-mono uppercase text-[var(--pv2-faint)] mb-1">Descripción</label>
                                <input
                                    type="text"
                                    value={desc}
                                    onChange={(e) => setDesc(e.target.value)}
                                    placeholder={isIncome ? 'Ej: Sueldo mensual' : 'Ej: Supermercado'}
                                    className="w-full h-10 px-3 rounded-xl bg-black/45 border border-[var(--pv2-line-strong)] text-sm text-[var(--pv2-ink-strong)] outline-none focus:border-[var(--pv2-accent)]"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-2.5">
                                <div>
                                    <label className="block text-[11px] pv2-mono uppercase text-[var(--pv2-faint)] mb-1">Monto</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        placeholder="0.00"
                                        className="w-full h-10 px-3 rounded-xl bg-black/45 border border-[var(--pv2-line-strong)] pv2-mono text-sm text-[var(--pv2-ink-strong)] outline-none focus:border-[var(--pv2-accent)]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[11px] pv2-mono uppercase text-[var(--pv2-faint)] mb-1">Moneda</label>
                                    <select
                                        value={txCurrency}
                                        onChange={(e) => setTxCurrency(e.target.value as 'ARS' | 'USD')}
                                        className="w-full h-10 px-3 rounded-xl bg-black/45 border border-[var(--pv2-line-strong)] text-sm text-[var(--pv2-ink-strong)] outline-none"
                                    >
                                        <option value="ARS" className="bg-[#101312]">ARS</option>
                                        <option value="USD" className="bg-[#101312]">USD</option>
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2.5">
                                <div>
                                    <label className="block text-[11px] pv2-mono uppercase text-[var(--pv2-faint)] mb-1">Categoría</label>
                                    <select
                                        value={category}
                                        onChange={(e) => setCategory(e.target.value)}
                                        className="w-full h-10 px-3 rounded-xl bg-black/45 border border-[var(--pv2-line-strong)] text-sm text-[var(--pv2-ink-strong)] outline-none"
                                    >
                                        {(isIncome ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((c) => (
                                            <option key={c} value={c} className="bg-[#101312]">{c}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[11px] pv2-mono uppercase text-[var(--pv2-faint)] mb-1">Fecha</label>
                                    <input
                                        type="date"
                                        value={txDate}
                                        onChange={(e) => setTxDate(e.target.value)}
                                        className="w-full h-10 px-3 rounded-xl bg-black/45 border border-[var(--pv2-line-strong)] pv2-mono text-xs text-[var(--pv2-ink-strong)] outline-none"
                                    />
                                </div>
                            </div>
                            {!isIncome && (
                                <div>
                                    <label className="block text-[11px] pv2-mono uppercase text-[var(--pv2-faint)] mb-1">Nivel de importancia</label>
                                    <select
                                        value={importance}
                                        onChange={(e) => setImportance(e.target.value as DiagnosticExpense['importance_level'])}
                                        className="w-full h-10 px-3 rounded-xl bg-black/45 border border-[var(--pv2-line-strong)] text-sm text-[var(--pv2-ink-strong)] outline-none"
                                    >
                                        {(Object.keys(IMPORTANCE_META) as DiagnosticExpense['importance_level'][]).map((lvl) => (
                                            <option key={lvl} value={lvl} className="bg-[#101312]">
                                                {IMPORTANCE_META[lvl].label} — {IMPORTANCE_META[lvl].hint}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}
                            {wallets.length > 0 && (
                                <div>
                                    <label className="block text-[11px] pv2-mono uppercase text-[var(--pv2-faint)] mb-1">Billetera</label>
                                    <select
                                        value={walletId}
                                        onChange={(e) => setWalletId(e.target.value)}
                                        className="w-full h-10 px-3 rounded-xl bg-black/45 border border-[var(--pv2-line-strong)] text-sm text-[var(--pv2-ink-strong)] outline-none"
                                    >
                                        <option value="" className="bg-[#101312]">Sin asignar</option>
                                        {wallets.map((w) => (
                                            <option key={w.id} value={w.id} className="bg-[#101312]">{w.name} ({w.currency})</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                            <button
                                type="submit"
                                disabled={savingTx}
                                className="w-full h-10 rounded-xl bg-[#f8faf8] hover:bg-white text-[#080a09] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                            >
                                {savingTx ? 'Guardando…' : 'Registrar movimiento'}
                            </button>
                        </div>
                    </form>

                    <div className="pv2-dash-panel lg:col-span-8 p-5 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="relative flex-1 min-w-[200px]">
                                <Search className="w-4 h-4 text-[var(--pv2-faint)] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                                <input
                                    type="text"
                                    value={ledgerQuery}
                                    onChange={(e) => {
                                        setLedgerQuery(e.target.value)
                                        setPage(1)
                                    }}
                                    placeholder="Filtrar por descripción o categoría…"
                                    className="w-full h-9 pl-9 pr-3 rounded-xl bg-black/40 border border-[var(--pv2-line)] text-xs text-[var(--pv2-ink-strong)] outline-none focus:border-[var(--pv2-accent)]"
                                />
                            </div>
                            <div className="inline-flex rounded-lg bg-black/50 p-0.5 border border-[var(--pv2-line)]">
                                {([
                                    { id: 'all', label: 'Todos' },
                                    { id: 'income', label: 'Ingresos' },
                                    { id: 'expense', label: 'Gastos' },
                                ] as const).map((k) => (
                                    <button
                                        key={k.id}
                                        type="button"
                                        onClick={() => {
                                            setLedgerKind(k.id)
                                            setPage(1)
                                        }}
                                        className={`px-2.5 py-1 rounded-md text-[11px] cursor-pointer ${
                                            ledgerKind === k.id ? 'bg-[#f8faf8] text-[#080a09] font-semibold' : 'text-[var(--pv2-muted)]'
                                        }`}
                                    >
                                        {k.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {pagedLedger.length === 0 ? (
                            <p className="text-xs text-[var(--pv2-muted)] py-8 text-center">Sin movimientos que coincidan con el filtro.</p>
                        ) : (
                            <div className="divide-y divide-[var(--pv2-line-soft)]">
                                {pagedLedger.map((e) => {
                                    const isEditing = editingId === e.id
                                    return (
                                        <div key={e.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                                            <div className="min-w-0 flex-1">
                                                {isEditing ? (
                                                    <div className="flex flex-wrap gap-2">
                                                        <input
                                                            type="text"
                                                            value={editDesc}
                                                            onChange={(ev) => setEditDesc(ev.target.value)}
                                                            className="h-8 px-2.5 rounded-lg bg-black/60 border border-[var(--pv2-line-strong)] text-xs text-white"
                                                        />
                                                        <input
                                                            type="number"
                                                            value={editAmount}
                                                            onChange={(ev) => setEditAmount(ev.target.value)}
                                                            className="h-8 w-28 px-2.5 rounded-lg bg-black/60 border border-[var(--pv2-line-strong)] pv2-mono text-xs text-white"
                                                        />
                                                    </div>
                                                ) : (
                                                    <>
                                                        <p className="text-sm font-medium text-[var(--pv2-ink-strong)] truncate">{e.description}</p>
                                                        <p className="text-[11px] text-[var(--pv2-muted)]">
                                                            {e.category} · {format(new Date(e.executed_at), 'dd/MM/yyyy')}
                                                            {!e.is_income && ` · ${IMPORTANCE_META[e.importance_level]?.label || e.importance_level}`}
                                                        </p>
                                                    </>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-2 shrink-0">
                                                {isEditing ? (
                                                    <>
                                                        <button type="button" onClick={() => handleSaveEdit(e.id)} aria-label="Guardar" className="p-1.5 rounded-lg bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)] cursor-pointer">
                                                            <Check className="w-3.5 h-3.5" />
                                                        </button>
                                                        <button type="button" onClick={() => setEditingId(null)} aria-label="Cancelar" className="p-1.5 rounded-lg bg-white/5 text-[var(--pv2-muted)] cursor-pointer">
                                                            <X className="w-3.5 h-3.5" />
                                                        </button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <span className={`pv2-sensitive pv2-mono text-sm font-semibold ${e.is_income ? 'text-[var(--pv2-positive)]' : 'text-[var(--pv2-ink-strong)]'}`}>
                                                            {e.is_income ? '+' : '-'}{Number(e.amount).toLocaleString('es-AR')} {e.currency}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            aria-label="Editar movimiento"
                                                            onClick={() => {
                                                                setEditingId(e.id)
                                                                setEditDesc(e.description)
                                                                setEditAmount(String(e.amount))
                                                            }}
                                                            className="p-1.5 rounded-lg text-[var(--pv2-muted)] hover:text-white hover:bg-white/5 cursor-pointer"
                                                        >
                                                            <Edit2 className="w-3.5 h-3.5" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            aria-label="Eliminar movimiento"
                                                            onClick={() => handleDeleteTx(e.id)}
                                                            className="p-1.5 rounded-lg text-[var(--pv2-muted)] hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}

                        {totalPages > 1 && (
                            <div className="flex items-center justify-between pt-2 border-t border-[var(--pv2-line)]">
                                <span className="pv2-mono text-xs text-[var(--pv2-muted)]">Página {safePage} de {totalPages}</span>
                                <div className="flex gap-2">
                                    <button type="button" disabled={safePage <= 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-1 rounded-lg border border-[var(--pv2-line)] text-xs disabled:opacity-40 cursor-pointer">Anterior</button>
                                    <button type="button" disabled={safePage >= totalPages} onClick={() => setPage((p) => p + 1)} className="px-3 py-1 rounded-lg border border-[var(--pv2-line)] text-xs disabled:opacity-40 cursor-pointer">Siguiente</button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* TAB 3: BILLETERAS */}
            {activeTab === 'billeteras' && (
                <div id="tour-wallets" className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    <form onSubmit={handleAddWallet} className="pv2-dash-panel lg:col-span-4 p-5 space-y-4 self-start">
                        <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)] flex items-center gap-2">
                            <Wallet className="w-4 h-4 text-[var(--pv2-accent)]" aria-hidden="true" />
                            <span>Nueva billetera operativa</span>
                        </h2>
                        <div className="space-y-3">
                            <input
                                type="text"
                                value={walletName}
                                onChange={(e) => setWalletName(e.target.value)}
                                placeholder="Ej: Mercado Pago, Banco Galicia, Caja USD"
                                className="w-full h-10 px-3 rounded-xl bg-black/45 border border-[var(--pv2-line-strong)] text-sm text-[var(--pv2-ink-strong)] outline-none focus:border-[var(--pv2-accent)]"
                            />
                            <select
                                value={walletCurr}
                                onChange={(e) => setWalletCurr(e.target.value as 'ARS' | 'USD')}
                                className="w-full h-10 px-3 rounded-xl bg-black/45 border border-[var(--pv2-line-strong)] text-sm text-[var(--pv2-ink-strong)] outline-none"
                            >
                                <option value="ARS" className="bg-[#101312]">Pesos (ARS)</option>
                                <option value="USD" className="bg-[#101312]">Dólares (USD)</option>
                            </select>
                            <button type="submit" className="w-full h-10 rounded-xl bg-[#f8faf8] hover:bg-white text-[#080a09] text-xs font-semibold cursor-pointer">
                                Crear billetera
                            </button>
                        </div>
                    </form>

                    <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {wallets.length === 0 ? (
                            <div className="sm:col-span-2 pv2-dash-panel p-8 text-center">
                                <AlertCircle className="w-6 h-6 text-[var(--pv2-faint)] mx-auto mb-2" />
                                <p className="text-sm text-[var(--pv2-muted)]">Creá tu primera billetera para segregar ingresos y gastos por cuenta.</p>
                            </div>
                        ) : (
                            wallets.map((w) => {
                                const bal = walletBalances.get(w.id)?.toNumber() ?? 0
                                return (
                                    <div key={w.id} className="pv2-dash-panel p-5 flex items-start justify-between gap-3">
                                        <div>
                                            <span className="pv2-mono text-[10px] px-2 py-0.5 rounded bg-white/[0.05] text-[var(--pv2-muted)]">{w.currency}</span>
                                            <h3 className="text-base font-semibold text-[var(--pv2-ink-strong)] mt-2">{w.name}</h3>
                                            <p className={`pv2-sensitive pv2-mono text-xl font-semibold mt-1 ${bal >= 0 ? 'text-[var(--pv2-positive)]' : 'text-red-400'}`}>
                                                {fmtDashboardMoney(bal, w.currency === 'USD' ? 'USD' : 'ARS')}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            aria-label={`Eliminar billetera ${w.name}`}
                                            onClick={() => handleDeleteWallet(w.id)}
                                            className="p-2 rounded-lg text-[var(--pv2-muted)] hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                )
                            })
                        )}
                    </div>
                </div>
            )}

            {/* TAB 4: ACTIVIDAD COMERCIAL */}
            {activeTab === 'comercio' && (
                <div id="tour-static-products" className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)] flex items-center gap-2">
                                <Store className="w-4 h-4 text-[var(--pv2-accent)]" aria-hidden="true" />
                                <span>Catálogo comercial y ventas rápidas</span>
                            </h2>
                            <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                                Cargá servicios o productos propios para registrar ventas en 1 clic directamente en tu flujo.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => openProductForm()}
                            className="inline-flex h-9 items-center gap-1.5 px-3.5 rounded-lg bg-[#f8faf8] text-[#080a09] text-xs font-semibold cursor-pointer"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Nuevo producto</span>
                        </button>
                    </div>

                    {editingProdId && (
                        <form onSubmit={handleSaveProduct} className="pv2-dash-panel p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
                            <input type="text" value={prodName} onChange={(e) => setProdName(e.target.value)} placeholder="Nombre producto / servicio" className="h-10 px-3 rounded-xl bg-black/45 border border-[var(--pv2-line-strong)] text-xs text-white" />
                            <input type="number" step="0.01" value={prodCost} onChange={(e) => setProdCost(e.target.value)} placeholder="Costo" className="h-10 px-3 rounded-xl bg-black/45 border border-[var(--pv2-line-strong)] pv2-mono text-xs text-white" />
                            <input type="number" step="0.01" value={prodPrice} onChange={(e) => setProdPrice(e.target.value)} placeholder="Precio venta" className="h-10 px-3 rounded-xl bg-black/45 border border-[var(--pv2-line-strong)] pv2-mono text-xs text-white" />
                            <div className="flex gap-2">
                                <select value={prodCurr} onChange={(e) => setProdCurr(e.target.value as 'ARS' | 'USD')} className="h-10 px-2.5 rounded-xl bg-black/45 border border-[var(--pv2-line-strong)] text-xs text-white">
                                    <option value="ARS" className="bg-[#101312]">ARS</option>
                                    <option value="USD" className="bg-[#101312]">USD</option>
                                </select>
                                <button type="submit" className="flex-1 h-10 rounded-xl bg-[#f8faf8] text-[#080a09] text-xs font-semibold cursor-pointer">Guardar</button>
                                <button type="button" onClick={() => setEditingProdId(null)} className="h-10 px-3 rounded-xl border border-[var(--pv2-line)] text-xs text-[var(--pv2-muted)] cursor-pointer">Cancelar</button>
                            </div>
                        </form>
                    )}

                    {products.length === 0 ? (
                        <div className="pv2-dash-panel p-8 text-center text-xs text-[var(--pv2-muted)]">
                            Todavía no registraste productos comerciales.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {products.map((p) => {
                                const margin = Number(p.price_full) - Number(p.cost)
                                return (
                                    <div key={p.id} className="pv2-dash-panel p-5 space-y-3">
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <h3 className="text-sm font-semibold text-[var(--pv2-ink-strong)]">{p.name}</h3>
                                                <p className="text-[11px] pv2-mono text-[var(--pv2-muted)]">
                                                    Margen: {margin.toLocaleString('es-AR')} {p.currency}
                                                </p>
                                            </div>
                                            <div className="flex gap-1">
                                                <button type="button" aria-label="Editar producto" onClick={() => openProductForm(p)} className="p-1.5 rounded-lg text-[var(--pv2-muted)] hover:text-white cursor-pointer">
                                                    <Edit2 className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    aria-label="Eliminar producto"
                                                    onClick={async () => {
                                                        const res = await deleteCommercialProduct(p.id)
                                                        if (res.success) setProducts((prev) => prev.filter((item) => item.id !== p.id))
                                                    }}
                                                    className="p-1.5 rounded-lg text-[var(--pv2-muted)] hover:text-red-400 cursor-pointer"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap gap-2 pt-1">
                                            <button
                                                type="button"
                                                onClick={() => handleQuickSale(p, false)}
                                                className="flex-1 h-9 px-3 rounded-lg bg-[#f8faf8] text-[#080a09] text-xs font-semibold cursor-pointer"
                                            >
                                                + Venta ({Number(p.price_full).toLocaleString('es-AR')} {p.currency})
                                            </button>
                                            {p.is_fractioned && p.price_part && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleQuickSale(p, true)}
                                                    className="h-9 px-3 rounded-lg border border-[var(--pv2-line)] text-xs text-[var(--pv2-ink)] hover:bg-white/[0.06] cursor-pointer"
                                                >
                                                    + Fracción
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>
            )}

            {privacyMode && (
                <p className="text-[11px] text-[var(--pv2-faint)]">
                    Modo privacidad activo: los importes están resguardados visualmente.
                </p>
            )}
        </div>
    )
}
