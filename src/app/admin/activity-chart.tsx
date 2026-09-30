'use client'

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'

interface ActivityDataPoint {
    week: string
    promedio: number
    total: number
}

interface UserDataPoint {
    week: string
    entradas: number
}

const CustomTooltip = ({ active, payload, label, mode }: any) => {
    if (!active || !payload?.length) return null
    return (
        <div className="bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 shadow-xl">
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mb-2">{label}</p>
            {mode === 'average' ? (
                <>
                    <p className="text-sm font-bold text-violet-300">{payload[0]?.value} entr/usuario</p>
                    <p className="text-[10px] text-zinc-400 mt-1">{payload[0]?.payload?.total} total</p>
                </>
            ) : (
                <p className="text-sm font-bold text-cyan-300">{payload[0]?.value} entradas</p>
            )}
        </div>
    )
}

export function ActivityAverageChart({ data }: { data: ActivityDataPoint[] }) {
    const max = Math.max(...data.map(d => d.promedio), 1)

    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center w-full h-full border border-dashed border-white/10 rounded-2xl bg-white/5">
                <span className="text-zinc-400 font-medium text-sm italic">Sin datos de actividad aún</span>
            </div>
        )
    }

    return (
        <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                        <linearGradient id="avgGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
                    <XAxis dataKey="week" tick={{ fill: '#52525b', fontSize: 10, fontWeight: 700 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#52525b', fontSize: 10 }} axisLine={false} tickLine={false} domain={[0, max + 1]} />
                    <Tooltip content={<CustomTooltip mode="average" />} />
                    <Area
                        type="monotone"
                        dataKey="promedio"
                        stroke="#a78bfa"
                        strokeWidth={2}
                        fill="url(#avgGradient)"
                        dot={false}
                        activeDot={{ r: 4, fill: '#a78bfa', strokeWidth: 0 }}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    )
}

export function UserActivityChart({ data }: { data: UserDataPoint[] }) {
    const max = Math.max(...data.map(d => d.entradas), 1)

    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center w-full h-full border border-dashed border-white/10 rounded-2xl bg-white/5">
                <span className="text-zinc-400 font-medium text-sm italic">Sin actividad en las últimas 12 semanas</span>
            </div>
        )
    }

    return (
        <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                        <linearGradient id="userGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
                    <XAxis dataKey="week" tick={{ fill: '#52525b', fontSize: 10, fontWeight: 700 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#52525b', fontSize: 10 }} axisLine={false} tickLine={false} domain={[0, max + 1]} allowDecimals={false} />
                    <Tooltip content={<CustomTooltip mode="user" />} />
                    <Area
                        type="monotone"
                        dataKey="entradas"
                        stroke="#22d3ee"
                        strokeWidth={2}
                        fill="url(#userGradient)"
                        dot={false}
                        activeDot={{ r: 4, fill: '#22d3ee', strokeWidth: 0 }}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    )
}
