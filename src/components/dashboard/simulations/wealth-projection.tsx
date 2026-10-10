
'use client'

import { useState, useMemo, useEffect, useRef } from 'react'
import { calculateCompoundInterest } from '@/lib/simulation-engine'
import { useRates } from '@/context/price-context'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { TrendingUp, DollarSign, Calendar, Percent } from 'lucide-react'

interface WealthProjectionProps {
    initialWealth: number
    currency?: 'USD' | 'ARS'
}

function formatValue(value: number, currency: string): string {
    if (currency === 'ARS') {
        return `ARS ${new Intl.NumberFormat('es-AR').format(Math.round(value))}`
    }
    return `$${new Intl.NumberFormat('en-US').format(Math.round(value))}`
}

function formatAxisValue(value: number, currency: string): string {
    if (value >= 1_000_000) {
        return `${currency === 'ARS' ? '' : '$'}${(value / 1_000_000).toFixed(1)}M`
    }
    return `${currency === 'ARS' ? '' : '$'}${Math.round(value / 1000)}k`
}

function EditableValue({ value, onChange, prefix = '', suffix = '', allowDecimals = true }: { value: number, onChange: (val: number) => void, prefix?: string, suffix?: string, allowDecimals?: boolean }) {
    const [isEditing, setIsEditing] = useState(false)
    // Limit decimals if allowed, otherwise use integer
    const format = (v: number) => allowDecimals ? Number(v.toFixed(3)).toString() : Math.round(v).toString()
    const [inputValue, setInputValue] = useState(format(value))

    useEffect(() => {
        setInputValue(format(value))
    }, [value, allowDecimals])

    if (isEditing) {
        return (
            <input
                type="number"
                step={allowDecimals ? "0.001" : "1"}
                autoFocus
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onBlur={() => {
                    setIsEditing(false)
                    const num = parseFloat(inputValue)
                    if (!isNaN(num)) {
                        onChange(allowDecimals ? Number(num.toFixed(3)) : Math.round(num))
                    }
                }}
                onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                        setIsEditing(false)
                        const num = parseFloat(inputValue)
                        if (!isNaN(num)) {
                            onChange(allowDecimals ? Number(num.toFixed(3)) : Math.round(num))
                        }
                    }
                }}
                className="bg-zinc-800 text-white font-mono text-xs w-28 px-1 py-0.5 rounded border border-green-500/50 outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
            />
        )
    }

    return (
        <span
            onClick={() => setIsEditing(true)}
            className="text-white font-mono min-w-[60px] text-right text-xs cursor-pointer hover:bg-zinc-800 rounded px-1 transition-colors border border-transparent hover:border-zinc-700 decoration-dotted underline underline-offset-4 decoration-zinc-600"
        >
            {prefix}{new Intl.NumberFormat('en-US').format(allowDecimals ? value : Math.round(value))}{suffix}
        </span>
    )
}

