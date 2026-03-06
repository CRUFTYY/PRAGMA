'use client'

import { useMemo } from 'react'
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip } from 'recharts'

interface CoherenceRadarProps {
    data: {
        subject: string
        A: number
        fullMark: number
    }[]
}

export function CoherenceRadar({ data }: CoherenceRadarProps) {
    // Calculate overall coherence score (average of all dimensions as % of fullMark)
    const score = useMemo(() => {
        if (!data || data.length === 0) return 0
        const avg = data.reduce((sum, d) => sum + (d.A / d.fullMark) * 100, 0) / data.length
        return Math.round(avg * 10) / 10
    }, [data])

    // Find the weakest dimension
    const weakest = useMemo(() => {
        if (!data || data.length === 0) return null
        return data.reduce((min, d) => (d.A / d.fullMark) < (min.A / min.fullMark) ? d : min, data[0])
    }, [data])

    const scoreColor = score >= 70 ? 'text-emerald-400' : score >= 40 ? 'text-amber-400' : 'text-red-400'
    const scoreLabel = score >= 70 ? 'Excelente coherencia' : score >= 40 ? 'Diversificación moderada' : 'Portfolio desbalanceado'

    return (
        <div id="tour-coherence-radar" className="w-full">
            <div className="h-[260px]">
                <div className="w-full h-full min-h-[300px]">
                    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
                            <PolarGrid stroke="#ffffff10" />
                            <PolarAngleAxis
                                dataKey="subject"
                                tick={{ fill: '#a1a1aa', fontSize: 10, fontWeight: 'bold' }}
                            />
                            <PolarRadiusAxis
                                angle={30}
                                domain={[0, 100]}
                                tick={false}
                                axisLine={false}
                            />
                            <Radar
                                name="Composición Real"
                                dataKey="A"
                                stroke="#3b82f6"
                                strokeWidth={2}
                                fill="#3b82f6"
                                fillOpacity={0.2}
                                animationBegin={0}
                                animationDuration={1500}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#000',
                                    border: '1px solid #ffffff10',
                                    borderRadius: '12px',
                                    fontSize: '10px',
                                    fontWeight: 'bold'
                                }}
                                itemStyle={{ color: '#fff' }}
                                cursor={{ stroke: '#ffffff10' }}
                            />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Score interpretation */}
            <div className="flex items-center justify-between px-2 pt-2 border-t border-[var(--widget-border)]">
                <div className="flex items-center gap-2">
                    <span className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider font-bold">Coherencia</span>
                    <span className={`text-sm font-bold font-mono ${scoreColor}`}>{score}/100</span>
                    <span className="text-[10px] text-[var(--text-tertiary)]">— {scoreLabel}</span>
                </div>
                {weakest && (
                    <span className="text-[10px] text-[var(--text-tertiary)] hidden md:inline">
                        Débil: <span className="text-[var(--text-secondary)] font-medium">{weakest.subject}</span>
                    </span>
                )}
            </div>
        </div>
    )
}
