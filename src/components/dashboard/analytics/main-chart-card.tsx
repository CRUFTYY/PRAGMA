'use client'

import { useState, useEffect, useTransition, useRef } from 'react'
import { m, AnimatePresence } from 'framer-motion'
import { transitions } from '@/lib/motion'
import { fetchAssetChartData, TimeRange } from '@/app/dashboard/analytics/actions'
import { formatCurrency } from '@/lib/finance'

export function MainChartCard({ symbol, initialData, averageCost }: { symbol: string, initialData: any, averageCost?: number }) {
    const [range, setRange] = useState<TimeRange>('1D')
    const [data, setData] = useState(initialData)
    const [isPending, startTransition] = useTransition()
    
    // Selection and Dimensions state
    const [selection, setSelection] = useState<{ start: number, end: number } | null>(null)
    const [isSelecting, setIsSelecting] = useState(false)
    const [dimensions, setDimensions] = useState({ width: 0, height: 0 })
    
    // Ref for the entire card to detect clicks outside
    const cardRef = useRef<HTMLDivElement>(null)
    // The ref strictly maps to the SVG drawing container for accurate coordinate mapping
    const chartAreaRef = useRef<HTMLDivElement>(null)

    // Sync dimensions using ResizeObserver
    useEffect(() => {
        if (!chartAreaRef.current) return
        const observer = new ResizeObserver((entries) => {
            const entry = entries[0]
            if (entry) {
                setDimensions({
                    width: entry.contentRect.width,
                    height: entry.contentRect.height
                })
            }
        })
        observer.observe(chartAreaRef.current)
        return () => observer.disconnect()
    }, [])

    // Sync data when symbol changes
    useEffect(() => {
        setData(initialData)
        setRange('1D')
        setSelection(null)
    }, [symbol, initialData])

    const handleRangeChange = (newRange: TimeRange) => {
        setRange(newRange)
        setSelection(null)
        startTransition(async () => {
            const newData = await fetchAssetChartData(symbol, newRange)
            setData(newData)
        })
    }

    const getIndexFromX = (clientX: number) => {
        if (!chartAreaRef.current || dimensions.width === 0) return -1
        const rect = chartAreaRef.current.getBoundingClientRect()
        const x = Math.max(0, Math.min(clientX - rect.left, rect.width))
        const prices = data?.prices || []
        if (prices.length < 2) return 0
        const index = Math.round((x / rect.width) * (prices.length - 1))
        return index
    }

    const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
        // Prevent event propagation during chart interaction to avoid triggering "click outside" listeners if nested
        const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX
        const index = getIndexFromX(clientX)
        if (index === -1) return
        setIsSelecting(true)
        setSelection({ start: index, end: index })
    }

    const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
        if (!isSelecting) return
        const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX
        const index = getIndexFromX(clientX)
        if (index === -1) return
        setSelection(prev => prev ? { ...prev, end: index } : null)
    }

    const stopSelecting = () => setIsSelecting(false)

    // Keydown and Click-Outside Listeners for Selection Cleanup
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setSelection(null)
        }

        const handleClickOutside = (e: MouseEvent | TouchEvent) => {
            // Only clear selection if we ARE NOT currently selecting (dragging)
            // and the click actually happened OUTSIDE the entire component card.
            if (!isSelecting && cardRef.current && !cardRef.current.contains(e.target as Node)) {
                setSelection(null)
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        // Using mousedown/touchstart for faster response than 'click'
        document.addEventListener('mousedown', handleClickOutside)
        document.addEventListener('touchstart', handleClickOutside)
        
        return () => {
            window.removeEventListener('keydown', handleKeyDown)
            document.removeEventListener('mousedown', handleClickOutside)
            document.removeEventListener('touchstart', handleClickOutside)
        }
    }, [isSelecting]) // Re-run if selection state changes to ensure closure has latest state

    const price = data?.meta?.regularMarketPrice || 0
    const prevClose = data?.meta?.previousClose || price
    const change = price - prevClose
    const changePercent = prevClose > 0 ? (change / prevClose) * 100 : 0
    const isPositive = change >= 0

    // Build SVG Path in Pixels
    const rawPrices = data?.prices || []
    const validPrices = rawPrices.filter((p: any) => p != null && !isNaN(p) && Math.abs(p) !== Infinity)
    
    // We must have at least 2 valid points to draw a path
    const minPrice = validPrices.length > 0 ? Math.min(...validPrices) : 0
    const maxPrice = validPrices.length > 0 ? Math.max(...validPrices) : 0
    const rangePrice = maxPrice - minPrice || 1
    const { width, height } = dimensions

    let pathD = ""
    let lineD = ""

    if (validPrices.length > 1 && width > 0 && height > 0) {
        // Filter out nulls/NaNs to prevent SVG crashing entirely
        const points: string[] = []
        for (let i = 0; i < validPrices.length; i++) {
            const p = validPrices[i];
            if (p != null && !isNaN(p) && Math.abs(p) !== Infinity) {
                const x = (i / (validPrices.length - 1)) * width
                const safeRangePrice = rangePrice || 1;
                let y = (height * 0.85) - (((p - minPrice) / safeRangePrice) * (height * 0.75))
                // Prevent infinite values in coordinates just in case
                if (isNaN(y) || !isFinite(y)) y = height * 0.85;
                points.push(`${x.toFixed(2)},${y.toFixed(2)}`)
            }
        }

        if (points.length > 0) {
            lineD = `M ${points.join(' L ')}`
            pathD = `${lineD} L ${width} ${height} L 0 ${height} Z`
        }
    }

    const neonColor = isPositive ? '#34d399' : '#f87171'

    const renderTooltipContent = () => {
        if (!selection || !data) return null;
        
        const isSinglePoint = selection.start === selection.end;
        
        if (isSinglePoint) {
            const p = validPrices[selection.start];
            const d = new Date(data.timestamps[selection.start]);
            const formatDate = (date: Date) => date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
            return (
                <>
                    <div className={`font-mono font-bold text-sm text-white`}>
                        {formatCurrency(p)}
                    </div>
                    <div className="h-4 w-[1px] bg-white/10 mx-2 md:mx-3" />
                    <div className="text-micro md:text-xs font-bold text-zinc-400 uppercase tracking-tight">
                        {formatDate(d)}
                    </div>
                </>
            );
        }

        const p1 = validPrices[selection.start]
        const p2 = validPrices[selection.end]
        const diff = p2 - p1
        const perc = (p2 / p1 - 1) * 100
        const d1 = new Date(data.timestamps[selection.start])
        const d2 = new Date(data.timestamps[selection.end])
        const isUp = diff >= 0
        const formatDate = (date: Date) => date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })
        
        return (
            <>
                <div className={`flex items-center gap-1.5 font-mono font-bold text-xs md:text-sm ${isUp ? 'text-emerald-400' : 'text-red-400'}`}>
                    <span>{isUp ? '+' : ''}{formatCurrency(diff)} ({isUp ? '+' : ''}{perc.toFixed(2)}%)</span>
                    <span className="text-xs">{isUp ? '↑' : '↓'}</span>
                </div>
                <div className="h-4 w-[1px] bg-white/10 mx-2 md:mx-3" />
                <div className="text-micro md:text-micro font-bold text-zinc-400 uppercase tracking-tight">
                    {formatDate(d1)} — {formatDate(d2)}
                </div>
            </>
        )
    }

    return (
        <div ref={cardRef} className="min-h-[450px] md:min-h-[420px] lg:h-[420px] w-full bg-surface-2 overflow-visible border border-white/5 rounded-xl shadow-lg hover:border-white/10 transition p-4 md:p-6 flex flex-col relative group">
            
            {/* Loading Overlay */}
            {isPending && (
                <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px] z-50 flex items-center justify-center rounded-xl pointer-events-auto">
                    <div className="w-8 h-8 rounded-full border-2 border-t-emerald-400 border-r-emerald-400 border-transparent animate-spin"></div>
                </div>
            )}

            {/* HEADER AREA */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 z-30 mb-6 w-full">
                <div className="flex flex-col w-full md:w-auto">
                    <span className="text-micro text-zinc-500 uppercase tracking-widest font-bold mb-2">Global Liquidity Index</span>
                    <div className="flex items-baseline gap-2 md:gap-4 flex-wrap w-full">
                        <h2 className="text-3xl md:text-4xl font-black text-white font-mono tracking-tighter">{formatCurrency(price)}</h2>
                        <span className={`text-sm md:text-base font-bold font-mono ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                            {isPositive ? '+' : ''}{formatCurrency(change)} ({isPositive ? '+' : ''}{changePercent.toFixed(2)}%)
                        </span>
                    </div>
                </div>
                
                <div className="flex flex-wrap gap-1 md:gap-2 w-full md:w-auto mt-2 md:mt-0">
                    {(['1H', '1D', '1W', '1M', 'ALL'] as TimeRange[]).map((t) => (
                        <button 
                            key={t} 
                            onClick={(e) => {
                                // Prevent triggering the click-outside cleanup
                                e.stopPropagation();
                                handleRangeChange(t);
                            }}
                            className={`px-3 py-1.5 text-micro md:text-xs font-black rounded-md uppercase tracking-wider transition duration-300 relative ${
                                range === t 
                                ? 'text-emerald-400 bg-emerald-400/10 border border-emerald-400/30 shadow-[0_0_12px_rgba(52,211,153,0.15)] z-40' 
                                : 'text-zinc-500 hover:text-white border border-transparent z-40'
                            } pointer-events-auto flex-1 md:flex-none text-center`}
                        >
                            {t}
                        </button>
                    ))}
                </div>
            </div>

            {/* CHART INTERACTIVE FLEX-1 AREA */}
            <div className="flex-1 min-h-[250px] w-full relative flex z-20 touch-none">
                
                {/* Fixed Y-Axis Container */}
                <div className={`w-[56px] md:w-[76px] h-[calc(100%-24px)] flex flex-col justify-between text-micro md:text-[14px] font-mono text-zinc-500 font-bold z-10 pointer-events-none transition-opacity duration-300 ${selection ? 'opacity-10' : 'opacity-100'} pb-2 shrink-0 pr-2`}>
                    <span>{formatCurrency(maxPrice)}</span>
                    <span>{formatCurrency(minPrice + (rangePrice * 0.66))}</span>
                    <span>{formatCurrency(minPrice + (rangePrice * 0.33))}</span>
                    <span>{formatCurrency(minPrice)}</span>
                </div>

                {/* Dynamic Y-Axis Labels */}
                <AnimatePresence>
                    {selection && (
                        <div className="absolute left-0 top-0 h-full w-[56px] md:w-[76px] z-50 pointer-events-none">
                            {[selection.start, selection.end].map((idx, i) => {
                                if (selection.start === selection.end && i === 1) return null;
                                const p = validPrices[idx]
                                const y = (height * 0.85) - (((p - minPrice) / rangePrice) * (height * 0.75))
                                return (
                                    <m.div 
                                        key={`dynamic-label-${idx}-${i}`}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -10 }}
                                        className={`absolute text-black text-[12px] md:text-[15px] font-black font-mono px-1 md:px-2 py-0.5 rounded-md whitespace-nowrap z-50 left-0 ${
                                            isPositive
                                                ? 'bg-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.6)]'
                                                : 'bg-red-400 shadow-[0_0_15px_rgba(248,113,113,0.6)]'
                                        }`}
                                        style={{ top: `${y}px`, transform: 'translateY(-50%)' }}
                                    >
                                        {formatCurrency(p)}
                                    </m.div>
                                )
                            })}
                        </div>
                    )}
                </AnimatePresence>

                {/* SVG Chart Core Drawing Area */}
                <div
                    ref={chartAreaRef}
                    role="img"
                    aria-label={`Gráfico de precio de ${symbol}. Arrastrá o tocá para seleccionar un rango de fechas.`}
                    className="flex-1 min-w-0 min-h-[250px] w-full h-full relative cursor-crosshair overflow-visible touch-none z-20"
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={stopSelecting}
                    onMouseLeave={stopSelecting}
                    onTouchStart={handleMouseDown}
                    onTouchMove={handleMouseMove}
                    onTouchEnd={stopSelecting}
                >
                    {/* Background Grid Lines */}
                    <div className="absolute inset-0 top-0 h-[calc(100%-24px)] flex flex-col justify-between pointer-events-none opacity-20 z-0">
                        <div className="w-full h-[1px] bg-white/[0.1]"></div>
                        <div className="w-full h-[1px] bg-white/[0.1]"></div>
                        <div className="w-full h-[1px] bg-white/[0.1]"></div>
                        <div className="w-full h-[1px] bg-white/[0.1]"></div>
                    </div>

                    {/* Colored Fill and Stroke Area */}
                    <svg className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-10" viewBox={`0 0 ${width} ${height}`}>
                        <defs>
                            <linearGradient id="chartGradientPos" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#34d399" stopOpacity="0.3" />
                                <stop offset="50%" stopColor="#34d399" stopOpacity="0.1" />
                                <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
                            </linearGradient>
                            <linearGradient id="chartGradientNeg" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#f87171" stopOpacity="0.3" />
                                <stop offset="50%" stopColor="#f87171" stopOpacity="0.1" />
                                <stop offset="100%" stopColor="#f87171" stopOpacity="0" />
                            </linearGradient>
                        </defs>
                        {validPrices.length > 0 && width > 0 && height > 0 && (
                            <>
                                <m.path 
                                    d={pathD}
                                    fill={`url(#${isPositive ? 'chartGradientPos' : 'chartGradientNeg'})`}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    key={`fill-${range}-${symbol}`}
                                    transition={transitions.base}
                                />
                                <path 
                                    d={lineD}
                                    fill="none"
                                    stroke={neonColor}
                                    strokeWidth="2"
                                    strokeLinejoin="round"
                                    strokeLinecap="round"
                                />
                                {averageCost !== undefined && averageCost > 0 && (
                                    <g className="pointer-events-none transition duration-300">
                                        <line 
                                            x1="0" 
                                            y1={(height * 0.85) - (((averageCost - minPrice) / rangePrice) * (height * 0.75))} 
                                            x2={width} 
                                            y2={(height * 0.85) - (((averageCost - minPrice) / rangePrice) * (height * 0.75))} 
                                            stroke="#fcd34d" 
                                            strokeWidth="1.5" 
                                            strokeDasharray="4 4" 
                                            strokeOpacity="0.8"
                                        />
                                        <text 
                                            x="10" 
                                            y={(height * 0.85) - (((averageCost - minPrice) / rangePrice) * (height * 0.75)) - 8} 
                                            fill="#fcd34d" 
                                            fontSize="11" 
                                            fontFamily="monospace" 
                                            fontWeight="bold"
                                            opacity="0.9"
                                        >
                                            Precio Prom. de Compra: {formatCurrency(averageCost)}
                                        </text>
                                    </g>
                                )}
                            </>
                        )}
                    </svg>

                    {/* Selection Visual Overlays */}
                    <svg className="absolute inset-0 w-full h-full overflow-visible pointer-events-none z-20" viewBox={`0 0 ${width} ${height}`}>
                        {selection && width > 0 && height > 0 && (
                            <>
                                {selection.start !== selection.end && (
                                    <rect 
                                        x={Math.min((selection.start / (validPrices.length - 1)) * width, (selection.end / (validPrices.length - 1)) * width)}
                                        y="0"
                                        width={Math.abs(((selection.end - selection.start) / (validPrices.length - 1)) * width)}
                                        height={height}
                                        fill={neonColor}
                                        fillOpacity="0.1"
                                    />
                                )}
                                {[selection.start, selection.end].map((idx, i) => {
                                    if (selection.start === selection.end && i === 1) return null;
                                    const x = (idx / (validPrices.length - 1)) * width
                                    const p = validPrices[idx]
                                    const y = (height * 0.85) - (((p - minPrice) / rangePrice) * (height * 0.75))
                                    return (
                                        <g key={`select-marker-${idx}-${i}`}>
                                            <line 
                                                x1={x} y1="0" x2={x} y2={height}
                                                stroke={neonColor}
                                                strokeWidth="1"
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
                    </svg>

                    {/* Central Tooltip */}
                    <AnimatePresence>
                        {selection && (
                            <m.div 
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="absolute z-[100] pointer-events-none"
                                style={{ 
                                    left: `${Math.max(100, Math.min(width - 100, (Math.min(selection.start, selection.end) + Math.abs(selection.start - selection.end)/2) / (validPrices.length - 1) * width))}px`,
                                    top: '10px',
                                    transform: 'translateX(-50%)'
                                }}
                            >
                                <div className="bg-[#0b0b0b] border border-emerald-400/50 rounded-lg px-2 md:px-3 py-1 md:py-2 shadow-[0_0_30px_rgba(0,0,0,0.8)] flex flex-row items-center justify-center whitespace-nowrap">
                                    {renderTooltipContent()}
                                </div>
                            </m.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    )
}
