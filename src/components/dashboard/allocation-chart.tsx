'use client'

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { memo } from 'react'

interface AllocationChartProps {
    data: {
        name: string
        value: number
    }[]
}

const COLORS = ['#f59e0b', '#3b82f6', '#8b5cf6', '#34d399', '#f87171', '#06b6d4', '#ec4899']

const RADIAN = Math.PI / 180
const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    if (percent < 0.05) return null // Don't label tiny slices
    const radius = outerRadius + 18
    const x = cx + radius * Math.cos(-midAngle * RADIAN)
    const y = cy + radius * Math.sin(-midAngle * RADIAN)

    return (
        <text x={x} y={y} fill="#a1a1aa" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={11} fontWeight={600}>
            {`${(percent * 100).toFixed(0)}%`}
        </text>
    )
}

export const AllocationChart = memo(function AllocationChart({ data }: AllocationChartProps) {
    return (
        <div id="tour-allocation-chart" className="w-full h-[300px] min-h-[300px] [&_.recharts-legend-item-text]:!text-zinc-400 [&_.recharts-legend-item-text]:text-xs [&_.recharts-legend-item-text]:uppercase [&_.recharts-legend-item-text]:tracking-widest">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                        label={renderCustomLabel}
                        labelLine={false}
                        isAnimationActive={true}
                        animationBegin={0}
                        animationDuration={1000}
                        animationEasing="ease-in-out"
                        startAngle={90}
                        endAngle={-270}
                    >
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip
                        content={({ active, payload }: any) => {
                            if (!active || !payload?.length) return null
                            const total = data.reduce((acc, item) => acc + item.value, 0)
                            const val = Number(payload[0].value) || 0
                            const percent = total > 0 ? (val / total) * 100 : 0
                            return (
                                <div style={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '8px', padding: '6px 12px' }}>
                                    <span style={{ color: '#fff', fontWeight: 600, fontSize: 13 }}>
                                        {payload[0].name} &nbsp;{percent.toFixed(1)}%
                                    </span>
                                </div>
                            )
                        }}
                    />
                    <Legend
                        verticalAlign="bottom"
                        height={36}
                        // Texto estilado desde el contenedor: un formatter que devuelve JSX rompe el aria-label del ícono ("[object Object] legend icon")
                    />
                </PieChart>
            </ResponsiveContainer>
        </div>
    )
})
