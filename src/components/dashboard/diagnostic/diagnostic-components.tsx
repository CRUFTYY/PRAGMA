'use client'

import React, { useState, useMemo, useEffect } from 'react'
import { Card, CardContent, CardTitle, CardDescription } from '@/components/ui/card'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Legend, Sankey } from 'recharts'
import { AlertTriangle, Download, Plus, Trash2 } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { addExpense, deleteExpense } from '@/app/dashboard/diagnostic/actions'
import { toast } from 'sonner'
import { motion } from 'framer-motion'


const COLORS: Record<string, string> = {
    VITAL: '#3b82f6',
    ESTRATEGICO: '#10b981',
    FLEXIBLE: '#f59e0b',
    ELIMINABLE: '#ef4444'
}

const IMPORTANCE_LABELS: Record<string, string> = {
    VITAL: 'Vital',
    ESTRATEGICO: 'Estratégico',
    FLEXIBLE: 'Flexible',
    ELIMINABLE: 'Eliminable'
}

const PREDEFINED_CATEGORIES = [
    'Alimentación', 'Vivienda', 'Transporte', 'Servicios Públicos',
    'Salud', 'Seguros', 'Suscripciones', 'Entretenimiento',
    'Ropa y Calzado', 'Educación', 'Deudas y Préstamos',
    'Impuestos', 'Viajes', 'Mascotas', 'Mantenimiento', 'Otros'
]

type Expense = {
    id: string
    amount: any
    currency: string
    executed_at: Date | string
    description: string
    category: string
    importance_level: 'VITAL' | 'ESTRATEGICO' | 'FLEXIBLE' | 'ELIMINABLE'
}

