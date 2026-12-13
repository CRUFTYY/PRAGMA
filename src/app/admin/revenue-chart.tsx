'use client'

import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts'

interface Props {
    data: { week: string; ARS: number; USD: number }[]
}

function formatAmount(value: number) {
    if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
    if (value >= 1_000) return `${(value / 1_000).toFixed(0)}K`
    return String(value)
}

export function RevenueChart({ data }: Props) {
    const isEmpty = data.every((d) => d.ARS === 0 && d.USD === 0)

    if (isEmpty) {
        return (
            <div className="flex-1 flex items-center justify-center border border-dashed border-[var(--pv2-line)] rounded-xl bg-white/[0.02]">
                <span className="text-[var(--pv2-muted)] text-xs">Sin ingresos registrados aún</span>
            </div>
        )
    }

    const hasARS = data.some((d) => d.ARS > 0)
    const hasUSD = data.some((d) => d.USD > 0)

    return (
        <div className="flex-1 min-h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="week" tick={{ fill: '#9aa39d', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#9aa39d', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={formatAmount} />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: '#101312',
                            borderColor: 'rgba(255,255,255,0.16)',
                            borderRadius: 10,
                            fontFamily: 'var(--pv2-font-mono)',
                            fontSize: 12,
                            color: '#f8faf8',
                        }}
                        formatter={(value, name) => [
                            `${String(name) === 'ARS' ? '$ ' : 'US$ '}${((value as number) ?? 0).toLocaleString('es-AR')}`,
                            String(name ?? ''),
                        ]}
                    />
                    {(hasARS || (!hasARS && !hasUSD)) && (
                        <Bar dataKey="ARS" fill="#d6be92" radius={[4, 4, 0, 0]} maxBarSize={32} />
                    )}
                    {hasUSD && (
                        <Bar dataKey="USD" fill="#34d399" radius={[4, 4, 0, 0]} maxBarSize={32} />
                    )}
                    {hasARS && hasUSD && <Legend wrapperStyle={{ fontSize: '11px', color: '#9aa39d' }} />}
                </BarChart>
            </ResponsiveContainer>
        </div>
    )
}
