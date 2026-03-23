'use client'

import { useState, useEffect, useTransition, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { fetchAssetChartData, TimeRange } from '@/app/dashboard/analytics/actions'
import { formatCurrency } from '@/lib/finance'

export function MainChartCard({ symbol, initialData }: { symbol: string, initialData: any }) {
    const [range, setRange] = useState<TimeRange>('1D')
    const [data, setData] = useState(initialData)
    const [isPending, startTransition] = useTransition()
    
    const [selection, setSelection] = useState<{ start: number, end: number } | null>(null)
    const [isSelecting, setIsSelecting] = useState(false)
    const [dimensions, setDimensions] = useState({ width: 0, height: 0 })
    const containerRef = useRef<HTMLDivElement>(null)

    // Sync dimensions
    useEffect(() => {
        if (!containerRef.current) return
        const observer = new ResizeObserver((entries) => {
            const entry = entries[0]
            if (entry) {
                setDimensions({
                    width: entry.contentRect.width,
                    height: entry.contentRect.height
                })
            }
        })
        observer.observe(containerRef.current)
        return () => observer.disconnect()
    }, [])

    // Sync data when symbol changes (new asset selected)
    useEffect(() => {
        setData(initialData)
        setRange('1D')
    }, [symbol, initialData])

    const handleRangeChange = (newRange: TimeRange) => {
        setRange(newRange)
        setSelection(null) // clear on range change
        startTransition(async () => {
            const newData = await fetchAssetChartData(symbol, newRange)
            setData(newData)
        })
    }

    const getIndexFromX = (clientX: number) => {
        if (!containerRef.current) return -1
        const rect = containerRef.current.getBoundingClientRect()
        const x = Math.max(0, Math.min(clientX - rect.left, rect.width))
        const prices = data?.prices || []
        if (prices.length < 2) return 0
        const index = Math.round((x / rect.width) * (prices.length - 1))
        return index
    }

    const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
        const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
        const index = getIndexFromX(clientX)
        if (index === -1) return
        
        setIsSelecting(true)
        setSelection({ start: index, end: index })
    }

    const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
        if (!isSelecting) return
        const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
        const index = getIndexFromX(clientX)
        if (index === -1) return
        
        setSelection(prev => prev ? { ...prev, end: index } : null)
    }

    const stopSelecting = () => {
        setIsSelecting(false)
    }

    // Also clear selection on click outside or escape
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setSelection(null)
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [])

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

    let pathD = ""
    let lineD = ""

    const { width, height } = dimensions

    if (prices.length > 1 && width > 0) {
        const points = prices.map((p: number, i: number) => {
            const x = (i / (prices.length - 1)) * width
            // give 15% padding bottom and 5% top to avoid cutoff
            const y = (height * 0.85) - (((p - minPrice) / rangePrice) * (height * 0.75))
            return `${x.toFixed(2)},${y.toFixed(2)}`
        })
        
        lineD = `M ${points.join(' L ')}`
        pathD = `${lineD} L ${width} ${height} L 0 ${height} Z`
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

            {/* Chart Area using SVG */}
            <div className="flex-1 relative w-full h-full flex flex-col justify-end mt-4 px-6 pb-6">
                {/* Y-Axis scale pseudo-labels */}
                <div className="absolute left-6 top-0 h-full w-12 flex flex-col justify-between text-[9px] font-mono text-zinc-600 font-bold z-0 pb-6 pointer-events-none">
                    <span>{formatCurrency(maxPrice)}</span>
                    <span>{formatCurrency(minPrice + (rangePrice * 0.66))}</span>
                    <span>{formatCurrency(minPrice + (rangePrice * 0.33))}</span>
                    <span>{formatCurrency(minPrice)}</span>
                </div>

                <div 
                    ref={containerRef}
                    className="absolute inset-0 w-full h-full mt-10 overflow-hidden flex items-end ml-16 mr-6 mb-6 touch-none cursor-crosshair"
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={stopSelecting}
                    onMouseLeave={stopSelecting}
                    onTouchStart={handleMouseDown}
                    onTouchMove={handleMouseMove}
                    onTouchEnd={stopSelecting}
                >
                    {/* Background Grid Lines */}
                    <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                        <div className="w-full h-[1px] bg-white/[0.02]"></div>
                        <div className="w-full h-[1px] bg-white/[0.02]"></div>
                        <div className="w-full h-[1px] bg-white/[0.02]"></div>
                        <div className="w-full h-[1px] bg-white/[0.02]"></div>
                    </div>

                    {/* SVG Chart */}
                    <svg className="absolute inset-0 w-full h-full" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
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
                        {prices.length > 0 && width > 0 && (
                            <>
                                <motion.path 
                                    d={pathD}
                                    fill={`url(#${isPositive ? 'chartGradientPos' : 'chartGradientNeg'})`}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    key={`fill-${range}-${symbol}-${width}`}
                                    transition={{ duration: 0.5, ease: "easeOut" }}
                                />
                                <path 
                                    d={lineD}
                                    fill="none"
                                    stroke={neonColor}
                                    strokeWidth="2"
                                    strokeLinejoin="round"
                                    strokeLinecap="round"
                                    vectorEffect="non-scaling-stroke"
                                    style={{ filter: `drop-shadow(0px 0px 10px ${neonColor}aa)` }}
                                />

                                {/* Selection Overlay */}
                                {selection && (
                                    <>
                                        {/* Highlight Area */}
                                        <rect 
                                            x={Math.min((selection.start / (prices.length - 1)) * width, (selection.end / (prices.length - 1)) * width)}
                                            y="0"
                                            width={Math.abs(((selection.end - selection.start) / (prices.length - 1)) * width)}
                                            height={height}
                                            fill={neonColor}
                                            fillOpacity="0.08"
                                        />

                                        {/* Boundary Lines */}
                                        {[selection.start, selection.end].map((idx, i) => {
                                            const x = (idx / (prices.length - 1)) * width
                                            const p = prices[idx]
                                            const y = (height * 0.85) - (((p - minPrice) / rangePrice) * (height * 0.75))
                                            return (
                                                <g key={`select-${idx}-${i}`}>
                                                    <line 
                                                        x1={x} y1="0" x2={x} y2={height}
                                                        stroke={neonColor}
                                                        strokeWidth="1.5"
                                                        strokeDasharray="4,4"
                                                        strokeOpacity="0.6"
                                                    />
                                                    <circle 
                                                        cx={x} cy={y} r="5"
                                                        fill={neonColor}
                                                        stroke="#000"
                                                        strokeWidth="2"
                                                        style={{ filter: `drop-shadow(0px 0px 8px ${neonColor})` }}
                                                    />
                                                </g>
                                            )
                                        })}
                                    </>
                                )}
                            </>
                        )}
                    </svg>
                </div>

                {/* Range Tooltip */}
                <AnimatePresence>
                    {selection && selection.start !== selection.end && (
                        <motion.div 
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="absolute z-30 pointer-events-none"
                            style={{ 
                                left: `${64 + (Math.min(selection.start, selection.end) + Math.abs(selection.start - selection.end)/2) / (prices.length - 1) * width}px`,
                                top: '20px',
                                transform: 'translateX(-50%)'
                            }}
                        >
                            <div className="bg-black/90 border border-[#bef264]/30 backdrop-blur-md rounded-lg px-3 py-2 shadow-2xl flex items-center gap-3 whitespace-nowrap">
                                {(() => {
                                    const p1 = prices[selection.start]
                                    const p2 = prices[selection.end]
                                    const diff = p2 - p1
                                    const perc = (p2 / p1 - 1) * 100
                                    const d1 = new Date(data.timestamps[selection.start])
                                    const d2 = new Date(data.timestamps[selection.end])
                                    const isUp = diff >= 0
                                    
                                    const formatDate = (d: Date) => d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })

                                    return (
                                        <>
                                            <div className={`flex items-center gap-1.5 font-mono font-bold text-sm ${isUp ? 'text-[#bef264]' : 'text-rose-500'}`}>
                                                <span>{isUp ? '+' : ''}{formatCurrency(diff)} ({isUp ? '+' : ''}{perc.toFixed(2)}%)</span>
                                                <span className="text-xs">{isUp ? '↑' : '↓'}</span>
                                            </div>
                                            <div className="h-4 w-[1px] bg-white/10" />
                                            <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-tight">
                                                {formatDate(d1)} — {formatDate(d2)}
                                            </div>
                                        </>
                                    )
                                })()}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    )
}
