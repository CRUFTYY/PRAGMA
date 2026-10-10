import { MoreVertical, Copy, ArrowUpRight, BarChart2, Plus } from 'lucide-react'
import { formatCurrency } from '@/lib/finance'
import { AssetLogo } from '@/components/ui/asset-logo'
import Link from 'next/link'

export function AssetSummaryCard({ symbol, initialData, positionData }: { symbol: string, initialData: any, positionData?: any }) {
    const meta = initialData?.meta || {}
    const price = meta.regularMarketPrice || 0
    const prevClose = meta.previousClose || price
    const change = price - prevClose
    const changePercent = prevClose > 0 ? (change / prevClose) * 100 : 0
    const isPositive = change >= 0

    // Holdings data from DB
    const holdingAmount = positionData?.quantity || 0
    const holdingValue = positionData?.currentValue || (holdingAmount * price)
    const avgPrice = positionData?.averageCost || 0
    const unrealizedPnl = positionData?.unrealizedPL || (holdingValue - (holdingAmount * avgPrice))
    const unrealizedPnlPct = avgPrice > 0 ? (unrealizedPnl / Math.abs(holdingAmount * avgPrice)) * 100 : 0
    const isPnlPositive = unrealizedPnl >= 0

    // Real Volatility approximation or 52W Range
    const low52 = meta.fiftyTwoWeekLow || 0
    const high52 = meta.fiftyTwoWeekHigh || 0
    const range52 = high52 - low52
    const currentPosPct = range52 > 0 ? ((price - low52) / range52) * 100 : 0
    const volatility = meta.fiftyTwoWeekLow ? `${currentPosPct.toFixed(1)}%` : 'N/A'

    return (
        <div className="bg-surface-2 border border-white/5 rounded-xl flex flex-col shadow-lg overflow-hidden group hover:border-white/10 transition-colors">
            {/* Header */}
            <div className="p-6 border-b border-white/5 flex justify-between items-start">
                <div className="flex items-center gap-4">
                    <AssetLogo 
                        symbol={symbol} 
                        type={symbol.includes('-') || symbol.length > 5 ? 'CRYPTO' : 'STOCK'} 
                        className="w-12 h-12 shadow-inner" 
                    />
                    <div className="flex flex-col">
                        <div className="flex items-baseline gap-2">
                            <h2 className="text-xl font-bold text-white tracking-tight truncate max-w-[180px]">
                                {meta.shortName || meta.longName || symbol.split('-')[0]}
                            </h2>
                            <span className="text-micro text-zinc-500 font-mono font-bold bg-white/5 px-1.5 py-0.5 rounded">{symbol}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                            {/* Mock Sparkline bars */}
                            <div className="flex items-end gap-[2px] h-3 opacity-80">
                                <div className={`w-1 ${isPositive ? 'bg-emerald-400' : 'bg-red-400'} h-[30%]`}></div>
                                <div className={`w-1 ${isPositive ? 'bg-emerald-400' : 'bg-red-400'} h-[50%]`}></div>
                                <div className={`w-1 ${isPositive ? 'bg-emerald-400' : 'bg-red-400'} h-[40%]`}></div>
                                <div className={`w-1 ${isPositive ? 'bg-emerald-400' : 'bg-red-400'} h-[80%]`}></div>
                                <div className={`w-1 ${isPositive ? 'bg-emerald-400' : 'bg-red-400'} h-[100%] shadow-[0_0_8px_rgba(52,211,153,0.8)]`}></div>
                            </div>
                            <span className={`${isPositive ? 'text-emerald-400' : 'text-red-400'} text-xs font-bold font-mono`}>
                                {isPositive ? '+' : ''}{changePercent.toFixed(2)}%
                            </span>
                        </div>
                    </div>
                </div>
                <button aria-label="Más opciones" className="text-zinc-500 hover:text-white transition-colors">
                    <MoreVertical className="w-5 h-5" />
                </button>
            </div>

            {/* Grid 2x2 */}
            <div className="grid grid-cols-2">
                <div className="p-6 border-b border-r border-white/5 flex flex-col gap-1 hover:bg-white/[0.02]">
                    <span className="text-micro text-zinc-500 uppercase tracking-widest font-bold">Total Holding</span>
                    <span className="text-xl font-black text-white font-mono">{holdingAmount > 0 ? holdingAmount : '-'}</span>
                    <span className="text-xs text-zinc-500 font-mono">{holdingValue > 0 ? formatCurrency(holdingValue) : ''}</span>
                </div>
                <div className="p-6 border-b border-white/5 flex flex-col gap-1 hover:bg-white/[0.02]">
                    <span className="text-micro text-zinc-500 uppercase tracking-widest font-bold">Average Price</span>
                    <span className="text-xl font-black text-white font-mono">{holdingAmount > 0 ? formatCurrency(avgPrice) : '-'}</span>
                    <span className="text-xs text-zinc-500 font-mono opacity-80">-</span>
                </div>
                <div className="p-6 border-r border-white/5 flex flex-col gap-1 hover:bg-white/[0.02] bg-white/[0.01]">
                    <span className="text-micro text-zinc-500 uppercase tracking-widest font-bold">Unrealized P/L</span>
                    <span className={`text-xl font-black font-mono ${holdingAmount > 0 ? (isPnlPositive ? 'text-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.1)]' : 'text-red-400') : 'text-zinc-500'}`}>
                        {holdingAmount > 0 ? (isPnlPositive ? '+' : '') + formatCurrency(unrealizedPnl) : '-'}
                    </span>
                    <span className={`text-xs font-mono opacity-80 ${isPnlPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                        {holdingAmount > 0 ? (isPnlPositive ? '+' : '') + unrealizedPnlPct.toFixed(2) + '%' : ''}
                    </span>
                </div>
                <div className="p-6 border-white/5 flex flex-col gap-1 hover:bg-white/[0.02]">
                    <span className="text-micro text-zinc-500 uppercase tracking-widest font-bold">52W Position</span>
                    <span className="text-xl font-black text-white font-mono">{volatility}</span>
                    <span className="text-xs text-zinc-500 font-mono tracking-tight uppercase">
                        {low52 > 0 ? `${formatCurrency(low52)} - ${formatCurrency(high52)}` : 'Est. Risk Band'}
                    </span>
                </div>
            </div>

            {/* Footer Actions */}
            <div className="p-4 border-t border-white/5 bg-[#161616] flex justify-between items-center group-hover:bg-[#1A1A1A] transition-colors">
                <Link 
                    href={`/dashboard/analytics?symbol=${symbol}`}
                    className="flex items-center gap-2 text-micro text-zinc-400 font-bold uppercase tracking-widest hover:text-emerald-400 transition-colors"
                >
                    <BarChart2 className="w-3.5 h-3.5" />
                    Detailed Report
                </Link>
                <div className="flex gap-2">
                    <Link 
                        href={`/dashboard/transactions/add?symbol=${symbol}`}
                        className="w-7 h-7 rounded bg-white/5 border border-white/10 flex items-center justify-center hover:bg-emerald-400/10 hover:text-emerald-400 hover:border-emerald-400/30 text-zinc-400 transition active:scale-95"
                        title="Registrar Operación"
                    >
                        <Plus className="w-4 h-4" />
                    </Link>
                    <Link 
                        href={`/dashboard/analytics?symbol=${symbol}`}
                        className="w-7 h-7 rounded bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 hover:text-white text-zinc-400 transition-colors"
                        title="Ver Análisis Detallado"
                    >
                        <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                </div>
            </div>
        </div>
    )
}
