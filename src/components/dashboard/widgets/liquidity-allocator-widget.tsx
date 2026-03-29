'use client'

import { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { SmartSearch, MarketAsset } from '@/components/dashboard/smart-search'
import { Plus, X, DollarSign, Calculator, RefreshCw, AlertTriangle, ArrowRight } from 'lucide-react'
import { usePrices } from '@/context/price-context'
import { AssetLogo } from '@/components/ui/asset-logo'
import Decimal from 'decimal.js'

interface Allocation {
    id: string
    asset: MarketAsset
    percentage: number
}

interface LiquidityAllocatorWidgetProps {
    positions: any[]
}

export function LiquidityAllocatorWidget({ positions }: LiquidityAllocatorWidgetProps) {
    const { prices = {}, extendedPrices = {} } = usePrices()
    const [currency, setCurrency] = useState<'USD' | 'ARS'>('USD')

    // Find initial liquidity from portfolio
    const initialLiquidity = useMemo(() => {
        const liq = positions.find(p => p.symbol === 'Liquidez')
        return liq ? new Decimal(liq.quantity).toNumber() : 0
    }, [positions])

    const [baseCapital, setBaseCapital] = useState<number>(initialLiquidity > 0 ? initialLiquidity : 1000)
    const [allocations, setAllocations] = useState<Allocation[]>([])
    const [isExecuting, setIsExecuting] = useState(false) // placeholder for exec state

    const totalAllocated = allocations.reduce((acc, curr) => acc + curr.percentage, 0)
    const remaining = 100 - totalAllocated

    // Sync input capital
    const handleCapitalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = parseFloat(e.target.value)
        if (!isNaN(val) && val >= 0) {
            setBaseCapital(val)
        } else if (e.target.value === '') {
            setBaseCapital(0)
        }
    }

    const handleAddAsset = (asset: MarketAsset) => {
        if (allocations.find(a => a.asset.symbol === asset.symbol)) return

        const newPercentage = remaining > 0 ? remaining : 0
        setAllocations([...allocations, {
            id: crypto.randomUUID(),
            asset,
            percentage: newPercentage
        }])
    }

    const handleRemoveAsset = (id: string) => {
        setAllocations(allocations.filter(a => a.id !== id))
    }

    const handlePercentageChange = (id: string, newPercentage: number) => {
        setAllocations(prev => {
            return prev.map(a => {
                if (a.id === id) {
                    // Prevent exceeding 100% total
                    const othersTotal = prev.filter(x => x.id !== id).reduce((acc, curr) => acc + curr.percentage, 0)
                    let maxAllowed = 100 - othersTotal
                    // Slider range is 0 to maxAllowed, but direct input could exceed
                    let finalVal = Math.min(Math.max(0, newPercentage), maxAllowed)
                    return { ...a, percentage: finalVal }
                }
                return a
            })
        })
    }

    // Auto-balance feature
    const handleAutoBalance = () => {
        if (allocations.length === 0) return
        const equalShare = 100 / allocations.length
        setAllocations(prev => prev.map(a => ({ ...a, percentage: equalShare })))
    }

    return (
        <div className="space-y-6">
            {/* Header and Base Capital */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 bg-zinc-900/40 border border-zinc-800/50 rounded-2xl flex flex-col justify-between">
                    <div>
                        <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#22c55e] mb-1">Capital a Proyectar</h3>
                        <p className="text-xs text-zinc-400">Modifica el monto base para calcular las compras.</p>
                    </div>
                    <div className="mt-4 flex items-center gap-3">
                        <div className="relative flex-1">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 font-mono font-bold">$</span>
                            <input
                                type="number"
                                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 pl-8 pr-4 text-xl font-bold font-mono outline-none focus:border-[#22c55e]/50 transition-colors"
                                value={baseCapital.toString()}
                                onChange={handleCapitalChange}
                            />
                        </div>
                        <div className="flex bg-zinc-950 border border-zinc-800 rounded-xl p-1 shrink-0">
                            {(['USD', 'ARS'] as const).map(c => (
                                <button
                                    key={c}
                                    onClick={() => setCurrency(c)}
                                    className={`px-3 py-2 rounded-lg text-xs font-bold transition-all ${currency === c ? 'bg-[#22c55e] text-black shadow-lg shadow-[#22c55e]/20' : 'text-zinc-500 hover:text-white'}`}
                                >
                                    {c}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="p-5 bg-zinc-900/40 border border-zinc-800/50 rounded-2xl flex flex-col">
                    <h3 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-3">Añadir Activos</h3>
                    <div className="flex-1 relative z-50">
                        <SmartSearch onSelect={handleAddAsset} />
                    </div>
                    {allocations.length > 0 && (
                        <div className="mt-3 flex items-center justify-between text-xs">
                            <span className="text-zinc-500 font-mono space-x-2">
                                <span>Restante:</span>
                                <span className={`font-bold ${remaining === 0 ? 'text-[#22c55e]' : remaining < 0 ? 'text-red-500' : 'text-blue-400'}`}>
                                    {remaining.toFixed(1)}%
                                </span>
                            </span>
                            <button onClick={handleAutoBalance} className="text-[#22c55e] hover:text-[#1db954] flex items-center gap-1 transition-colors font-bold uppercase tracking-widest text-[9px]">
                                <RefreshCw className="w-3 h-3" /> Auto Balancear
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Allocations List */}
            <div className="space-y-3">
                <AnimatePresence>
                    {allocations.map(alloc => {
                        const amountToBuy = (baseCapital * alloc.percentage) / 100
                        const baseSymbol = alloc.asset.symbol.replace("BINANCE:", "").replace("USDT", "")
                        const rawPrice = prices[alloc.asset.symbol] || (extendedPrices[alloc.asset.symbol]?.regularMarketPrice) || 0
                        
                        // Fake translation/conversion logic for ARS if needed
                        // For simplicity in UI demonstration, assuming price is aligned with selected currency or we just show the numbers
                        const currentPrice = rawPrice > 0 ? rawPrice : 1 // fallback to avoid infinity
                        
                        const shares = amountToBuy / currentPrice

                        return (
                            <motion.div
                                key={alloc.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="p-4 bg-zinc-900/40 border border-zinc-800/50 rounded-xl flex flex-col md:flex-row gap-4 items-center group hover:border-zinc-700/50 transition-colors"
                            >
                                <div className="flex items-center gap-3 w-full md:w-1/4">
                                    <AssetLogo symbol={alloc.asset.symbol} type={alloc.asset.type} className="w-8 h-8 rounded-full bg-zinc-800" />
                                    <div className="truncate">
                                        <div className="font-bold text-sm text-white truncate">{baseSymbol}</div>
                                        <div className="text-[10px] text-zinc-500 font-mono">${currentPrice.toFixed(2)}</div>
                                    </div>
                                </div>

                                <div className="flex bg-zinc-950 items-center justify-between border border-zinc-800 p-2 rounded-lg w-full md:w-1/2 ">
                                    <input
                                        type="range"
                                        min="0"
                                        max="100"
                                        step="0.1"
                                        value={alloc.percentage}
                                        onChange={(e) => handlePercentageChange(alloc.id, parseFloat(e.target.value))}
                                        className="mx-3 flex-1 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-[#22c55e] [&::-webkit-slider-thumb]:rounded-full hover:[&::-webkit-slider-thumb]:scale-125 [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:shadow-[0_0_10px_rgba(34,197,94,0.6)] focus:outline-none"
                                        style={{
                                            background: `linear-gradient(to right, #22c55e ${alloc.percentage}%, #27272a ${alloc.percentage}%)`
                                        }}
                                    />
                                    <div className="px-2 flex items-center gap-1 shrink-0 w-20">
                                        <input 
                                            type="number" 
                                            className="w-full bg-transparent text-right font-mono font-bold text-sm outline-none text-[#22c55e]"
                                            value={alloc.percentage.toFixed(1)}
                                            onChange={(e) => handlePercentageChange(alloc.id, parseFloat(e.target.value))}
                                        />
                                        <span className="text-zinc-500 text-xs font-mono">%</span>
                                    </div>
                                </div>

                                <div className="w-full md:w-1/4 flex items-center justify-between shrink-0 pl-2">
                                    <div className="text-right flex-1 pr-4">
                                        <div className="font-mono flex items-center justify-end gap-1 mb-0.5 text-[#22c55e]">
                                            <span className="text-[10px] font-bold tracking-widest">{currency === 'USD' ? 'US$' : 'ARS$'}</span>
                                            <span className="text-base font-bold">{amountToBuy.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                        </div>
                                        <div className="font-mono flex items-center justify-end gap-1">
                                            <span className="text-xs text-white/70 font-bold">{shares.toFixed(4)}</span>
                                            <span className="text-[10px] text-zinc-600">uds</span>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => handleRemoveAsset(alloc.id)}
                                        className="w-8 h-8 flex items-center justify-center rounded-lg text-zinc-500 hover:bg-red-500/10 hover:text-red-400 transition-colors"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            </motion.div>
                        )
                    })}
                </AnimatePresence>

                {allocations.length === 0 && (
                    <div className="p-8 border border-dashed border-zinc-800 rounded-xl flex flex-col items-center justify-center text-center">
                        <div className="w-12 h-12 rounded-full bg-zinc-900 flex items-center justify-center text-zinc-500 mb-3">
                            <Calculator className="w-6 h-6" />
                        </div>
                        <h4 className="text-sm font-bold text-white mb-1">Tu proyector está vacío</h4>
                        <p className="text-xs text-zinc-500 max-w-sm">Busca y selecciona activos arriba para comenzar a simular y dividir tu capital disponible.</p>
                    </div>
                )}
            </div>

            {/* Execution Footer */}
            {allocations.length > 0 && Math.abs(totalAllocated - 100) < 0.1 && (
                <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6 flex justify-end"
                >
                    <button 
                        className="bg-[#22c55e] text-black px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-[#1db954] transition-all flex items-center gap-2 group shadow-lg shadow-[#22c55e]/20"
                        onClick={() => {
                            // Placeholder execution
                            if(typeof window !== "undefined") {
                                alert("Funcionalidad de ejecución múltiple en desarrollo.");
                            }
                        }}
                    >
                        Ejecutar Transacciones <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                </motion.div>
            )}

            {allocations.length > 0 && Math.abs(totalAllocated - 100) > 0.1 && (
                <div className="mt-6 flex items-center justify-between p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
                    <div className="flex items-center gap-3">
                        <AlertTriangle className="w-5 h-5 text-yellow-500" />
                        <div>
                            <div className="text-sm font-bold text-yellow-500">Asignación Incompleta</div>
                            <div className="text-xs text-yellow-500/80">Debes asignar exactamente el 100% de tu capital para ejecutar. Tienes {totalAllocated.toFixed(1)}% asignado.</div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
