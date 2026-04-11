"use client"

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend,
} from "recharts"

interface Props {
    data: { week: string; ARS: number; USD: number }[]
}

function formatAmount(value: number) {
    if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
    if (value >= 1_000) return `${(value / 1_000).toFixed(0)}K`
    return String(value)
}

export function RevenueChart({ data }: Props) {
    const isEmpty = data.every(d => d.ARS === 0 && d.USD === 0)

    if (isEmpty) {
        return (
            <div className="flex-1 flex items-center justify-center border border-dashed border-white/10 rounded-2xl bg-white/5">
                <span className="text-zinc-600 font-medium text-sm italic">Sin ingresos registrados aún</span>
            </div>
        )
    }

    const hasARS = data.some(d => d.ARS > 0)
    const hasUSD = data.some(d => d.USD > 0)

    // Recharts v3: value es TValue | undefined, name es TName (nunca undefined)
    const tooltipFormatter = (value: number | undefined, name: string) =>
        [`${name === "ARS" ? "$" : "USD "}${(value ?? 0).toLocaleString()}`, name] as [string, string]

    return (
        <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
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
                        tickFormatter={formatAmount}
                    />
                    <Tooltip
                        contentStyle={{
                            background: "#18181b",
                            border: "1px solid #27272a",
                            borderRadius: "12px",
                            color: "#fff",
                            fontSize: "12px",
                        }}
                        formatter={tooltipFormatter}
                        labelStyle={{ color: "#71717a" }}
                    />
                    {(hasARS || (!hasARS && !hasUSD)) && (
                        <Bar dataKey="ARS" fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={32} />
                    )}
                    {hasUSD && (
                        <Bar dataKey="USD" fill="#22c55e" radius={[4, 4, 0, 0]} maxBarSize={32} />
                    )}
                    {hasARS && hasUSD && <Legend wrapperStyle={{ fontSize: "11px", color: "#71717a" }} />}
                </BarChart>
            </ResponsiveContainer>
        </div>
    )
}
