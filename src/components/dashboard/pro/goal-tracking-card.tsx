'use client'

import { useState, useCallback } from 'react'
import { m, AnimatePresence } from 'framer-motion'
import { transitions } from '@/lib/motion'
import { Target, Plus, Trash2, Check, Calendar, TrendingUp, AlertCircle, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSettings } from '@/context/price-context'
import Decimal from 'decimal.js'

export interface Goal {
    id: string
    name: string
    target_amount: number | string
    target_date: string
    is_active: boolean
    created_at: string
}

interface GoalTrackingCardProps {
    goals: Goal[]
    /** Current portfolio net worth in USD */
    currentValueUSD: number
    onGoalCreate: (data: { name: string; target_amount: number; target_date: string }) => Promise<void>
    onGoalDelete: (id: string) => Promise<void>
    className?: string
}

function calcRequiredRate(currentValue: number, targetAmountRaw: number | string, targetDate: string): number | null {
    const targetAmount = Number(targetAmountRaw)
    try {
        const now = new Date()
        const end = new Date(targetDate)
        const diffMs = end.getTime() - now.getTime()
        if (diffMs <= 0 || currentValue <= 0 || targetAmount <= currentValue) return null

        const diffYears = new Decimal(diffMs).div(1000 * 60 * 60 * 24 * 365.25)
        const ratio = new Decimal(targetAmount).div(currentValue)
        // r = (target/current)^(1/years) - 1
        const rate = ratio.pow(new Decimal(1).div(diffYears)).minus(1).times(100)
        return rate.toNumber()
    } catch {
        return null
    }
}

function calcProgress(currentValue: number, targetAmountRaw: number | string): number {
    const targetAmount = Number(targetAmountRaw)
    if (isNaN(targetAmount) || targetAmount <= 0) return 0
    return Math.min(100, Math.max(0, (currentValue / targetAmount) * 100))
}

function daysRemaining(targetDate: string): number {
    const now = new Date()
    const end = new Date(targetDate)
    return Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
}

