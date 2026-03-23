import { MoreVertical, Copy, ArrowUpRight, BarChart2 } from 'lucide-react'
import { formatCurrency } from '@/lib/finance'

export function AssetSummaryCard({ symbol, initialData }: { symbol: string, initialData: any }) {
    const meta = initialData?.meta || {}
    const price = meta.regularMarketPrice || 0
    const prevClose = meta.previousClose || price
    const change = price - prevClose
    const changePercent = prevClose > 0 ? (change / prevClose) * 100 : 0
    const isPositive = change >= 0

    // Mock Holdings data (in a real app, this comes from DB)
    const holdingAmount = symbol.includes('BTC') ? 1.4285 : (symbol.includes('ETH') ? 14.5 : 0)
    const holdingValue = holdingAmount * price
    const avgPrice = symbol.includes('BTC') ? 42105 : (symbol.includes('ETH') ? 2100 : price)
    const unrealizedPnl = holdingValue - (holdingAmount * avgPrice)
    const unrealizedPnlPct = avgPrice > 0 ? (unrealizedPnl / (holdingAmount * avgPrice)) * 100 : 0
    const isPnlPositive = unrealizedPnl >= 0

    // Mock Volatility
    const volatility = (Math.abs(changePercent) * 2.5).toFixed(2)

    return (
        <div className="bg-[#121212] border border-white/5 rounded-xl flex flex-col shadow-lg overflow-hidden group hover:border-white/10 transition-colors">
            {/* Header */}
            <div className="p-6 border-b border-white/5 flex justify-between items-start">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-black border border-white/10 rounded-lg flex items-center justify-center flex-shrink-0 shadow-inner">
                        <span className="text-[#bef264] text-xl font-black font-serif">₿</span>
                    </div>
                    <div className="flex flex-col">
                        <div className="flex items-baseline gap-2">
                            <h2 className="text-xl font-bold text-white tracking-tight">{symbol.split('-')[0]}</h2>
                            <span className="text-[10px] text-zinc-500 font-mono font-bold bg-white/5 px-1.5 py-0.5 rounded">{symbol}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                            {/* Mock Sparkline bars */}
                            <div className="flex items-end gap-[2px] h-3 opacity-80">
                                <div className={`w-1 ${isPositive ? 'bg-[#A3E635]' : 'bg-rose-500'} h-[30%]`}></div>
                                <div className={`w-1 ${isPositive ? 'bg-[#A3E635]' : 'bg-rose-500'} h-[50%]`}></div>
                                <div className={`w-1 ${isPositive ? 'bg-[#A3E635]' : 'bg-rose-500'} h-[40%]`}></div>
                                <div className={`w-1 ${isPositive ? 'bg-[#A3E635]' : 'bg-rose-500'} h-[80%]`}></div>
                                <div className={`w-1 ${isPositive ? 'bg-[#A3E635]' : 'bg-rose-500'} h-[100%] shadow-[0_0_8px_rgba(163,230,53,0.8)]`}></div>
                            </div>
                            <span className={`${isPositive ? 'text-[#A3E635]' : 'text-rose-500'} text-xs font-bold font-mono`}>
                                {isPositive ? '+' : ''}{changePercent.toFixed(2)}%
                            </span>
                        </div>
                    </div>
                </div>
                <button className="text-zinc-600 hover:text-white transition-colors">
                    <MoreVertical className="w-5 h-5" />
                </button>
            </div>

            {/* Grid 2x2 */}
            <div className="grid grid-cols-2">
                <div className="p-6 border-b border-r border-white/5 flex flex-col gap-1 hover:bg-white/[0.02]">
                    <span className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold">Total Holding</span>
                    <span className="text-xl font-black text-white font-mono">{holdingAmount > 0 ? holdingAmount : '-'}</span>
                    <span className="text-xs text-zinc-600 font-mono">{holdingValue > 0 ? formatCurrency(holdingValue) : ''}</span>
                </div>
                <div className="p-6 border-b border-white/5 flex flex-col gap-1 hover:bg-white/[0.02]">
                    <span className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold">Average Price</span>
                    <span className="text-xl font-black text-white font-mono">{holdingAmount > 0 ? formatCurrency(avgPrice) : '-'}</span>
                    <span className="text-xs text-zinc-600 font-mono opacity-80">-</span>
                </div>
                <div className="p-6 border-r border-white/5 flex flex-col gap-1 hover:bg-white/[0.02] bg-white/[0.01]">
                    <span className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold">Unrealized P/L</span>
                    <span className={`text-xl font-black font-mono ${holdingAmount > 0 ? (isPnlPositive ? 'text-[#bef264] shadow-[0_0_15px_rgba(190,242,100,0.1)]' : 'text-rose-500') : 'text-zinc-600'}`}>
                        {holdingAmount > 0 ? (isPnlPositive ? '+' : '') + formatCurrency(unrealizedPnl) : '-'}
                    </span>
                    <span className={`text-xs font-mono opacity-80 ${isPnlPositive ? 'text-[#bef264]' : 'text-rose-500'}`}>
                        {holdingAmount > 0 ? (isPnlPositive ? '+' : '') + unrealizedPnlPct.toFixed(2) + '%' : ''}
                    </span>
                </div>
                <div className="p-6 border-white/5 flex flex-col gap-1 hover:bg-white/[0.02]">
                    <span className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold">Volatility (30D)</span>
                    <span className="text-xl font-black text-white font-mono">{volatility}%</span>
                    <span className="text-xs text-zinc-600 font-mono tracking-tight uppercase">Est. Risk Band</span>
                </div>
            </div>

            {/* Footer Actions */}
            <div className="p-4 border-t border-white/5 bg-[#161616] flex justify-between items-center group-hover:bg-[#1A1A1A] transition-colors">
                <button className="flex items-center gap-2 text-[10px] text-zinc-400 font-bold uppercase tracking-widest hover:text-white transition-colors">
                    <BarChart2 className="w-3.5 h-3.5" />
                    Detailed Report
                </button>
                <div className="flex gap-2">
                    <button className="w-7 h-7 rounded bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 hover:text-white text-zinc-400 transition-colors">
                        <span className="text-sm font-bold leading-none">+</span>
                    </button>
                    <button className="w-7 h-7 rounded bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 hover:text-white text-zinc-400 transition-colors">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>
        </div>
    )
}
