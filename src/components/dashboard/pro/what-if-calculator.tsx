'use client'

import { useState, useMemo, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Calculator, TrendingUp, TrendingDown, Plus, X, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useRates, useSettings } from '@/context/price-context'
import { SerializedAssetPosition } from '@/lib/finance'
import Decimal from 'decimal.js'

interface WhatIfScenario {
    id: string
    symbol: string
    hypotheticalPrice: number
    changePercent: number
}

interface WhatIfCalculatorProps {
    positions: SerializedAssetPosition[]
    /** Current net worth in USD (from live metrics) */
    currentNetWorth: number
    className?: string
}

const FX_LABELS: Record<string, string> = {
    blue: 'Blue',
    mep: 'MEP',
    ccl: 'CCL',
    oficial: 'Oficial',
    cripto: 'Cripto',
}

function formatUSD(val: number): string {
    const sign = val >= 0 ? '+' : ''
    return `${sign}$${Math.abs(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

/**
 * WhatIfCalculator — PRO-exclusive widget
 *
 * Lets the user pick any portfolio position and simulate a hypothetical price
 * (absolute or % change). Shows the projected impact on total net worth in
 * USD and ARS across all FX rates.
 *
 * Persists scenarios only in component state (not DB) for zero-latency UX.
 * DB persistence via price_scenarios table can be wired to /api/price-scenarios.
 */
export function WhatIfCalculator({ positions, currentNetWorth, className }: WhatIfCalculatorProps) {
    const [scenarios, setScenarios] = useState<WhatIfScenario[]>([])
    const [selectedSymbol, setSelectedSymbol] = useState<string>('')
    const [inputMode, setInputMode] = useState<'price' | 'percent'>('percent')
    const [inputValue, setInputValue] = useState<string>('')
    const { dolarRates } = useRates()
    const { preferredFx } = useSettings()

    // Only non-FIAT, non-CASH positions
    const eligiblePositions = useMemo(() =>
        positions.filter(p =>
            p.quantity > 0 &&
            p.symbol !== 'CASH' &&
            p.symbol !== '_HIST_PROFIT_' &&
            p.type !== 'FIAT'
        ),
        [positions]
    )

    const getRate = useCallback((fx: string): number => {
        const map: Record<string, number> = {
            blue: dolarRates?.blue?.venta || 1250,
            mep: dolarRates?.bolsa?.venta || dolarRates?.contadoconliqui?.venta || 1250,
            ccl: dolarRates?.contadoconliqui?.venta || dolarRates?.bolsa?.venta || 1250,
            oficial: dolarRates?.oficial?.venta || 1000,
            cripto: dolarRates?.cripto?.venta || 1300,
        }
        return map[fx] ?? map.mep
    }, [dolarRates])

    const addScenario = useCallback(() => {
        const pos = eligiblePositions.find(p => p.symbol === selectedSymbol)
        if (!pos || !inputValue) return

        const numVal = parseFloat(inputValue)
        if (isNaN(numVal)) return

        let hypotheticalPrice: number
        let changePercent: number

        if (inputMode === 'percent') {
            changePercent = numVal
            hypotheticalPrice = new Decimal(pos.averageCost)
                .times(new Decimal(1).plus(new Decimal(numVal).div(100)))
                .toNumber()
        } else {
            hypotheticalPrice = Math.max(0, numVal)
            changePercent = pos.averageCost > 0
                ? new Decimal(numVal).minus(pos.averageCost).div(pos.averageCost).times(100).toNumber()
                : 0
        }

        // Replace if same symbol already exists
        setScenarios(prev => {
            const filtered = prev.filter(s => s.symbol !== selectedSymbol)
            return [...filtered, {
                id: `${selectedSymbol}-${Date.now()}`,
                symbol: selectedSymbol,
                hypotheticalPrice,
                changePercent,
            }]
        })
        setInputValue('')
    }, [selectedSymbol, inputValue, inputMode, eligiblePositions])

    const removeScenario = (id: string) => {
        setScenarios(prev => prev.filter(s => s.id !== id))
    }

    // Compute hypothetical net worth delta
    const impact = useMemo(() => {
        if (scenarios.length === 0) return null

        let deltUSD = new Decimal(0)

        for (const scenario of scenarios) {
            const pos = eligiblePositions.find(p => p.symbol === scenario.symbol)
            if (!pos) continue

            // Delta = qty × (hypotheticalPrice - currentPrice)
            const currentPrice = new Decimal(pos.averageCost) // fallback if no live price
            const hypPrice = new Decimal(scenario.hypotheticalPrice)
            const qty = new Decimal(pos.quantity)
            deltUSD = deltUSD.plus(qty.times(hypPrice.minus(currentPrice)))
        }

        const preferredRate = getRate(preferredFx)
        const deltaARS = deltUSD.times(preferredRate)
        const projectedNW = new Decimal(currentNetWorth).plus(deltUSD)

        return {
            deltaUSD: deltUSD.toNumber(),
            deltaARS: deltaARS.toNumber(),
            projectedNW: projectedNW.toNumber(),
            pct: currentNetWorth > 0
                ? deltUSD.div(currentNetWorth).times(100).toNumber()
                : 0,
        }
    }, [scenarios, eligiblePositions, currentNetWorth, preferredFx, getRate])

    return (
        <div className={cn('rounded-2xl border border-zinc-800/80 bg-zinc-900/20 overflow-hidden', className)}>
            {/* Header */}
            <div className="flex items-center gap-3 p-5 border-b border-zinc-800/60">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                    <Calculator className="w-4 h-4" />
                </div>
                <div>
                    <h3 className="text-sm font-black text-white">Calculadora What-If</h3>
                    <p className="text-micro text-zinc-500">Simulación rápida de escenarios de precio</p>
                </div>
            </div>

            <div className="p-5 space-y-5">
                {/* Input section */}
                <div className="space-y-3">
                    {/* Symbol picker */}
                    <div className="relative">
                        <select
                            value={selectedSymbol}
                            onChange={e => setSelectedSymbol(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white appearance-none outline-none focus:border-emerald-500/60 transition-colors pr-8"
                        >
                            <option value="">Seleccionar activo…</option>
                            {eligiblePositions.map(p => (
                                <option key={p.symbol} value={p.symbol}>
                                    {p.symbol} — Costo prom. ${p.averageCost.toFixed(2)}
                                </option>
                            ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none" />
                    </div>

                    {/* Mode + Value row */}
                    <div className="flex gap-2">
                        {/* Mode toggle */}
                        <div className="flex rounded-lg p-0.5 bg-zinc-900 border border-zinc-800 flex-shrink-0">
                            <button
                                type="button"
                                onClick={() => setInputMode('percent')}
                                className={cn(
                                    'px-2.5 py-1.5 rounded-md text-xs font-bold transition',
                                    inputMode === 'percent' ? 'bg-emerald-500 text-zinc-950' : 'text-zinc-500 hover:text-zinc-300'
                                )}
                            >
                                %
                            </button>
                            <button
                                type="button"
                                onClick={() => setInputMode('price')}
                                className={cn(
                                    'px-2.5 py-1.5 rounded-md text-xs font-bold transition',
                                    inputMode === 'price' ? 'bg-emerald-500 text-zinc-950' : 'text-zinc-500 hover:text-zinc-300'
                                )}
                            >
                                $
                            </button>
                        </div>

                        <input
                            type="number"
                            placeholder={inputMode === 'percent' ? '+/- % cambio' : 'Precio hipotético'}
                            value={inputValue}
                            onChange={e => setInputValue(e.target.value)}
                            className="flex-1 bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-emerald-500/60 transition-colors font-mono"
                            step="any"
                        />

                        <button aria-label="Agregar escenario"
                            type="button"
                            onClick={addScenario}
                            disabled={!selectedSymbol || !inputValue}
                            className="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-zinc-950 transition-colors"
                        >
                            <Plus className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Active scenarios */}
                <AnimatePresence mode="popLayout">
                    {scenarios.map(s => {
                        const isPositive = s.changePercent >= 0
                        return (
                            <motion.div
                                key={s.id}
                                layout
                                initial={{ opacity: 0, x: -8 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 8 }}
                                className="flex items-center justify-between p-3 rounded-xl bg-zinc-900/50 border border-zinc-800"
                            >
                                <div className="flex items-center gap-3">
                                    <span className="text-xs font-black text-white font-mono">{s.symbol}</span>
                                    <div className={cn(
                                        'flex items-center gap-1 px-2 py-0.5 rounded-full text-micro font-bold',
                                        isPositive ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'
                                    )}>
                                        {isPositive ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
                                        {isPositive ? '+' : ''}{s.changePercent.toFixed(2)}%
                                    </div>
                                    <span className="text-micro text-zinc-500 font-mono">${s.hypotheticalPrice.toFixed(2)}</span>
                                </div>
                                <button aria-label="Quitar escenario"
                                    type="button"
                                    onClick={() => removeScenario(s.id)}
                                    className="touch-target p-1 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            </motion.div>
                        )
                    })}
                </AnimatePresence>

                {/* Impact summary */}
                <AnimatePresence>
                    {impact && (
                        <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className={cn(
                                'p-4 rounded-xl border',
                                impact.deltaUSD >= 0
                                    ? 'bg-emerald-950/20 border-emerald-500/25'
                                    : 'bg-red-950/20 border-red-500/25'
                            )}
                        >
                            <p className="text-micro uppercase tracking-widest font-bold text-zinc-500 mb-3">Impacto Proyectado</p>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-micro text-zinc-500 mb-0.5">Delta USD</p>
                                    <p className={cn(
                                        'text-base font-black font-mono tabular-nums',
                                        impact.deltaUSD >= 0 ? 'text-emerald-400' : 'text-red-400'
                                    )}>
                                        {formatUSD(impact.deltaUSD)}
                                    </p>
                                    <p className={cn('text-xs font-mono', impact.pct >= 0 ? 'text-emerald-400' : 'text-red-400')}>
                                        {impact.pct >= 0 ? '+' : ''}{impact.pct.toFixed(2)}% del portafolio
                                    </p>
                                </div>
                                <div>
                                    <p className="text-micro text-zinc-500 mb-0.5">Delta ARS ({FX_LABELS[preferredFx] ?? 'MEP'})</p>
                                    <p className={cn(
                                        'text-base font-black font-mono tabular-nums',
                                        impact.deltaARS >= 0 ? 'text-emerald-400' : 'text-red-400'
                                    )}>
                                        {impact.deltaARS >= 0 ? '+' : ''}
                                        {Math.abs(impact.deltaARS).toLocaleString('es-AR', {
                                            minimumFractionDigits: 0,
                                            maximumFractionDigits: 0
                                        })} ARS
                                    </p>
                                    <p className="text-xs text-zinc-500 font-mono">
                                        NW total: ${impact.projectedNW.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {eligiblePositions.length === 0 && (
                    <p className="text-center text-xs text-zinc-500 py-4">
                        Registrá posiciones en tu portafolio para usar la calculadora.
                    </p>
                )}
            </div>
        </div>
    )
}
