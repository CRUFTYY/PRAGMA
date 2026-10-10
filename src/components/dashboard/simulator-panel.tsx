'use client'

import { useSimulation } from '@/context/simulation-context'
import { Rocket, RotateCcw, TrendingUp, DollarSign, X, GripHorizontal } from 'lucide-react'
import { useState, useMemo, useEffect } from 'react'
import { SerializedAssetPosition, formatCurrency } from '@/lib/finance'
import { usePrices } from '@/context/price-context'
import { AssetLogo } from '@/components/ui/asset-logo'
import Decimal from 'decimal.js'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'

interface SimulatorPanelProps {
    initialPositions: SerializedAssetPosition[]
}

export function SimulatorPanel({ initialPositions }: SimulatorPanelProps) {
    const { active, toggleSimulation, adjustments, setAdjustment, resetSimulation } = useSimulation()
    const { prices, dolarRates } = usePrices()
    const [isOpen, setIsOpen] = useState(false)

    // Calculate Top 3 Assets by Current Value
    const topAssets = useMemo(() => {
        if (!initialPositions) return []

        return initialPositions
            .filter(pos => pos.type !== 'FIAT')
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

    // Auto-open if active becomes true externally (though main trigger is button)
    useEffect(() => {
        if (active) setIsOpen(true)
    }, [active])

    // --- TARGET PRICE LOGIC ---
    // Base price priority: MEP (Bolsa) -> Cripto -> Blue -> stored USD -> 1300 fallback
    const basePrice = useMemo(() => {
        return dolarRates?.bolsa?.venta || dolarRates?.cripto?.venta || dolarRates?.blue?.venta || prices['USD'] || 1300
    }, [dolarRates, prices])

    const [inputValue, setInputValue] = useState('')
    const [isEditing, setIsEditing] = useState(false)

    // Sync input with slider (External Updates) only when NOT editing
    useEffect(() => {
        if (!isEditing) {
            const currentPrice = adjustments['USD_RATE'] > 0 ? adjustments['USD_RATE'] : Math.round(basePrice)
            setInputValue(currentPrice.toString())
        }
    }, [adjustments['USD_RATE'], basePrice, isEditing])

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newVal = e.target.value
        setInputValue(newVal)

        const targetPrice = parseFloat(newVal)
        if (!isNaN(targetPrice) && targetPrice > 0) {
            setAdjustment('USD_RATE', targetPrice)
        } else if (newVal === '') {
            setAdjustment('USD_RATE', 0)
        }
    }

    return (
        <>
            {/* Reserva espacio al final de la página para que el botón flotante no tape el último contenido */}
            <div aria-hidden="true" className="h-16" />
            <AnimatePresence>
                <motion.button
                    initial={{ scale: 0, opacity: 0 }}
                    animate={(!active && !isOpen) ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0, pointerEvents: 'none' }}
                    exit={{ scale: 0, opacity: 0 }}
                    whileHover={(!active && !isOpen) ? { scale: 1.1 } : {}}
                    whileTap={(!active && !isOpen) ? { scale: 0.9 } : {}}
                    onClick={() => { if (!active && !isOpen) { toggleSimulation(); setIsOpen(true) } }}
                    disabled={active || isOpen}
                    className={`fixed bottom-safe right-6 p-0 w-14 h-14 rounded-full z-40 flex items-center justify-center border border-white/20 transition ${
                        (!active && !isOpen)
                            ? 'bg-sim-600 hover:bg-sim-500 text-white shadow-[var(--shadow-lg)] cursor-pointer'
                            : 'bg-zinc-800 text-zinc-500 cursor-not-allowed opacity-40'
                    }`}
                    id="tour-simulator-trigger"
                    title="Simular Escenarios"
                >
                    <Rocket className="w-6 h-6" />
                </motion.button>
            </AnimatePresence>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        id="tour-sim-panel"
                        initial={{ y: 40, opacity: 0, scale: 0.95 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        exit={{ y: 40, opacity: 0, scale: 0.95 }}
                        transition={{ type: "spring", stiffness: 400, damping: 15 }}
                        className="fixed bottom-safe left-4 right-4 sm:left-auto sm:right-6 sm:w-[340px] bg-zinc-950 border border-white/10 rounded-3xl shadow-2xl z-50 overflow-hidden flex flex-col"
                    >
                        {/* Header */}
                        <div className="bg-white/5 p-4 border-b border-white/5 flex justify-between items-center">
                            <div className="flex items-center gap-2.5">
                                <div className="p-1.5 bg-sim-500/20 rounded-lg text-sim-400">
                                    <Rocket className="w-4 h-4" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-white leading-none">Simulador</h3>
                                    <p className="text-micro text-zinc-400 font-mono mt-0.5">ESCENARIOS "WHAT IF"</p>
                                </div>
                            </div>
                            <div className="flex gap-1">
                                <button
                                    onClick={resetSimulation}
                                    className="touch-target p-1.5 hover:bg-white/10 rounded-full text-zinc-400 hover:text-white transition-colors"
                                    title="Resetear Valores"
                                >
                                    <RotateCcw className="w-3.5 h-3.5" />
                                </button>
                                <button
                                    onClick={handleClose}
                                    className="touch-target p-1.5 hover:bg-red-500/20 rounded-full text-zinc-400 hover:text-red-400 transition-colors"
                                    title="Cerrar y Resetear"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>

                        {/* Controls */}
                        <div className="p-5 space-y-6 max-h-[60vh] overflow-y-auto scrollbar-thin scrollbar-thumb-white/10">

                            {/* Macro Scenarios */}
                            <div className="space-y-4">
                                <p className="text-micro font-bold text-zinc-500 uppercase tracking-wider mb-2">Variables Macro</p>

                                <div className="space-y-1">
                                    <div className="flex justify-between items-center mb-1">
                                        <div className="flex flex-col">
                                            <div className="flex items-center gap-2 text-xs font-medium text-zinc-300">
                                                <div className="p-1 rounded bg-white/5"><DollarSign className="w-3.5 h-3.5 text-emerald-400" /></div>
                                                Dólar (FX)
                                            </div>
                                            {adjustments['USD_RATE'] > 0 && <span className="text-micro text-emerald-500/70 ml-8 mt-0.5">Valor forzado manualmente</span>}
                                        </div>
                                        <div className="relative group">
                                            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-micro text-zinc-500">$</span>
                                            <input
                                                type="number"
                                                step="any"
                                                value={inputValue}
                                                onFocus={() => setIsEditing(true)}
                                                onBlur={() => setIsEditing(false)}
                                                onChange={handleInputChange}
                                                aria-label="Tipo de cambio del dólar simulado"
                                                className="w-20 bg-zinc-900 border border-white/10 rounded-lg text-right text-xs font-mono font-bold text-emerald-400 py-1.5 pr-2 pl-4 focus:outline-none focus:border-emerald-500/50 focus:scale-[1.02] focus:ring-1 focus:ring-emerald-500/50 transition duration-300 ease-out"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <SimulationSlider
                                    icon={<TrendingUp className="w-3.5 h-3.5 text-red-400" />}
                                    label="Inflación (IPC)"
                                    value={adjustments['INFLATION'] || 0}
                                    onChange={(v) => setAdjustment('INFLATION', v)}
                                    colorClass="red"
                                />
                            </div>

                            {/* Micro Scenarios */}
                            <div className="pt-2">
                                <p className="text-micro font-bold text-zinc-500 uppercase tracking-wider mb-3">Impacto en Top Activos</p>
                                <div className="space-y-3">
                                    {topAssets.map(asset => {
                                        const currentPrice = prices[asset.symbol] || asset.averageCost || 0
                                        const targetPrice = currentPrice * (1 + (adjustments[asset.symbol] || 0) / 100)
                                        
                                        return (
                                            <div key={asset.symbol} className="bg-white/5 rounded-xl p-3 border border-white/5 hover:border-white/10 transition-colors">
                                                <div className="flex items-center justify-between mb-3">
                                                    <div className="flex items-center gap-2">
                                                        <AssetLogo symbol={asset.symbol} type={asset.type as any} className="w-5 h-5 rounded-full" />
                                                        <span className="text-xs font-bold text-zinc-200">{asset.symbol}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-micro text-zinc-500 font-mono uppercase">Precio Obj.</span>
                                                        <div className="relative">
                                                            <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-micro text-zinc-500">$</span>
                                                            <input
                                                                type="number"
                                                                step="any"
                                                                value={targetPrice.toFixed(2)}
                                                                onChange={(e) => {
                                                                    const val = parseFloat(e.target.value)
                                                                    if (!isNaN(val) && currentPrice > 0) {
                                                                        const pct = ((val / currentPrice) - 1) * 100
                                                                        setAdjustment(asset.symbol, pct)
                                                                    }
                                                                }}
                                                                aria-label={`Precio objetivo de ${asset.symbol}`}
                                                                className="w-24 bg-black/40 border border-white/10 rounded-md text-right text-micro font-mono font-bold text-sim-400 py-0.5 pr-1.5 pl-4 focus:outline-none focus:border-sim-500/50 transition"
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                                <SimulationSlider
                                                    value={adjustments[asset.symbol] || 0}
                                                    onChange={(v) => setAdjustment(asset.symbol, v)}
                                                    colorClass="blue"
                                                    compact
                                                    ariaLabel={`Variación de precio de ${asset.symbol}`}
                                                />
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>

                        </div>

                        {/* Status Footer */}
                        <div className="bg-sim-500/5 p-2 text-micro text-center text-sim-400/60 font-mono uppercase tracking-widest border-t border-sim-500/10">
                            Modo Simulación Activo
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    )
}

interface SimulationSliderProps {
    icon?: React.ReactNode
    label?: string
    value: number
    onChange: (val: number) => void
    colorClass: 'blue' | 'emerald' | 'red' | 'orange'
    compact?: boolean
    hideHeader?: boolean
    /** Nombre accesible cuando el slider no muestra `label` (modo compact) */
    ariaLabel?: string
}

function SimulationSlider({ icon, label, value, onChange, colorClass, compact = false, hideHeader = false, ariaLabel }: SimulationSliderProps) {
    const [isEditing, setIsEditing] = useState(false)
    const [editValue, setEditValue] = useState('')

    const colors = {
        blue: 'accent-sim-500 text-sim-400 bg-sim-500',
        emerald: 'accent-emerald-500 text-emerald-400 bg-emerald-500',
        red: 'accent-red-500 text-red-400 bg-red-500',
        orange: 'accent-orange-500 text-orange-400 bg-orange-500',
    }

    // Extract base color for accent
    const accentColor = colors[colorClass].split(' ')[0]
    const textColor = colors[colorClass].split(' ')[1]

    return (
        <div className={cn("space-y-2", compact ? "space-y-1" : "")}>
            {(!compact && !hideHeader) && (
                <div className="flex justify-between items-center mb-1">
                    <div className="flex items-center gap-2 text-xs font-medium text-zinc-300">
                        {icon && <div className="p-1 rounded bg-white/5">{icon}</div>}
                        {label}
                    </div>
                    {isEditing ? (
                         <input
                             autoFocus
                             type="number"
                             step="any"
                             value={editValue}
                             onChange={(e) => setEditValue(e.target.value)}
                             onBlur={() => {
                                 setIsEditing(false)
                                 const parsed = parseFloat(editValue)
                                 if (!isNaN(parsed)) onChange(parsed)
                             }}
                             onKeyDown={(e) => {
                                 if (e.key === 'Enter') e.currentTarget.blur()
                             }}
                             className={cn("w-14 bg-black/50 border border-white/20 rounded text-right text-xs font-mono font-bold px-1.5 py-0.5 outline-none focus:border-white/50", textColor)}
                         />
                    ) : (
                        <div 
                            title="Haz clic para escribir un número manual"
                            onClick={() => { setIsEditing(true); setEditValue(value.toString()) }}
                            className={cn("font-mono text-xs font-bold bg-white/5 px-1.5 py-0.5 rounded cursor-pointer hover:bg-white/10 transition-colors", value !== 0 ? textColor : "text-zinc-500")}
                        >
                            {value > 0 ? '+' : ''}{value.toFixed(1)}%
                        </div>
                    )}
                </div>
            )}

            <div className="relative h-6 flex items-center group">
                {/* Track Background */}
                <div className="absolute w-full h-1 bg-white/10 rounded-full overflow-hidden">
                    <div className="absolute left-1/2 top-0 bottom-0 w-[1px] bg-white/20 -translate-x-1/2" />
                </div>

                {/* Active Track (Fill from center) */}
                <div
                    className={cn("absolute h-1 rounded-full opacity-60", textColor.replace('text-', 'bg-'))}
                    style={{
                        left: value < 0 ? `${50 + (value / 2)}%` : '50%',
                        width: `${Math.abs(value) / 2}%`
                    }}
                />

                 <input
                    type="range"
                    min="-100" max="100" step="0.1"
                    aria-label={ariaLabel ?? label}
                    aria-valuetext={`${(value || 0).toFixed(1)}%`}
                    value={value || 0}
                    onChange={(e) => onChange(parseFloat(e.target.value))}
                    className={cn(
                        "w-full h-6 appearance-none bg-transparent cursor-pointer z-10 relative focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50",
                        "[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:hover:scale-125",
                        "[&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:h-3 [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:shadow-lg [&::-moz-range-thumb]:transition-transform [&::-moz-range-thumb]:hover:scale-125"
                    )}
                />

                {compact && (
                    <div className={cn("absolute right-0 z-20", isEditing ? "w-12 -top-1" : "top-1/2 -translate-y-1/2")}>
                        {isEditing ? (
                             <input
                                autoFocus
                                type="number"
                                step="any"
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                onBlur={() => {
                                    setIsEditing(false)
                                    const parsed = parseFloat(editValue)
                                    if (!isNaN(parsed)) onChange(parsed)
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') e.currentTarget.blur()
                                }}
                                className={cn("w-full bg-black/80 border border-white/20 rounded text-right text-micro font-mono font-bold px-1 py-0.5 outline-none focus:border-white/50", textColor)}
                            />
                        ) : (
                            <div 
                                title="Editar"
                                onClick={() => { setIsEditing(true); setEditValue(value.toString()) }}
                                className={cn("font-mono text-micro font-bold cursor-pointer hover:underline bg-app px-1 rounded", value !== 0 ? textColor : "text-zinc-500")}
                            >
                                {value > 0 ? '+' : ''}{value.toFixed(1)}%
                            </div>
                        )}
                    </div>
                )}
            </div>
            {!compact && (
                <div className="flex justify-between text-micro text-zinc-500 font-mono uppercase px-1">
                    <span>-100%</span>
                    <span>0%</span>
                    <span>+100%</span>
                </div>
            )}
        </div>
    )
}
