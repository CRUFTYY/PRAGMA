'use client'

import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts'

interface Props {
    data: { week: string; usuarios: number }[]
}

export function UserGrowthChart({ data }: Props) {
    if (data.every((d) => d.usuarios === 0)) {
        return (
            <div className="flex-1 flex items-center justify-center border border-dashed border-[var(--pv2-line)] rounded-xl bg-white/[0.02]">
                <span className="text-[var(--pv2-muted)] text-xs">Sin datos de registros aún</span>
            </div>
        )
    }

    return (
        <div className="flex-1 min-h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <defs>
                        <linearGradient id="adminGradUsuarios" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#34d399" stopOpacity={0.28} />
                            <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="week" tick={{ fill: '#9aa39d', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#9aa39d', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: '#101312',
                            borderColor: 'rgba(255,255,255,0.16)',
                            borderRadius: 10,
                            fontFamily: 'var(--pv2-font-mono)',
                            fontSize: 12,
                            color: '#f8faf8',
                        }}
                        formatter={(value) => [(value as number) ?? 0, 'Usuarios']}
                    />
                    <Area type="monotone" dataKey="usuarios" stroke="#34d399" strokeWidth={2} fill="url(#adminGradUsuarios)" />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    )
}
