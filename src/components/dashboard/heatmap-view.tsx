'use client'

import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Info, LayoutGrid } from 'lucide-react'
import { AssetLogo } from '@/components/ui/asset-logo'
import { formatCurrency } from '@/lib/finance'
import { EmptyState } from '@/components/ui/empty-state'
import { PrivacyMask } from '@/components/ui/privacy-mask'

interface HeatmapAsset {
    symbol: string
    quantity: number
    value: number
    weight: number      // % del portafolio total (incluyendo CASH)
    pl: number
    plPercent: number   // rendimiento P/L %
    type: string
}

interface HeatmapViewProps {
    assets: HeatmapAsset[]
}

export function HeatmapView({ assets }: HeatmapViewProps) {
    const [hovered, setHovered] = useState<string | null>(null)
    const [tapped, setTapped] = useState<string | null>(null)
    const [filter, setFilter] = useState<'ALL' | 'STOCK' | 'CRYPTO'>('ALL')

    const filteredAssets = useMemo(() => {
        const filtered = filter === 'ALL' ? assets : assets.filter(a => a.type === filter)
        return filtered.sort((a, b) => b.value - a.value)
    }, [assets, filter])

    // Color based on P/L performance — dark enough to keep white text readable
    const getColor = (plPercent: number) => {
        const intensity = Math.min(Math.abs(plPercent) / 25, 1) // saturates at ±25%
        if (plPercent >= 0) {
            const l = Math.round(12 + intensity * 16) // 12% → 28%
            const s = Math.round(40 + intensity * 25) // 40% → 65%
            return `hsl(142, ${s}%, ${l}%)`
        }
        const l = Math.round(10 + intensity * 18) // 10% → 28%
        const s = Math.round(40 + intensity * 30) // 40% → 70%
        return `hsl(0, ${s}%, ${l}%)`
    }

    const getBorderColor = (plPercent: number) => {
        return plPercent >= 0 ? 'rgba(34, 197, 94, 0.35)' : 'rgba(248, 113, 113, 0.35)'
    }

    const getPlSign = (plPercent: number) => plPercent >= 0 ? '+' : ''

    return (
        <div className="space-y-6">
            {/* Header / Controls */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#080808] p-6 rounded-3xl border border-white/[0.05]">
                <div>
                    <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                        Mapa de Calor <span className="text-xs bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full border border-emerald-500/20">Alpha</span>
                    </h1>
                    <p className="text-sm text-zinc-400">Distribución visual por valor de mercado y rendimiento</p>
                </div>

                <div className="flex bg-black/40 p-1 rounded-2xl border border-white/5 self-end md:self-auto">
                    {(['ALL', 'STOCK', 'CRYPTO'] as const).map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 ${filter === f ? 'bg-[var(--tab-bg-active)] text-[var(--tab-text-active)] shadow-[var(--tab-shadow-active)]' : 'text-[var(--tab-text-default)] hover:text-[var(--tab-text-hover)] hover:bg-[var(--tab-bg-hover)]'}`}
                        >
                            {f === 'ALL' ? 'Todo' : f === 'STOCK' ? 'Acciones' : 'Cripto'}
                        </button>
                    ))}
                </div>
            </div>

            {/* Treemap Grid Container */}
            <div className="relative min-h-[500px] w-full bg-black/20 rounded-3xl border border-white/[0.05] overflow-hidden p-2">
                {filteredAssets.length === 0 ? (
                    <EmptyState
                        icon={LayoutGrid}
                        iconVariant="neutral"
                        title="Sin Datos para este Filtro"
                        description="No se encontraron posiciones activas. Probá con otro filtro o agregá transacciones."
                        action={{ label: 'Nueva Transacción', href: '/dashboard/transactions/add' }}
                    />
                ) : (
                    <div className="flex flex-wrap h-full w-full gap-2" style={{ minHeight: '500px' }}>
                        {filteredAssets.map((asset) => {
                            const color = getColor(asset.plPercent)
                        const borderColor = getBorderColor(asset.plPercent)
                        const isLarge = asset.weight > 20
                        const isMedium = asset.weight > 8 && !isLarge

                        return (
                            <motion.div
                                key={asset.symbol}
                                layoutId={asset.symbol}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                whileHover={{ scale: 0.98, zIndex: 10 }}
                                onHoverStart={() => setHovered(asset.symbol)}
                                onHoverEnd={() => setHovered(null)}
                                onClick={() => setTapped(tapped === asset.symbol ? null : asset.symbol)}
                                className="relative rounded-2xl overflow-hidden cursor-pointer group border flex flex-col justify-center items-center text-center p-4 transition-all duration-500"
                                style={{
                                    flexGrow: Math.max(asset.weight, 5),
                                    flexBasis: `${Math.max(asset.weight * 2, 15)}%`,
                                    backgroundColor: color,
                                    borderColor: hovered === asset.symbol ? 'white' : borderColor,
                                    minWidth: isLarge ? '200px' : isMedium ? '140px' : '100px',
                                    minHeight: isLarge ? '280px' : isMedium ? '200px' : '160px',
                                }}
                            >
                                {/* Subtle gradient overlay on hover */}
                                <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                                {/* Logo */}
                                <AssetLogo symbol={asset.symbol} type={asset.type as any} className={`${isLarge ? 'w-12 h-12' : 'w-8 h-8'} mb-3 shadow-xl border border-white/10 rounded-xl`} />

                                {/* Symbol */}
                                <span className={`${isLarge ? 'text-xl' : 'text-sm'} font-black text-white drop-shadow-md`}>{asset.symbol.replace(/^[A-Z0-9]+:/, '')}</span>

                                {/* Portfolio Weight (primary metric) */}
                                <span className="text-xs font-bold text-white/70 mt-1">
                                    {asset.weight.toFixed(1)}%
                                </span>

                                {/* P/L Badge */}
                                <span className={`mt-1 text-xs font-bold px-2 py-0.5 rounded-full ${asset.plPercent >= 0 ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}>
                                    {getPlSign(asset.plPercent)}{asset.plPercent.toFixed(2)}%
                                </span>

                                {/* Detail Tooltip on Hover (desktop) or Tap (mobile) */}
                                <AnimatePresence>
                                    {(hovered === asset.symbol || tapped === asset.symbol) && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: 10 }}
                                            className="absolute bottom-3 left-3 right-3 bg-black/85 backdrop-blur-xl p-3 rounded-xl border border-white/10 text-left pointer-events-none space-y-1.5"
                                        >
                                            <div className="flex justify-between items-end">
                                                <span className="text-[11px] text-zinc-400 uppercase font-bold tracking-widest">Valor Mercado</span>
                                                <span className="text-xs font-mono text-white font-bold"><PrivacyMask value={formatCurrency(asset.value)} /></span>
                                            </div>
                                            <div className="flex justify-between items-end">
                                                <span className="text-[11px] text-zinc-400 uppercase font-bold tracking-widest">Peso Portafolio</span>
                                                <span className="text-xs font-mono text-white font-bold">{asset.weight.toFixed(1)}%</span>
                                            </div>
                                            <div className="flex justify-between items-end border-t border-white/10 pt-1.5">
                                                <span className="text-[11px] text-zinc-400 uppercase font-bold tracking-widest">Rendimiento</span>
                                                <span className={`text-xs font-mono font-bold ${asset.plPercent >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                                    {getPlSign(asset.plPercent)}{asset.plPercent.toFixed(2)}% (<PrivacyMask value={`${getPlSign(asset.pl)}${formatCurrency(Math.abs(asset.pl))}`} />)
                                                </span>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        )
                    })}
                </div>
                )}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center gap-6 px-4">
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-red-500/80" />
                    <span className="text-xs text-zinc-400 font-bold uppercase tracking-widest">Pérdida</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-emerald-500/80" />
                    <span className="text-xs text-zinc-400 font-bold uppercase tracking-widest">Ganancia</span>
                </div>
                <div className="flex items-center gap-2 border-l border-white/10 pl-6 ml-auto">
                    <Info className="w-3 h-3 text-zinc-400" />
                    <span className="text-xs text-zinc-400 font-bold uppercase tracking-widest italic">El tamaño refleja el % del portafolio · El color refleja el rendimiento</span>
                </div>
            </div>
        </div>
    )
}