function formatAmt(val: number | string): string {
    const num = Number(val)
    if (isNaN(num)) return '$0'
    return `$${num.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
}

// ─── Create Goal Form ──────────────────────────────────────────────────────────

function CreateGoalForm({ onSubmit, onCancel }: {
    onSubmit: (data: { name: string; target_amount: number; target_date: string }) => Promise<void>
    onCancel: () => void
}) {
    const [name, setName] = useState('')
    const [amount, setAmount] = useState('')
    const [date, setDate] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const minDate = new Date()
    minDate.setDate(minDate.getDate() + 1)
    const minDateStr = minDate.toISOString().split('T')[0]

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        const amtNum = parseFloat(amount)
        if (!name.trim()) { setError('El nombre es requerido'); return }
        if (isNaN(amtNum) || amtNum <= 0) { setError('El monto debe ser positivo'); return }
        if (!date) { setError('La fecha objetivo es requerida'); return }

        setLoading(true)
        try {
            await onSubmit({ name: name.trim(), target_amount: amtNum, target_date: date })
        } catch {
            setError('Error al guardar el objetivo')
        } finally {
            setLoading(false)
        }
    }

    return (
        <m.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
        >
            <div className="p-4 border border-emerald-500/20 rounded-xl bg-emerald-500/5 space-y-3 mt-3">
                <input
                    type="text"
                    placeholder="Nombre del objetivo (ej: Casa en Mendoza)"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    maxLength={255}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-emerald-500/60 transition-colors"
                />
                <div className="grid grid-cols-2 gap-3">
                    <input
                        type="number"
                        placeholder="Monto objetivo (USD)"
                        value={amount}
                        onChange={e => setAmount(e.target.value)}
                        min="1"
                        step="any"
                        className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-emerald-500/60 transition-colors font-mono"
                    />
                    <input
                        type="date"
                        value={date}
                        min={minDateStr}
                        onChange={e => setDate(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-emerald-500/60 transition-colors"
                    />
                </div>
                {error && (
                    <p className="text-xs text-red-400 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> {error}
                    </p>
                )}
                <div className="flex gap-2">
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex-1 flex items-center justify-center gap-2 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold rounded-lg transition-colors disabled:opacity-50"
                    >
                        {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                        {loading ? 'Guardando…' : 'Crear Objetivo'}
                    </button>
                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-4 py-2 text-xs text-zinc-500 hover:text-white border border-zinc-700 hover:border-zinc-500 rounded-lg transition-colors"
                    >
                        Cancelar
                    </button>
                </div>
            </div>
        </m.form>
    )
}

// ─── Goal Card Item ────────────────────────────────────────────────────────────

function GoalItem({ goal, currentValueUSD, onDelete, privacyMode }: {
    goal: Goal
    currentValueUSD: number
    onDelete: (id: string) => Promise<void>
    privacyMode: boolean
}) {
    const [deleting, setDeleting] = useState(false)
    const targetAmount = Number(goal.target_amount) || 0
    const progress = calcProgress(currentValueUSD, targetAmount)
    const days = daysRemaining(goal.target_date)
    const requiredRate = calcRequiredRate(currentValueUSD, targetAmount, goal.target_date)
    const isAchieved = currentValueUSD >= targetAmount
    const isExpired = days < 0

    const handleDelete = async () => {
        setDeleting(true)
        try { await onDelete(goal.id) } finally { setDeleting(false) }
    }

    return (
        <m.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={cn(
                'p-4 rounded-xl border transition',
                isAchieved
                    ? 'border-emerald-500/30 bg-emerald-950/20'
                    : isExpired
                    ? 'border-red-500/20 bg-red-950/10'
                    : 'border-zinc-800/80 bg-zinc-900/30 hover:border-zinc-700/60'
            )}
        >
            {/* Header */}
            <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                    <div className={cn(
                        'w-7 h-7 rounded-lg flex items-center justify-center',
                        isAchieved ? 'bg-emerald-500/15 text-emerald-400' : 'bg-zinc-800 text-zinc-400'
                    )}>
                        {isAchieved ? <Check className="w-3.5 h-3.5" /> : <Target className="w-3.5 h-3.5" />}
                    </div>
                    <div>
                        <p className="text-sm font-bold text-white leading-none">{goal.name}</p>
                        {isAchieved && (
                            <span className="text-micro font-bold text-emerald-400 uppercase tracking-wider">¡Alcanzado!</span>
                        )}
                    </div>
                </div>
                <button aria-label="Eliminar objetivo"
                    type="button"
                    onClick={handleDelete}
                    disabled={deleting}
                    className="touch-target p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                >
                    {deleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                </button>
            </div>

            {/* Progress bar */}
            <div className="mb-3">
                <div className="flex justify-between text-micro text-zinc-500 font-mono mb-1.5">
                    <span
                        aria-label={privacyMode ? 'Monto oculto por modo privacidad' : undefined}
                        className={privacyMode ? 'inline-block blur-[5px] opacity-65 select-none' : undefined}
                    >
                        {formatAmt(currentValueUSD)}
                    </span>
                    <span
                        aria-label={privacyMode ? 'Meta oculta por modo privacidad' : undefined}
                        className={cn('font-bold text-zinc-300', privacyMode && 'inline-block blur-[5px] opacity-65 select-none')}
                    >
                        {formatAmt(goal.target_amount)}
                    </span>
                </div>
                <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <m.div
                        className={cn(
                            'h-full rounded-full',
                            isAchieved ? 'bg-emerald-500' : progress > 70 ? 'bg-blue-500' : 'bg-zinc-400'
                        )}
                        style={{ originX: 0 }}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: Math.min(progress, 100) / 100 }}
                        transition={transitions.base}
                    />
                </div>
                <p className="text-right text-micro text-zinc-500 mt-1 font-mono">{progress.toFixed(1)}%</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-2">
                <div className="bg-zinc-900/50 rounded-lg p-2">
                    <div className="flex items-center gap-1 mb-0.5">
                        <Calendar className="w-2.5 h-2.5 text-zinc-500" />
                        <p className="text-micro uppercase tracking-wider text-zinc-500 font-bold">Plazo</p>
                    </div>
                    <p className={cn('text-xs font-bold font-mono', isExpired ? 'text-red-400' : days <= 30 ? 'text-amber-400' : 'text-zinc-300')}>
                        {isExpired ? 'Vencido' : `${days}d`}
                    </p>
                </div>
                <div className="bg-zinc-900/50 rounded-lg p-2">
                    <div className="flex items-center gap-1 mb-0.5">
                        <TrendingUp className="w-2.5 h-2.5 text-zinc-500" />
                        <p className="text-micro uppercase tracking-wider text-zinc-500 font-bold">Retorno req.</p>
                    </div>
                    <p className={cn('text-xs font-bold font-mono', requiredRate !== null && requiredRate > 30 ? 'text-amber-400' : 'text-zinc-300')}>
                        {isAchieved ? '—' : requiredRate !== null ? `+${requiredRate.toFixed(1)}%/yr` : 'N/A'}
                    </p>
                </div>
            </div>
        </m.div>
    )
}

// ─── Main Component ────────────────────────────────────────────────────────────

export function GoalTrackingCard({ goals, currentValueUSD, onGoalCreate, onGoalDelete, className }: GoalTrackingCardProps) {
    const [showForm, setShowForm] = useState(false)
    const { privacyMode } = useSettings()

    const handleCreate = useCallback(async (data: { name: string; target_amount: number; target_date: string }) => {
        await onGoalCreate(data)
        setShowForm(false)
    }, [onGoalCreate])

    return (
        <div className={cn('rounded-2xl border border-zinc-800/80 bg-zinc-900/20 overflow-hidden', className)}>
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-zinc-800/60">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                        <Target className="w-4 h-4" />
                    </div>
                    <div>
                        <h3 className="text-sm font-black text-white">Seguimiento de Objetivos</h3>
                        <p className="text-micro text-zinc-500">Planificación patrimonial a largo plazo</p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => setShowForm(s => !s)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 hover:border-emerald-500/40 text-emerald-400 text-xs font-bold transition"
                >
                    <Plus className="w-3.5 h-3.5" />
                    Nuevo
                </button>
            </div>

            <div className="p-5 space-y-3">
                {/* Form */}
                <AnimatePresence>
                    {showForm && (
                        <CreateGoalForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} />
                    )}
                </AnimatePresence>

                {/* Goals list */}
                <AnimatePresence mode="popLayout">
                    {goals.length === 0 && !showForm ? (
                        <m.div
                            key="empty"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-center py-8"
                        >
                            <Target className="w-8 h-8 text-zinc-500 mx-auto mb-3" />
                            <p className="text-sm text-zinc-500 font-medium">Sin objetivos aún</p>
                            <p className="text-xs text-zinc-500 mt-1">Definí tu primer meta patrimonial</p>
                        </m.div>
                    ) : (
                        goals.map(goal => (
                            <GoalItem
                                key={goal.id}
                                goal={goal}
                                currentValueUSD={currentValueUSD}
                                onDelete={onGoalDelete}
                                privacyMode={privacyMode}
                            />
                        ))
                    )}
                </AnimatePresence>

                {/* Legal disclaimer */}
                <p className="text-micro text-zinc-500 text-center leading-relaxed pt-2 border-t border-zinc-800/40">
                    Este módulo es una herramienta de planificación personal. Los retornos requeridos son proyecciones
                    matemáticas, no constituyen asesoramiento financiero ni garantía de rendimiento futuro.
                </p>
            </div>
        </div>
    )
}
