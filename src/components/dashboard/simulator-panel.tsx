'use client'

import { useSimulation } from '@/context/simulation-context'
import { Rocket, RotateCcw, TrendingUp, DollarSign, X } from 'lucide-react'
import { useState, useMemo } from 'react'
import { SerializedAssetPosition, formatCurrency } from '@/lib/finance'
import { usePrices } from '@/context/price-context'
import { AssetLogo } from '@/components/ui/asset-logo'
import Decimal from 'decimal.js'

interface SimulatorPanelProps {
    initialPositions: SerializedAssetPosition[]
}

export function SimulatorPanel({ initialPositions }: SimulatorPanelProps) {
    const { active, toggleSimulation, adjustments, setAdjustment, resetSimulation } = useSimulation()
    const { prices } = usePrices()
    const [isOpen, setIsOpen] = useState(false)

    // Calculate Top 3 Assets by Current Value
    const topAssets = useMemo(() => {
        if (!initialPositions) return []

        return initialPositions
            .map(pos => {
                const price = prices[pos.symbol] || pos.averageCost || 0
                const value = new Decimal(pos.quantity).times(price).toNumber()
                return { ...pos, currentValue: value }
            })
            .sort((a, b) => b.currentValue - a.currentValue)
            .slice(0, 3)
    }, [initialPositions, prices])


    const handleClose = () => {
        setIsOpen(false)
        resetSimulation() // User requested reset on hide
    }

    if (!active && !isOpen) {
        return (
            <button
                onClick={() => { toggleSimulation(); setIsOpen(true) }}
                className="fixed bottom-6 right-6 p-4 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-500 transition-all hover:scale-110 z-50 animate-bounce"
                title="Simular Escenarios"
            >
                <Rocket className="w-6 h-6" />
            </button>
        )
    }

    return (
        <div className="fixed bottom-6 right-6 w-80 bg-stone-900 border border-blue-500/30 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in slide-in-from-bottom-10 fade-in duration-300">
            {/* Header */}
            <div className="bg-blue-600/10 p-4 border-b border-blue-500/20 flex justify-between items-center">
                <div className="flex items-center gap-2 text-blue-400 font-bold">
                    <Rocket className="w-4 h-4" />
                    <span>Simulador "What If"</span>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={resetSimulation}
                        className="p-1.5 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-colors"
                        title="Resetear Valores"
                    >
                        <RotateCcw className="w-4 h-4" />
                    </button>
                    <button
                        onClick={handleClose}
                        className="p-1.5 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-colors"
                        title="Cerrar y Resetear"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Controls */}
            <div className="p-4 space-y-6">

                {/* Dólar Adjustment */}
                <div className="space-y-2">
                    <div className="flex justify-between text-xs uppercase font-bold text-zinc-400">
                        <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" /> Dólar (FX)</span>
                        <span className={`font-mono ${adjustments['USD_RATE'] === 0 ? 'text-zinc-500' : 'text-blue-400'}`}>
                            {adjustments['USD_RATE'] > 0 ? '+' : ''}{adjustments['USD_RATE']}%
                        </span>
                    </div>
                    <div className="relative h-2 w-full flex items-center">
                        <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-zinc-600 -translate-x-1/2 pointer-events-none h-full z-0"></div>
                        <input
                            type="range"
                            min="-100" max="100" step="1"
                            value={adjustments['USD_RATE'] || 0}
                            onChange={(e) => setAdjustment('USD_RATE', parseInt(e.target.value))}
                            className="w-full accent-blue-500 h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer relative z-10 bg-transparent"
                        />
                    </div>
                    <div className="flex justify-between text-[8px] text-zinc-700 font-mono uppercase">
                        <span>-100%</span>
                        <span>0%</span>
                        <span>+100%</span>
                    </div>
                </div>

                {/* Inflation Adjustment */}
                <div className="space-y-2">
                    <div className="flex justify-between text-xs uppercase font-bold text-zinc-400">
                        <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" /> Inflación (IPC)</span>
                        <span className={`font-mono ${adjustments['INFLATION'] === 0 ? 'text-zinc-500' : 'text-red-400'}`}>
                            {adjustments['INFLATION'] > 0 ? '+' : ''}{adjustments['INFLATION']}%
                        </span>
                    </div>
                    <div className="relative h-2 w-full flex items-center">
                        <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-zinc-600 -translate-x-1/2 pointer-events-none h-full z-0"></div>
                        <input
                            type="range"
                            min="-100" max="100" step="1"
                            value={adjustments['INFLATION'] || 0}
                            onChange={(e) => setAdjustment('INFLATION', parseInt(e.target.value))}
                            className="w-full accent-red-500 h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer relative z-10 bg-transparent"
                        />
                    </div>
                    <div className="flex justify-between text-[8px] text-zinc-700 font-mono uppercase">
                        <span>-100%</span>
                        <span>0%</span>
                        <span>+100%</span>
                    </div>
                </div>

                {/* Top Assets Adjustment */}
                <div className="space-y-4 pt-4 border-t border-white/5">
                    <div className="text-[10px] uppercase tracking-widest text-zinc-600 font-bold">Impacto en Top Activos</div>
                    {topAssets.map(asset => (
                        <div key={asset.symbol} className="space-y-2">
                            <div className="flex justify-between text-xs uppercase font-bold text-zinc-400">
                                <span className="flex items-center gap-2">
                                    <AssetLogo symbol={asset.symbol} type={asset.type as any} className="w-4 h-4 rounded" />
                                    {asset.symbol}
                                </span>
                                <span className={`font-mono ${adjustments[asset.symbol] === 0 || !adjustments[asset.symbol] ? 'text-zinc-500' : 'text-orange-400'}`}>
                                    {(adjustments[asset.symbol] || 0) > 0 ? '+' : ''}{adjustments[asset.symbol] || 0}%
                                </span>
                            </div>
                            <div className="relative h-2 w-full flex items-center">
                                <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-zinc-600 -translate-x-1/2 pointer-events-none h-full z-0"></div>
                                <input
                                    type="range"
                                    min="-100" max="100" step="1"
                                    value={adjustments[asset.symbol] || 0}
                                    onChange={(e) => setAdjustment(asset.symbol, parseInt(e.target.value))}
                                    className="w-full accent-orange-500 h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer relative z-10 bg-transparent"
                                />
                            </div>
                        </div>
                    ))}
                </div>

            </div>

            {/* Status Footer */}
            <div className="bg-black/40 p-3 text-[10px] text-center text-zinc-600 font-mono border-t border-white/5">
                MODO SIMULACIÓN ACTIVO
            </div>
        </div>
    )
}
