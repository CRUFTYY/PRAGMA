"use client"

import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts"

interface Props {
    data: { week: string; usuarios: number }[]
}

export function UserGrowthChart({ data }: Props) {
    if (data.every(d => d.usuarios === 0)) {
        return (
            <div className="flex-1 flex items-center justify-center border border-dashed border-white/10 rounded-2xl bg-white/5">
                <span className="text-zinc-600 font-medium text-sm italic">Sin datos de registros aún</span>
            </div>
        )
    }

    return (
        <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                    <defs>
                        <linearGradient id="gradUsuarios" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
                    <XAxis
                        dataKey="week"
                        tick={{ fill: "#52525b", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                    />
                    <YAxis
                        tick={{ fill: "#52525b", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        allowDecimals={false}
                    />
                    <Tooltip
                        contentStyle={{
                            background: "#18181b",
                            border: "1px solid #27272a",
                            borderRadius: "12px",
                            color: "#fff",
                            fontSize: "12px",
                        }}
                        formatter={(value: number | undefined) => [value ?? 0, "Usuarios"]}
                        labelStyle={{ color: "#71717a" }}
                    />
                    <Area
                        type="monotone"
                        dataKey="usuarios"
                        stroke="#22c55e"
                        strokeWidth={2}
                        fill="url(#gradUsuarios)"
                        dot={false}
                        activeDot={{ r: 4, fill: "#22c55e" }}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    )
}
