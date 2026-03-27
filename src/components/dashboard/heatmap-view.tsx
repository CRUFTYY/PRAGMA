'use client'

import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TrendingUp, TrendingDown, Maximize2, Info } from 'lucide-react'
import { AssetLogo } from '@/components/ui/asset-logo'
import { formatCurrency } from '@/lib/finance'

interface HeatmapAsset {
    symbol: string
    quantity: number
    value: number
    weight: number
    pl: number
    plPercent: number
    type: string
}

interface HeatmapViewProps {
    assets: HeatmapAsset[]
}

export function HeatmapView({ assets }: HeatmapViewProps) {
    const [hovered, setHovered] = useState<string | null>(null)
    const [filter, setFilter] = useState<'ALL' | 'STOCK' | 'CRYPTO'>('ALL')

    const filteredAssets = useMemo(() => {
        const filtered = filter === 'ALL' ? assets : assets.filter(a => a.type === filter)
        // Normalize weights of the filtered set to 100%
        const totalValue = filtered.reduce((acc, curr) => acc + curr.value, 0)
        return filtered.map(a => ({
            ...a,
            localWeight: (a.value / totalValue) * 100
        })).sort((a, b) => b.value - a.value)
    }, [assets, filter])

    // Squarified Treemap Layout Logic (Simplfied for this implementation)
    // In a real high-perf scenario, a dedicated lib like d3-hierarchy is used.
    // Here we use a Grid-based approximation that looks great with Framer Motion.
    
    const getColor = (plPercent: number) => {
        const abs = Math.abs(plPercent)
        const intensity = Math.min(Math.floor(abs * 5), 80) // Clamps at 80% opacity
        if (plPercent >= 0) {
            return `hsla(142, 70%, 45%, ${0.2 + (intensity / 100)})` // Green scale
        }
        return `hsla(0, 70%, 45%, ${0.2 + (intensity / 100)})` // Red scale
    }

    const getBorderColor = (plPercent: number) => {
        return plPercent >= 0 ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)'
    }

    return (
        <div className="space-y-6">
            {/* Header / Controls */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#080808] p-6 rounded-3xl border border-white/[0.05]">
                <div>
                    <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                        Mapa de Calor <span className="text-xs bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full border border-emerald-500/20">Alpha</span>
                    </h1>
                    <p className="text-sm text-zinc-500">Distribución visual por valor de mercado y rendimiento</p>
                </div>

                <div className="flex bg-black/40 p-1 rounded-2xl border border-white/5 self-end md:self-auto">
                    {(['ALL', 'STOCK', 'CRYPTO'] as const).map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${filter === f ? 'bg-white text-black shadow-lg shadow-white/5' : 'text-zinc-500 hover:text-zinc-300'}`}
                        >
                            {f === 'ALL' ? 'Todo' : f === 'STOCK' ? 'Acciones' : 'Cripto'}
                        </button>
                    ))}
                </div>
            </div>

            {/* Treemap Grid Container */}
            <div className="relative h-[600px] w-full bg-black/20 rounded-3xl border border-white/[0.05] overflow-hidden p-2">
                <div className="flex flex-wrap h-full w-full gap-2">
                    {filteredAssets.map((asset, idx) => {
                        const color = getColor(asset.plPercent)
                        const borderColor = getBorderColor(asset.plPercent)
                        
                        // Layout calculation based on weight
                        // Assets with > 20% weight get priority space
                        const isLarge = asset.localWeight > 20
                        const isMedium = asset.localWeight > 8 && !isLarge
                        
                        return (
                            <motion.div
                                key={asset.symbol}
                                layoutId={asset.symbol}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                whileHover={{ scale: 0.99, zIndex: 10 }}
                                onHoverStart={() => setHovered(asset.symbol)}
                                onHoverEnd={() => setHovered(null)}
                                className="relative rounded-2xl overflow-hidden cursor-pointer group border flex flex-col justify-center items-center text-center p-4 transition-all duration-500"
                                style={{
                                    width: `${Math.max(10, asset.localWeight * 0.95)}%`,
                                    flexGrow: asset.localWeight,
                                    backgroundColor: color,
                                    borderColor: hovered === asset.symbol ? 'white' : borderColor,
                                    minWidth: isLarge ? '200px' : isMedium ? '120px' : '80px',
                                    height: isLarge ? '100%' : isMedium ? '48%' : '31%'
                                }}
                            >
                                <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                
                                <AssetLogo symbol={asset.symbol} type={asset.type as any} className={`${isLarge ? 'w-12 h-12' : 'w-8 h-8'} mb-2 shadow-xl border border-white/10`} />
                                
                                <div className="flex flex-col items-center">
                                    <span className={`${isLarge ? 'text-lg' : 'text-sm'} font-black text-white drop-shadow-md`}>{asset.symbol}</span>
                                    <span className={`text-[10px] font-bold ${asset.plPercent >= 0 ? 'text-green-200' : 'text-red-200'} opacity-90`}>
                                        {asset.plPercent.toFixed(2)}%
                                    </span>
                                </div>

                                {/* Detailed Stats Overlay on Hover */}
                                <AnimatePresence>
                                    {hovered === asset.symbol && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: 10 }}
                                            className="absolute bottom-4 left-4 right-4 bg-black/80 backdrop-blur-md p-3 rounded-xl border border-white/10 text-left pointer-events-none"
                                        >
                                            <div className="flex justify-between items-end mb-2">
                                                <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Valor Mercado</span>
                                                <span className="text-xs font-mono text-white font-bold">{formatCurrency(asset.value)}</span>
                                            </div>
                                            <div className="flex justify-between items-end">
                                                <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Peso</span>
                                                <span className="text-xs font-mono text-white font-bold">{asset.weight.toFixed(1)}%</span>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        )
                    })}
                </div>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-6 px-4">
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-red-500/80" />
                    <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Pérdida</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-emerald-500/80" />
                    <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Ganancia</span>
                </div>
                <div className="flex items-center gap-2 border-l border-white/10 pl-6 ml-auto">
                    <Info className="w-3 h-3 text-zinc-600" />
                    <span className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest italic">El tamaño refleja el % del portafolio</span>
                </div>
            </div>
        </div>
    )
}
