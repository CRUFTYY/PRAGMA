'use client'

import { useState, useTransition } from 'react'
import { motion } from 'framer-motion'
import { fetchAssetChartData, TimeRange } from '@/app/dashboard/analytics/actions'
import { formatCurrency } from '@/lib/finance'

export function MainChartCard({ symbol, initialData }: { symbol: string, initialData: any }) {
    const [range, setRange] = useState<TimeRange>('1D')
    const [data, setData] = useState(initialData)
    const [isPending, startTransition] = useTransition()

    const handleRangeChange = (newRange: TimeRange) => {
        setRange(newRange)
        startTransition(async () => {
            const newData = await fetchAssetChartData(symbol, newRange)
            setData(newData)
        })
    }

    const price = data?.meta?.regularMarketPrice || 0
    const prevClose = data?.meta?.previousClose || price
    const change = price - prevClose
    const changePercent = prevClose > 0 ? (change / prevClose) * 100 : 0
    const isPositive = change >= 0

    // Build SVG Path
    const prices = data?.prices || []
    const minPrice = Math.min(...prices)
    const maxPrice = Math.max(...prices)
    const rangePrice = maxPrice - minPrice || 1

    let pathD = "M 0 100 L 100 100 Z"
    let lineD = ""

    if (prices.length > 0) {
        const points = prices.map((p: number, i: number) => {
            const x = (i / (prices.length - 1)) * 100
            // give 15% padding bottom and 5% top to avoid cutoff
            const y = 85 - (((p - minPrice) / rangePrice) * 75)
            return `${x},${y}`
        })
        
        lineD = `M ${points.join(' L ')}`
        pathD = `${lineD} L 100 100 L 0 100 Z`
    }

    const neonColor = isPositive ? '#bef264' : '#f43f5e'

    return (
        <div className="bg-[#121212] border border-white/5 rounded-xl flex flex-col shadow-lg lg:h-[420px] hover:border-white/10 transition-colors group relative overflow-hidden">
            {isPending && (
                <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px] z-20 flex items-center justify-center rounded-xl">
                    <div className="w-8 h-8 rounded-full border-2 border-t-[#bef264] border-r-[#bef264] border-transparent animate-spin"></div>
                </div>
            )}
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-4 z-10 p-6 pb-0">
                <div className="flex flex-col">
                    <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2">Global Liquidity Index</span>
                    <div className="flex items-baseline gap-4">
                        <h2 className="text-3xl lg:text-4xl font-black text-white font-mono tracking-tighter">{formatCurrency(price)}</h2>
                        <span className={`text-sm lg:text-base font-bold font-mono ${isPositive ? 'text-[#bef264]' : 'text-rose-500'}`}>
                            {isPositive ? '+' : ''}{formatCurrency(change)} ({isPositive ? '+' : ''}{changePercent.toFixed(2)}%)
                        </span>
                    </div>
                </div>
                
                {/* Time Selectors */}
                <div className="flex gap-1 md:gap-2">
                    {(['1H', '1D', '1W', '1M', 'ALL'] as TimeRange[]).map((t) => (
                        <button 
                            key={t} 
                            onClick={() => handleRangeChange(t)}
                            className={`px-3 py-1.5 text-[10px] font-black rounded-md uppercase tracking-wider transition-all duration-300 ${
                                range === t 
                                ? 'text-[#bef264] bg-[#bef264]/10 border border-[#bef264]/30 shadow-[0_0_12px_rgba(190,242,100,0.15)]' 
                                : 'text-zinc-600 hover:text-white border border-transparent'
                            }`}
                        >
                            {t}
                        </button>
                    ))}
                </div>
            </div>

            {/* Simulated Chart Area using SVG */}
            <div className="flex-1 relative w-full h-full flex flex-col justify-end mt-4 px-6 pb-6">
                {/* Y-Axis scale pseudo-labels */}
                <div className="absolute left-6 top-0 h-full w-12 flex flex-col justify-between text-[9px] font-mono text-zinc-600 font-bold z-0 pb-6 pointer-events-none">
                    <span>{formatCurrency(maxPrice)}</span>
                    <span>{formatCurrency(minPrice + (rangePrice * 0.66))}</span>
                    <span>{formatCurrency(minPrice + (rangePrice * 0.33))}</span>
                    <span>{formatCurrency(minPrice)}</span>
                </div>

                <div className="absolute inset-0 w-full h-full mt-10 overflow-hidden flex items-end ml-16 mr-6 mb-6">
                    {/* Background Grid Lines */}
                    <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                        <div className="w-full h-[1px] bg-white/[0.02]"></div>
                        <div className="w-full h-[1px] bg-white/[0.02]"></div>
                        <div className="w-full h-[1px] bg-white/[0.02]"></div>
                        <div className="w-full h-[1px] bg-white/[0.02]"></div>
                    </div>

                    {/* SVG Chart */}
                    <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
                        <defs>
                            <linearGradient id="chartGradientPos" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#bef264" stopOpacity="0.3" />
                                <stop offset="50%" stopColor="#bef264" stopOpacity="0.1" />
                                <stop offset="100%" stopColor="#bef264" stopOpacity="0" />
                            </linearGradient>
                            <linearGradient id="chartGradientNeg" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.3" />
                                <stop offset="50%" stopColor="#f43f5e" stopOpacity="0.1" />
                                <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
                            </linearGradient>
                        </defs>
                        {prices.length > 0 && (
                            <>
                                <motion.path 
                                    d={pathD}
                                    fill={`url(#${isPositive ? 'chartGradientPos' : 'chartGradientNeg'})`}
                                    initial={{ opacity: 0, y: 50 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    key={`fill-${range}-${symbol}`}
                                    transition={{ duration: 0.5, ease: "easeOut" }}
                                />
                                <motion.path 
                                    d={lineD}
                                    fill="none"
                                    stroke={neonColor}
                                    strokeWidth="1.5"
                                    vectorEffect="non-scaling-stroke"
                                    style={{ filter: `drop-shadow(0px 0px 8px ${neonColor}88)` }}
                                    initial={{ pathLength: 0 }}
                                    animate={{ pathLength: 1 }}
                                    key={`line-${range}-${symbol}`}
                                    transition={{ duration: 1, ease: "easeOut" }}
                                />
                            </>
                        )}
                    </svg>
                </div>
            </div>
        </div>
    )
}
