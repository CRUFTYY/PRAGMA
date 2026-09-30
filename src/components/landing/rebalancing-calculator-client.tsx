'use client'

import { useState, useId } from 'react'
import { Info } from 'lucide-react'

function InputField({
    id,
    label,
    hint,
    value,
    min,
    step,
    onChange,
}: {
    id: string
    label: string
    hint: string
    value: number | ''
    min: number
    step: string
    onChange: (v: number | '') => void
}) {
    return (
        <div className="space-y-1.5">
            <label htmlFor={id} className="text-sm font-medium text-zinc-300 block">{label}</label>
            <input
                id={id}
                type="number"
                min={min}
                step={step}
                value={value}
                onChange={(e) => {
                    const raw = e.target.value
                    onChange(raw === '' ? '' : parseFloat(raw))
                }}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            <p className="text-xs text-zinc-400">{hint}</p>
        </div>
    )
}

function StatCard({ label, value, color = 'text-white', sub }: { label: string; value: string; color?: string; sub?: string }) {
    return (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 text-center">
            <p className="text-xs text-zinc-400 uppercase tracking-widest mb-2 font-medium">{label}</p>
            <p className={`text-3xl font-black font-mono ${color}`}>{value}</p>
            {sub && <p className="text-xs text-zinc-400 mt-2">{sub}</p>}
        </div>
    )
}

// Row for portfolio allocations
interface Asset {
    name: string
    currentValue: number | ''
    targetPct: number | ''
}

const defaultAssets: Asset[] = [
    { name: 'Criptomonedas', currentValue: 5000, targetPct: 30 },
    { name: 'CEDEARs / Acciones', currentValue: 8000, targetPct: 45 },
    { name: 'Bonos / Renta Fija', currentValue: 3000, targetPct: 15 },
    { name: 'Efectivo / USD', currentValue: 4000, targetPct: 10 },
]

