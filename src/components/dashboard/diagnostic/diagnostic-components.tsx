'use client'

import React, { useState, useMemo, useEffect } from 'react'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Legend, Sankey, BarChart } from 'recharts'
import { AlertTriangle, Download, Plus, Trash2, ArrowRightLeft, Store, TrendingUp } from 'lucide-react'
import { format, subMonths, startOfYear, isAfter } from 'date-fns'
import { addExpense, deleteExpense, sweepToLiquidity } from '@/app/dashboard/diagnostic/actions'
import { toast } from 'sonner'

const COLORS: Record<string, string> = {
    VITAL: '#3b82f6',
    ESTRATEGICO: '#10b981',
    FLEXIBLE: '#f59e0b',
    ELIMINABLE: '#ef4444',
    INGRESO: '#22c55e'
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
    'Impuestos', 'Viajes', 'Mascotas', 'Mantenimiento', 'Honorarios', 'Salario', 'Otros'
]

const INCOME_CATEGORIES = [
    'Ingreso Principal', 'Ingreso Secundario', 'Bonos', 'Regalos',
    'Cobros Menores', 'Ventas Comerciales', 'Rendimientos', 'Otros'
]

type Expense = {
    id: string
    amount: any
    currency: string
    executed_at: Date | string
    description: string
    category: string
    importance_level: 'VITAL' | 'ESTRATEGICO' | 'FLEXIBLE' | 'ELIMINABLE'
    is_income: boolean
}

