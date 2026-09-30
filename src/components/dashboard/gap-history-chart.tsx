'use client'

import { useState, useEffect, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { TrendingUp, Calendar, AlertCircle } from 'lucide-react'
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Legend, Area, ComposedChart } from 'recharts'
import { format, subDays, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'

type DolarHistory = {
    fecha: string;
    compra: number;
    venta: number;
}

type ChartData = {
    date: string;
    oficial: number;
    blue: number;
    mep?: number;
    gap: number; // Brecha vs Oficial
}

export function GapHistoryChart() {
    const [data, setData] = useState<ChartData[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [period, setPeriod] = useState<number>(365) // Default 1 year

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true)
            try {
                // Fetch from ArgentinaDatos API (public & free)
                const [oficialRes, blueRes, mepRes] = await Promise.all([
                    fetch('https://api.argentinadatos.com/v1/cotizaciones/dolares/oficial'),
                    fetch('https://api.argentinadatos.com/v1/cotizaciones/dolares/blue'),
                    fetch('https://api.argentinadatos.com/v1/cotizaciones/dolares/bolsa')
                ])

                if (!oficialRes.ok || !blueRes.ok) throw new Error('Error al conectar con API de datos')

                const oficialData: DolarHistory[] = await oficialRes.json()
                const blueData: DolarHistory[] = await blueRes.json()
                const mepData: DolarHistory[] = await mepRes.json()

                // Process and align data
                // Create a map by date for easier lookup
                const cutoffDate = subDays(new Date(), period)

                const processMap = (list: DolarHistory[]) => {
                    const map = new Map<string, number>()
                    list.forEach(item => {
                        const date = parseISO(item.fecha)
                        if (date >= cutoffDate) {
                            map.set(item.fecha.split('T')[0], item.venta)
                        }
                    })
                    return map
                }

                const oficialMap = processMap(oficialData)
                const blueMap = processMap(blueData)
                const mepMap = processMap(mepData)

                // Sort dates from blueMap (usually has data every day)
                const dates = Array.from(blueMap.keys()).sort()

                const chartData: ChartData[] = dates.map(date => {
                    const oficial = oficialMap.get(date) || 0
                    const blue = blueMap.get(date) || 0
                    const mep = mepMap.get(date)
                    const gap = oficial ? ((blue - oficial) / oficial) * 100 : 0

                    return {
                        date,
                        oficial,
                        blue,
                        mep,
                        gap
                    }
                }).filter(d => d.oficial > 0 && d.blue > 0) // Filter incomplete days

                setData(chartData)
                setError(null)
            } catch (err) {
                console.error("Error fetching gap history:", err)
                setError("No se pudieron cargar los datos históricos. Intenta más tarde.")
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [period])

    const currentGap = data.length > 0 ? data[data.length - 1].gap : 0
    const maxGap = Math.max(...data.map(d => d.gap), 0)
    const minGap = Math.min(...data.map(d => d.gap), 100)

    if (error) {
        return (
            <Card className="bg-zinc-900 border-zinc-800">
                <CardContent className="flex flex-col items-center justify-center p-12 text-zinc-400">
                    <AlertCircle className="w-8 h-8 mb-2 opacity-50" />
                    <p>{error}</p>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div>
                    <CardTitle className="flex items-center gap-2 text-xl">
                        <TrendingUp className="w-5 h-5 text-blue-500" />
                        Historia de la Brecha
                    </CardTitle>
                    <CardDescription>
                        Evolución del Dólar Blue vs Oficial y la brecha cambiaria.
                    </CardDescription>
                </div>
                <div className="flex gap-2">
                    {[30, 90, 180, 365].map((days) => (
                        <button
                            key={days}
                            onClick={() => setPeriod(days)}
                            className={`px-3 py-1 text-xs rounded-full border transition-colors ${period === days
                                ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-300'
                                }`}
                        >
                            {days === 365 ? '1A' : days === 180 ? '6M' : days === 90 ? '3M' : '1M'}
                        </button>
                    ))}
                </div>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div className="h-[300px] flex items-center justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="grid grid-cols-3 gap-4 mb-4">
                            <div className="p-3 rounded-lg bg-zinc-950/50 border border-zinc-800">
                                <p className="text-xs text-zinc-400">Brecha Actual</p>
                                <p className="text-2xl font-mono font-bold text-blue-400">{currentGap.toFixed(1)}%</p>
                            </div>
                            <div className="p-3 rounded-lg bg-zinc-950/50 border border-zinc-800">
                                <p className="text-xs text-zinc-400">Máxima (Periodo)</p>
                                <p className="text-2xl font-mono font-bold text-zinc-300">{maxGap.toFixed(1)}%</p>
                            </div>
                            <div className="p-3 rounded-lg bg-zinc-950/50 border border-zinc-800">
                                <p className="text-xs text-zinc-400">Mínima (Periodo)</p>
                                <p className="text-2xl font-mono font-bold text-zinc-300">{minGap.toFixed(1)}%</p>
                            </div>
                        </div>

                        <div className="h-[300px] w-full">
                            <div className="w-full h-full min-h-[300px]">
                                <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                                    <ComposedChart data={data}>
                                        <defs>
                                            <linearGradient id="colorGap" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                                        <XAxis
                                            dataKey="date"
                                            stroke="#71717a"
                                            fontSize={10}
                                            tickFormatter={(val) => format(parseISO(val), 'dd/MM', { locale: es })}
                                            minTickGap={30}
                                        />
                                        <YAxis
                                            yAxisId="price"
                                            stroke="#71717a"
                                            fontSize={10}
                                            tickFormatter={(val) => `$${val}`}
                                            domain={['auto', 'auto']}
                                        />
                                        <YAxis
                                            yAxisId="gap"
                                            orientation="right"
                                            stroke="#3b82f6"
                                            fontSize={10}
                                            tickFormatter={(val) => `${val}%`}
                                            domain={[0, 'auto']}
                                        />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', color: '#fff' }}
                                            labelFormatter={(label) => format(parseISO(label), 'PPP', { locale: es })}
                                            formatter={(val: number | string | Array<number | string> | undefined, name: string | undefined) => {
                                                const value = Number(val)
                                                return [
                                                    name === 'gap' ? `${value.toFixed(2)}%` : `$${value.toFixed(2)}`,
                                                    name === 'gap' ? 'Brecha' : name === 'blue' ? 'Dólar Blue' : name === 'oficial' ? 'Dólar Oficial' : 'MEP'
                                                ]
                                            }}
                                        />
                                        <Area
                                            yAxisId="gap"
                                            type="monotone"
                                            dataKey="gap"
                                            stroke="#3b82f6"
                                            fillOpacity={1}
                                            fill="url(#colorGap)"
                                            name="gap"
                                        />
                                        <Line
                                            yAxisId="price"
                                            type="monotone"
                                            dataKey="blue"
                                            stroke="#60a5fa"
                                            strokeWidth={2}
                                            dot={false}
                                            name="blue"
                                        />
                                        <Line
                                            yAxisId="price"
                                            type="monotone"
                                            dataKey="oficial"
                                            stroke="#10b981"
                                            strokeWidth={2}
                                            dot={false}
                                            name="oficial"
                                            strokeDasharray="5 5"
                                        />
                                    </ComposedChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
