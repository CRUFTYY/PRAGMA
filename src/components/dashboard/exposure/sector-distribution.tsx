'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { PrivacyMask } from '@/components/ui/privacy-mask'
import { formatCurrency } from '@/lib/finance'

interface SectorDistributionChartProps {
    data: {
        name: string
        value: number
        percentage: number
    }[]
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

export function SectorDistributionChart({ data }: SectorDistributionChartProps) {
    if (data.length === 0 || data.every(d => d.value === 0)) {
        return (
            <div className="h-[300px] flex items-center justify-center text-zinc-500 text-sm italic">
                No hay datos suficientes para mostrar la distribución por sector.
            </div>
        )
    }

    return (
        <div className="h-[300px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart
                    data={data}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
                >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#ffffff0a" />
                    <XAxis type="number" hide />
                    <YAxis 
                        dataKey="name" 
                        type="category" 
                        width={100} 
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#a1a1aa', fontSize: 11, fontWeight: 'bold' }}
                    />
                    <Tooltip
                        cursor={{ fill: '#ffffff05' }}
                        contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '8px', color: '#fff' }}
                        itemStyle={{ color: '#fff' }}
                        formatter={(value: unknown) => {
                            const num = typeof value === 'number' ? value : 0;
                            return [<PrivacyMask key="v" value={formatCurrency(num)} />, 'Valor'];
                        }}
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} fillOpacity={0.8} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    )
}
