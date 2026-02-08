
'use client'

import { useState } from 'react'
import { InvestmentThesis, STRATEGY_LABELS, HORIZON_LABELS, InvestmentStrategy, TimeHorizon } from '@/types/thesis'
import { BrainCircuit, Target, ShieldAlert, BookOpen } from 'lucide-react'

interface ThesisInputProps {
    value: Partial<InvestmentThesis>
    onChange: (thesis: Partial<InvestmentThesis>) => void
}

export function ThesisInput({ value, onChange }: ThesisInputProps) {
    const [isOpen, setIsOpen] = useState(false)

    const updateField = (field: keyof InvestmentThesis, val: any) => {
        onChange({ ...value, [field]: val })
    }

    if (!isOpen) {
        return (
            <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="w-full flex items-center justify-center gap-2 p-4 border border-zinc-800 border-dashed rounded-xl text-zinc-500 hover:text-green-500 hover:border-green-500/50 hover:bg-green-500/5 transition-all group"
            >
                <BrainCircuit className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="font-medium text-sm">Agregar Tesis de Inversión (AI Auditor)</span>
            </button>
        )
    }

    return (
        <div className="space-y-4 p-4 bg-zinc-900/50 border border-zinc-800 rounded-xl animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-green-400 flex items-center gap-2">
                    <BrainCircuit className="w-4 h-4" />
                    Tesis de Inversión
                </h3>
                <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="text-xs text-zinc-500 hover:text-white"
                >
                    Cancelar
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* STRATEGY */}
                <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">Estrategia</label>
                    <select
                        value={value.strategy || ''}
                        onChange={(e) => updateField('strategy', e.target.value)}
                        className="w-full bg-black border border-zinc-800 rounded-lg p-2 text-sm text-white focus:ring-1 focus:ring-green-500 outline-none"
                    >
                        <option value="" disabled>Seleccionar...</option>
                        {Object.entries(STRATEGY_LABELS).map(([key, label]) => (
                            <option key={key} value={key}>{label}</option>
                        ))}
                    </select>
                </div>

                {/* HORIZON */}
                <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">Horizonte</label>
                    <select
                        value={value.horizon || ''}
                        onChange={(e) => updateField('horizon', e.target.value)}
                        className="w-full bg-black border border-zinc-800 rounded-lg p-2 text-sm text-white focus:ring-1 focus:ring-green-500 outline-none"
                    >
                        <option value="" disabled>Seleccionar...</option>
                        {Object.entries(HORIZON_LABELS).map(([key, label]) => (
                            <option key={key} value={key}>{label}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* CONVICTION SLIDER */}
            <div className="space-y-2">
                <div className="flex justify-between items-center">
                    <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">Convicción (1-10)</label>
                    <span className="text-xs font-bold text-green-400">{value.conviction || 5}/10</span>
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
                    <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold flex items-center gap-1">
                        <Target className="w-3 h-3" /> Target Price
                    </label>
                    <input
                        type="number"
                        placeholder="0.00"
                        value={value.price_target || ''}
                        onChange={(e) => updateField('price_target', parseFloat(e.target.value))}
                        className="w-full bg-black border border-zinc-800 rounded-lg p-2 text-sm text-white placeholder:text-zinc-700 outline-none focus:border-green-500/50"
                    />
                </div>
                <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold flex items-center gap-1">
                        <ShieldAlert className="w-3 h-3" /> Stop Loss
                    </label>
                    <input
                        type="number"
                        placeholder="0.00"
                        value={value.stop_loss || ''}
                        onChange={(e) => updateField('stop_loss', parseFloat(e.target.value))}
                        className="w-full bg-black border border-zinc-800 rounded-lg p-2 text-sm text-white placeholder:text-zinc-700 outline-none focus:border-red-500/50"
                    />
                </div>
            </div>

            {/* NOTES */}
            <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold flex items-center gap-1">
                    <BookOpen className="w-3 h-3" /> Racional (Notas)
                </label>
                <textarea
                    rows={3}
                    placeholder="¿Por qué compras esto? ¿Qué esperas que pase?"
                    value={value.thesis_notes || ''}
                    onChange={(e) => updateField('thesis_notes', e.target.value)}
                    className="w-full bg-black border border-zinc-800 rounded-lg p-2 text-sm text-white placeholder:text-zinc-700 outline-none focus:border-green-500/50 resize-none"
                />
            </div>
        </div>
    )
}
