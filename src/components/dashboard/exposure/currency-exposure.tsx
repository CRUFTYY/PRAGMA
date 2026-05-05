'use client'

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { PieChart as PieChartIcon } from 'lucide-react'
import { PrivacyMask } from '@/components/ui/privacy-mask'
import { formatCurrency } from '@/lib/finance'
import { EmptyState } from '@/components/ui/empty-state'

interface CurrencyExposureChartProps {
    data: {
        name: string
        value: number
        percentage: number
        color: string
    }[]
}

export function CurrencyExposureChart({ data }: CurrencyExposureChartProps) {
    if (data.every(d => d.value === 0)) {
        return (
            <div className="mt-4">
                <EmptyState
                    icon={PieChartIcon}
                    title="Sin Exposición"
                    description="No hay datos suficientes para calcular la exposición por divisa. Añade posiciones a tu portafolio."
                    action={{ label: "Añadir Transacción", href: "/dashboard/transactions/add" }}
                />
            </div>
        )
    }

    return (
        <div className="h-[300px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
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
                    >
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8} />
                        ))}
                    </Pie>
                    <Tooltip 
                        contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '8px', color: '#fff' }}
                        itemStyle={{ color: '#fff' }}
                        formatter={(value: any) => {
                            const num = typeof value === 'number' ? value : 0;
                            return [<PrivacyMask value={formatCurrency(num)} />, 'Valor'];
                        }}
                    />
                    <Legend 
                        layout="vertical" 
                        verticalAlign="middle" 
                        align="right"
                        formatter={(value, entry: any) => (
                            <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">
                                {value} ({entry.payload.percentage.toFixed(1)}%)
                            </span>
                        )}
                    />
                </PieChart>
            </ResponsiveContainer>
        </div>
    )
}