export function WealthProjection({ initialWealth, currency = 'USD' }: WealthProjectionProps) {
    const isARS = currency === 'ARS'
    const { dolarRates } = useRates()
    const mepRate = dolarRates?.bolsa?.venta || dolarRates?.contadoconliqui?.venta || 1400

    const [inputWealth, setInputWealth] = useState(Math.round(initialWealth))
    const [monthlyContribution, setMonthlyContribution] = useState(isARS ? 500 * mepRate : 500)
    const [years, setYears] = useState(10)
    const [rate, setRate] = useState(8)

    // Initialize inputWealth only once or when it was 0, to avoid overwriting user edits on live price ticks
    const hasInitialized = useRef(false)
    const lastCurrency = useRef(currency)
    
    useEffect(() => {
        // Update if it's the first time we get a valid value, OR if the currency changed.
        if ((!hasInitialized.current && initialWealth > 0) || lastCurrency.current !== currency) {
            setInputWealth(Math.round(initialWealth))
            
            // Adjust monthly contribution state based on currency toggle
            if (hasInitialized.current && lastCurrency.current !== currency) {
                if (currency === 'ARS') {
                    setMonthlyContribution(prev => prev * mepRate)
                } else if (currency === 'USD') {
                    setMonthlyContribution(prev => prev / mepRate)
                }
            }
            
            hasInitialized.current = true
            lastCurrency.current = currency
        }
    }, [initialWealth, currency, mepRate])

    const data = useMemo(() => {
        return calculateCompoundInterest(inputWealth, monthlyContribution, rate, years)
    }, [inputWealth, monthlyContribution, rate, years])

    const finalValue = data[data.length - 1]?.total || 0
    const finalPrincipal = data[data.length - 1]?.principal || 0
    const finalInterest = finalValue - finalPrincipal
    // Slider limits based on currency
    const maxWealth = isARS ? 100_000 * mepRate : 100_000;
    const wealthStep = isARS ? 1_000 * (mepRate / 1000) * 100 : 1000; // Roughly proportional steps
    const contributionMax = isARS ? 10_000 * mepRate : 10_000;
    const contributionStep = isARS ? 50 * (mepRate / 1000) * 100 : 50;

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Controls */}
                <div className="space-y-4 bg-zinc-900/50 p-4 rounded-xl border border-zinc-800">
                    <p className="text-micro text-zinc-500 italic mb-2">Haz clic en los números para editarlos directamente.</p>
                    
                    <div>
                        <label className="text-xs text-zinc-500 font-bold uppercase flex items-center gap-2 mb-2">
                            <TrendingUp className="w-3 h-3 text-emerald-400" /> Aporte Inicial
                        </label>
                        <div className="flex items-center gap-2">
                            <input
                                type="range"
                                min="0"
                                max={maxWealth}
                                step={wealthStep}
                                value={inputWealth}
                                onChange={(e) => setInputWealth(Number(e.target.value))}
                                className="w-full accent-emerald-500 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
                            />
                            <EditableValue 
                                value={inputWealth} 
                                onChange={setInputWealth} 
                                prefix={isARS ? 'ARS ' : '$'} 
                                allowDecimals={false}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="text-xs text-zinc-500 font-bold uppercase flex items-center gap-2 mb-2">
                            <DollarSign className="w-3 h-3" /> Aporte Mensual
                        </label>
                        <div className="flex items-center gap-2">
                            <input
                                type="range"
                                min="0"
                                max={contributionMax}
                                step={contributionStep}
                                value={monthlyContribution}
                                onChange={(e) => setMonthlyContribution(Number(e.target.value))}
                                className="w-full accent-green-500 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
                            />
                            <EditableValue 
                                value={monthlyContribution} 
                                onChange={setMonthlyContribution} 
                                prefix={isARS ? 'ARS ' : '$'} 
                            />
                        </div>
                    </div>

                    <div>
                        <label className="text-xs text-zinc-500 font-bold uppercase flex items-center gap-2 mb-2">
                            <Calendar className="w-3 h-3" /> Plazo (Años)
                        </label>
                        <div className="flex items-center gap-2">
                            <input
                                type="range"
                                min="1"
                                max="50"
                                step="1"
                                value={years}
                                onChange={(e) => setYears(Number(e.target.value))}
                                className="w-full accent-blue-500 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
                            />
                            <EditableValue 
                                value={years} 
                                onChange={setYears} 
                            />
                        </div>
                    </div>

                    <div>
                        <label className="text-xs text-zinc-500 font-bold uppercase flex items-center gap-2 mb-2">
                            <Percent className="w-3 h-3" /> Retorno Anual
                        </label>
                        <div className="flex items-center gap-2">
                            <input
                                type="range"
                                min="1"
                                max="100" // Crypto degen mode
                                step="1"
                                value={rate}
                                onChange={(e) => setRate(Number(e.target.value))}
                                className="w-full accent-purple-500 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
                            />
                            <EditableValue 
                                value={rate} 
                                onChange={setRate} 
                                suffix="%" 
                            />
                        </div>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="md:col-span-2 grid grid-cols-2 gap-4">
                    <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 flex flex-col justify-between">
                        <span className="text-zinc-500 text-xs uppercase font-bold">Total Proyectado</span>
                        <span className="text-3xl font-bold text-white tracking-tighter">
                            {formatValue(finalValue, currency)}
                        </span>
                        <div className="flex flex-col gap-0.5">
                            <span className="text-xs text-emerald-400 flex items-center gap-1">
                                <TrendingUp className="w-3 h-3" /> Futuro
                            </span>
                            {isARS && (
                                <span className="text-micro text-zinc-500 font-mono">
                                    ≈ USD ${new Intl.NumberFormat('en-US').format(Math.round(finalValue / mepRate))}
                                </span>
                            )}
                        </div>
                    </div>
                    <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 flex flex-col justify-between">
                        <span className="text-zinc-500 text-xs uppercase font-bold">Interés Compuesto</span>
                        <span className="text-3xl font-bold text-blue-400 tracking-tighter">
                            +{formatValue(finalInterest, currency)}
                        </span>
                        <div className="flex flex-col gap-0.5">
                            <span className="text-xs text-zinc-500">
                                Dinero generado por tu dinero
                            </span>
                            {isARS && (
                                <span className="text-micro text-zinc-500 font-mono">
                                    ≈ USD ${new Intl.NumberFormat('en-US').format(Math.round(finalInterest / mepRate))}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Chart */}
            <div className="h-64 w-full bg-zinc-900/30 border border-zinc-800 rounded-xl p-4">
                <div className="w-full h-full min-h-[300px]">
                    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                        <AreaChart data={data}>
                            <defs>
                                <linearGradient id="colorInterest" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.8} />
                                    <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorPrincipal" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#4ade80" stopOpacity={0.8} />
                                    <stop offset="95%" stopColor="#4ade80" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <XAxis dataKey="year" hide />
                            <YAxis
                                orientation="right"
                                tickFormatter={(val) => formatAxisValue(val, currency)}
                                stroke="#52525b"
                                fontSize={11}
                                tickLine={false}
                                axisLine={false}
                            />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px' }}
                                formatter={(val: number | undefined) => [
                                    typeof val === 'number' ? formatValue(val, currency) : '$0',
                                    ''
                                ]}
                                labelStyle={{ color: '#a1a1aa' }}
                            />
                            <CartesianGrid strokeDasharray="3 3" opacity={0.1} vertical={false} />
                            <Area
                                type="monotone"
                                dataKey="total"
                                stroke="#60a5fa"
                                fillOpacity={1}
                                fill="url(#colorInterest)"
                                name="Total"
                            />
                            <Area
                                type="monotone"
                                dataKey="principal"
                                stroke="#4ade80"
                                fillOpacity={1}
                                fill="url(#colorPrincipal)"
                                name="Capital Aportado"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>
            {/* Chart Legend */}
            <div className="flex items-center justify-center gap-6 pt-2">
                <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-400"></div>
                    <span className="text-micro text-zinc-500 font-medium uppercase tracking-wider">Total Proyectado</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-green-400"></div>
                    <span className="text-micro text-zinc-500 font-medium uppercase tracking-wider">Capital Aportado</span>
                </div>
            </div>
        </div>
    )
}