export function DiagnosticView({ expenses: initialExpenses }: { expenses: Expense[] }) {
    const [expenses, setExpenses] = useState<Expense[]>(initialExpenses)
    const [period, setPeriod] = useState<'1M' | '3M' | '6M' | '12M' | 'YTD' | 'ALL'>('1M')
    const [viewCurrency, setViewCurrency] = useState<'ARS' | 'USD'>('ARS')
    const [isSweeping, setIsSweeping] = useState(false)

    // Formulario de Caja Central
    const [isIncomeInput, setIsIncomeInput] = useState<boolean>(false)
    const [amount, setAmount] = useState('')
    const [currency, setCurrency] = useState<'ARS' | 'USD'>('ARS')
    const [description, setDescription] = useState('')
    const [category, setCategory] = useState(PREDEFINED_CATEGORIES[0])
    const [importance, setImportance] = useState<'VITAL' | 'ESTRATEGICO' | 'FLEXIBLE' | 'ELIMINABLE'>('FLEXIBLE')

    // Formulario de Laboratorio Comercial
    const [comName, setComName] = useState('')
    const [comCost, setComCost] = useState('')
    const [comPriceFull, setComPriceFull] = useState('')
    const [comIsFractioned, setComIsFractioned] = useState(false)
    const [comParts, setComParts] = useState('')
    const [comPricePart, setComPricePart] = useState('')
    const [fullSaleQty, setFullSaleQty] = useState<number>(1)
    const [fractionSaleQty, setFractionSaleQty] = useState<number>(1)

    useEffect(() => {
        setCategory(isIncomeInput ? INCOME_CATEGORIES[0] : PREDEFINED_CATEGORIES[0])
    }, [isIncomeInput])

    // Filtros
    const filteredExpenses = useMemo(() => {
        const now = new Date()
        let startDate = new Date(0)
        if (period === '1M') startDate = subMonths(now, 1)
        if (period === '3M') startDate = subMonths(now, 3)
        if (period === '6M') startDate = subMonths(now, 6)
        if (period === '12M') startDate = subMonths(now, 12)
        if (period === 'YTD') startDate = startOfYear(now)

        return expenses.filter(e => {
            const exeDate = new Date(e.executed_at)
            return isAfter(exeDate, startDate) && e.currency === viewCurrency
        })
    }, [expenses, period, viewCurrency])

    // Derivados Matemáticos
    const dataGastos = filteredExpenses.filter(e => !e.is_income)
    const dataIngresos = filteredExpenses.filter(e => e.is_income)

    const totalGastos = dataGastos.reduce((acc, curr) => acc + Number(curr.amount), 0)
    const totalIngresos = dataIngresos.reduce((acc, curr) => acc + Number(curr.amount), 0)
    const capitalLibre = totalIngresos - totalGastos

    const eliminableSum = dataGastos.filter(e => e.importance_level === 'ELIMINABLE').reduce((acc, curr) => acc + Number(curr.amount), 0)
    const eliminablePercentage = totalGastos > 0 ? (eliminableSum / totalGastos) * 100 : 0

    // Constantes de Unit Economics
    const cCost = Number(comCost) || 0
    const cFull = Number(comPriceFull) || 0
    const cParts = Number(comParts) || 1
    const cPartPrice = Number(comPricePart) || 0

    const profitFull = cFull - cCost
    const marginFull = cFull > 0 ? (profitFull / cFull) * 100 : 0
    const roiFull = cCost > 0 ? (profitFull / cCost) * 100 : 0

    const revenueFractioned = cParts * cPartPrice
    const profitFractioned = revenueFractioned - cCost
    const marginFractioned = revenueFractioned > 0 ? (profitFractioned / revenueFractioned) * 100 : 0
    const roiFractioned = cCost > 0 ? (profitFractioned / cCost) * 100 : 0
    const premiumFractioned = revenueFractioned - cFull
    const premiumPercentage = cFull > 0 ? (premiumFractioned / cFull) * 100 : 0

    // Componentes de Render
    const doughnutData = useMemo(() => {
        const d = [
            { name: 'VITAL', value: 0 },
            { name: 'ESTRATEGICO', value: 0 },
            { name: 'FLEXIBLE', value: 0 },
            { name: 'ELIMINABLE', value: 0 }
        ]
        dataGastos.forEach(e => {
            const index = d.findIndex(x => x.name === e.importance_level)
            if (index !== -1) d[index].value += Number(e.amount)
        })
        return d.filter(x => x.value > 0)
    }, [dataGastos])

    const sankeyData = useMemo(() => {
        const nodes = [
            { name: 'Ingresos Netos' }, // 0
            { name: 'Vital' }, // 1
            { name: 'Estratégico' }, // 2
            { name: 'Flexible' }, // 3
            { name: 'Eliminable' }, // 4
            { name: 'Capital Libre' } // 5
        ]

        const links = [
            { source: 0, target: 1, value: doughnutData.find(d => d.name === 'VITAL')?.value || 0 },
            { source: 0, target: 2, value: doughnutData.find(d => d.name === 'ESTRATEGICO')?.value || 0 },
            { source: 0, target: 3, value: doughnutData.find(d => d.name === 'FLEXIBLE')?.value || 0 },
            { source: 0, target: 4, value: doughnutData.find(d => d.name === 'ELIMINABLE')?.value || 0 },
        ]

        if (capitalLibre > 0) links.push({ source: 0, target: 5, value: capitalLibre })
        return { nodes, links: links.filter(l => l.value > 0) }
    }, [doughnutData, capitalLibre])

    const comboData = useMemo(() => {
        const byMonth: Record<string, any> = {}
        filteredExpenses.forEach(e => {
            const dateStr = typeof e.executed_at === 'string' ? e.executed_at : e.executed_at.toISOString()
            const month = dateStr.substring(0, 7)
            
            if (!byMonth[month]) {
                byMonth[month] = { name: month, VITAL: 0, ESTRATEGICO: 0, FLEXIBLE: 0, ELIMINABLE: 0, Ingreso: 0 }
            }
            if (e.is_income) {
                byMonth[month].Ingreso += Number(e.amount)
            } else {
                byMonth[month][e.importance_level] += Number(e.amount)
            }
        })
        return Object.values(byMonth).sort((a: any, b: any) => a.name.localeCompare(b.name))
    }, [filteredExpenses])

    const cashFlowData = [
        { name: 'Flujo Consolidado', Ingresos: totalIngresos, Gastos: totalGastos, Libre: capitalLibre > 0 ? capitalLibre : 0 }
    ]

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!amount || !description || !category) return toast.error('Campos de caja incompletos')

        const id = crypto.randomUUID()
        const newRecord: Expense = {
            id,
            amount: parseFloat(amount),
            currency,
            description,
            category,
            importance_level: isIncomeInput ? 'ESTRATEGICO' : importance,
            is_income: isIncomeInput,
            executed_at: new Date()
        }

        setExpenses([newRecord, ...expenses])
        setAmount(''); setDescription(''); setCategory(isIncomeInput ? INCOME_CATEGORIES[0] : PREDEFINED_CATEGORIES[0]);
        
        const res = await addExpense(newRecord)
        if (!res.success) {
            toast.error(res.error)
            setExpenses(prev => prev.filter(x => x.id !== id))
        } else {
            toast.success('Transacción registrada inmaculadamente')
        }
    }

    const handleRegisterSale = async (type: 'FULL' | 'FRACTION') => {
        if (!comName) return toast.error('Se requiere denominación del artículo comercial.')
        const qty = type === 'FULL' ? fullSaleQty : fractionSaleQty
        const unitPrice = type === 'FULL' ? cFull : cPartPrice
        const saleAmount = unitPrice * qty
        if (saleAmount <= 0) return toast.error('Monto transaccional nulo.')

        const id = crypto.randomUUID()
        const newRecord: Expense = {
            id,
            amount: saleAmount,
            currency: viewCurrency,
            description: `Venta Comercial: ${qty}x ${comName}${type === 'FRACTION' ? ' (Fracción Unitaria)' : ''}`,
            category: 'Ventas Comerciales',
            importance_level: 'ESTRATEGICO',
            is_income: true,
            executed_at: new Date()
        }
        
        setExpenses([newRecord, ...expenses])
        const res = await addExpense(newRecord)
        if (!res.success) {
            toast.error(res.error)
            setExpenses(prev => prev.filter(x => x.id !== id))
        } else {
            toast.success(`Venta de ${type === 'FULL' ? 'Unidad Completa' : 'Fracción'} registrada exitosamente en caja operativa.`)
        }
    }

    const handleDelete = async (id: string) => {
        const deleted = expenses.find(x => x.id === id)
        setExpenses(expenses.filter(x => x.id !== id))
        const res = await deleteExpense(id)
        if (!res.success && deleted) {
            setExpenses([deleted, ...expenses])
            toast.error(res.error)
        }
    }

    const handleSweep = async () => {
        if (capitalLibre <= 0) return toast.error('Capital nulo o insuficiente para liquidar.')
        setIsSweeping(true)
        const toastId = toast.loading('Calculando e inyectando reserva de liquidez...')
        const res = await sweepToLiquidity(capitalLibre, viewCurrency)
        if (res.success) {
            toast.success(`Balance armónico: ${viewCurrency} ${capitalLibre.toLocaleString()} blindados como liquidez.`, { id: toastId })
            setTimeout(() => window.location.reload(), 1500)
        } else {
            toast.error(`Fallo operacional: ${res.error}`, { id: toastId })
            setIsSweeping(false)
        }
    }

    const activeCategories = isIncomeInput ? INCOME_CATEGORIES : PREDEFINED_CATEGORIES

    return (
        <div className="space-y-6 fade-in pb-12">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-zinc-950 p-4 rounded-xl border border-zinc-900 shadow-sm">
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-white mb-1">Diagnóstico Financiero</h1>
                    <p className="text-xs text-zinc-400">Control estricto de caja, segmentación histórica e interpolación de liquidez.</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <div className="flex bg-zinc-900 border border-zinc-800 rounded-lg p-1">
                        {['1M', '3M', '6M', '12M', 'YTD', 'ALL'].map(p => (
                            <button
                                key={p}
                                onClick={() => setPeriod(p as any)}
                                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${period === p ? 'bg-zinc-800 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'}`}
                            >
                                {p}
                            </button>
                        ))}
                    </div>
                    <select
                        value={viewCurrency}
                        onChange={e => setViewCurrency(e.target.value as 'ARS' | 'USD')}
                        className="bg-zinc-900 border border-zinc-800 text-white text-xs px-3 py-1.5 rounded-lg outline-none cursor-pointer"
                    >
                        <option value="ARS">Visualizar en ARS</option>
                        <option value="USD">Visualizar en USD</option>
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card className="bg-zinc-900 border-zinc-800 md:col-span-1">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <AlertTriangle className={`w-5 h-5 ${eliminablePercentage > 15 ? 'text-red-500' : 'text-zinc-400'}`} />
                            <CardTitle className="text-white text-sm">Alerta de Fugas</CardTitle>
                        </div>
                        <div className="h-[200px] w-full">
                            {doughnutData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={doughnutData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                                            {doughnutData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[entry.name]} />)}
                                        </Pie>
                                        <Tooltip contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px', color: '#fff' }} itemStyle={{ color: '#fff' }} formatter={(val: any) => [val ? `$${Number(val).toLocaleString()}` : '$0', 'Monto']} />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex items-center justify-center text-zinc-500 text-xs text-center px-4">Flujos insuficientes para componer métricas.</div>
                            )}
                        </div>
                        <div className="text-center mt-2">
                            <span className="text-3xl font-bold text-white">{eliminablePercentage.toFixed(1)}%</span>
                            <p className="text-[10px] text-zinc-400 mt-1 uppercase tracking-wider">Capital Eliminable Promedio</p>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-zinc-900 border-zinc-800 md:col-span-3">
                    <CardContent className="p-6 h-full flex flex-col">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <CardTitle className="text-white text-sm mb-1">Mapeo de Flujos de Capital y Liquidez</CardTitle>
                                <p className="text-xs text-zinc-400">Distribución paramétrica neta durante el espectro de tiempo filtrado.</p>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                                <button
                                    onClick={handleSweep}
                                    disabled={isSweeping || capitalLibre <= 0}
                                    className="flex items-center gap-2 bg-emerald-900/40 hover:bg-emerald-900/80 text-emerald-400 px-3 py-2 rounded-lg border border-emerald-800/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-xs font-medium"
                                >
                                    {isSweeping ? 'Procesando Bóveda...' : 'Convertir Remanente a Liquidez'}
                                </button>
                                {capitalLibre > 0 && (
                                    <span className="text-[10px] text-zinc-400">Capital magnético: {viewCurrency} {capitalLibre.toLocaleString()} disponible a sweep</span>
                                )}
                            </div>
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1 min-h-[300px]">
                            <div className="h-full w-full">
                                {sankeyData.links.length > 0 && totalIngresos > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <Sankey data={sankeyData} nodePadding={40} margin={{ left: 10, right: 10, top: 10, bottom: 10 }} link={{ stroke: '#3f3f46' }} node={{ stroke: '#71717a', strokeWidth: 2 }}>
                                            <Tooltip contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px', color: '#fff' }} itemStyle={{ color: '#fff' }} />
                                        </Sankey>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="h-full flex items-center justify-center text-zinc-500 text-xs bg-zinc-950/50 rounded-lg border border-white/5">Espectro nulo detectado o ingresos inactivos.</div>
                                )}
                            </div>
                            <div className="h-full w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={cashFlowData} margin={{ top: 10, right: 10, bottom: 0, left: 10 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                                        <XAxis dataKey="name" stroke="#52525b" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                                        <YAxis stroke="#52525b" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                                        <Tooltip cursor={{ fill: '#27272a', opacity: 0.4 }} contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px', color: '#fff' }} itemStyle={{ color: '#fff' }} formatter={(val: any) => `$${Number(val).toLocaleString()}`} />
                                        <Legend wrapperStyle={{ paddingTop: 10, fontSize: 12 }} />
                                        <Bar dataKey="Ingresos" fill="#22c55e" radius={[4, 4, 0, 0]} />
                                        <Bar dataKey="Gastos" fill="#ef4444" radius={[4, 4, 0, 0]} />
                                        <Bar dataKey="Libre" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card className="bg-emerald-950/20 border-emerald-900/30">
                <CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-6">
                        <Store className="w-5 h-5 text-emerald-500" />
                        <CardTitle className="text-emerald-400 text-sm">Laboratorio de Unit Economics (Rentabilidad Operativa)</CardTitle>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        <div className="lg:col-span-5 space-y-4 bg-zinc-950 p-5 rounded-xl border border-zinc-800/50">
                            <div>
                                <label className="text-xs text-zinc-500 font-medium mb-1.5 block uppercase tracking-wider">Identidad y Costo Base</label>
                                <div className="grid grid-cols-2 gap-3">
                                    <input type="text" value={comName} onChange={e => setComName(e.target.value)} placeholder="Artículo (Ej. Software, Pastel)" className="bg-zinc-900 border border-zinc-800 text-white p-2 text-sm rounded outline-none w-full" />
                                    <input type="number" value={comCost} onChange={e => setComCost(e.target.value)} placeholder="COGS ($ Costo Real)" className="bg-zinc-900 border border-zinc-800 text-white p-2 text-sm rounded outline-none w-full" />
                                </div>
                            </div>
                            <div>
                                <label className="text-xs text-zinc-500 font-medium mb-1.5 block uppercase tracking-wider">Venta Íntegra (100% de la Unidad)</label>
                                <input type="number" value={comPriceFull} onChange={e => setComPriceFull(e.target.value)} placeholder="Precio Público (Valor Completo)" className="bg-zinc-900 border border-zinc-800 text-white p-2 text-sm rounded outline-none w-full" />
                            </div>
                            <div className="pt-2 border-t border-zinc-800">
                                <div className="flex items-center justify-between mb-3">
                                    <label className="text-xs text-zinc-400 font-medium uppercase tracking-wider">Habilitar Venta por Fracciones</label>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input type="checkbox" className="sr-only peer" checked={comIsFractioned} onChange={e => setComIsFractioned(e.target.checked)} />
                                        <div className="w-9 h-5 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-zinc-900 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-zinc-400 after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
                                    </label>
                                </div>
                                {comIsFractioned && (
                                    <div className="grid grid-cols-2 gap-3 animate-in fade-in slide-in-from-top-2">
                                        <input type="number" value={comParts} onChange={e => setComParts(e.target.value)} placeholder="Cantidad de Porciones" className="bg-zinc-900 border border-zinc-800 text-white p-2 text-sm rounded outline-none w-full" />
                                        <input type="number" value={comPricePart} onChange={e => setComPricePart(e.target.value)} placeholder="Precio c/u ($)" className="bg-zinc-900 border border-zinc-800 text-white p-2 text-sm rounded outline-none w-full" />
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="bg-zinc-950 p-5 rounded-xl border border-zinc-800/50 flex flex-col justify-between">
                                <div>
                                    <div className="flex items-center gap-2 text-zinc-400 mb-4">
                                        <Store className="w-4 h-4" />
                                        <span className="text-xs uppercase font-semibold">Proyección Integramente Íntegra</span>
                                    </div>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center"><span className="text-xs text-zinc-500">Costo Manufactura:</span><span className="text-sm font-medium text-red-400">-${cCost.toLocaleString()}</span></div>
                                        <div className="flex justify-between items-center"><span className="text-xs text-zinc-500">Ganancia Neta Obtenida:</span><span className="text-sm font-medium text-emerald-400">+${profitFull.toLocaleString()}</span></div>
                                    </div>
                                </div>
                                <div className="mt-4 pt-4 border-t border-zinc-800/50 grid grid-cols-2 gap-2">
                                    <div><p className="text-[10px] text-zinc-500 uppercase">Margen Neto (Profit %)</p><p className="text-lg text-white font-medium">{marginFull.toFixed(1)}%</p></div>
                                    <div><p className="text-[10px] text-zinc-500 uppercase">Capital Inicial Tasa (ROI)</p><p className="text-lg text-emerald-400 font-medium">{roiFull.toFixed(1)}%</p></div>
                                    <div className="col-span-2 flex items-center gap-2 mt-2">
                                        <input type="number" min="1" value={fullSaleQty} onChange={e => setFullSaleQty(Number(e.target.value))} className="bg-zinc-900 border border-zinc-800 text-white p-2 text-xs rounded outline-none w-16 text-center" />
                                        <button onClick={() => handleRegisterSale('FULL')} className="flex-1 bg-emerald-900/30 hover:bg-emerald-900/80 text-emerald-400 text-xs py-2 rounded transition-colors border border-emerald-800/30 font-medium tracking-wide">
                                            Registrar {fullSaleQty} Unidad{fullSaleQty !== 1 ? 'es' : ''} hacia Caja
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className={`bg-zinc-950 p-5 rounded-xl border border-zinc-800/50 flex flex-col justify-between transition-opacity ${comIsFractioned ? 'opacity-100' : 'opacity-20 pointer-events-none'}`}>
                                <div>
                                    <div className="flex items-center gap-2 text-zinc-400 mb-4">
                                        <TrendingUp className="w-4 h-4" />
                                        <span className="text-xs uppercase font-semibold">Proyección Fraccionada ({cParts}x)</span>
                                    </div>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center"><span className="text-xs text-zinc-500">Precio Completo Artificial:</span><span className="text-sm font-medium text-white">${revenueFractioned.toLocaleString()}</span></div>
                                        <div className="flex justify-between items-center"><span className="text-xs text-zinc-500">Ganancia Neta Obtenida:</span><span className="text-sm font-medium text-emerald-400">+${profitFractioned.toLocaleString()}</span></div>
                                        <div className="flex justify-between items-center"><span className="text-xs text-emerald-500/50 mt-1">Premium sobre Íntegro:</span><span className="text-sm font-medium text-emerald-500">+{premiumPercentage.toFixed(1)}%</span></div>
                                    </div>
                                </div>
                                <div className="mt-4 pt-4 border-t border-zinc-800/50 grid grid-cols-2 gap-2">
                                    <div><p className="text-[10px] text-zinc-500 uppercase">Margen Neto Operativo</p><p className="text-lg text-white font-medium">{marginFractioned.toFixed(1)}%</p></div>
                                    <div><p className="text-[10px] text-zinc-500 uppercase">ROI Multiplicado</p><p className="text-lg text-emerald-400 font-medium">{roiFractioned.toFixed(1)}%</p></div>
                                    <div className="col-span-2 flex items-center gap-2 mt-2">
                                        <input type="number" min="1" value={fractionSaleQty} onChange={e => setFractionSaleQty(Number(e.target.value))} className="bg-zinc-900 border border-zinc-800 text-white p-2 text-xs rounded outline-none w-16 text-center" />
                                        <button onClick={() => handleRegisterSale('FRACTION')} className="flex-1 bg-emerald-900/30 hover:bg-emerald-900/80 text-emerald-400 text-xs py-2 rounded transition-colors border border-emerald-800/30 font-medium tracking-wide">
                                            Registrar {fractionSaleQty} Porci{fractionSaleQty !== 1 ? 'ones' : 'ón'} Vendida{fractionSaleQty !== 1 ? 's' : ''}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card className="bg-zinc-900 border-zinc-800">
                {/* Registros Historicos ... */}
                <CardContent className="p-6">
                    <CardTitle className="text-white text-sm mb-6">Tránsito Histórico</CardTitle>
                    <div className="h-[300px] w-full">
                        {comboData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <ComposedChart data={comboData} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                                    <XAxis dataKey="name" stroke="#52525b" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                                    <YAxis yAxisId="left" stroke="#52525b" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                                    <YAxis yAxisId="right" orientation="right" stroke="#52525b" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                                    <Tooltip contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px', color: '#fff' }} itemStyle={{ color: '#fff' }} formatter={(val: any) => val ? `$${Number(val).toLocaleString()}` : '$0'} />
                                    <Legend wrapperStyle={{ paddingTop: 10, fontSize: 12 }} />
                                    <Bar yAxisId="left" dataKey="VITAL" stackId="a" fill={COLORS.VITAL} name="Vital" radius={[0, 0, 4, 4]} />
                                    <Bar yAxisId="left" dataKey="ESTRATEGICO" stackId="a" fill={COLORS.ESTRATEGICO} name="Estratégico" />
                                    <Bar yAxisId="left" dataKey="FLEXIBLE" stackId="a" fill={COLORS.FLEXIBLE} name="Flexible" />
                                    <Bar yAxisId="left" dataKey="ELIMINABLE" stackId="a" fill={COLORS.ELIMINABLE} name="Eliminable" radius={[4, 4, 0, 0]} />
                                    <Line yAxisId="right" type="stepAfter" dataKey="Ingreso" stroke="#ffffff" strokeWidth={2} dot={false} name="Techo de Ingreso" />
                                </ComposedChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-zinc-500 text-xs border border-white/5 rounded-xl bg-zinc-950/50">Vacío histórico para este fragmento de tiempo y divisa.</div>
                        )}
                    </div>
                </CardContent>
            </Card>

            <Card className="bg-zinc-900 border-zinc-800">
                <CardContent className="p-6">
                    <CardTitle className="text-white text-sm mb-6">Registro de Doble Entrada</CardTitle>
                    <form onSubmit={handleAdd} className="grid grid-cols-1 lg:grid-cols-7 gap-4 mb-8 bg-zinc-950 p-4 rounded-xl border border-zinc-800/50 items-center">
                        <div className="flex bg-zinc-900 border border-zinc-800 rounded p-1 col-span-1 lg:col-span-1">
                            <button type="button" onClick={() => setIsIncomeInput(false)} className={`flex-1 text-xs py-1.5 rounded transition-colors ${!isIncomeInput ? 'bg-zinc-800 text-white shadow' : 'text-zinc-500 hover:text-zinc-300'}`}>Egreso</button>
                            <button type="button" onClick={() => setIsIncomeInput(true)} className={`flex-1 text-xs py-1.5 rounded transition-colors ${isIncomeInput ? 'bg-emerald-900/50 text-emerald-400 shadow' : 'text-zinc-500 hover:text-zinc-300'}`}>Ingreso</button>
                        </div>
                        <div className="flex bg-zinc-900 border border-zinc-800 rounded col-span-1 lg:col-span-1">
                            <select value={currency} onChange={e => setCurrency(e.target.value as 'ARS' | 'USD')} className="bg-transparent text-xs text-zinc-400 outline-none px-2 border-r border-zinc-800 cursor-pointer">
                                <option value="ARS">ARS</option>
                                <option value="USD">USD</option>
                            </select>
                            <input required type="number" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" className="bg-transparent text-white p-2 text-sm min-w-0 w-full outline-none" />
                        </div>
                        <input required type="text" value={description} onChange={e => setDescription(e.target.value)} placeholder="Referencia textual" className="bg-zinc-900 border-zinc-800 text-white p-2 text-sm rounded outline-none w-full lg:col-span-2" />
                        
                        <div className="relative col-span-1 lg:col-span-1">
                            <select required value={category} onChange={e => setCategory(e.target.value)} className="bg-zinc-900 border-zinc-800 text-sm text-white p-2 rounded outline-none w-full appearance-none cursor-pointer">
                                {activeCategories.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>

                        {!isIncomeInput ? (
                            <select required value={importance} onChange={e => setImportance(e.target.value as any)} className="bg-zinc-900 border-zinc-800 text-white text-sm p-2 rounded outline-none">
                                <option value="VITAL">Vital</option>
                                <option value="ESTRATEGICO">Estratégico</option>
                                <option value="FLEXIBLE">Flexible</option>
                                <option value="ELIMINABLE">Eliminable</option>
                            </select>
                        ) : (
                            <div className="bg-zinc-900 border-zinc-800 text-emerald-500 text-sm p-2 rounded cursor-not-allowed text-center">Inoculación</div>
                        )}
                        
                        <button type="submit" className={`flex justify-center items-center py-2 rounded text-sm font-medium transition-colors ${isIncomeInput ? 'bg-emerald-600 hover:bg-emerald-500 text-white' : 'bg-white hover:bg-zinc-200 text-black'}`}>
                            Registrar
                        </button>
                    </form>

                    <div className="overflow-x-auto rounded-xl border border-white/5">
                        <table className="w-full text-xs text-left text-zinc-400">
                            <thead className="uppercase bg-black/40 text-zinc-500 border-b border-white/5">
                                <tr>
                                    <th className="px-5 py-3 font-semibold">Fecha</th>
                                    <th className="px-5 py-3 font-semibold">Sentido</th>
                                    <th className="px-5 py-3 font-semibold">Referencia</th>
                                    <th className="px-5 py-3 font-semibold">Categoría / Nivel</th>
                                    <th className="px-5 py-3 font-semibold tabular-nums text-right">Monto Operado</th>
                                    <th className="px-5 py-3"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5 bg-zinc-900/50">
                                {expenses.map(e => (
                                    <tr key={e.id} className="hover:bg-zinc-800/50 transition-colors">
                                        <td className="px-5 py-3 whitespace-nowrap text-zinc-300">{format(new Date(e.executed_at), 'dd/MM/yyyy')}</td>
                                        <td className="px-5 py-3">
                                            {e.is_income ? (
                                                <span className="flex items-center gap-1 text-emerald-400"><ArrowRightLeft className="w-3 h-3 rotate-90" /> Ingreso</span>
                                            ) : (
                                                <span className="flex items-center gap-1 text-red-400"><ArrowRightLeft className="w-3 h-3" /> Egreso</span>
                                            )}
                                        </td>
                                        <td className="px-5 py-3 text-zinc-100 font-medium">{e.description}</td>
                                        <td className="px-5 py-3 flex gap-2">
                                            <span className="px-2 py-0.5 bg-zinc-800 rounded border border-zinc-700/50">{e.category}</span>
                                            {!e.is_income && (
                                                <span className="px-2 py-0.5 flex items-center gap-1 rounded border border-transparent" style={{ color: COLORS[e.importance_level], backgroundColor: `${COLORS[e.importance_level]}10` }}>
                                                    <div className="w-1 h-1 rounded-full" style={{ backgroundColor: COLORS[e.importance_level] }} />
                                                    {IMPORTANCE_LABELS[e.importance_level]}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-5 py-3 tabular-nums text-white text-right font-medium">
                                            {e.is_income ? '+' : '-'}{e.currency} {Number(e.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </td>
                                        <td className="px-5 py-3 text-right">
                                            <button onClick={() => handleDelete(e.id)} className="text-zinc-500 hover:text-red-400 transition-colors p-1 rounded hover:bg-red-400/10" aria-label="Eliminar">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
