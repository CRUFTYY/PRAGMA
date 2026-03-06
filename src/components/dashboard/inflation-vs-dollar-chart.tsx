'use client'

import { useState, useEffect, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { TrendingUp, AlertCircle, Info } from 'lucide-react'
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Legend } from 'recharts'
import { format, subDays, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'

type APIResponse = {
    fecha: string;
    valor?: number;
    compra?: number;
    venta?: number;
}

type ChartData = {
    date: string;
    uva: number;
    oficial: number;
    blue: number;
    uvaNormalized: number;
    oficialNormalized: number;
    blueNormalized: number;
}

export function InflationVsDollarChart() {
    const [data, setData] = useState<ChartData[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [period, setPeriod] = useState<number>(365) // Default 1 year

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true)
            try {
                // Fetch Data
                const [uvaRes, oficialRes, blueRes] = await Promise.all([
                    fetch('https://api.argentinadatos.com/v1/finanzas/indices/uva/'),
                    fetch('https://api.argentinadatos.com/v1/cotizaciones/dolares/oficial'),
                    fetch('https://api.argentinadatos.com/v1/cotizaciones/dolares/blue')
                ])

                if (!uvaRes.ok || !oficialRes.ok || !blueRes.ok) throw new Error('Error al conectar con API de datos')

                const uvaData: APIResponse[] = await uvaRes.json()
                const oficialData: APIResponse[] = await oficialRes.json()
                const blueData: APIResponse[] = await blueRes.json()

                // Process Data
                const cutoffDate = subDays(new Date(), period)

                const createMap = (list: APIResponse[], valueKey: 'valor' | 'venta') => {
                    const map = new Map<string, number>()
                    list.forEach(item => {
                        const date = parseISO(item.fecha)
                        if (date >= cutoffDate && date <= new Date()) { // Filter by date range
                            map.set(item.fecha.split('T')[0], item[valueKey] || 0)
                        }
                    })
                    return map
                }

                const uvaMap = createMap(uvaData, 'valor')
                const oficialMap = createMap(oficialData, 'venta')
                const blueMap = createMap(blueData, 'venta')

                // Dates intersection (use UVA as base since it has daily data usually)
                // Actually, let's use the union of dates or just filter where we have all?
                // For valid comparison, we need at least UVA and one dollar.
                // Let's iterate over dates present in UVA map that are >= cutoff
                const dates = Array.from(uvaMap.keys()).sort()

                // Find first valid index for normalization base
                let baseUva = 0
                let baseOficial = 0
                let baseBlue = 0

                // We need to find the first date where we have data for all to set base = 100
                // Or at least for the ones we want to plot.
                // Let's try to find the first date in the period that exists in all maps

                const validDetails: ChartData[] = []

                for (const date of dates) {
                    const uva = uvaMap.get(date)
                    const oficial = oficialMap.get(date)
                    const blue = blueMap.get(date)

                    if (uva && oficial && blue) { // Only strict intersection for now
                        if (baseUva === 0) {
                            baseUva = uva
                            baseOficial = oficial
                            baseBlue = blue
                        }

                        validDetails.push({
                            date,
                            uva,
                            oficial,
                            blue,
                            uvaNormalized: (uva / baseUva) * 100,
                            oficialNormalized: (oficial / baseOficial) * 100,
                            blueNormalized: (blue / baseBlue) * 100
                        })
                    }
                }

                setData(validDetails)
                setError(null)
            } catch (err) {
                console.error("Error fetching inflation history:", err)
                setError("No se pudieron cargar los datos. Intenta más tarde.")
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [period])

    const lastPoint = data[data.length - 1]
    const uvaPerf = lastPoint ? lastPoint.uvaNormalized - 100 : 0
    const bluePerf = lastPoint ? lastPoint.blueNormalized - 100 : 0
    const realDifference = bluePerf - uvaPerf // If positive, dollar beat inflation

    return (
        <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div>
                    <CardTitle className="flex items-center gap-2 text-xl">
                        <TrendingUp className="w-5 h-5 text-orange-500" />
                        Dólar vs Inflación (UVA)
                    </CardTitle>
                    <CardDescription>
                        Rendimiento relativo base 100. ¿El dólar le gana a la inflación?
                    </CardDescription>
                </div>
                <div className="flex gap-2">
                    {[90, 180, 365].map((days) => (
                        <button
                            key={days}
                            onClick={() => setPeriod(days)}
                            className={`px-3 py-1 text-xs rounded-full border transition-colors ${period === days
                                ? 'bg-orange-500/10 text-orange-400 border-orange-500/20'
                                : 'bg-zinc-900 text-zinc-500 border-zinc-800 hover:text-zinc-300'
                                }`}
                        >
                            {days === 365 ? '1A' : days === 180 ? '6M' : '3M'}
                        </button>
                    ))}
                </div>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div className="h-[300px] flex items-center justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" />
                    </div>
                ) : error ? (
                    <div className="h-[300px] flex items-center justify-center text-zinc-500">
                        <AlertCircle className="w-5 h-5 mr-2" /> {error}
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                            <div className="p-3 rounded-lg bg-zinc-950/50 border border-zinc-800">
                                <p className="text-xs text-zinc-500">Inflación (UVA)</p>
                                <p className="text-2xl font-mono font-bold text-orange-400">+{uvaPerf.toFixed(1)}%</p>
                            </div>
                            <div className="p-3 rounded-lg bg-zinc-950/50 border border-zinc-800">
                                <p className="text-xs text-zinc-500">Dólar Blue</p>
                                <p className="text-2xl font-mono font-bold text-blue-400">+{bluePerf.toFixed(1)}%</p>
                            </div>
                            <div className={`p-3 rounded-lg bg-zinc-950/50 border ${realDifference > 0 ? 'border-emerald-500/20' : 'border-rose-500/20'}`}>
                                <p className="text-xs text-zinc-500">Dólar Real (vs Inflación)</p>
                                <p className={`text-2xl font-mono font-bold ${realDifference > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                    {realDifference > 0 ? '+' : ''}{realDifference.toFixed(1)}%
                                </p>
                            </div>
                        </div>

                        <div className="h-[300px] w-full">
                            <div className="w-full h-full min-h-[300px]">
                                <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                                    <LineChart data={data}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                                        <XAxis
                                            dataKey="date"
                                            stroke="#71717a"
                                            fontSize={10}
                                            tickFormatter={(val) => format(parseISO(val), 'dd/MM', { locale: es })}
                                            minTickGap={30}
                                        />
                                        <YAxis
                                            stroke="#71717a"
                                            fontSize={10}
                                            domain={['auto', 'auto']}
                                        />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', color: '#fff' }}
                                            labelFormatter={(label) => format(parseISO(label), 'PPP', { locale: es })}
                                            formatter={(val: number | string | Array<number | string> | undefined, name: string | undefined) => {
                                                const value = Number(val)
                                                return [`${value.toFixed(1)} (Base 100)`, name]
                                            }}
                                        />
                                        <Legend iconType="circle" />
                                        <Line
                                            type="monotone"
                                            dataKey="uvaNormalized"
                                            stroke="#f97316"
                                            strokeWidth={2}
                                            dot={false}
                                            name="Inflación (UVA)"
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="blueNormalized"
                                            stroke="#60a5fa"
                                            strokeWidth={2}
                                            dot={false}
                                            name="Dólar Blue"
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="oficialNormalized"
                                            stroke="#10b981"
                                            strokeWidth={2}
                                            dot={false}
                                            name="Dólar Oficial"
                                            strokeDasharray="5 5"
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