export function RebalancingCalculatorClient() {
    const uid = useId()
    const [assets, setAssets] = useState<Asset[]>(defaultAssets)

    const updateAsset = (index: number, field: keyof Asset, value: string | number | '') => {
        setAssets(prev => {
            const next = [...prev]
            next[index] = { ...next[index], [field]: value }
            return next
        })
    }

    const totalCurrent = assets.reduce((sum, a) => sum + (typeof a.currentValue === 'number' ? a.currentValue : 0), 0)
    const totalTargetPct = assets.reduce((sum, a) => sum + (typeof a.targetPct === 'number' ? a.targetPct : 0), 0)
    const isPctValid = Math.abs(totalTargetPct - 100) < 0.1
    const isDataValid = totalCurrent > 0 && isPctValid && assets.every(a => a.currentValue !== '' && a.targetPct !== '')

    const results = assets.map(a => {
        const current = typeof a.currentValue === 'number' ? a.currentValue : 0
        const targetPct = typeof a.targetPct === 'number' ? a.targetPct : 0
        const targetValue = (targetPct / 100) * totalCurrent
        const delta = targetValue - current
        const currentPct = totalCurrent > 0 ? (current / totalCurrent) * 100 : 0
        return { name: a.name, current, currentPct, targetPct, targetValue, delta }
    })

    const formatUsd = (v: number) =>
        (v >= 0 ? '+' : '') + v.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 })

    return (
        <div className="space-y-8 mt-12">
            {/* Inputs table */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 md:p-8">
                <h2 className="text-xl font-bold text-white mb-2">Tu Portafolio Actual</h2>
                <p className="text-zinc-400 text-sm mb-6">Ingresá el valor actual de cada clase de activo y tu allocación objetivo (%). Los porcentajes deben sumar 100.</p>
                <div className="space-y-4">
                    {assets.map((asset, i) => (
                        <div key={i} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                            <div className="space-y-1.5">
                                <label htmlFor={`${uid}-name-${i}`} className="text-xs text-zinc-400 uppercase tracking-wider">Activo</label>
                                <input
                                    id={`${uid}-name-${i}`}
                                    type="text"
                                    value={asset.name}
                                    maxLength={40}
                                    onChange={e => updateAsset(i, 'name', e.target.value)}
                                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/40 transition-all"
                                />
                            </div>
                            <InputField
                                id={`${uid}-val-${i}`}
                                label="Valor Actual (USD)"
                                hint=""
                                value={asset.currentValue}
                                min={0}
                                step="1"
                                onChange={v => updateAsset(i, 'currentValue', v)}
                            />
                            <InputField
                                id={`${uid}-pct-${i}`}
                                label="Allocación Objetivo (%)"
                                hint=""
                                value={asset.targetPct}
                                min={0}
                                step="0.1"
                                onChange={v => updateAsset(i, 'targetPct', v)}
                            />
                        </div>
                    ))}
                </div>

                {/* Totals row */}
                <div className="mt-6 pt-4 border-t border-zinc-800 flex items-center justify-between text-sm">
                    <span className="text-zinc-400 font-medium">Total portafolio</span>
                    <div className="flex items-center gap-6">
                        <span className="text-white font-bold font-mono">
                            {totalCurrent.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 })}
                        </span>
                        <span className={`font-mono font-bold ${isPctValid ? 'text-emerald-400' : 'text-red-400'}`}>
                            {totalTargetPct.toFixed(1)}%
                        </span>
                    </div>
                </div>
                {!isPctValid && (
                    <p className="text-red-400 text-xs mt-3">Los porcentajes suman {totalTargetPct.toFixed(1)}%. Deben sumar exactamente 100%.</p>
                )}
            </div>

            {/* Summary stats */}
            {isDataValid && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <StatCard label="Activos" value={`${assets.length}`} color="text-violet-400" />
                    <StatCard label="Patrimonio Total" value={totalCurrent.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 })} color="text-white" />
                    <StatCard
                        label="A Comprar"
                        value={results.filter(r => r.delta > 1).length.toString()}
                        color="text-emerald-400"
                        sub="posiciones a incrementar"
                    />
                    <StatCard
                        label="A Vender"
                        value={results.filter(r => r.delta < -1).length.toString()}
                        color="text-red-400"
                        sub="posiciones a reducir"
                    />
                </div>
            )}

            {/* Rebalancing table */}
            {isDataValid && (
                <div className="bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden">
                    <div className="px-6 py-4 border-b border-zinc-800">
                        <h3 className="text-lg font-bold text-white">Acciones de Rebalanceo</h3>
                        <p className="text-zinc-400 text-xs mt-1">Basado en el valor total actual del portafolio</p>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-zinc-900/60">
                                    <th className="px-6 py-3 text-left text-xs text-zinc-400 uppercase tracking-wider">Activo</th>
                                    <th className="px-4 py-3 text-right text-xs text-zinc-400 uppercase tracking-wider">Actual</th>
                                    <th className="px-4 py-3 text-right text-xs text-zinc-400 uppercase tracking-wider">Actual %</th>
                                    <th className="px-4 py-3 text-right text-xs text-zinc-400 uppercase tracking-wider">Objetivo %</th>
                                    <th className="px-4 py-3 text-right text-xs text-zinc-400 uppercase tracking-wider">Acción</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-800/50">
                                {results.map((r, i) => (
                                    <tr key={i} className="hover:bg-zinc-900/30 transition-colors">
                                        <td className="px-6 py-4 text-white font-medium">{r.name}</td>
                                        <td className="px-4 py-4 text-right text-zinc-400 font-mono">
                                            {r.current.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 })}
                                        </td>
                                        <td className="px-4 py-4 text-right text-zinc-400 font-mono">{r.currentPct.toFixed(1)}%</td>
                                        <td className="px-4 py-4 text-right text-zinc-300 font-mono">{r.targetPct.toFixed(1)}%</td>
                                        <td className={`px-4 py-4 text-right font-bold font-mono ${Math.abs(r.delta) < 1 ? 'text-zinc-400' : r.delta > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                            {Math.abs(r.delta) < 1 ? '✓ OK' : formatUsd(r.delta)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            <div className="flex items-start gap-3 bg-zinc-900/40 border border-zinc-800 rounded-xl p-4">
                <Info className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                <p className="text-xs text-zinc-400 leading-relaxed">
                    <strong className="text-zinc-400">Nota:</strong> Esta calculadora asume rebalanceo proporcional (no agrega capital nuevo). Los montos son en USD. Para rebalanceo en ARS o con múltiples tipos de cambio, usá el módulo de Análisis de PRAGMA.investments. No constituye asesoramiento financiero.
                </p>
            </div>
        </div>
    )
}
