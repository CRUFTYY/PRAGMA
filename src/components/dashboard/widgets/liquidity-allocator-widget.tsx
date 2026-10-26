'use client'

import { useState, useMemo } from 'react'
import { m, AnimatePresence } from 'framer-motion'
import { transitions } from '@/lib/motion'
import { SmartSearch, MarketAsset } from '@/components/dashboard/smart-search'
import { X, Calculator, RefreshCw, AlertTriangle, ArrowRight, TrendingUp, Wallet, Target, ChevronDown } from 'lucide-react'
import { usePrices, useRates } from '@/context/price-context'
import { AssetLogo } from '@/components/ui/asset-logo'
import Decimal from 'decimal.js'
import { toast } from 'sonner'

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
    const { exchangeRates, dolarRates } = useRates()
    const [currency, setCurrency] = useState<'USD' | 'ARS'>('USD')

    // Use MEP rate (bolsa) as primary ARS conversion, fallback to standard exchange rate, then 1000
    const arsRate = dolarRates?.bolsa?.venta || exchangeRates['USDARS'] || 1000

    // Find initial liquidity from portfolio
    const initialLiquidity = useMemo(() => {
        const liq = positions.find(p => p.symbol === 'Liquidez')
        return liq ? new Decimal(liq.currentValue || liq.quantity || 0).toNumber() : 0
    }, [positions])

    const [baseCapital, setBaseCapital] = useState<number>(initialLiquidity > 0 ? parseFloat(initialLiquidity.toFixed(2)) : 1000)
    const [allocations, setAllocations] = useState<Allocation[]>([])
    const [showSearch, setShowSearch] = useState(false)

    const totalAllocated = allocations.reduce((acc, curr) => acc + curr.percentage, 0)
    const remaining = 100 - totalAllocated
    const isComplete = Math.abs(totalAllocated - 100) < 0.1
    const hasAllocations = allocations.length > 0

    // Sync input capital
    const handleCapitalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = parseFloat(e.target.value)
        if (!isNaN(val) && val >= 0) {
            setBaseCapital(val)
        } else if (e.target.value === '') {
            setBaseCapital(0)
        }
    }

    const handleCurrencySwitch = (newCurrency: 'USD' | 'ARS') => {
        if (newCurrency === currency) return
        if (newCurrency === 'ARS') {
            setBaseCapital(prev => parseFloat((prev * arsRate).toFixed(2)))
        } else {
            setBaseCapital(prev => parseFloat((prev / arsRate).toFixed(2)))
        }
        setCurrency(newCurrency)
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
                    const othersTotal = prev.filter(x => x.id !== id).reduce((acc, curr) => acc + curr.percentage, 0)
                    const maxAllowed = 100 - othersTotal
                    const finalVal = Math.min(Math.max(0, newPercentage), maxAllowed)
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

    // Summary calculations
    const totalInvested = useMemo(() => {
        return allocations.reduce((sum, a) => sum + (baseCapital * a.percentage / 100), 0)
    }, [allocations, baseCapital])

    return (
        <div className="space-y-5">
            {/* === TOP SECTION: Capital + Search === */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {/* Capital Card - 3 cols */}
                <div className="md:col-span-3 p-5 bg-zinc-900/50 border border-zinc-800/60 rounded-2xl backdrop-blur-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                                <Wallet className="w-4 h-4 text-emerald-400" />
                            </div>
                            <div>
                                <h3 className="text-xs font-bold text-white">Capital a Proyectar</h3>
                                <p className="text-micro text-zinc-500">Basado en tu liquidez disponible</p>
                            </div>
                        </div>
                        <div className="flex bg-zinc-950/80 border border-zinc-800 rounded-xl p-0.5 shrink-0">
                            {(['USD', 'ARS'] as const).map(c => (
                                <button
                                    key={c}
                                    onClick={() => handleCurrencySwitch(c)}
                                    className={`px-3 py-1.5 rounded-[10px] text-micro font-bold tracking-wider transition duration-200 ${currency === c
                                        ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20'
                                        : 'text-zinc-500 hover:text-white'
                                    }`}
                                >
                                    {c}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-400/60 font-mono font-bold text-lg">$</span>
                        <input
                            type="number"
                            className="w-full bg-zinc-950/60 border border-zinc-800/80 rounded-xl py-3.5 pl-9 pr-4 text-2xl font-bold font-mono text-white outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition"
                            value={baseCapital.toString()}
                            onChange={handleCapitalChange}
                            step="0.01"
                        />
                    </div>

                    {/* Quick amounts */}
                    <div className="flex gap-2 mt-3">
                        {(currency === 'USD' ? [100, 500, 1000, 5000] : [100000, 500000, 1000000, 5000000]).map(q => (
                            <button
                                key={q}
                                onClick={() => setBaseCapital(q)}
                                className={`px-3 py-1.5 rounded-lg text-micro font-bold font-mono transition border ${baseCapital === q
                                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                                    : 'bg-zinc-950/40 border-zinc-800/50 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700'
                                }`}
                            >
                                ${q.toLocaleString()}
                            </button>
                        ))}
                        {initialLiquidity > 0 && (() => {
                            const displayLiq = currency === 'USD' ? initialLiquidity : initialLiquidity * arsRate;
                            return (
                            <button
                                onClick={() => setBaseCapital(parseFloat(displayLiq.toFixed(2)))}
                                className={`px-3 py-1.5 rounded-lg text-micro font-bold font-mono transition border ${Math.abs(baseCapital - displayLiq) < 0.1
                                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                                    : 'bg-zinc-950/40 border-zinc-800/50 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700'
                                }`}
                            >
                                Mi Liquidez
                            </button>
                            );
                        })()}
                    </div>
                </div>

                {/* Search + Stats - 2 cols */}
                <div className="md:col-span-2 flex flex-col gap-4">
                    {/* Search */}
                    <div className="relative z-50 p-4 bg-zinc-900/50 border border-zinc-800/60 rounded-2xl backdrop-blur-sm flex-1">
                        <div className="flex items-center justify-between mb-2.5">
                            <h3 className="text-micro font-bold uppercase tracking-widest text-zinc-400">Agregar Activos</h3>
                            {hasAllocations && (
                                <button
                                    onClick={handleAutoBalance}
                                    className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors font-bold uppercase tracking-widest text-micro"
                                    title="Distribuir porcentajes equitativamente"
                                >
                                    <RefreshCw className="w-3 h-3" /> Balancear
                                </button>
                            )}
                        </div>
                        <div className="relative z-50">
                            <SmartSearch onSelect={handleAddAsset} clearOnSelect={true} />
                        </div>
                    </div>

                    {/* Progress indicator */}
                    {hasAllocations && (
                        <div className="relative z-40 p-4 bg-zinc-900/50 border border-zinc-800/60 rounded-2xl backdrop-blur-sm">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-micro font-bold uppercase tracking-widest text-zinc-500">Distribución</span>
                                <span className={`text-sm font-bold font-mono ${isComplete ? 'text-emerald-400' : remaining > 0 ? 'text-blue-400' : 'text-red-400'}`}>
                                    {totalAllocated.toFixed(1)}%
                                </span>
                            </div>
                            {/* Progress bar */}
                            <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                                <m.div
                                    className={`h-full rounded-full ${isComplete ? 'bg-emerald-500' : totalAllocated > 100 ? 'bg-red-500' : 'bg-blue-500'}`}
                                    style={{ originX: 0 }}
                                    initial={{ scaleX: 0 }}
                                    animate={{ scaleX: Math.min(totalAllocated, 100) / 100 }}
                                    transition={transitions.spring}
                                />
                            </div>
                            <div className="flex justify-between mt-1.5">
                                <span className="text-micro text-zinc-500 font-mono">
                                    {allocations.length} activo{allocations.length !== 1 ? 's' : ''}
                                </span>
                                <span className={`text-micro font-mono ${isComplete ? 'text-emerald-400/70' : 'text-zinc-500'}`}>
                                    {isComplete ? '✓ Listo' : `${remaining.toFixed(1)}% restante`}
                                </span>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* === ALLOCATIONS TABLE === */}
            {hasAllocations && (
                <div className="bg-zinc-900/30 border border-zinc-800/40 rounded-2xl overflow-hidden">
                    {/* Table header */}
                    <div className="grid grid-cols-12 px-5 py-3 bg-zinc-900/60 border-b border-zinc-800/40 text-micro font-bold uppercase tracking-widest text-zinc-500">
                        <div className="col-span-3">Activo</div>
                        <div className="col-span-5 text-center">Asignación</div>
                        <div className="col-span-3 text-right">Proyección</div>
                        <div className="col-span-1"></div>
                    </div>

                    {/* Table body */}
                    <AnimatePresence>
                        {allocations.map((alloc, index) => {
                            const amountToBuy = (baseCapital * alloc.percentage) / 100
                            const baseSymbol = alloc.asset.symbol.replace("BINANCE:", "").replace("USDT", "")
                            
                            // Prices are generally in USD, so if we invest in ARS, we divide amount by arsRate
                            const amountInUsd = currency === 'ARS' ? amountToBuy / arsRate : amountToBuy
                            
                            const rawPrice = prices[alloc.asset.symbol] || (extendedPrices[alloc.asset.symbol]?.regularMarketPrice) || 0
                            const currentPrice = rawPrice > 0 ? rawPrice : 1
                            const shares = amountInUsd / currentPrice
                            const pctOfTotal = totalAllocated > 0 ? (alloc.percentage / totalAllocated) * 100 : 0

                            return (
                                <m.div
                                    key={alloc.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, x: -20, height: 0 }}
                                    transition={{ ...transitions.base, delay: Math.min(index, 8) * 0.04 }}
                                    className={`grid grid-cols-12 px-5 py-4 items-center group hover:bg-white/[0.02] transition-colors ${index < allocations.length - 1 ? 'border-b border-zinc-800/30' : ''}`}
                                >
                                    {/* Asset info */}
                                    <div className="col-span-3 flex items-center gap-3">
                                        <div className="relative">
                                            <AssetLogo symbol={alloc.asset.symbol} type={alloc.asset.type} className="w-9 h-9 rounded-xl" />
                                            {/* Tiny ring showing allocation */}
                                            <svg className="absolute -bottom-0.5 -right-0.5 w-4 h-4" viewBox="0 0 16 16">
                                                <circle cx="8" cy="8" r="6" fill="none" stroke="#27272a" strokeWidth="2" />
                                                <circle
                                                    cx="8" cy="8" r="6" fill="none"
                                                    stroke="#34d399"
                                                    strokeWidth="2"
                                                    strokeDasharray={`${(alloc.percentage / 100) * 37.7} 37.7`}
                                                    strokeLinecap="round"
                                                    transform="rotate(-90 8 8)"
                                                />
                                            </svg>
                                        </div>
                                        <div className="min-w-0">
                                            <div className="font-bold text-sm text-white truncate">{baseSymbol}</div>
                                            <div className="text-micro text-zinc-500 font-mono flex items-center gap-1">
                                                <TrendingUp className="w-2.5 h-2.5" />
                                                ${currentPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Slider */}
                                    <div className="col-span-5 px-2">
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="range"
                                                min="0"
                                                max="100"
                                                step="0.1"
                                                value={alloc.percentage}
                                                onChange={(e) => handlePercentageChange(alloc.id, parseFloat(e.target.value))}
                                                className="flex-1 h-1.5 bg-zinc-800 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-emerald-400 [&::-webkit-slider-thumb]:rounded-full hover:[&::-webkit-slider-thumb]:scale-125 [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:shadow-[0_0_10px_rgba(52,211,153,0.5)] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
                                                style={{
                                                    background: `linear-gradient(to right, #34d399 ${alloc.percentage}%, #27272a ${alloc.percentage}%)`
                                                }}
                                            />
                                            <div className="flex items-center gap-0.5 shrink-0 w-16">
                                                <input
                                                    type="number"
                                                    className="w-full bg-transparent text-right font-mono font-bold text-sm outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 text-emerald-400 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                    value={alloc.percentage.toFixed(1)}
                                                    onChange={(e) => handlePercentageChange(alloc.id, parseFloat(e.target.value))}
                                                />
                                                <span className="text-zinc-500 text-xs font-mono font-bold">%</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Value output */}
                                    <div className="col-span-3 text-right pr-2">
                                        <div className="font-mono text-emerald-400 flex items-center justify-end gap-1">
                                            <span className="text-micro font-bold opacity-70">{currency === 'USD' ? 'US$' : 'AR$'}</span>
                                            <span className="text-base font-bold tabular-nums">{amountToBuy.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                        </div>
                                        <div className="font-mono flex items-center justify-end gap-1 mt-0.5">
                                            <span className="text-micro text-white/50 tabular-nums">{shares.toFixed(4)}</span>
                                            <span className="text-micro text-zinc-500 uppercase">uds</span>
                                        </div>
                                    </div>

                                    {/* Remove button */}
                                    <div className="col-span-1 flex justify-end">
                                        <button aria-label="Quitar asignación"
                                            onClick={() => handleRemoveAsset(alloc.id)}
                                            className="touch-target w-7 h-7 flex items-center justify-center rounded-lg text-zinc-500 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100 hover:bg-red-500/10 hover:text-red-400 transition"
                                        >
                                            <X className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </m.div>
                            )
                        })}
                    </AnimatePresence>

                    {/* Summary footer */}
                    <div className="grid grid-cols-12 px-5 py-3 bg-zinc-900/60 border-t border-zinc-800/40 items-center">
                        <div className="col-span-3">
                            <span className="text-micro font-bold uppercase tracking-widest text-zinc-500">Total</span>
                        </div>
                        <div className="col-span-5 px-2">
                            <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                                <div
                                    className={`h-full rounded-full transition-[width,left,background-color] duration-500 ${isComplete ? 'bg-emerald-500' : 'bg-blue-500'}`}
                                    style={{ width: `${Math.min(totalAllocated, 100)}%` }}
                                />
                            </div>
                        </div>
                        <div className="col-span-3 text-right pr-2">
                            <span className="font-mono text-sm font-bold text-white tabular-nums">
                                {currency === 'USD' ? 'US$' : 'AR$'} {totalInvested.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                        </div>
                        <div className="col-span-1" />
                    </div>
                </div>
            )}

            {/* === EMPTY STATE === */}
            {!hasAllocations && (
                <div className="p-10 border border-dashed border-zinc-800/60 rounded-2xl flex flex-col items-center justify-center text-center bg-zinc-900/20">
                    <div className="w-14 h-14 rounded-2xl bg-zinc-900/80 flex items-center justify-center text-zinc-500 mb-4 border border-zinc-800/50">
                        <Target className="w-7 h-7" />
                    </div>
                    <h4 className="text-sm font-bold text-white mb-1">Tu proyector está vacío</h4>
                    <p className="text-xs text-zinc-500 max-w-sm leading-relaxed">
                        Busca y selecciona activos arriba para comenzar a simular la distribución de tu capital disponible.
                    </p>
                </div>
            )}

            {/* === FOOTER: Warning or Execute === */}
            <AnimatePresence mode="popLayout">
                {hasAllocations && isComplete && (
                    <m.div
                        key="execute"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex items-center justify-between p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                                <Target className="w-4 h-4 text-emerald-400" />
                            </div>
                            <div>
                                <div className="text-xs font-bold text-emerald-400">Proyección Completa</div>
                                <div className="text-micro text-zinc-500">
                                    {allocations.length} activos — {currency === 'USD' ? 'US$' : 'AR$'} {totalInvested.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} total
                                </div>
                            </div>
                        </div>
                        <button
                            className="bg-emerald-500 text-black px-5 py-2.5 rounded-xl text-micro font-black uppercase tracking-widest hover:bg-emerald-400 transition flex items-center gap-2 group shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30"
                            onClick={() => toast.info('Ejecución múltiple en desarrollo. Podés registrar cada operación desde Transacciones.')}
                        >
                            Ejecutar <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                        </button>
                    </m.div>
                )}

                {hasAllocations && !isComplete && (
                    <m.div
                        key="warning"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex items-center gap-3 p-4 bg-amber-500/5 border border-amber-500/15 rounded-2xl"
                    >
                        <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                        <div className="flex-1">
                            <span className="text-xs text-amber-500/90">
                                Asigna exactamente el <span className="font-bold">100%</span> para ejecutar — tienes <span className="font-bold font-mono">{totalAllocated.toFixed(1)}%</span> asignado.
                            </span>
                        </div>
                    </m.div>
                )}
            </AnimatePresence>
        </div>
    )
}
