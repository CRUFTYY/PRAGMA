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
                    <PolarGrid stroke="#ffffff10" />
                    <PolarAngleAxis
                        dataKey="subject"
                        tick={{ fill: '#71717a', fontSize: 10, fontWeight: 'bold' }}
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
    )
}
