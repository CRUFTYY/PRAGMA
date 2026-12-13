'use client'

import { useMemo, useState } from 'react'
import Decimal from 'decimal.js'
import {
    Plus,
    Trash2,
    TrendingDown,
    TrendingUp,
    Clock,
    DollarSign,
} from 'lucide-react'
import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts'
import {
    Leak,
    Frequency,
    calculateFutureValue,
    formatCurrency,
} from '@/lib/leak_utils'
import { useSettings } from '@/context/price-context'

interface StatefulLeak extends Leak {
    active: boolean
}

const PRESET_LEAKS: Array<{ name: string; amount: number; frequency: Frequency }> = [
    { name: 'Suscripciones duplicadas / poco uso', amount: 22, frequency: 'monthly' },
    { name: 'Delivery e impulsos fuera de presupuesto', amount: 55, frequency: 'monthly' },
    { name: 'Comisiones bancarias / recargos evitables', amount: 18, frequency: 'monthly' },
    { name: 'Gastos hormiga diarios', amount: 15, frequency: 'weekly' },
]

export default function LeakFinderPage() {
    const { privacyMode } = useSettings()
    const [leaks, setLeaks] = useState<StatefulLeak[]>([
        { id: '1', name: 'Suscripciones en desuso', amount: 25, frequency: 'monthly', active: true },
        { id: '2', name: 'Comisiones e intereses evitables', amount: 40, frequency: 'monthly', active: true },
    ])

    const [newName, setNewName] = useState('')
    const [newAmount, setNewAmount] = useState('')
    const [newFreq, setNewFreq] = useState<Frequency>('monthly')
    const [annualRate, setAnnualRate] = useState<number>(10)

    const addLeak = (e: React.FormEvent) => {
        e.preventDefault()
        const amt = Number(newAmount)
        if (!newName.trim() || !Number.isFinite(amt) || amt <= 0) return

        setLeaks((prev) => [
            ...prev,
            {
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                name: newName.trim(),
                amount: amt,
                frequency: newFreq,
                active: true,
            },
        ])
        setNewName('')
        setNewAmount('')
    }

    const addPreset = (preset: { name: string; amount: number; frequency: Frequency }) => {
        setLeaks((prev) => [
            ...prev,
            {
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                ...preset,
                active: true,
            },
        ])
    }

    const toggleLeak = (id: string) => {
        setLeaks((prev) => prev.map((l) => (l.id === id ? { ...l, active: !l.active } : l)))
    }

    const removeLeak = (id: string) => {
        setLeaks((prev) => prev.filter((l) => l.id !== id))
    }

    const activeLeaks = useMemo(() => leaks.filter((l) => l.active), [leaks])

    const totals = useMemo(() => {
        const fv5 = activeLeaks.reduce(
            (acc, l) => acc.plus(calculateFutureValue(l.amount, l.frequency, 5, annualRate / 100)),
            new Decimal(0),
        )
        const fv10 = activeLeaks.reduce(
            (acc, l) => acc.plus(calculateFutureValue(l.amount, l.frequency, 10, annualRate / 100)),
            new Decimal(0),
        )
        const fv20 = activeLeaks.reduce(
            (acc, l) => acc.plus(calculateFutureValue(l.amount, l.frequency, 20, annualRate / 100)),
            new Decimal(0),
        )

        const monthly = activeLeaks.reduce((acc, l) => {
            if (l.frequency === 'monthly') return acc.plus(l.amount)
            if (l.frequency === 'yearly') return acc.plus(new Decimal(l.amount).div(12))
            return acc.plus(new Decimal(l.amount).times(4.33))
        }, new Decimal(0))

        return {
            fv5: fv5.toNumber(),
            fv10: fv10.toNumber(),
            fv20: fv20.toNumber(),
            monthlyTotal: monthly.toDecimalPlaces(2).toNumber(),
            annualTotal: monthly.times(12).toDecimalPlaces(2).toNumber(),
        }
    }, [activeLeaks, annualRate])

    const curveData = useMemo(() => {
        const rate = annualRate / 100
        return Array.from({ length: 21 }, (_, year) => {
            const compounded = activeLeaks.reduce(
                (acc, l) => acc.plus(calculateFutureValue(l.amount, l.frequency, year, rate)),
                new Decimal(0),
            )
            const nominal = new Decimal(totals.annualTotal).times(year)
            return {
                year: `${year}a`,
                invertido: Math.round(compounded.toNumber()),
                gastoNominal: Math.round(nominal.toNumber()),
            }
        })
    }, [activeLeaks, annualRate, totals.annualTotal])

    return (
        <div id="tour-tab-leaks" className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-[var(--pv2-accent)] text-xs pv2-mono uppercase tracking-[0.14em]">
                        <TrendingDown className="w-4 h-4" aria-hidden="true" />
                        <span>Optimizador de Capital</span>
                    </div>
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
                        Detector de Fugas Patrimoniales
                    </h1>
                    <p className="text-sm text-[var(--pv2-muted)] max-w-2xl">
                        Medí el costo de oportunidad compuesto de tus gastos recurrentes si los invirtieras a largo plazo.
                    </p>
                </div>

                <div className="flex items-center gap-3 pv2-dash-panel px-4 py-2.5">
                    <span className="text-xs text-[var(--pv2-muted)]">Tasa anual estimada</span>
                    <div className="inline-flex rounded-lg bg-black/50 p-0.5 border border-[var(--pv2-line)]">
                        {[7, 10, 12].map((r) => (
                            <button
                                key={r}
                                type="button"
                                onClick={() => setAnnualRate(r)}
                                className={`px-2.5 py-1 rounded-md pv2-mono text-xs transition-colors cursor-pointer ${
                                    annualRate === r
                                        ? 'bg-[#f8faf8] text-[#080a09] font-semibold'
                                        : 'text-[var(--pv2-muted)] hover:text-white'
                                }`}
                            >
                                {r}%
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Columna izquierda: Carga + Lista con toggles */}
                <div className="lg:col-span-7 space-y-5">
                    <section className="pv2-dash-panel p-5 sm:p-6 space-y-4">
                        <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)] flex items-center gap-2">
                            <Plus className="w-4 h-4 text-[var(--pv2-accent)]" aria-hidden="true" />
                            <span>Registrar gasto recurrente</span>
                        </h2>

                        <form onSubmit={addLeak} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                            <div className="sm:col-span-6">
                                <label htmlFor="leak-name" className="block text-[11px] pv2-mono uppercase tracking-wider text-[var(--pv2-faint)] mb-1">
                                    Concepto
                                </label>
                                <input
                                    id="leak-name"
                                    type="text"
                                    value={newName}
                                    onChange={(e) => setNewName(e.target.value)}
                                    placeholder="Ej: Suscripción o servicio poco usado"
                                    className="w-full h-10 bg-black/45 border border-[var(--pv2-line-strong)] rounded-xl px-3.5 text-sm text-[var(--pv2-ink-strong)] focus:outline-none focus:border-[var(--pv2-accent)]"
                                />
                            </div>
                            <div className="sm:col-span-3">
                                <label htmlFor="leak-amount" className="block text-[11px] pv2-mono uppercase tracking-wider text-[var(--pv2-faint)] mb-1">
                                    Monto (USD)
                                </label>
                                <input
                                    id="leak-amount"
                                    type="number"
                                    min="1"
                                    step="0.5"
                                    value={newAmount}
                                    onChange={(e) => setNewAmount(e.target.value)}
                                    placeholder="25"
                                    className="w-full h-10 bg-black/45 border border-[var(--pv2-line-strong)] rounded-xl px-3.5 pv2-mono text-sm text-[var(--pv2-ink-strong)] focus:outline-none focus:border-[var(--pv2-accent)]"
                                />
                            </div>
                            <div className="sm:col-span-3">
                                <label htmlFor="leak-freq" className="block text-[11px] pv2-mono uppercase tracking-wider text-[var(--pv2-faint)] mb-1">
                                    Frecuencia
                                </label>
                                <select
                                    id="leak-freq"
                                    value={newFreq}
                                    onChange={(e) => setNewFreq(e.target.value as Frequency)}
                                    className="w-full h-10 bg-black/45 border border-[var(--pv2-line-strong)] rounded-xl px-3 text-sm text-[var(--pv2-ink-strong)] focus:outline-none focus:border-[var(--pv2-accent)]"
                                >
                                    <option value="monthly" className="bg-[#101312]">Mensual</option>
                                    <option value="weekly" className="bg-[#101312]">Semanal</option>
                                    <option value="yearly" className="bg-[#101312]">Anual</option>
                                </select>
                            </div>
                            <div className="sm:col-span-12 flex flex-wrap items-center justify-between gap-2 pt-1">
                                <div className="flex flex-wrap gap-1.5">
                                    {PRESET_LEAKS.map((p) => (
                                        <button
                                            key={p.name}
                                            type="button"
                                            onClick={() => addPreset(p)}
                                            className="text-[11px] px-2.5 py-1 rounded-lg bg-white/[0.03] border border-[var(--pv2-line)] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] hover:bg-white/[0.07] transition-colors cursor-pointer"
                                        >
                                            + {p.name}
                                        </button>
                                    ))}
                                </div>
                                <button
                                    type="submit"
                                    className="h-9 px-4 rounded-lg bg-[#f8faf8] hover:bg-white text-[#080a09] text-xs font-semibold transition-colors cursor-pointer"
                                >
                                    Sumar fuga
                                </button>
                            </div>
                        </form>
                    </section>

                    <section className="pv2-dash-panel p-5 sm:p-6 space-y-3">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xs pv2-mono text-[var(--pv2-faint)] uppercase tracking-widest">
                                Fugas cargadas ({activeLeaks.length} activas de {leaks.length})
                            </h3>
                            <span className="pv2-sensitive pv2-mono text-xs text-[var(--pv2-warning)] font-semibold">
                                -{formatCurrency(totals.monthlyTotal)} / mes
                            </span>
                        </div>

                        {leaks.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-[var(--pv2-line)] p-8 text-center">
                                <p className="text-sm text-[var(--pv2-muted)]">
                                    No hay fugas registradas. Agregá una arriba para simular el impacto compuesto.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {leaks.map((l) => (
                                    <div
                                        key={l.id}
                                        className={`pv2-dash-well px-4 py-3 flex items-center justify-between gap-3 transition-opacity ${
                                            l.active ? 'opacity-100' : 'opacity-50'
                                        }`}
                                    >
                                        <label className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={l.active}
                                                onChange={() => toggleLeak(l.id)}
                                                className="w-4 h-4 accent-[#16c172] rounded shrink-0"
                                            />
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium text-[var(--pv2-ink-strong)] truncate">{l.name}</p>
                                                <span className="text-[11px] pv2-mono text-[var(--pv2-faint)] uppercase">
                                                    {l.frequency === 'monthly' ? 'Mensual' : l.frequency === 'weekly' ? 'Semanal' : 'Anual'}
                                                </span>
                                            </div>
                                        </label>

                                        <div className="flex items-center gap-3 shrink-0">
                                            <span className="pv2-sensitive pv2-mono text-sm font-semibold text-red-400">
                                                -{formatCurrency(l.amount)}
                                            </span>
                                            <button
                                                type="button"
                                                aria-label={`Eliminar ${l.name}`}
                                                onClick={() => removeLeak(l.id)}
                                                className="p-1.5 rounded-lg text-[var(--pv2-muted)] hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                                            >
                                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </div>

                {/* Columna derecha: Curva de costo de oportunidad + Horizontes */}
                <div className="lg:col-span-5 space-y-5">
                    <div className="pv2-dash-stage p-5 sm:p-6 space-y-4">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <span className="text-[11px] pv2-mono font-medium text-[var(--pv2-accent)] uppercase tracking-wider block">
                                    Drenaje Mensual Activo
                                </span>
                                <p className="pv2-sensitive-lg text-3xl pv2-mono font-semibold text-[var(--pv2-ink-strong)] mt-1">
                                    {formatCurrency(totals.monthlyTotal)}
                                </p>
                            </div>
                            <span className="pv2-sensitive pv2-mono text-xs px-2.5 py-1 rounded-full bg-white/[0.06] border border-[var(--pv2-line)] text-[var(--pv2-champagne)]">
                                {formatCurrency(totals.annualTotal)} / año
                            </span>
                        </div>

                        <figure
                            role="img"
                            aria-label={`Proyección del costo de oportunidad compuesto al ${annualRate}% anual hasta 20 años`}
                            className="h-[190px] w-full min-w-0"
                        >
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={curveData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="leakOppGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="#34d399" stopOpacity={0.28} />
                                            <stop offset="100%" stopColor="#34d399" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.06)" />
                                    <XAxis dataKey="year" axisLine={false} tickLine={false} minTickGap={16} tick={{ fill: '#9aa39d', fontSize: 11 }} />
                                    <YAxis hide />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: '#101312',
                                            borderColor: 'rgba(255,255,255,0.16)',
                                            borderRadius: 10,
                                            fontFamily: 'var(--pv2-font-mono)',
                                            fontSize: 12,
                                            color: '#f8faf8',
                                            filter: privacyMode ? 'blur(5px)' : undefined,
                                        }}
                                        formatter={(value: unknown, name: unknown) => [formatCurrency(Number(value)), String(name)]}
                                    />
                                    <Area type="monotone" dataKey="gastoNominal" name="Gasto acumulado" stroke="#7e8882" strokeDasharray="4 4" fill="none" />
                                    <Area type="monotone" dataKey="invertido" name={`Invertido (${annualRate}%)`} stroke="#34d399" strokeWidth={2.2} fill="url(#leakOppGrad)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </figure>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
                        {[
                            { years: 5, value: totals.fv5, icon: Clock, color: 'text-[var(--pv2-ink-strong)]' },
                            { years: 10, value: totals.fv10, icon: TrendingUp, color: 'text-[var(--pv2-champagne)]' },
                            { years: 20, value: totals.fv20, icon: DollarSign, color: 'text-[var(--pv2-positive)]' },
                        ].map((item) => (
                            <div key={item.years} className="pv2-dash-panel p-4 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className={`p-2 rounded-lg bg-white/[0.04] ${item.color}`}>
                                        <item.icon className="w-4 h-4" aria-hidden="true" />
                                    </div>
                                    <div>
                                        <span className="text-[11px] pv2-mono text-[var(--pv2-faint)] uppercase block">
                                            Capital perdido a {item.years} años
                                        </span>
                                        <span className={`pv2-sensitive text-lg pv2-mono font-semibold ${item.color}`}>
                                            {formatCurrency(item.value)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
