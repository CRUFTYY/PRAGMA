
'use client'

import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from 'recharts'
import { useState } from 'react'

interface ChartData {
    date: string
    portfolio: number
    spy: number
    btc: number
}

interface BenchmarkChartProps {
    data: ChartData[]
}

export function BenchmarkChart({ data }: BenchmarkChartProps) {
    if (!data || data.length === 0) return <div className="h-64 flex items-center justify-center text-zinc-500">Sin datos</div>

    return (
        <div className="w-full h-64 min-h-[16rem]">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <LineChart data={data}>
                    <XAxis dataKey="date" hide />
                    <YAxis
                        tickFormatter={(val) => `${val}%`}
                        stroke="#71717a"
                        fontSize={11}
                        domain={['auto', 'auto']}
                    />
                    <Tooltip
                        contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a' }}
                        itemStyle={{ fontSize: 12 }}
                        formatter={(value: number | undefined) => [
                            typeof value === 'number' ? `${value.toFixed(2)}%` : '0.00%',
                            ''
                        ]}
                        labelStyle={{ color: '#a1a1aa' }}
                    />
                    <Legend />
                    <Line
                        type="monotone"
                        dataKey="portfolio"
                        name="Tu Portafolio"
                        stroke="#4ade80"
                        strokeWidth={2}
                        dot={false}
                    />
                    <Line
                        type="monotone"
                        dataKey="spy"
                        name="S&P 500"
                        stroke="#71717a"
                        strokeWidth={2}
                        strokeDasharray="5 5"
                        dot={false}
                    />
                    <Line
                        type="monotone"
                        dataKey="btc"
                        name="Bitcoin"
                        stroke="#f97316"
                        strokeWidth={2}
                        strokeDasharray="3 3"
                        dot={false}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    )
}
