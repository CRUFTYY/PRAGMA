
'use client'

import { useState } from 'react'
import { InvestmentThesis, STRATEGY_LABELS, HORIZON_LABELS, InvestmentStrategy, TimeHorizon } from '@/types/thesis'
import { BrainCircuit, Target, ShieldAlert, BookOpen, Lock } from 'lucide-react'

interface ThesisInputProps {
    value: Partial<InvestmentThesis>
    onChange: (thesis: Partial<InvestmentThesis>) => void
    isPro?: boolean
    thesesCount?: number
    onUpgradeClick?: () => void
}

export function ThesisInput({ value, onChange, isPro = false, thesesCount = 0, onUpgradeClick }: ThesisInputProps) {
    const [isOpen, setIsOpen] = useState(false)

    const updateField = (field: keyof InvestmentThesis, val: any) => {
        onChange({ ...value, [field]: val })
    }

    if (!isPro && thesesCount >= 3) {
        return (
            <button
                type="button"
                onClick={onUpgradeClick}
                className="w-full flex items-center justify-center gap-2 p-[var(--card-padding)] border border-amber-500/25 border-dashed rounded-xl bg-amber-500/5 text-amber-400 hover:text-amber-300 hover:border-amber-500/50 hover:bg-amber-500/10 transition-all duration-[var(--transition-base)] group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50"
            >
                <Lock className="w-5 h-5 text-amber-500 group-hover:scale-110 transition-transform" />
                <span className="font-semibold text-sm">Agregar Tesis de Inversión (Límite Free: 3/3 Activos)</span>
            </button>
        )
    }

    if (!isOpen) {
        return (
            <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="w-full flex items-center justify-center gap-2 p-[var(--card-padding)] border border-[var(--border-subtle)] border-dashed rounded-xl text-[var(--text-tertiary)] hover:text-emerald-400 hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-all duration-[var(--transition-base)] group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
            >
                <BrainCircuit className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="font-medium text-sm">Agregar Tesis de Inversión (AI Auditor)</span>
            </button>
        )
    }

    return (
        <div className="space-y-[var(--space-4)] p-[var(--card-padding)] bg-[var(--widget-bg)] border border-[var(--widget-border)] rounded-[var(--widget-radius)] animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-emerald-400 flex items-center gap-2">
                    <BrainCircuit className="w-4 h-4" />
                    Tesis de Inversión
                </h3>
                <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="text-xs text-zinc-400 hover:text-white"
                >
                    Cancelar
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* STRATEGY */}
                <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest text-[var(--text-tertiary)] font-bold">Estrategia</label>
                    <select
                        value={value.strategy || ''}
                        onChange={(e) => updateField('strategy', e.target.value)}
                        className="w-full bg-[var(--btn-bg-disabled)] border border-[var(--btn-border-default)] rounded-lg p-2 text-sm text-white focus:ring-1 focus:ring-green-500 outline-none"
                    >
                        <option value="" disabled className="bg-zinc-950 text-white">Seleccionar...</option>
                        {Object.entries(STRATEGY_LABELS).map(([key, label]) => (
                            <option key={key} value={key} className="bg-zinc-950 text-white">{label}</option>
                        ))}
                    </select>
                </div>

                {/* HORIZON */}
                <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest text-[var(--text-tertiary)] font-bold">Horizonte</label>
                    <select
                        value={value.horizon || ''}
                        onChange={(e) => updateField('horizon', e.target.value)}
                        className="w-full bg-[var(--btn-bg-disabled)] border border-[var(--btn-border-default)] rounded-lg p-2 text-sm text-white focus:ring-1 focus:ring-green-500 outline-none"
                    >
                        <option value="" disabled className="bg-zinc-950 text-white">Seleccionar...</option>
                        {Object.entries(HORIZON_LABELS).map(([key, label]) => (
                            <option key={key} value={key} className="bg-zinc-950 text-white">{label}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* CONVICTION SLIDER */}
            <div className="space-y-2">
                <div className="flex justify-between items-center">
                    <label className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold">Convicción (1-10)</label>
                    <span className="text-xs font-bold text-emerald-400">{value.conviction || 5}/10</span>
                </div>
                <input
                    type="range"
                    min="1"
                    max="10"
                    step="1"
                    value={value.conviction || 5}
                    onChange={(e) => updateField('conviction', parseInt(e.target.value))}
                    className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-green-500"
                />
            </div>

            {/* TARGETS */}
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest text-[var(--text-tertiary)] font-bold flex items-center gap-1">
                        <Target className="w-3 h-3" /> Target Price
                    </label>
                    <input
                        type="number"
                        placeholder="0.00"
                        value={value.price_target || ''}
                        onChange={(e) => updateField('price_target', parseFloat(e.target.value))}
                        className="w-full bg-[var(--btn-bg-disabled)] border border-[var(--btn-border-default)] rounded-lg p-2 text-sm text-white placeholder-[var(--text-muted)] outline-none focus:border-green-500/50"
                    />
                </div>
                <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest text-[var(--text-tertiary)] font-bold flex items-center gap-1">
                        <ShieldAlert className="w-3 h-3" /> Stop Loss
                    </label>
                    <input
                        type="number"
                        placeholder="0.00"
                        value={value.stop_loss || ''}
                        onChange={(e) => updateField('stop_loss', parseFloat(e.target.value))}
                        className="w-full bg-[var(--btn-bg-disabled)] border border-[var(--btn-border-default)] rounded-lg p-2 text-sm text-white placeholder-[var(--text-muted)] outline-none focus:border-red-500/50"
                    />
                </div>
            </div>

            {/* NOTES */}
            <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-widest text-[var(--text-tertiary)] font-bold flex items-center gap-1">
                    <BookOpen className="w-3 h-3" /> Racional (Notas)
                </label>
                <textarea
                    rows={3}
                    placeholder="¿Por qué compras esto? ¿Qué esperas que pase?"
                    value={value.thesis_notes || ''}
                    onChange={(e) => updateField('thesis_notes', e.target.value)}
                    className="w-full bg-[var(--btn-bg-disabled)] border border-[var(--btn-border-default)] rounded-lg p-2 text-sm text-white placeholder-[var(--text-muted)] outline-none focus:border-green-500/50 resize-none"
                />
            </div>
        </div>
    )
}
