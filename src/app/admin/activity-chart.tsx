'use client'

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

interface ActivityDataPoint {
    week: string
    promedio: number
    total: number
}

interface UserDataPoint {
    week: string
    entradas: number
}

interface CustomTooltipProps {
    active?: boolean
    payload?: Array<{ value?: number; payload?: ActivityDataPoint }>
    label?: string
    mode: 'average' | 'user'
}

const CustomTooltip = ({ active, payload, label, mode }: CustomTooltipProps) => {
    if (!active || !payload?.length) return null
    return (
        <div className="bg-[#101312] border border-white/15 rounded-xl px-3.5 py-2.5 shadow-xl pv2-mono">
            <p className="text-[10px] text-[var(--pv2-faint)] uppercase tracking-wider mb-1">{label}</p>
            {mode === 'average' ? (
                <>
                    <p className="text-xs font-semibold text-[var(--pv2-champagne)]">{payload[0]?.value} entr/usuario</p>
                    <p className="text-[11px] text-[var(--pv2-muted)] mt-0.5">{payload[0]?.payload?.total} total</p>
                </>
            ) : (
                <p className="text-xs font-semibold text-[var(--pv2-accent)]">{payload[0]?.value} entradas</p>
            )}
        </div>
    )
}

export function ActivityAverageChart({ data }: { data: ActivityDataPoint[] }) {
    const max = Math.max(...data.map((d) => d.promedio), 1)

    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center w-full h-56 border border-dashed border-[var(--pv2-line)] rounded-xl bg-white/[0.02]">
                <span className="text-[var(--pv2-muted)] text-xs">Sin datos de actividad aún</span>
            </div>
        )
    }

    return (
        <div className="flex-1 w-full min-h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                        <linearGradient id="adminAvgGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#d6be92" stopOpacity={0.28} />
                            <stop offset="95%" stopColor="#d6be92" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="week" tick={{ fill: '#9aa39d', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#9aa39d', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, max + 1]} />
                    <Tooltip content={<CustomTooltip mode="average" />} />
                    <Area
                        type="monotone"
                        dataKey="promedio"
                        stroke="#d6be92"
                        strokeWidth={2}
                        fill="url(#adminAvgGradient)"
                        dot={false}
                        activeDot={{ r: 4, fill: '#d6be92', strokeWidth: 0 }}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    )
}

export function UserActivityChart({ data }: { data: UserDataPoint[] }) {
    const max = Math.max(...data.map((d) => d.entradas), 1)

    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center w-full h-44 border border-dashed border-[var(--pv2-line)] rounded-xl bg-white/[0.02]">
                <span className="text-[var(--pv2-muted)] text-xs">Sin actividad en las últimas 12 semanas</span>
            </div>
        )
    }

    return (
        <div className="flex-1 w-full h-full">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                        <linearGradient id="adminUserGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#34d399" stopOpacity={0.28} />
                            <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="week" tick={{ fill: '#9aa39d', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#9aa39d', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, max + 1]} allowDecimals={false} />
                    <Tooltip content={<CustomTooltip mode="user" />} />
                    <Area
                        type="monotone"
                        dataKey="entradas"
                        stroke="#34d399"
                        strokeWidth={2}
                        fill="url(#adminUserGradient)"
                        dot={false}
                        activeDot={{ r: 4, fill: '#34d399', strokeWidth: 0 }}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    )
}
