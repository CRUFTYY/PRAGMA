
'use client'

import { useState, useMemo } from 'react'
import { calculateCompoundInterest } from '@/lib/simulation-engine'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { TrendingUp, DollarSign, Calendar, Percent } from 'lucide-react'

export function WealthProjection({ initialWealth }: { initialWealth: number }) {
    const [monthlyContribution, setMonthlyContribution] = useState(500)
    const [years, setYears] = useState(10)
    const [rate, setRate] = useState(8) // 8% avg market return

    const data = useMemo(() => {
        return calculateCompoundInterest(initialWealth, monthlyContribution, rate, years)
    }, [initialWealth, monthlyContribution, rate, years])

    const finalValue = data[data.length - 1]?.total || 0
    const finalPrincipal = data[data.length - 1]?.principal || 0
    const finalInterest = finalValue - finalPrincipal

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Controls */}
                <div className="space-y-4 bg-zinc-900/50 p-4 rounded-xl border border-zinc-800">
                    <div>
                        <label className="text-xs text-zinc-500 font-bold uppercase flex items-center gap-2 mb-2">
                            <DollarSign className="w-3 h-3" /> Aporte Mensual
                        </label>
                        <div className="flex items-center gap-2">
                            <input
                                type="range"
                                min="0"
                                max="10000"
                                step="50"
                                value={monthlyContribution}
                                onChange={(e) => setMonthlyContribution(Number(e.target.value))}
                                className="w-full accent-green-500 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
                            />
                            <span className="text-white font-mono min-w-[60px] text-right">${monthlyContribution}</span>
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
                            <span className="text-white font-mono min-w-[60px] text-right">{years}</span>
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
                            <span className="text-white font-mono min-w-[60px] text-right">{rate}%</span>
                        </div>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="md:col-span-2 grid grid-cols-2 gap-4">
                    <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 flex flex-col justify-between">
                        <span className="text-zinc-500 text-xs uppercase font-bold">Total Proyectado</span>
                        <span className="text-3xl font-bold text-white tracking-tighter">
                            ${new Intl.NumberFormat('en-US').format(finalValue)}
                        </span>
                        <span className="text-xs text-green-400 flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" /> Futuro
                        </span>
                    </div>
                    <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 flex flex-col justify-between">
                        <span className="text-zinc-500 text-xs uppercase font-bold">Interés Compuesto</span>
                        <span className="text-3xl font-bold text-blue-400 tracking-tighter">
                            +${new Intl.NumberFormat('en-US').format(finalInterest)}
                        </span>
                        <span className="text-xs text-zinc-500">
                            Dinero generado por tu dinero
                        </span>
                    </div>
                </div>
            </div>

            {/* Chart */}
            <div className="h-64 w-full bg-zinc-900/30 border border-zinc-800 rounded-xl p-4">
                <ResponsiveContainer width="100%" height="100%">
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
                            tickFormatter={(val) => `$${val / 1000}k`}
                            stroke="#52525b"
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                        />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px' }}
                            formatter={(val: number | undefined) => [
                                typeof val === 'number' ? `$${new Intl.NumberFormat('en-US').format(val)}` : '$0',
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
    )
}