export function DiagnosticView({ expenses: initialExpenses }: { expenses: Expense[] }) {
    const [expenses, setExpenses] = useState<Expense[]>(initialExpenses)
    const [totalIncome, setTotalIncome] = useState<number>(1000000) // Default estimativo
    const [isExporting, setIsExporting] = useState(false)

    // Formulario (Simplificado para el plan)
    const [amount, setAmount] = useState('')
    const [currency, setCurrency] = useState<'ARS' | 'USD'>('ARS')
    const [description, setDescription] = useState('')
    const [category, setCategory] = useState('')
    const [importance, setImportance] = useState<'VITAL' | 'ESTRATEGICO' | 'FLEXIBLE' | 'ELIMINABLE'>('FLEXIBLE')
    const [incomeCurrency, setIncomeCurrency] = useState<'ARS' | 'USD'>('ARS')

    // Derivados
    const totalExpenses = useMemo(() => expenses.reduce((acc, curr) => acc + Number(curr.amount), 0), [expenses])
    const eliminableSum = useMemo(() => expenses.filter(e => e.importance_level === 'ELIMINABLE').reduce((acc, curr) => acc + Number(curr.amount), 0), [expenses])
    const eliminablePercentage = totalExpenses > 0 ? (eliminableSum / totalExpenses) * 100 : 0

    const doughnutData = useMemo(() => {
        const d = [
            { name: 'VITAL', value: 0 },
            { name: 'ESTRATEGICO', value: 0 },
            { name: 'FLEXIBLE', value: 0 },
            { name: 'ELIMINABLE', value: 0 }
        ]
        expenses.forEach(e => {
            const index = d.findIndex(x => x.name === e.importance_level)
            if (index !== -1) d[index].value += Number(e.amount)
        })
        return d.filter(x => x.value > 0)
    }, [expenses])

    const sankeyData = useMemo(() => {
        const nodes = [
            { name: 'Ingresos Netos' }, // 0
            { name: 'Vital' }, // 1
            { name: 'Estratégico' }, // 2
            { name: 'Flexible' }, // 3
            { name: 'Eliminable' }, // 4
            { name: 'Ahorro / Residuo' } // 5
        ]

        const links = [
            { source: 0, target: 1, value: doughnutData.find(d => d.name === 'VITAL')?.value || 0 },
            { source: 0, target: 2, value: doughnutData.find(d => d.name === 'ESTRATEGICO')?.value || 0 },
            { source: 0, target: 3, value: doughnutData.find(d => d.name === 'FLEXIBLE')?.value || 0 },
            { source: 0, target: 4, value: doughnutData.find(d => d.name === 'ELIMINABLE')?.value || 0 },
        ]

        const spent = links.reduce((acc, curr) => acc + curr.value, 0)
        const diff = totalIncome - spent
        if (diff > 0) {
            links.push({ source: 0, target: 5, value: diff })
        }

        const filteredLinks = links.filter(l => l.value > 0)

        return { nodes, links: filteredLinks }
    }, [doughnutData, totalIncome])

    const comboData = useMemo(() => {
        const byMonth: Record<string, any> = {}
        expenses.forEach(e => {
            const month = typeof e.executed_at === 'string' ? e.executed_at.substring(0, 7) : new Date(e.executed_at).toISOString().substring(0, 7)
            if (!byMonth[month]) {
                byMonth[month] = { name: month, VITAL: 0, ESTRATEGICO: 0, FLEXIBLE: 0, ELIMINABLE: 0, Ingreso: totalIncome }
            }
            byMonth[month][e.importance_level] += Number(e.amount)
        })

        return Object.values(byMonth).sort((a: any, b: any) => a.name.localeCompare(b.name))
    }, [expenses, totalIncome])

    const handleExport = async () => {
        if (expenses.length === 0) {
            toast.error('No hay datos para exportar')
            return
        }

        setIsExporting(true)
        try {
            const response = await fetch('/api/export-diagnostic')
            if (!response.ok) throw new Error('Error de red')

            const blob = await response.blob()
            const url = window.URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `diagnostico-${format(new Date(), 'yyyy-MM-dd')}.xlsx`
            document.body.appendChild(a)
            a.click()
            window.URL.revokeObjectURL(url)
            toast.success('Reporte exportado correctamente')
        } catch (error) {
            toast.error('Fallo la exportación')
            console.error(error)
        } finally {
            setIsExporting(false)
        }
    }

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!amount || !description || !category) {
            toast.error('Campos incompletos')
            return
        }

        const id = crypto.randomUUID()
        const newExpense: Expense = {
            id,
            amount: parseFloat(amount),
            currency: currency,
            description,
            category,
            importance_level: importance,
            executed_at: new Date()
        }

        // Optimistic UI
        setExpenses([newExpense, ...expenses])
        setAmount(''); setDescription(''); setCategory('');

        const res = await addExpense(newExpense)
        if (!res.success) {
            toast.error(res.error)
            setExpenses(expenses.filter(x => x.id !== id))
        } else {
            toast.success('Guardado correctamente')
        }
    }

    const handleDelete = async (id: string) => {
        const deleted = expenses.find(x => x.id === id)
        setExpenses(expenses.filter(x => x.id !== id))
        const res = await deleteExpense(id)
        if (!res.success) {
            toast.error(res.error)
            if (deleted) setExpenses([deleted, ...expenses])
        } else {
            toast.success('Gasto eliminado')
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-white mb-1">Diagnóstico Financiero</h1>
                    <p className="text-sm text-zinc-400">Analiza tus flujos de capital, alerta sobre fugas y exporta modelos estructurados.</p>
                </div>
                <button
                    onClick={handleExport}
                    disabled={isExporting}
                    className="flex items-center gap-2 px-4 py-2 bg-zinc-100 text-zinc-900 rounded-lg hover:bg-white font-medium transition-colors disabled:opacity-50"
                >
                    <Download className="w-4 h-4" />
                    {isExporting ? 'Procesando...' : 'Exportar Excel'}
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-zinc-900 border-zinc-800 md:col-span-1">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <AlertTriangle className={`w-5 h-5 ${eliminablePercentage > 15 ? 'text-red-500' : 'text-zinc-400'}`} />
                            <CardTitle className="text-white">Alerta de Fugas</CardTitle>
                        </div>
                        <div className="h-[200px] w-full">
                            {doughnutData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={doughnutData}
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={5}
                                            dataKey="value"
                                            stroke="none"
                                        >
                                            {doughnutData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[entry.name]} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px' }}
                                            itemStyle={{ color: '#fff' }}
                                            formatter={(val: any) => [val ? `$${Number(val).toLocaleString()}` : '$0', 'Monto']}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex items-center justify-center text-zinc-500 text-sm">Sin datos para graficar</div>
                            )}
                        </div>
                        <div className="text-center mt-2">
                            <span className="text-3xl font-bold text-white">{eliminablePercentage.toFixed(1)}%</span>
                            <p className="text-xs text-zinc-400 mt-1 uppercase tracking-wider">Capital Eliminable</p>
                            {eliminablePercentage > 15 && (
                                <p className="text-xs text-red-400 mt-2">Peligro: Fugas de capital por encima del límite racional de tolerancia.</p>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-zinc-900 border-zinc-800 md:col-span-2">
                    <CardContent className="p-6 h-full flex flex-col">
                        <div className="flex justify-between items-center mb-6">
                            <CardTitle className="text-white">Motor de Flujos (Sankey)</CardTitle>
                            <div className="flex items-center">
                                <span className="text-xs text-zinc-400 mr-2">Ingreso Estimado:</span>
                                <div className="flex bg-zinc-950 border border-zinc-800 rounded">
                                    <select
                                        value={incomeCurrency}
                                        onChange={e => setIncomeCurrency(e.target.value as 'ARS' | 'USD')}
                                        className="bg-transparent text-xs text-zinc-400 outline-none px-2 rounded-l border-r border-zinc-800 cursor-pointer"
                                    >
                                        <option value="ARS">ARS</option>
                                        <option value="USD">USD</option>
                                    </select>
                                    <input
                                        type="number"
                                        value={totalIncome}
                                        onChange={(e) => setTotalIncome(Number(e.target.value))}
                                        className="px-2 py-1 bg-transparent text-sm text-white w-28 outline-none rounded-r focus:bg-zinc-900"
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="flex-1 min-h-[300px]">
                            {sankeyData.links.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <Sankey
                                        data={sankeyData}
                                        nodePadding={50}
                                        margin={{ left: 20, right: 20, top: 20, bottom: 20 }}
                                        link={{ stroke: '#3f3f46' }}
                                        node={{ stroke: '#71717a', strokeWidth: 2 }}
                                    >
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px', color: '#fff' }}
                                            itemStyle={{ color: '#fff' }}
                                            labelStyle={{ color: '#a1a1aa' }}
                                        />
                                    </Sankey>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex items-center justify-center text-zinc-500 text-sm">Sin flujos suficientes para trazar diagrama</div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card className="bg-zinc-900 border-zinc-800">
                <CardContent className="p-6">
                    <CardTitle className="text-white mb-6">Historial Combinado y Tendencia Mensual</CardTitle>
                    <div className="h-[350px] w-full">
                        {comboData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <ComposedChart data={comboData} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                                    <XAxis dataKey="name" stroke="#52525b" axisLine={false} tickLine={false} />
                                    <YAxis yAxisId="left" stroke="#52525b" axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                                    <YAxis yAxisId="right" orientation="right" stroke="#52525b" axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px' }}
                                        itemStyle={{ color: '#fff' }}
                                        formatter={(val: any) => val ? `$${Number(val).toLocaleString()}` : '$0'}
                                    />
                                    <Legend wrapperStyle={{ paddingTop: 20 }} />
                                    <Bar yAxisId="left" dataKey="VITAL" stackId="a" fill={COLORS.VITAL} name="Vital" radius={[0, 0, 4, 4]} />
                                    <Bar yAxisId="left" dataKey="ESTRATEGICO" stackId="a" fill={COLORS.ESTRATEGICO} name="Estratégico" />
                                    <Bar yAxisId="left" dataKey="FLEXIBLE" stackId="a" fill={COLORS.FLEXIBLE} name="Flexible" />
                                    <Bar yAxisId="left" dataKey="ELIMINABLE" stackId="a" fill={COLORS.ELIMINABLE} name="Eliminable" radius={[4, 4, 0, 0]} />
                                    <Line yAxisId="right" type="monotone" dataKey="Ingreso" stroke="#ffffff" strokeWidth={3} dot={{ r: 4 }} name="Tendencia de Ingreso" />
                                </ComposedChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-zinc-500 text-sm">Sin datos mensuales para componer vista histórica</div>
                        )}
                    </div>
                </CardContent>
            </Card>

            <Card className="bg-zinc-900 border-zinc-800">
                <CardContent className="p-6">
                    <CardTitle className="text-white mb-6">Registro Activo</CardTitle>
                    <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-8 bg-zinc-950 p-4 rounded-xl border border-zinc-800/50">
                        <div className="flex bg-zinc-900 border border-zinc-800 rounded">
                            <select value={currency} onChange={e => setCurrency(e.target.value as 'ARS' | 'USD')} className="bg-transparent text-xs text-zinc-400 outline-none px-2 border-r border-zinc-800 cursor-pointer">
                                <option value="ARS">ARS</option>
                                <option value="USD">USD</option>
                            </select>
                            <input required type="number" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Monto" className="bg-transparent text-white p-2 min-w-0 w-full outline-none" />
                        </div>
                        <input required type="text" value={description} onChange={e => setDescription(e.target.value)} placeholder="Descripción textual" className="bg-zinc-900 border-zinc-800 text-white p-2 rounded outline-none md:col-span-2" />
                        
                        <div className="relative">
                            <input required list="categories-list" value={category} onChange={e => setCategory(e.target.value)} placeholder="Categoría" className="bg-zinc-900 border-zinc-800 text-white p-2 rounded outline-none w-full" />
                            <datalist id="categories-list">
                                {PREDEFINED_CATEGORIES.map(c => <option key={c} value={c} />)}
                            </datalist>
                        </div>

                        <select required value={importance} onChange={e => setImportance(e.target.value as any)} className="bg-zinc-900 border-zinc-800 text-white p-2 rounded outline-none">
                            <option value="VITAL">Vital</option>
                            <option value="ESTRATEGICO">Estratégico</option>
                            <option value="FLEXIBLE">Flexible</option>
                            <option value="ELIMINABLE">Eliminable</option>
                        </select>
                        <button type="submit" className="flex items-center justify-center gap-2 bg-zinc-100 text-black py-2 rounded hover:bg-white font-medium transition-colors">
                            <Plus className="w-4 h-4" /> Agregar Fila
                        </button>
                    </form>

                    <div className="overflow-x-auto rounded-xl border border-white/5">
                        <table className="w-full text-sm text-left text-zinc-400">
                            <thead className="text-xs uppercase bg-black/40 text-zinc-500 border-b border-white/5">
                                <tr>
                                    <th className="px-6 py-4 font-semibold tracking-wider">Fecha</th>
                                    <th className="px-6 py-4 font-semibold tracking-wider">Descripción</th>
                                    <th className="px-6 py-4 font-semibold tracking-wider">Categoría</th>
                                    <th className="px-6 py-4 font-semibold tracking-wider">Nivel</th>
                                    <th className="px-6 py-4 font-semibold tracking-wider tabular-nums text-right">Monto</th>
                                    <th className="px-6 py-4 font-semibold tracking-wider">Acción</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5 bg-zinc-900/50">
                                {expenses.map(e => (
                                    <tr key={e.id} className="hover:bg-zinc-800/50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">{format(new Date(e.executed_at), 'dd/MM/yyyy')}</td>
                                        <td className="px-6 py-4 text-zinc-300 font-medium">{e.description}</td>
                                        <td className="px-6 py-4">
                                            <span className="px-2 py-1 bg-zinc-800/50 rounded-md border border-zinc-700/50 text-xs">
                                                {e.category}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="flex items-center gap-2 text-xs font-medium" style={{ color: COLORS[e.importance_level] }}>
                                                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS[e.importance_level] }} />
                                                {IMPORTANCE_LABELS[e.importance_level]}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 tabular-nums text-zinc-200 text-right font-medium">
                                            {e.currency === 'USD' ? 'USD ' : '$'}{Number(e.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </td>
                                        <td className="px-6 py-4 flex items-center gap-4">
                                            <button onClick={() => handleDelete(e.id)} className="text-zinc-500 hover:text-red-400 transition-colors p-1 rounded-md hover:bg-red-400/10" aria-label="Eliminar transacción">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {expenses.length === 0 && (
                                    <tr><td colSpan={6} className="px-6 py-12 text-center text-zinc-500">Aún no existen registros de gastos para trazar el sistema.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
