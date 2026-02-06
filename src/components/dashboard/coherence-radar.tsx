'use client'

import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip } from 'recharts'

interface CoherenceRadarProps {
    data: {
        subject: string
        A: number
        fullMark: number
    }[]
}

export function CoherenceRadar({ data }: CoherenceRadarProps) {
    // Mock data handling or passed via props
    // Expected data format: category name and value

    return (
        <div className="w-full h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
                    <PolarGrid stroke="#333" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#999', fontSize: 12 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar
                        name="Capital Allocation"
                        dataKey="A"
                        stroke="#fff"
                        strokeWidth={2}
                        fill="#fff"
                        fillOpacity={0.1}
                    />
                    <Tooltip
                        contentStyle={{ backgroundColor: '#111', border: '1px solid #333' }}
                        itemStyle={{ color: '#fff' }}
                    />
                </RadarChart>
            </ResponsiveContainer>
        </div>
    )
}
