'use client'

import { useMemo } from 'react'
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip } from 'recharts'
import { Activity } from 'lucide-react'
import { EmptyState } from '@/components/ui/empty-state'

interface CoherenceRadarProps {
    data: {
        subject: string
        A: number
        fullMark: number
    }[]
}

export function CoherenceRadar({ data }: CoherenceRadarProps) {
    // Score global con penalización por cuello de botella (bottleneck penalty).
    // El promedio aritmético puro es engañoso: 4 dimensiones de 100 + Diversificación=16
    // produce 82/100 “Excelente” — cuando en realidad el portafolio tiene una falla crítica.
    // Solución: la dimensión más débil arrastra el score total según su severidad.
    // Si la peor dimensión está bajo 50: descuento proporcional de hasta el 50%.
    // Sobre 50: sin descuento (no se castiga ser bueno en todo).
    const score = useMemo(() => {
        if (!data || data.length === 0) return 0
        const scores = data.map(d => (d.A / d.fullMark) * 100)
        const arithmeticMean = scores.reduce((s, v) => s + v, 0) / scores.length
        const worstScore = Math.min(...scores)
        // weakPenaltyFactor: 0 si worst ≥ 50, hasta 0.5 si worst = 0
        const weakPenaltyFactor = Math.max(0, (50 - worstScore) / 50) * 0.5
        return Math.round(arithmeticMean * (1 - weakPenaltyFactor) * 10) / 10
    }, [data])

    // Find the weakest dimension
    const weakest = useMemo(() => {
        if (!data || data.length === 0) return null
        return data.reduce((min, d) => (d.A / d.fullMark) < (min.A / min.fullMark) ? d : min, data[0])
    }, [data])

    // ≥ 75: Excelente (requiere que no haya ningún eje crítico, el descuento lo hace imposible con fallas)
    // ≥ 50: Salud Moderada
    // < 50: Desbalanceado
    const scoreColor = score >= 75 ? 'text-emerald-400' : score >= 50 ? 'text-amber-400' : 'text-red-400'
    const scoreLabel = score >= 75 ? 'Excelente Salud' : score >= 50 ? 'Salud Moderada' : 'Desbalanceado'
    const radarColor = score >= 75 ? '#10b981' : score >= 50 ? '#f59e0b' : '#f43f5e'

    // Alerta: Diversificación crítica (< 30 = solo 1-2 activos o todo concentrado en un tipo)
    const divObj = data.find(d => d.subject === 'Diversificación')
    const lowDivScore = divObj ? divObj.A < 30 : false

    // Control Riesgo evalúa la exposición a Cripto. Score < 60 indica exceso de volatilidad.
    const riskObj = data.find(d => d.subject === 'Control Riesgo')
    const lowRiskScore = riskObj ? riskObj.A < 60 : false

    if (!data || data.length === 0) {
        return (
            <EmptyState
                icon={Activity}
                iconVariant="info"
                title="Sin Datos de Coherencia"
                description="Agrega al menos 3 posiciones para calcular la salud estructural de tu portafolio."
                action={{ label: 'Agregar Transacción', href: '/dashboard/transactions/add' }}
                secondaryAction={{ label: 'Ver Tutorial', href: '/blog' }}
            />
        )
    }

    return (
        <div id="tour-coherence-radar" className="w-full">
            <div className="h-[300px] relative">
                    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
                            <PolarGrid stroke="#ffffff10" />
                            <PolarAngleAxis
                                dataKey="subject"
                                tick={{ fill: '#a1a1aa', fontSize: 11, fontWeight: 'bold' }}
                            />
                            <PolarRadiusAxis
                                angle={30}
                                domain={[0, 100]}
                                tick={false}
                                axisLine={false}
                            />
                            <Radar
                                name="Salud Patrimonial"
                                dataKey="A"
                                stroke={radarColor}
                                strokeWidth={2}
                                fill={radarColor}
                                fillOpacity={0.2}
                                animationBegin={0}
                                animationDuration={1500}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#000',
                                    border: '1px solid #ffffff10',
                                    borderRadius: '12px',
                                    fontSize: '12px',
                                    fontWeight: 'bold'
                                }}
                                itemStyle={{ color: '#fff' }}
                                cursor={{ stroke: '#ffffff10' }}
                            />
                        </RadarChart>
                    </ResponsiveContainer>
            </div>

            {/* Score interpretation */}
            <div className="flex flex-col gap-2 px-2 pt-2 border-t border-[var(--widget-border)]">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
                    <span className="text-[11px] text-[var(--text-tertiary)] uppercase tracking-widest font-bold shrink-0">Coherencia</span>
                    <span className={`text-sm font-bold font-mono shrink-0 ${scoreColor}`}>{score}/100</span>
                    <span className="text-[11px] text-[var(--text-tertiary)]">— {scoreLabel}</span>
                    {weakest && (
                        <span className="text-[10px] text-[var(--text-tertiary)] bg-white/5 px-2 py-0.5 rounded-full shrink-0">
                            ↓ <span className="text-[var(--text-secondary)] font-medium">{weakest.subject}</span>
                        </span>
                    )}
                </div>
                
                {lowRiskScore && (
                    <div className="bg-rose-500/10 border border-rose-500/20 rounded-lg p-2 flex items-center gap-2 animate-in fade-in slide-in-from-top-1 duration-500">
                        <span className="text-rose-400 text-[11px] font-black uppercase tracking-widest shrink-0">ALERTA</span>
                        <p className="text-[11px] text-rose-300 font-medium leading-tight">Exceso de riesgo estructural.</p>
                    </div>
                )}

                {lowDivScore && (
                    <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-2 flex items-center gap-2 animate-in fade-in slide-in-from-top-1 duration-500">
                        <span className="text-amber-400 text-[11px] font-black uppercase tracking-widest shrink-0">ATENCIÓN</span>
                        <p className="text-[11px] text-amber-300 font-medium leading-tight">Diversificación insuficiente: pocas posiciones y/o todos los activos del mismo tipo.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
