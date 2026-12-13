'use client'

import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Legend, Sankey, BarChart } from 'recharts'
import { AlertTriangle, Plus, Trash2, ArrowRightLeft, Store, TrendingUp, Edit2, Save, X, Download, ChevronLeft, ChevronRight, HelpCircle } from 'lucide-react'
import { format, subMonths, startOfYear, isAfter } from 'date-fns'
import { addExpense, updateExpense, deleteExpense, sweepToLiquidity, addCommercialProduct, updateCommercialProduct, deleteCommercialProduct, addDiagnosticWallet, deleteDiagnosticWallet, setDiagnosticSyncPref } from '@/app/dashboard/diagnostic/actions'
import { sileo as toast } from 'sileo'
import { useRates, useSettings } from '@/context/price-context'
import { Calendar } from '@/components/ui/calendar'
import { TooltipProvider, Tooltip as UITooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip'
import { driver } from 'driver.js'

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
    context?: string | null
    wallet_id?: string | null
}

export type DiagnosticWallet = {
    id: string
    name: string
    currency: string
}

type CommercialProduct = {
    id: string
    name: string
    cost: number
    price_full: number
    is_fractioned: boolean
    parts?: number | null
    price_part?: number | null
    currency: string
}

export function DiagnosticView({ expenses: initialExpenses, initialProducts = [], initialWallets = [], initialSyncEnabled = false }: { expenses: Expense[], initialProducts?: CommercialProduct[], initialWallets?: DiagnosticWallet[], initialSyncEnabled?: boolean }) {
    const { exchangeRates } = useRates()
    const { privacyMode } = useSettings()

    const [expenses, setExpenses] = useState<Expense[]>(initialExpenses)
    const [products, setProducts] = useState<CommercialProduct[]>(initialProducts)
    const [wallets, setWallets] = useState<DiagnosticWallet[]>(initialWallets)
    const [period, setPeriod] = useState<'1M' | '3M' | '6M' | '12M' | 'YTD' | 'ALL'>('1M')
    const [contextFilter, setContextFilter] = useState<string | null>(null)
    const [viewCurrency, setViewCurrency] = useState<'ARS' | 'USD'>('ARS')
    const [isSweeping, setIsSweeping] = useState(false)
    const [syncEnabled, setSyncEnabled] = useState(initialSyncEnabled)
    const [isMounted, setIsMounted] = useState(false)
    const [bitacoraPage, setBitacoraPage] = useState(1)
    const [isExporting, setIsExporting] = useState(false)

    const hasFiredTour = useRef(false)

    // Tutorial Dinámico
    const startTour = useCallback(() => {
        const driverObj = driver({
            showProgress: true,
            animate: true,
            nextBtnText: 'Siguiente',
            prevBtnText: 'Anterior',
            doneBtnText: 'Finalizar',
            progressText: '{{current}} de {{total}}',
            steps: [
                {
                    element: '#tour-hero-capital',
                    popover: {
                        title: 'Capital Libre',
                        description: 'Aquí se concentra el saldo excedente real. Es tu norte táctico: ingresos menos egresos estructurales.'
                    }
                },
                {
                    element: '#tour-calendar',
                    popover: {
                        title: 'Calor Diario',
                        description: 'Este radar expone las transacciones del mes. Los puntos verdes representan ingresos líquidos y los rojos los cobros.'
                    }
                },
                {
                    element: '#tour-wallets',
                    popover: {
                        title: 'Bóvedas Registrales',
                        description: 'Requisito inicial: debes dar de alta las carteras desde las cuales fluirá el dinero, tanto orígenes de ingreso como destinos de pago.'
                    }
                },
                {
                    element: '#tour-manual-box',
                    popover: {
                        title: 'Inoculación Operativa',
                        description: 'Tu caja central. Agrega ingresos extra o egresos ordinarios asignando montos a las Bóvedas, divididos estratégicamente por su importancia vital.'
                    }
                },
                {
                    element: '#tour-static-products',
                    popover: {
                        title: 'Productos Estáticos',
                        description: 'Aquí das de alta un catálogo fijo si vendes artículos. Venderlos inyecta ingresos automáticos directo en la bóveda que asignes.'
                    }
                },
                {
                    element: '#tour-dynamic-lab',
                    popover: {
                        title: 'Simulador Dinámico',
                        description: 'Crea ingresos relámpago con un artículo volátil que puedes fraccionar en el momento sin registrarlo permanentemente en tu catálogo.'
                    }
                },
                {
                    element: '#tour-sankey',
                    popover: {
                        title: 'Sankey de Flujos',
                        description: 'Un mapa algorítmico que cruza tus ingresos netos y distribuye el capital a través de tus bóvedas hacia sus destinos vitales o eliminables.'
                    }
                },
                {
                    element: '#tour-bitacora',
                    popover: {
                        title: 'Bitácora Inmutable',
                        description: 'Auditoría absoluta de cada peso movido, editable en el instante y exportable en el más puro formato analítico.'
                    }
                }
            ]
        });
        driverObj.drive();
    }, [])

    // Bitácora Editable
    const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null)
    const [editExpData, setEditExpData] = useState<Partial<Expense>>({})

    useEffect(() => {
        setIsMounted(true)
        if (hasFiredTour.current) return
        
        const hasSeenTour = sessionStorage.getItem('diagnostic_tour_seen')
        if (!hasSeenTour) {
            hasFiredTour.current = true
            const tourTimer = setTimeout(() => {
                sessionStorage.setItem('diagnostic_tour_seen', 'true')
                startTour()
            }, 1000)
            return () => clearTimeout(tourTimer)
        }
    }, [startTour])  

    // Formulario de Caja Central
    const [isIncomeInput, setIsIncomeInput] = useState<boolean>(false)
    const [amount, setAmount] = useState('')
    const [currency, setCurrency] = useState<'ARS' | 'USD'>('ARS')
    const [description, setDescription] = useState('')
    const [category, setCategory] = useState(PREDEFINED_CATEGORIES[0])
    const [importance, setImportance] = useState<'VITAL' | 'ESTRATEGICO' | 'FLEXIBLE' | 'ELIMINABLE'>('FLEXIBLE')
    const [manualDate, setManualDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'))
    const [manualContext, setManualContext] = useState<string>('Casa')
    const [manualWalletId, setManualWalletId] = useState<string>('')

    // Laboratorio Comercial - Editor de Producto Estático
    const [editingProductId, setEditingProductId] = useState<string | null>(null)
    const [editName, setEditName] = useState('')
    const [editCost, setEditCost] = useState('')
    const [editPriceFull, setEditPriceFull] = useState('')
    const [editIsFractioned, setEditIsFractioned] = useState(false)
    const [editParts, setEditParts] = useState('')
    const [editPricePart, setEditPricePart] = useState('')
    const [editCurrency, setEditCurrency] = useState<'ARS' | 'USD'>('ARS')

    // Estado para cantidades a vender
    const [productSaleQty, setProductSaleQty] = useState<{ [id: string]: number }>({})

    // Laboratorio Comercial - Constantes Originales de Prueba Rápida
    const [comName, setComName] = useState('')
    const [comCost, setComCost] = useState('')
    const [comPriceFull, setComPriceFull] = useState('')
    const [comIsFractioned, setComIsFractioned] = useState(false)
    const [comParts, setComParts] = useState('')
    const [comPricePart, setComPricePart] = useState('')
    const [fullSaleQty, setFullSaleQty] = useState<number>(1)
    const [fractionSaleQty, setFractionSaleQty] = useState<number>(1)

    // Fechas de Transacción Individuales y Calendario
    const [dynamicDate, setDynamicDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'))
    const [productSaleDate, setProductSaleDate] = useState<{ [id: string]: string }>({})
    const [calendarMonth, setCalendarMonth] = useState<Date>(new Date())

    // Carteras de Origen/Destino
    const [productWalletId, setProductWalletId] = useState<{ [id: string]: string }>({})
    const [dynamicWalletId, setDynamicWalletId] = useState<string>('')

    // Gestión de Carteras
    const [newWalletName, setNewWalletName] = useState('')
    const [newWalletCurrency, setNewWalletCurrency] = useState<'ARS' | 'USD'>('ARS')

    useEffect(() => {
        setCategory(isIncomeInput ? INCOME_CATEGORIES[0] : PREDEFINED_CATEGORIES[0])
    }, [isIncomeInput])

    // Conversión Monetaria Orgánica Híbrida
    const convertToViewCurrency = (amountToConvert: number, fromCurrency: string) => {
        if (fromCurrency === viewCurrency) return amountToConvert
        const mepRateUsd = exchangeRates['mep'] || 1200 // Default fallback

        if (viewCurrency === 'USD' && fromCurrency === 'ARS') {
            return amountToConvert / mepRateUsd
        } else if (viewCurrency === 'ARS' && fromCurrency === 'USD') {
            return amountToConvert * mepRateUsd
        }
        return amountToConvert
    }

    // Filtro por Período (base — no afecta ingresos ni KPIs globales)
    const filteredExpenses = useMemo(() => {
        const now = new Date()
        let startDate = new Date(0)
        if (period === '1M') startDate = subMonths(now, 1)
        if (period === '3M') startDate = subMonths(now, 3)
        if (period === '6M') startDate = subMonths(now, 6)
        if (period === '12M') startDate = subMonths(now, 12)
        if (period === 'YTD') startDate = startOfYear(now)
        return expenses.filter(e => isAfter(new Date(e.executed_at), startDate))
    }, [expenses, period])

    // Gastos filtrados por contexto (solo afecta la vista de gastos, no ingresos)
    const contextFilteredGastos = useMemo(() => {
        return filteredExpenses.filter(e =>
            !e.is_income && (!contextFilter || e.context === contextFilter)
        )
    }, [filteredExpenses, contextFilter])

    // Derivados Matemáticos en ViewCurrency
    const dataGastos = contextFilteredGastos
    const dataIngresos = filteredExpenses.filter(e => e.is_income)

    const totalGastos = dataGastos.reduce((acc, curr) => acc + convertToViewCurrency(Number(curr.amount), curr.currency), 0)
    const totalIngresos = dataIngresos.reduce((acc, curr) => acc + convertToViewCurrency(Number(curr.amount), curr.currency), 0)
    const capitalLibre = totalIngresos - totalGastos

    // KPIs del período completo (sin filtro de contexto) — para hero card y sweep
    const periodTotalGastos = useMemo(() =>
        filteredExpenses.filter(e => !e.is_income).reduce((acc, curr) => acc + convertToViewCurrency(Number(curr.amount), curr.currency), 0)
    , [filteredExpenses, viewCurrency, exchangeRates])
    const periodCapitalLibre = totalIngresos - periodTotalGastos

    const dailyFlows = useMemo(() => {
        const flows: Record<string, { income: number, expense: number, net: number }> = {}
        filteredExpenses.forEach(e => {
            const dateStr = format(new Date(e.executed_at), 'yyyy-MM-dd')
            if (!flows[dateStr]) flows[dateStr] = { income: 0, expense: 0, net: 0 }
            const amountConverted = convertToViewCurrency(Number(e.amount), e.currency)
            if (e.is_income) flows[dateStr].income += amountConverted
            else flows[dateStr].expense += amountConverted
            flows[dateStr].net = flows[dateStr].income - flows[dateStr].expense
        })
        return flows
    }, [filteredExpenses, viewCurrency, exchangeRates])

    const eliminableSum = dataGastos.filter(e => e.importance_level === 'ELIMINABLE').reduce((acc, curr) => acc + convertToViewCurrency(Number(curr.amount), curr.currency), 0)
    const eliminablePercentage = totalGastos > 0 ? (eliminableSum / totalGastos) * 100 : 0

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
            if (index !== -1) d[index].value += convertToViewCurrency(Number(e.amount), e.currency)
        })
        return d.filter(x => x.value > 0)
    }, [dataGastos, viewCurrency, exchangeRates])

    // ── Sankey 4-layer: Ingresos → Bóvedas → Categorías → Niveles de Importancia ──
    const sankeyData = useMemo(() => {
        const catImpMap: Record<string, Record<string, Record<string, number>>> = {}
        
        dataGastos.forEach(e => {
            const wId = e.wallet_id;
            const wName = wId ? (wallets.find(w => w.id === wId)?.name || 'Anónima') : 'Pre-Registro';
            const cat = e.category || 'Otros'
            const imp = e.importance_level || 'FLEXIBLE'
            
            if (!catImpMap[wName]) catImpMap[wName] = {}
            if (!catImpMap[wName][cat]) catImpMap[wName][cat] = {}
            catImpMap[wName][cat][imp] = (catImpMap[wName][cat][imp] || 0) + convertToViewCurrency(Number(e.amount), e.currency)
        })

        const activeWallets = Object.keys(catImpMap)
        const links: { source: number; target: number; value: number }[] = []
        const nodes: { name: string }[] = [{ name: 'Ingresos Netos' }]
        const nodeIndexMap: Record<string, number> = { 'ROOT_Ingresos Netos': 0 }

        const getOrAddNode = (key: string, displayName: string) => {
            if (nodeIndexMap[key] === undefined) {
                nodeIndexMap[key] = nodes.length;
                nodes.push({ name: displayName });
            }
            return nodeIndexMap[key];
        }

        activeWallets.forEach(wName => {
            let walletTotal = 0;
            const wIdx = getOrAddNode(`W_${wName}`, wName);
            
            Object.entries(catImpMap[wName]).forEach(([cat, impMap]) => {
                let catTotal = 0;
                const cIdx = getOrAddNode(`C_${cat}`, cat);

                Object.entries(impMap).forEach(([imp, val]) => {
                    if (val > 0) {
                        catTotal += val;
                        walletTotal += val;
                        const iIdx = getOrAddNode(`I_${imp}`, IMPORTANCE_LABELS[imp] || imp);
                        links.push({ source: cIdx, target: iIdx, value: val });
                    }
                });
                
                if (catTotal > 0) {
                    links.push({ source: wIdx, target: cIdx, value: catTotal });
                }
            });
            
            if (walletTotal > 0) {
                links.push({ source: 0, target: wIdx, value: walletTotal });
            }
        });

        if (capitalLibre > 0) {
            const clIdx = getOrAddNode('ROOT_Capital Libre', 'Capital Libre');
            links.push({ source: 0, target: clIdx, value: capitalLibre });
        }

        if (links.length === 0) return { nodes: [], links: [] }

        return { nodes, links: links.filter(l => l.value > 0) }
    }, [dataGastos, capitalLibre, viewCurrency, exchangeRates, wallets])

    // Colores semánticos para nodos del Sankey
    const SANKEY_NODE_COLORS: Record<string, string> = {
        'Ingresos Netos': '#22c55e',
        'Capital Libre': '#3b82f6',
        'Vital': COLORS.VITAL,
        'Estratégico': COLORS.ESTRATEGICO,
        'Flexible': COLORS.FLEXIBLE,
        'Eliminable': COLORS.ELIMINABLE,
    }
    const CATEGORY_PALETTE = ['#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#84cc16', '#14b8a6', '#06b6d4']
    const getSankeyNodeColor = (nodeName: string, nodeIndex: number): string => {
        if (SANKEY_NODE_COLORS[nodeName]) return SANKEY_NODE_COLORS[nodeName]
        // Categorías reciben colores de la paleta (offset por el nodo 0 = Ingresos)
        const catIdx = nodeIndex - 1
        if (catIdx >= 0 && catIdx < CATEGORY_PALETTE.length) return CATEGORY_PALETTE[catIdx]
        return '#71717a'
    }

    // Custom Sankey Node Renderer
    const renderSankeyNode = ({ x, y, width, height, index, payload }: any) => {
        const name = payload?.name || ''
        const color = getSankeyNodeColor(name, index)
        const isRight = x > 200 // Heurística para posición de label
        return (
            <g>
                <rect x={x} y={y} width={width} height={height} fill={color} rx={3} opacity={0.9} />
                <text
                    x={isRight ? x + width + 8 : x - 8}
                    y={y + height / 2}
                    textAnchor={isRight ? 'start' : 'end'}
                    dominantBaseline="central"
                    fill="#e4e4e7"
                    fontSize={11}
                    fontWeight={500}
                >
                    {name.length > 14 ? name.substring(0, 13) + '…' : name}
                </text>
            </g>
        )
    }

    // Custom Sankey Link Renderer
    const renderSankeyLink = (props: any) => {
        const { sourceX, sourceY, sourceControlX, targetX, targetY, targetControlX, linkWidth, index, payload } = props
        
        // Recharts processed source/target can be an index or the object itself
        const getSourceNode = () => {
            if (!payload) return null
            if (typeof payload.source === 'number') return sankeyData.nodes[payload.source]
            if (typeof payload.source === 'object') return payload.source
            return null
        }
        const getTargetNode = () => {
            if (!payload) return null
            if (typeof payload.target === 'number') return sankeyData.nodes[payload.target]
            if (typeof payload.target === 'object') return payload.target
            return null
        }

        const sourceNode = getSourceNode()
        const targetNode = getTargetNode()
        
        const sourceName = sourceNode?.name || ''
        const targetName = targetNode?.name || ''
        
        const sourceColor = getSankeyNodeColor(sourceName, typeof payload?.source === 'number' ? payload.source : 0)
        const targetColor = getSankeyNodeColor(targetName, typeof payload?.target === 'number' ? payload.target : 0)
        
        const gradientId = `sankey-link-gradient-${index}-${sourceName.replace(/\s+/g, '')}-${targetName.replace(/\s+/g, '')}`
        
        return (
            <g>
                <defs>
                    <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="5%" stopColor={sourceColor} stopOpacity={0.4} />
                        <stop offset="95%" stopColor={targetColor} stopOpacity={0.15} />
                    </linearGradient>
                </defs>
                <path
                    d={`M${sourceX},${sourceY} C${sourceControlX},${sourceY} ${targetControlX},${targetY} ${targetX},${targetY}`}
                    fill="none"
                    stroke={`url(#${gradientId})`}
                    strokeWidth={Math.max(linkWidth, 1)}
                    strokeOpacity={0.8}
                    className="transition-opacity hover:stroke-opacity-100"
                    style={{ transition: 'stroke-opacity 0.3s' }}
                />
            </g>
        )
    }

    const comboData = useMemo(() => {
        const byMonth: Record<string, any> = {}
        const ensureMonth = (month: string) => {
            if (!byMonth[month]) byMonth[month] = { name: month, VITAL: 0, ESTRATEGICO: 0, FLEXIBLE: 0, ELIMINABLE: 0, Ingreso: 0 }
        }
        // Ingresos: siempre del período completo (no tienen contexto)
        filteredExpenses.filter(e => e.is_income).forEach(e => {
            const month = (typeof e.executed_at === 'string' ? e.executed_at : e.executed_at.toISOString()).substring(0, 7)
            ensureMonth(month)
            byMonth[month].Ingreso += convertToViewCurrency(Number(e.amount), e.currency)
        })
        // Gastos: solo los del contexto seleccionado
        contextFilteredGastos.forEach(e => {
            const month = (typeof e.executed_at === 'string' ? e.executed_at : e.executed_at.toISOString()).substring(0, 7)
            ensureMonth(month)
            byMonth[month][e.importance_level] += convertToViewCurrency(Number(e.amount), e.currency)
        })
        return Object.values(byMonth).sort((a: any, b: any) => a.name.localeCompare(b.name))
    }, [filteredExpenses, contextFilteredGastos, viewCurrency, exchangeRates])

    const cashFlowData = [
        { name: 'Flujo Consolidado', Ingresos: totalIngresos, Gastos: periodTotalGastos, Libre: periodCapitalLibre > 0 ? periodCapitalLibre : 0 }
    ]

    const categoryData = useMemo(() => {
        const byCat: Record<string, { name: string, value: number }> = {}
        dataGastos.forEach(e => {
            if (!byCat[e.category]) byCat[e.category] = { name: e.category, value: 0 }
            byCat[e.category].value += convertToViewCurrency(Number(e.amount), e.currency)
        })
        return Object.values(byCat).sort((a, b) => b.value - a.value).slice(0, 7) // Top 7 categories
    }, [dataGastos, viewCurrency, exchangeRates])

    const contextData = useMemo(() => {
        const byContext: Record<string, { name: string, value: number }> = {}
        dataGastos.forEach(e => {
            const ctx = e.context || 'Desconocido'
            if (!byContext[ctx]) byContext[ctx] = { name: ctx, value: 0 }
            byContext[ctx].value += convertToViewCurrency(Number(e.amount), e.currency)
        })
        return Object.values(byContext).filter(x => x.value > 0).sort((a, b) => b.value - a.value)
    }, [dataGastos, viewCurrency, exchangeRates])

    const walletPerformanceData = useMemo(() => {
        const byWallet: Record<string, { name: string, Ingresos: number, Egresos: number }> = {}
        const getWName = (e: Expense) => e.wallet_id ? (wallets.find(w => w.id === e.wallet_id)?.name || 'Anónima') : 'Pre-Registro'
        // Ingresos: siempre del período completo
        filteredExpenses.filter(e => e.is_income).forEach(e => {
            const wName = getWName(e)
            if (!byWallet[wName]) byWallet[wName] = { name: wName, Ingresos: 0, Egresos: 0 }
            byWallet[wName].Ingresos += convertToViewCurrency(Number(e.amount), e.currency)
        })
        // Egresos: solo del contexto seleccionado
        contextFilteredGastos.forEach(e => {
            const wName = getWName(e)
            if (!byWallet[wName]) byWallet[wName] = { name: wName, Ingresos: 0, Egresos: 0 }
            byWallet[wName].Egresos += convertToViewCurrency(Number(e.amount), e.currency)
        })
        return Object.values(byWallet).sort((a, b) => (b.Ingresos + b.Egresos) - (a.Ingresos + a.Egresos))
    }, [filteredExpenses, contextFilteredGastos, wallets, viewCurrency, exchangeRates])

    // Mutaciones de Caja Central
    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!amount || !description || !category) return toast.error({ title: 'Campos de caja incompletos' })
        if (!manualWalletId) return toast.error({ title: 'Selección de Cartera es Crítica' })

        const id = crypto.randomUUID()
        const newRecord: Expense = {
            id,
            amount: parseFloat(amount),
            currency,
            description,
            category,
            importance_level: isIncomeInput ? 'ESTRATEGICO' : importance,
            is_income: isIncomeInput,
            context: !isIncomeInput ? manualContext : undefined,
            wallet_id: manualWalletId,
            executed_at: new Date(`${manualDate}T12:00:00`)
        }

        setExpenses([newRecord, ...expenses])
        setAmount(''); setDescription(''); setCategory(isIncomeInput ? INCOME_CATEGORIES[0] : PREDEFINED_CATEGORIES[0]);
        
        const res = await addExpense(newRecord)
        if (!res.success) {
            toast.error({ title: res.error ?? 'Error desconocido' })
            setExpenses(prev => prev.filter(x => x.id !== id))
        } else {
            toast.success({ title: 'Transacción registrada inmaculadamente' })
        }
    }

    const handleDelete = async (id: string) => {
        const deleted = expenses.find(x => x.id === id)
        setExpenses(expenses.filter(x => x.id !== id))
        const res = await deleteExpense(id)
        if (!res.success && deleted) {
            setExpenses([deleted, ...expenses])
            toast.error({ title: res.error ?? 'Error desconocido' })
        }
    }

    const startEditingExpense = (e: Expense) => {
        setEditingExpenseId(e.id)
        setEditExpData({
            amount: e.amount,
            currency: e.currency,
            description: e.description,
            wallet_id: e.wallet_id,
            category: e.category,
            context: e.context,
            importance_level: e.importance_level,
            executed_at: e.executed_at,
            is_income: e.is_income
        })
    }

    const handleSaveExpenseEdit = async () => {
        if (!editingExpenseId) return
        
        const payload = { ...editExpData }
        if (!payload.amount || !payload.description || !payload.category) {
            toast.error({ title: 'Campos obligatorios incompletos' })
            return
        }

        const prevExpenses = [...expenses]
        
        // Update optimistically
        setExpenses(expenses.map(e => e.id === editingExpenseId ? { ...e, ...payload } as Expense : e))
        setEditingExpenseId(null)
        setEditExpData({})

        const res = await updateExpense(editingExpenseId, payload as any)
        if (!res.success) {
            setExpenses(prevExpenses)
            toast.error({ title: res.error ?? 'Error desconocido' })
        } else {
            toast.success({ title: 'Registro estructural actualizado correctamente' })
        }
    }
    
    const cancelEditingExpense = () => {
        setEditingExpenseId(null)
        setEditExpData({})
    }

    const handleSweep = React.useCallback(async (isSilent = false) => {
        if (periodCapitalLibre <= 0) {
            if (!isSilent) toast.error({ title: 'Capital nulo o insuficiente para liquidar.' })
            return
        }

        if (!isSilent) setIsSweeping(true)
        const toastId = !isSilent ? toast.show({ title: 'Calculando e inyectando reserva de liquidez…', type: 'loading' }) : undefined
        
        let rawARS = 0
        let rawUSD = 0

        filteredExpenses.forEach(e => {
            const amt = Number(e.amount)
            if (e.currency === 'ARS') rawARS += e.is_income ? amt : -amt
            if (e.currency === 'USD') rawUSD += e.is_income ? amt : -amt
        })

        const payloads = { ARS: rawARS > 0 ? rawARS : 0, USD: rawUSD > 0 ? rawUSD : 0 }

        const res = await sweepToLiquidity(payloads)
        
        if (!isSilent) {
            if (toastId) toast.dismiss(toastId)
            if (res.success) {
                toast.success({ title: 'Sincronización de Flujos activos confirmada.' })
            } else {
                toast.error({ title: `Fallo operacional: ${res.error}` })
            }
            setIsSweeping(false)
        }
    }, [periodCapitalLibre, filteredExpenses])

    // Mutaciones de Productos Estáticos
    const handleSaveProduct = async () => {
        if (!editName || !editCost || !editPriceFull) return toast.error({ title: 'Faltan campos del producto' })
        
        const id = editingProductId === 'new' ? crypto.randomUUID() : editingProductId!
        const productData = {
            id,
            name: editName,
            cost: Number(editCost),
            price_full: Number(editPriceFull),
            is_fractioned: editIsFractioned,
            parts: editParts ? Number(editParts) : undefined,
            price_part: editPricePart ? Number(editPricePart) : undefined,
            currency: editCurrency
        }
        
        const prevProducts = [...products]
        if (editingProductId === 'new') {
            setProducts([...products, productData as CommercialProduct])
            const res = await addCommercialProduct(productData)
            if (!res.success) {
                setProducts(prevProducts)
                toast.error({ title: res.error ?? 'Error desconocido' })
            } else toast.success({ title: 'Producto estático inyectado' })
        } else {
            setProducts(products.map(p => p.id === id ? productData as CommercialProduct : p))
            const res = await updateCommercialProduct(id, productData as any) // Avoid typing exact match
            if (!res.success) {
                setProducts(prevProducts)
                toast.error({ title: res.error ?? 'Error desconocido' })
            } else toast.success({ title: 'Producto actualizado estructuralmente' })
        }
        setEditingProductId(null)
    }

    const handleDeleteProduct = async (id: string) => {
        const prevProducts = [...products]
        setProducts(products.filter(p => p.id !== id))
        const res = await deleteCommercialProduct(id)
        if (!res.success) {
            setProducts(prevProducts)
            toast.error({ title: res.error ?? 'Error desconocido' })
        } else toast.success({ title: 'Producto purgado' })
    }

    const startEditingProduct = (p?: CommercialProduct) => {
        if (p) {
            setEditingProductId(p.id)
            setEditName(p.name)
            setEditCost(p.cost.toString())
            setEditPriceFull(p.price_full.toString())
            setEditIsFractioned(p.is_fractioned)
            setEditParts(p.parts?.toString() || '')
            setEditPricePart(p.price_part?.toString() || '')
            setEditCurrency(p.currency as any)
        } else {
            setEditingProductId('new')
            setEditName('')
            setEditCost('')
            setEditPriceFull('')
            setEditIsFractioned(false)
            setEditParts('')
            setEditPricePart('')
            setEditCurrency('ARS')
        }
    }

    const handleSellProduct = async (product: CommercialProduct, isFraction: boolean) => {
        const walletId = productWalletId[product.id]
        if (!walletId) return toast.error({ title: 'Seleccione la Cartera de ingreso destino' })

        const qtyToSell = productSaleQty[product.id] || 1
        const saleAmount = isFraction && product.price_part ? product.price_part * qtyToSell : product.price_full * qtyToSell

        const id = crypto.randomUUID()
        const newRecord: Expense = {
            id,
            amount: saleAmount,
            currency: product.currency,
            description: `Venta Comercial: ${qtyToSell}x ${product.name}${isFraction ? ' (Fracción Unitaria)' : ''}`,
            category: 'Ventas Comerciales',
            importance_level: 'ESTRATEGICO',
            is_income: true,
            wallet_id: walletId,
            executed_at: new Date(`${productSaleDate[product.id] || format(new Date(), 'yyyy-MM-dd')}T12:00:00`)
        }
        
        setExpenses([newRecord, ...expenses])
        const res = await addExpense(newRecord)
        if (!res.success) {
            toast.error({ title: res.error ?? 'Error desconocido' })
            setExpenses(prev => prev.filter(x => x.id !== id))
        } else {
            toast.success({ title: `Venta de ${qtyToSell}x ${product.name} registrada exitosamente. (+${product.currency} ${saleAmount.toLocaleString()})` })
        }
    }

    // Funciones del Lab de UE Dinámico Original
    const handleRegisterDynamicSale = async (type: 'FULL' | 'FRACTION') => {
        if (!comName) return toast.error({ title: 'Se requiere denominación del artículo comercial.' })
        if (!dynamicWalletId) return toast.error({ title: 'Seleccione su Cartera de destino' })
        
        const cCost = Number(comCost) || 0
        const cFull = Number(comPriceFull) || 0
        const cPartPrice = Number(comPricePart) || 0
        
        const qty = type === 'FULL' ? fullSaleQty : fractionSaleQty
        const unitPrice = type === 'FULL' ? cFull : cPartPrice
        const saleAmount = unitPrice * qty
        if (saleAmount <= 0) return toast.error({ title: 'Monto transaccional nulo.' })

        const id = crypto.randomUUID()
        const newRecord: Expense = {
            id,
            amount: saleAmount,
            currency: viewCurrency, // The dynamic lab uses the selected viewCurrency
            description: `Venta Dinámica: ${qty}x ${comName}${type === 'FRACTION' ? ' (Fracción Unitaria)' : ''}`,
            category: 'Ventas Comerciales',
            importance_level: 'ESTRATEGICO',
            is_income: true,
            wallet_id: dynamicWalletId,
            executed_at: new Date(`${dynamicDate}T12:00:00`)
        }
        
        setExpenses([newRecord, ...expenses])
        const res = await addExpense(newRecord)
        if (!res.success) {
            toast.error({ title: res.error ?? 'Error desconocido' })
            setExpenses(prev => prev.filter(x => x.id !== id))
        } else {
            toast.success({ title: 'Venta dinámica registrada exitosamente en caja operativa.' })
        }
    }

    const handleAddWallet = async () => {
        if (!newWalletName) return toast.error({ title: 'Se requiere denominación para la cartera.' })
        const res = await addDiagnosticWallet({ name: newWalletName, currency: newWalletCurrency })
        if (res.success && res.wallet) {
            setWallets([...wallets, res.wallet])
            setNewWalletName('')
            toast.success({ title: `Bóveda ${newWalletName} operativa validada.` })
        } else {
            toast.error({ title: res.error ?? 'Error desconocido' })
        }
    }

    const handleDeleteWalletLocal = async (id: string) => {
        const deleted = wallets.find(x => x.id === id)
        setWallets(wallets.filter(x => x.id !== id))
        const res = await deleteDiagnosticWallet(id)
        if (!res.success && deleted) {
            setWallets([...wallets, deleted])
            toast.error({ title: res.error ?? 'Error desconocido' })
        } else toast.success({ title: 'Bóveda purgada exitosamente.' })
    }

    const activeCategories = isIncomeInput ? INCOME_CATEGORIES : PREDEFINED_CATEGORIES

    // Sincronización condicional: solo si el usuario la activó (persistido en DB cross-device)
    React.useEffect(() => {
        if (syncEnabled && filteredExpenses.length > 0) {
            handleSweep(true)
        }
    }, [syncEnabled, filteredExpenses, handleSweep])

    const contextTotal = React.useMemo(() => contextData.reduce((acc, curr) => acc + curr.value, 0), [contextData])
    const categoryTotal = React.useMemo(() => categoryData.reduce((acc, curr) => acc + curr.value, 0), [categoryData])

    const bitacoraLimit = 15;
    const bitacoraItems = React.useMemo(() => {
        if (!contextFilter) return expenses
        return expenses.filter(e => e.is_income || e.context === contextFilter)
    }, [expenses, contextFilter])
    React.useEffect(() => { setBitacoraPage(1) }, [contextFilter])
    const totalPages = Math.max(1, Math.ceil(bitacoraItems.length / bitacoraLimit));
    const paginatedExpenses = React.useMemo(() => {
        return bitacoraItems.slice((bitacoraPage - 1) * bitacoraLimit, bitacoraPage * bitacoraLimit);
    }, [bitacoraItems, bitacoraPage]);

    const handleExportCSV = () => {
        const headers = ['ID', 'Fecha', 'Tipo', 'Descripcion', 'Categoria', 'Importancia', 'Monto', 'Moneda', 'Contexto', 'Boveda']
        const rows = expenses.map(e => {
            const fecha = typeof e.executed_at === 'string'
                ? e.executed_at.split('T')[0]
                : format(new Date(e.executed_at), 'yyyy-MM-dd')
            const boveda = e.wallet_id ? (wallets.find(w => w.id === e.wallet_id)?.name ?? '') : ''
            return [
                e.id,
                fecha,
                e.is_income ? 'INGRESO' : 'EGRESO',
                `"${String(e.description).replace(/"/g, '""')}"`,
                e.category,
                e.is_income ? '-' : e.importance_level,
                Number(e.amount),
                e.currency,
                e.context ?? '',
                boveda
            ].join(',')
        })
        const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n')
        const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
        const a = document.createElement('a')
        a.href = url
        a.download = `diagnostico_${format(new Date(), 'yyyy-MM-dd')}.csv`
        a.click()
        URL.revokeObjectURL(url)
        toast.success({ title: 'CSV exportado' })
    }

    const handleExportJSON = () => {
        const payload = {
            exportedAt: new Date().toISOString(),
            source: 'PRAGMA.investments — Módulo Diagnóstico',
            expenses: expenses.map(e => ({
                id: e.id,
                date: typeof e.executed_at === 'string' ? e.executed_at : new Date(e.executed_at).toISOString(),
                type: e.is_income ? 'INGRESO' : 'EGRESO',
                description: e.description,
                category: e.category,
                importance_level: e.is_income ? null : e.importance_level,
                amount: Number(e.amount),
                currency: e.currency,
                context: e.context ?? null,
                wallet: e.wallet_id ? (wallets.find(w => w.id === e.wallet_id)?.name ?? null) : null,
            })),
            commercial_products: products.map(p => ({
                id: p.id,
                name: p.name,
                cost: p.cost,
                price_full: p.price_full,
                is_fractioned: p.is_fractioned,
                parts: p.parts ?? null,
                price_part: p.price_part ?? null,
                currency: p.currency,
            })),
            wallets: wallets.map(w => ({ id: w.id, name: w.name, currency: w.currency })),
        }
        const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }))
        const a = document.createElement('a')
        a.href = url
        a.download = `diagnostico_${format(new Date(), 'yyyy-MM-dd')}.json`
        a.click()
        URL.revokeObjectURL(url)
        toast.success({ title: 'JSON exportado' })
    }

    const handleExportExcel = async () => {
        setIsExporting(true)
        const toastId = toast.show({ title: 'Generando reporte…', type: 'loading' })
        
        try {
            // Preparar matrices lógicas para inyección
            const dataPayload = {
                resumen: {
                    totalIngresos,
                    totalGastos,
                    capitalLibre,
                    eliminable: eliminableSum
                },
                bovedas: walletPerformanceData,
                categorias: categoryData,
                bitacora: filteredExpenses.map(e => ({
                    id: e.id.substring(0, 8),
                    date: typeof e.executed_at === 'string' ? e.executed_at : format(e.executed_at, 'dd/MM/yyyy'),
                    type: e.is_income ? 'INGRESO' : 'EGRESO',
                    amount: Number(e.amount),
                    currency: e.currency,
                    conv: convertToViewCurrency(Number(e.amount), e.currency),
                    desc: e.description,
                    wallet: e.wallet_id ? (wallets.find(w => w.id === e.wallet_id)?.name || 'Anónima') : 'Pre-Registro',
                    cat: e.category,
                    imp: e.is_income ? '-' : e.importance_level
                }))
            }

            const response = await fetch('/api/export-diagnostic-premium', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dataPayload)
            });

            if (!response.ok) {
                const errData = await response.json().catch(() => ({}));
                throw new Error(errData.error || 'Endpoint exception');
            }

            const blob = await response.blob()
            const url = window.URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `Diagnostic_Premium_${format(new Date(), 'yyyy-MM-dd')}.xlsx`
            a.click()
            window.URL.revokeObjectURL(url)

            toast.dismiss(toastId); toast.success({ title: 'Reporte Nativo generado exitosamente' })
        } catch (error: any) {
            console.error(error)
            toast.dismiss(toastId); toast.error({ title: error.message || 'Fallo en la generación matricial de Excel' })
        } finally {
            setIsExporting(false)
        }
    }

    return (
        <div className="space-y-6 fade-in pb-12">
            <style jsx global>{`
                .driver-popover {
                    background-color: #09090b !important;
                    border: 1px solid #27272a !important;
                    color: #fff !important;
                    border-radius: 12px !important;
                    box-shadow: 0 10px 40px -10px rgba(0,0,0,0.5) !important;
                }
                .driver-popover-title {
                    color: #34d399 !important;
                    font-size: 1rem !important;
                    font-weight: 700 !important;
                }
                .driver-popover-description {
                    color: #a1a1aa !important;
                    font-size: 0.875rem !important;
                }
                .driver-popover-footer {
                    margin-top: 1rem !important;
                }
                .driver-popover-next-btn, .driver-popover-prev-btn {
                    background-color: rgba(16, 185, 129, 0.2) !important;
                    color: #34d399 !important;
                    text-shadow: none !important;
                    border: 1px solid rgba(16, 185, 129, 0.3) !important;
                    border-radius: 6px !important;
                }
                .driver-popover-next-btn:hover, .driver-popover-prev-btn:hover {
                    background-color: rgba(16, 185, 129, 0.4) !important;
                }
                .driver-popover-close-btn {
                    color: #a1a1aa !important;
                }
                .driver-popover-close-btn:hover {
                    color: #fff !important;
                }
                .driver-popover-progress-text {
                    color: #52525b !important;
                }
            `}</style>
            {/* Header Global */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-zinc-950 p-4 rounded-xl border border-zinc-900 shadow-sm">
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-white mb-1">Diagnóstico Financiero</h1>
                    <p className="text-xs text-zinc-400">Control estricto de caja, unificación monetaria y rentabilidad de unidades operativas.</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <button
                        onClick={handleExportExcel}
                        disabled={isExporting}
                        className="flex items-center gap-2 bg-info-600/20 hover:bg-info-600/40 border border-info-500/30 text-info-400 text-xs px-3 py-1.5 rounded-md transition-colors disabled:opacity-50"
                    >
                        <Download className="w-3 h-3" />
                        {isExporting ? 'Procesando…' : 'Exportar (.xlsx)'}
                    </button>
                    <button
                        onClick={startTour}
                        className="flex items-center gap-2 bg-zinc-900/50 hover:bg-zinc-800 border border-zinc-700/50 text-zinc-300 text-xs px-3 py-1.5 rounded-md transition-colors"
                    >
                        <HelpCircle className="w-3 h-3 text-emerald-400" />
                        Guía Activa
                    </button>
                    <button
                        onClick={handleExportCSV}
                        className="flex items-center gap-2 bg-emerald-600/20 hover:bg-emerald-600/40 border border-emerald-500/30 text-emerald-400 text-xs px-3 py-1.5 rounded-md transition-colors"
                    >
                        <Download className="w-3 h-3" />
                        .csv
                    </button>
                    <button
                        onClick={handleExportJSON}
                        className="flex items-center gap-2 bg-amber-600/20 hover:bg-amber-600/40 border border-amber-500/30 text-amber-400 text-xs px-3 py-1.5 rounded-md transition-colors"
                    >
                        <Download className="w-3 h-3" />
                        .json
                    </button>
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
                    <div className="flex bg-zinc-900 border border-zinc-800 rounded-lg p-1">
                        <button
                            onClick={() => setContextFilter(null)}
                            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${contextFilter === null ? 'bg-zinc-800 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'}`}
                        >
                            Todos
                        </button>
                        {(['Casa', 'Trabajo', 'Hijos'] as const).map(ctx => (
                            <button
                                key={ctx}
                                onClick={() => setContextFilter(contextFilter === ctx ? null : ctx)}
                                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${contextFilter === ctx ? 'bg-zinc-800 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'}`}
                            >
                                {ctx}
                            </button>
                        ))}
                    </div>
                    <select
                        value={viewCurrency}
                        onChange={e => setViewCurrency(e.target.value as 'ARS' | 'USD')}
                        className="bg-zinc-900 border border-zinc-800 text-white text-xs px-3 py-1.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 cursor-pointer"
                    >
                        <option value="ARS">Visualizar unificado (ARS)</option>
                        <option value="USD">Visualizar unificado (USD)</option>
                    </select>
                </div>
            </div>

            {/* CABECERA CAPITAL LIBRE Y RADAR DE INGRESOS */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div id="tour-hero-capital" className="lg:col-span-8 xl:col-span-9 flex flex-col items-center justify-center p-8 bg-zinc-950/50 rounded-2xl border border-zinc-800/50 shadow-xl overflow-hidden relative group h-full">
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-blue-500/5 opacity-50 transition-opacity group-hover:opacity-100 duration-1000"></div>
                    <p className="text-sm text-zinc-400 uppercase tracking-[0.2em] font-medium mb-3 relative z-10 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse"></span>
                        Capital Libre Disponible
                        {contextFilter && (
                            <span className="ml-1 px-2 py-0.5 rounded-full bg-info-500/20 border border-info-500/30 text-info-300 text-micro normal-case tracking-normal font-semibold">
                                período completo
                            </span>
                        )}
                    </p>
                    <div className="relative z-10 flex items-baseline gap-3">
                        <span className="text-3xl font-light text-zinc-500">{viewCurrency === 'USD' ? 'US$' : 'AR$'}</span>
                        <span className={`text-6xl md:text-8xl font-black text-white tabular-nums tracking-tighter ${privacyMode ? 'blur-xl opacity-70 select-none' : 'transition duration-300'}`}>
                            {periodCapitalLibre.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                        </span>
                    </div>
                    {contextFilter && (
                        <p className="relative z-10 mt-2 text-xs text-zinc-500">
                            Gastos <span className="text-info-400 font-semibold">{contextFilter}</span>:{' '}
                            <span
                                aria-label={privacyMode ? 'Gastos ocultos por modo privacidad' : undefined}
                                className={privacyMode ? 'inline-block blur-[5px] opacity-65 select-none tabular-nums' : 'tabular-nums'}
                            >
                                {viewCurrency === 'USD' ? 'US$' : 'AR$'} {totalGastos.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                            </span>
                        </p>
                    )}
                </div>
                <div id="tour-calendar" className="lg:col-span-4 xl:col-span-3 bg-zinc-950 rounded-2xl border border-zinc-800/50 shadow-xl p-4 flex justify-center items-center">
                    <TooltipProvider delayDuration={100}>
                        <Calendar
                            mode="single"
                            month={calendarMonth}
                            onMonthChange={setCalendarMonth as any}
                            className="bg-transparent"
                            components={{
                                DayContent: (props) => {
                                    const dayStr = format(props.date, 'yyyy-MM-dd')
                                    const flow = dailyFlows[dayStr]
                                    return (
                                        <UITooltip>
                                            <TooltipTrigger asChild>
                                                <div className="relative flex items-center justify-center w-full h-full">
                                                    <span>{props.date.getDate()}</span>
                                                    {flow && (flow.income > 0 || flow.expense > 0) && (
                                                        <div className={`absolute bottom-0 w-1 h-1 rounded-full ${flow.net >= 0 ? 'bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.8)]' : 'bg-red-500 shadow-[0_0_5px_rgba(239,68,68,0.8)]'}`} />
                                                    )}
                                                </div>
                                            </TooltipTrigger>
                                            {flow && (flow.income > 0 || flow.expense > 0) && (
                                                <TooltipContent className="bg-zinc-900 border-zinc-800 shadow-xl z-50 pointer-events-none">
                                                    <div className="flex flex-col gap-1 text-xs">
                                                        <span className="font-medium text-white mb-1 border-b border-zinc-800 pb-1">{format(props.date, 'dd MMM yyyy')}</span>
                                                        {flow.income > 0 && <span className={`text-emerald-400 ${privacyMode ? 'blur-sm select-none' : ''}`}>+ {viewCurrency} {flow.income.toLocaleString()}</span>}
                                                        {flow.expense > 0 && <span className={`text-red-400 ${privacyMode ? 'blur-sm select-none' : ''}`}>- {viewCurrency} {flow.expense.toLocaleString()}</span>}
                                                        <span className={`pt-1 mt-1 border-t border-zinc-800 font-bold ${flow.net >= 0 ? 'text-emerald-500' : 'text-red-500'} ${privacyMode ? 'blur-sm select-none' : ''}`}>
                                                            Net: {viewCurrency} {flow.net.toLocaleString()}
                                                        </span>
                                                    </div>
                                                </TooltipContent>
                                            )}
                                        </UITooltip>
                                    )
                                }
                            }}
                        />
                    </TooltipProvider>
                </div>
            </div>

            {/* SECCIÓN OPERATIVA SUPERIOR */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                
                {/* COLUMNA IZQUIERDA: PRODUCTOS ESTATICOS */}
                <div className="xl:col-span-4 flex flex-col gap-6">
                    <Card id="tour-static-products" className="bg-zinc-950 border-zinc-800/80 shadow-lg h-full">
                        <CardContent className="p-5 flex flex-col h-full">
                            <div className="flex justify-between items-center mb-5 border-b border-zinc-800/50 pb-3">
                                <CardTitle className="text-zinc-200 text-sm flex items-center gap-2">
                                    <Store className="w-4 h-4 text-info-400" />
                                    Productos Estáticos
                                </CardTitle>
                                <button aria-label="Agregar" 
                                    onClick={() => startEditingProduct()}
                                    className="touch-target p-1.5 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded text-zinc-400 transition"
                                >
                                    <Plus className="w-4 h-4" />
                                </button>
                            </div>

                            {editingProductId && (
                                <div className="bg-zinc-900 p-4 rounded-xl border border-info-900/30 mb-4 animate-in fade-in slide-in-from-top-2">
                                    <div className="flex justify-between items-center mb-3">
                                        <span className="text-xs font-medium text-info-400">Configuración Articular</span>
                                        <button onClick={() => setEditingProductId(null)}><X className="touch-target w-4 h-4 text-zinc-500 hover:text-white" /></button>
                                    </div>
                                    <div className="space-y-3">
                                        <input type="text" value={editName} onChange={e => setEditName(e.target.value)} placeholder="Nombre (Ej. Servicio Premium)" className="bg-zinc-950 border border-zinc-800 text-white p-2 text-xs rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 w-full" />
                                        <div className="grid grid-cols-2 gap-2">
                                            <input type="number" value={editCost} onChange={e => setEditCost(e.target.value)} placeholder="Costo COGS" className="bg-zinc-950 border border-zinc-800 text-white p-2 text-xs rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 w-full" />
                                            <input type="number" value={editPriceFull} onChange={e => setEditPriceFull(e.target.value)} placeholder="Precio Público" className="bg-zinc-950 border border-zinc-800 text-white p-2 text-xs rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 w-full" />
                                        </div>
                                        <div className="flex justify-between items-center bg-zinc-950 border border-zinc-800 rounded p-1">
                                            <select value={editCurrency} onChange={e => setEditCurrency(e.target.value as any)} className="bg-transparent text-xs text-white outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 w-full cursor-pointer px-2">
                                                <option value="ARS">Operar en ARS</option>
                                                <option value="USD">Operar en USD</option>
                                            </select>
                                        </div>
                                        <div className="flex items-center justify-between pt-2 border-t border-zinc-800">
                                            <label className="text-micro text-zinc-400 uppercase">Habilitar Fracciones</label>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input type="checkbox" className="sr-only peer" checked={editIsFractioned} onChange={e => setEditIsFractioned(e.target.checked)} />
                                                <div className="w-7 h-4 bg-zinc-800 rounded-full peer peer-checked:after:translate-x-full after:absolute after:top-[2px] after:left-[2px] after:bg-zinc-400 after:rounded-full after:h-3 after:w-3 after:transition peer-checked:bg-info-500"></div>
                                            </label>
                                        </div>
                                        {editIsFractioned && (
                                            <div className="grid grid-cols-2 gap-2">
                                                <input type="number" value={editParts} onChange={e => setEditParts(e.target.value)} placeholder="Partes Totales" className="bg-zinc-950 border border-zinc-800 text-white p-2 text-xs rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 w-full" />
                                                <input type="number" value={editPricePart} onChange={e => setEditPricePart(e.target.value)} placeholder="Precio Particionado" className="bg-zinc-950 border border-zinc-800 text-white p-2 text-xs rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 w-full" />
                                            </div>
                                        )}
                                        <div className="flex gap-2 pt-2">
                                            {editingProductId !== 'new' && (
                                                <button onClick={() => handleDeleteProduct(editingProductId)} className="p-2 border border-red-900/50 bg-red-900/20 hover:bg-red-900/40 text-red-400 rounded transition"><Trash2 className="w-4 h-4" /></button>
                                            )}
                                            <button onClick={handleSaveProduct} className="flex-1 bg-info-600 hover:bg-info-500 text-white text-xs font-medium py-2 rounded transition flex items-center justify-center gap-1"><Save className="w-3 h-3" /> Guardar Geometría</button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="space-y-3 flex-1 overflow-y-auto pr-1">
                                {products.length === 0 && !editingProductId ? (
                                    <div className="text-center text-xs text-zinc-500 py-6 border border-dashed border-zinc-800 rounded-xl">Sin infraestructura estática. Añada sus articulos.</div>
                                ) : (
                                    products.map(p => (
                                        <div key={p.id} className="bg-zinc-900/50 border border-zinc-800/80 p-3 rounded-xl hover:border-zinc-700 transition group">
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="flex-1 mr-2">
                                                    <h3 className="text-sm font-medium text-white">{p.name}</h3>
                                                    <div className={`mt-2 mb-2 grid grid-cols-2 gap-2 text-center text-micro bg-zinc-950 p-2 rounded border border-zinc-800/80 ${privacyMode ? 'blur-sm' : ''}`}>
                                                        <div>
                                                            <p className="text-zinc-500 uppercase">Margen Limpio</p>
                                                            <p className="text-emerald-400 font-medium tracking-wide">+{p.currency} {(p.price_full - p.cost).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-zinc-500 uppercase">R.O.I.</p>
                                                            <p className="text-info-400 font-medium tracking-wide">+{p.cost > 0 ? (((p.price_full - p.cost) / p.cost) * 100).toFixed(1) : 0}%</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <button onClick={() => startEditingProduct(p)} className="text-zinc-500 hover:text-white transition opacity-0 group-hover:opacity-100"><Edit2 className="w-3 h-3" /></button>
                                            </div>
                                            <div className="flex flex-col gap-2 mt-3 pt-3 border-t border-zinc-800/50">
                                                <select required value={productWalletId[p.id] || ''} onChange={e => setProductWalletId({...productWalletId, [p.id]: e.target.value})} className="bg-zinc-950 border border-emerald-900/50 text-emerald-100 text-micro p-2 rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 w-full cursor-pointer appearance-none">
                                                    <option value="" disabled>Seleccione Destino de Fondeo</option>
                                                    {wallets.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                                                </select>
                                                <div className="flex items-center gap-2">
                                                    <input 
                                                        type="number" 
                                                        min="1" 
                                                        value={productSaleQty[p.id] || 1} 
                                                        onChange={e => setProductSaleQty({...productSaleQty, [p.id]: Number(e.target.value)})} 
                                                        className="w-14 bg-zinc-950 border border-zinc-800 text-white text-xs p-1.5 rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" 
                                                    />
                                                    <input 
                                                        type="date" 
                                                        value={productSaleDate[p.id] || format(new Date(), 'yyyy-MM-dd')} 
                                                        onChange={e => setProductSaleDate({...productSaleDate, [p.id]: e.target.value})} 
                                                        className="bg-zinc-950 flex-1 border border-zinc-800 text-zinc-400 p-1.5 text-xs rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 cursor-pointer" 
                                                    />
                                                </div>
                                                <div className="flex flex-1 gap-1">
                                                    <button onClick={() => handleSellProduct(p, false)} className="flex-1 bg-emerald-900/30 hover:bg-emerald-900/60 border border-emerald-800/30 text-emerald-400 text-micro font-medium py-1.5 rounded transition">
                                                        Íntegro
                                                        <span className={`block opacity-50 ${privacyMode ? 'blur-sm' : ''}`}>{p.currency} {p.price_full.toLocaleString()}</span>
                                                    </button>
                                                    {p.is_fractioned && p.price_part && (
                                                        <button onClick={() => handleSellProduct(p, true)} className="flex-1 bg-blue-900/30 hover:bg-blue-900/60 border border-blue-800/30 text-blue-400 text-micro font-medium py-1.5 rounded transition">
                                                            Fracción
                                                            <span className={`block opacity-50 ${privacyMode ? 'blur-sm' : ''}`}>{p.currency} {p.price_part.toLocaleString()}</span>
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    <Card id="tour-wallets" className="bg-zinc-950 border-zinc-800/80 shadow-lg mt-6">
                        <CardContent className="p-5">
                            <div className="flex justify-between items-center mb-5 border-b border-zinc-800/50 pb-3">
                                <CardTitle className="text-zinc-200 text-sm flex items-center gap-2">
                                    <Store className="w-4 h-4 text-emerald-400" />
                                    Bóvedas Registrales
                                </CardTitle>
                            </div>
                            <div className="space-y-3 mb-4">
                                <div className="flex gap-2">
                                    <input type="text" value={newWalletName} onChange={e => setNewWalletName(e.target.value)} placeholder="Denominación (Ej. Banco)" className="bg-zinc-900 border border-zinc-800 text-white p-2 text-xs rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 flex-[2]" />
                                    <select value={newWalletCurrency} onChange={e => setNewWalletCurrency(e.target.value as any)} className="bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 p-2 rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 cursor-pointer flex-1">
                                        <option value="ARS">ARS</option>
                                        <option value="USD">USD</option>
                                    </select>
                                </div>
                                <button onClick={handleAddWallet} className="w-full bg-emerald-600/20 hover:bg-emerald-600/40 border border-emerald-500/30 text-emerald-400 text-xs font-medium py-2 rounded transition">
                                    Añadir Bóveda
                                </button>
                            </div>
                            <div className="space-y-2">
                                {wallets.length === 0 ? (
                                    <div className="text-center text-xs text-zinc-500 py-4 border border-dashed border-zinc-800 rounded-xl">Requisito estructural: Agregue bóvedas origen/destino.</div>
                                ) : (
                                    wallets.map(w => (
                                        <div key={w.id} className="flex justify-between items-center bg-zinc-900/50 border border-zinc-800 p-2 rounded group">
                                            <div className="flex items-center gap-2">
                                                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                                                <span className="text-xs text-zinc-300 font-medium">{w.name} ({w.currency})</span>
                                            </div>
                                            <button onClick={() => handleDeleteWalletLocal(w.id)} className="text-red-900 hover:text-red-500 transition opacity-0 group-hover:opacity-100"><Trash2 className="w-3 h-3" /></button>
                                        </div>
                                    ))
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* COLUMNA DERECHA: DOBLE ENTRADA Y LAB DINAMICO */}
                <div className="xl:col-span-8 space-y-6">
                    {/* Registro Manual */}
                    <Card id="tour-manual-box" className="bg-zinc-950 border-zinc-800/80 shadow-lg relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2"></div>
                        <CardContent className="p-6 relative z-10">
                            <CardTitle className="text-white text-sm mb-5 flex items-center gap-2">
                                <ArrowRightLeft className="w-4 h-4 text-zinc-400" />
                                Inoculación Manual de Caja
                            </CardTitle>
                            <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                                <div className="flex bg-zinc-900 border border-zinc-700/50 rounded p-1 md:col-span-3">
                                    <button type="button" onClick={() => setIsIncomeInput(false)} className={`flex-1 text-xs py-1.5 rounded transition-colors ${!isIncomeInput ? 'bg-zinc-800 text-white shadow' : 'text-zinc-500 hover:text-zinc-300'}`}>Egreso</button>
                                    <button type="button" onClick={() => setIsIncomeInput(true)} className={`flex-1 text-xs py-1.5 rounded transition-colors ${isIncomeInput ? 'bg-emerald-900/50 text-emerald-400 shadow' : 'text-zinc-500 hover:text-zinc-300'}`}>Ingreso</button>
                                </div>
                                <div className="flex bg-zinc-900 border border-zinc-800 rounded md:col-span-3 overflow-hidden">
                                    <select value={currency} onChange={e => setCurrency(e.target.value as 'ARS' | 'USD')} className="bg-zinc-950 text-micro font-medium text-zinc-400 outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 px-2 border-r border-zinc-800 cursor-pointer">
                                        <option value="ARS">ARS</option>
                                        <option value="USD">USD</option>
                                    </select>
                                    <input required type="number" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Monto Neto" className="bg-transparent text-white p-2 text-sm min-w-0 w-full outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50" />
                                </div>
                                <input required type="text" value={description} onChange={e => setDescription(e.target.value)} placeholder="Referencia textual" className="bg-zinc-900 border border-zinc-800 text-white p-2 text-sm rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 w-full md:col-span-6" />
                                
                                <div className="relative md:col-span-4 mt-1">
                                    <select required value={manualWalletId} onChange={e => setManualWalletId(e.target.value)} className="bg-zinc-900 border border-emerald-900/50 text-sm text-emerald-100 p-2 rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 w-full appearance-none cursor-pointer">
                                        <option value="" disabled>1. Seleccione Cartera Destino</option>
                                        {wallets.map(w => <option key={w.id} value={w.id}>{w.name} ({w.currency})</option>)}
                                    </select>
                                </div>
                                <div className="relative md:col-span-4 mt-1">
                                    <select required value={category} onChange={e => setCategory(e.target.value)} className="bg-zinc-900 border border-zinc-800 text-sm text-zinc-300 p-2 rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 w-full appearance-none cursor-pointer">
                                        {activeCategories.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                                {!isIncomeInput ? (
                                    <select required value={importance} onChange={e => setImportance(e.target.value as any)} className="bg-zinc-900 border border-zinc-800 text-zinc-300 text-sm p-2 rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 md:col-span-4 mt-1">
                                        <option value="VITAL">Categoría: Vital</option>
                                        <option value="ESTRATEGICO">Categoría: Estratégico</option>
                                        <option value="FLEXIBLE">Categoría: Flexible</option>
                                        <option value="ELIMINABLE">Categoría: Eliminable</option>
                                    </select>
                                ) : (
                                    <div className="bg-emerald-950/30 border border-emerald-900/50 text-emerald-500/70 text-sm p-2 rounded cursor-not-allowed text-center md:col-span-4 mt-1">Nivel: Estratégico Constante</div>
                                )}
                                
                                {!isIncomeInput && (
                                    <div className="relative md:col-span-4 mt-1">
                                        <select required value={manualContext} onChange={e => setManualContext(e.target.value)} className="bg-zinc-900 border border-zinc-800 text-sm text-zinc-300 p-2 rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 w-full appearance-none cursor-pointer">
                                            <option value="Casa">Contexto: Casa</option>
                                            <option value="Trabajo">Contexto: Trabajo</option>
                                            <option value="Hijos">Contexto: Hijos</option>
                                        </select>
                                    </div>
                                )}
                                
                                <div className={`${!isIncomeInput ? 'md:col-span-8' : 'md:col-span-12'} mt-1 flex gap-2`}>
                                    <input required type="date" value={manualDate} onChange={e => setManualDate(e.target.value)} className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-sm text-zinc-300 p-2 rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 cursor-pointer flex-1" />
                                    <button type="submit" className={`flex-[2] flex justify-center items-center py-2 rounded text-sm font-semibold transition ${isIncomeInput ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.3)]' : 'bg-white hover:bg-zinc-200 text-black'}`}>
                                        Inyectar {isIncomeInput ? 'Ingreso' : 'Capital'}
                                    </button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    {/* Laboratorio Dinámico Original */}
                    <Card id="tour-dynamic-lab" className="bg-zinc-950/50 border-emerald-900/20">
                        <CardContent className="p-5">
                            <div className="flex items-center gap-2 mb-4">
                                <Store className="w-4 h-4 text-emerald-500" />
                                <CardTitle className="text-emerald-400 text-xs uppercase tracking-widest font-semibold">Simulador Operativo Esporádico</CardTitle>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-3 bg-zinc-900/50 p-4 rounded-xl border border-zinc-800/50">
                                    <div className="grid grid-cols-2 gap-2">
                                        <input type="text" value={comName} onChange={e => setComName(e.target.value)} placeholder="Artículo Único" className="col-span-2 bg-zinc-950 border border-zinc-800 text-white p-2 text-xs rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 w-full" />
                                        <select required value={dynamicWalletId} onChange={e => setDynamicWalletId(e.target.value)} className="bg-zinc-950 border border-emerald-900/50 text-micro text-emerald-100 p-2 rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 w-full cursor-pointer appearance-none">
                                            <option value="" disabled>Cartera Destino</option>
                                            {wallets.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                                        </select>
                                        <input type="number" value={comCost} onChange={e => setComCost(e.target.value)} placeholder={`Costo (${viewCurrency})`} className="bg-zinc-950 border border-zinc-800 text-white p-2 text-xs rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 w-full" />
                                    </div>
                                    <input type="number" value={comPriceFull} onChange={e => setComPriceFull(e.target.value)} placeholder={`Precio Íntegro (${viewCurrency})`} className="bg-zinc-950 border border-zinc-800 text-white p-2 text-xs rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 w-full" />
                                    
                                    {Number(comCost) > 0 && Number(comPriceFull) > 0 && (
                                        <div className={`grid grid-cols-2 gap-2 text-center text-micro bg-zinc-950 p-2 rounded border border-zinc-800 ${privacyMode ? 'blur-sm' : ''}`}>
                                            <div>
                                                <p className="text-zinc-500 uppercase">Utilidad Neta</p>
                                                <p className="text-emerald-400 font-medium">+{viewCurrency} {(Number(comPriceFull) - Number(comCost)).toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                                            </div>
                                            <div>
                                                <p className="text-zinc-500 uppercase">R.O.I. Proyectado</p>
                                                <p className="text-info-400 font-medium">+{(((Number(comPriceFull) - Number(comCost)) / Number(comCost)) * 100).toFixed(1)}%</p>
                                            </div>
                                        </div>
                                    )}

                                    <div className="flex items-center gap-2 pt-2 border-t border-zinc-800/50">
                                        <input type="number" min="1" value={fullSaleQty} onChange={e => setFullSaleQty(Number(e.target.value))} className="bg-zinc-950 border border-zinc-800 text-white p-2 text-xs rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 w-16 text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" />
                                        <input type="date" value={dynamicDate} onChange={e => setDynamicDate(e.target.value)} className="bg-zinc-950 border border-zinc-800 text-zinc-400 p-2 text-xs rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 cursor-pointer w-[110px]" />
                                        <button onClick={() => handleRegisterDynamicSale('FULL')} className="flex-1 bg-emerald-900/20 hover:bg-emerald-900/50 border border-emerald-800/30 text-emerald-400 text-xs py-2 rounded transition font-medium">
                                            Liquidación Directa
                                        </button>
                                    </div>
                                </div>
                                <div className="space-y-3 bg-zinc-900/50 p-4 rounded-xl border border-zinc-800/50">
                                    <div className="flex items-center justify-between mb-1">
                                        <label className="text-micro text-zinc-400 uppercase">Habilitar Fraccionamiento</label>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" className="sr-only peer" checked={comIsFractioned} onChange={e => setComIsFractioned(e.target.checked)} />
                                            <div className="w-7 h-4 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:absolute after:top-[2px] after:left-[2px] after:bg-zinc-400 after:rounded-full after:h-3 after:w-3 after:transition peer-checked:bg-emerald-500"></div>
                                        </label>
                                    </div>
                                    <div className={`transition-opacity ${comIsFractioned ? 'opacity-100' : 'opacity-20 pointer-events-none'}`}>
                                        <div className="grid grid-cols-2 gap-2 mb-3">
                                            <input type="number" value={comParts} onChange={e => setComParts(e.target.value)} placeholder="Partes" className="bg-zinc-950 border border-zinc-800 text-white p-2 text-xs rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 w-full" />
                                            <input type="number" value={comPricePart} onChange={e => setComPricePart(e.target.value)} placeholder="Precio c/u" className="bg-zinc-950 border border-zinc-800 text-white p-2 text-xs rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 w-full" />
                                        </div>
                                        <div className="flex items-center gap-2 pt-2 border-t border-zinc-800/50">
                                            <input type="number" min="1" value={fractionSaleQty} onChange={e => setFractionSaleQty(Number(e.target.value))} className="bg-zinc-950 border border-zinc-800 text-white p-2 text-xs rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 w-16 text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" />
                                            <input type="date" value={dynamicDate} onChange={e => setDynamicDate(e.target.value)} className="bg-zinc-950 border border-zinc-800 text-zinc-400 p-2 text-xs rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 cursor-pointer w-[110px]" />
                                            <button onClick={() => handleRegisterDynamicSale('FRACTION')} className="flex-1 bg-emerald-900/20 hover:bg-emerald-900/50 border border-emerald-800/30 text-emerald-400 text-xs py-2 rounded transition font-medium">
                                                Liquidación Fraccionada
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* SECCIÓN ANALÍTICA (GRÁFICOS) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <Card className="bg-zinc-900 border-zinc-800 md:col-span-3">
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
                                        <Tooltip contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px', color: '#fff' }} itemStyle={{ color: '#fff' }} formatter={(val: any) => [val ? `${viewCurrency === 'USD' ? 'US$' : '$'}${Number(val).toLocaleString()}` : '$0', 'Monto']} />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex items-center justify-center text-zinc-500 text-xs text-center px-4">Flujos insuficientes para componer métricas.</div>
                            )}
                        </div>
                        <div className="text-center mt-2">
                            <span className="text-3xl font-bold text-white">{eliminablePercentage.toFixed(1)}%</span>
                            <p className="text-micro text-zinc-400 mt-1 uppercase tracking-wider">Capital Eliminable Promedio</p>
                        </div>
                    </CardContent>
                </Card>

                <Card id="tour-sankey" className="bg-zinc-900 border-zinc-800 md:col-span-9">
                    <CardContent className="p-6 h-full flex flex-col">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <CardTitle className="text-white text-sm mb-1">Mapeo de Flujos de Capital Estructural</CardTitle>
                                <p className="text-xs text-zinc-400">Ingresos → Categorías de Gasto → Clasificación Estratégica (Vital / Estratégico / Flexible / Eliminable)</p>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                                <label htmlFor="syncToggle" className={`flex items-center gap-2 text-micro bg-zinc-950 px-4 py-2 rounded cursor-pointer border transition ${syncEnabled ? 'border-emerald-900/60 shadow-[0_0_12px_rgba(16,185,129,0.08)]' : 'border-zinc-800 hover:border-zinc-700'}`}>
                                    {syncEnabled && (
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                                    )}
                                    <span className={`uppercase font-medium transition-colors ${syncEnabled ? 'text-emerald-400' : 'text-zinc-500'}`}>
                                        {syncEnabled ? 'Sincronización Activa' : 'Sincronizar a Patrimonio'}
                                    </span>
                                    <div className="relative inline-flex items-center cursor-pointer">
                                        <input 
                                            type="checkbox" 
                                            id="syncToggle" 
                                            className="sr-only peer" 
                                            checked={syncEnabled} 
                                            onChange={async (e) => {
                                                const enabled = e.target.checked
                                                setSyncEnabled(enabled)
                                                await setDiagnosticSyncPref(enabled)
                                                if (enabled) {
                                                    toast.success({ title: 'Sincronización continua con Patrimonio Global activada.' })
                                                    handleSweep(false)
                                                } else {
                                                    toast.info({ title: 'Sincronización con Patrimonio Global desactivada.' })
                                                }
                                            }} 
                                        />
                                        <div className="w-7 h-4 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:absolute after:top-[2px] after:left-[2px] after:bg-zinc-400 after:rounded-full after:h-3 after:w-3 after:transition peer-checked:bg-emerald-500"></div>
                                    </div>
                                </label>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1 min-h-[300px]">
                            <div className="h-full w-full min-h-[350px]">
                                {isMounted && sankeyData.links.length > 0 && totalIngresos > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <Sankey
                                            data={sankeyData}
                                            nodePadding={24}
                                            nodeWidth={10}
                                            margin={{ left: 0, right: 140, top: 10, bottom: 10 }}
                                            link={renderSankeyLink as any}
                                            node={renderSankeyNode as any}
                                        >
                                            <Tooltip
                                                contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                                                itemStyle={{ color: '#fff' }}
                                                formatter={(val: any, name?: string) => {
                                                    const v = Number(val)
                                                    const pct = totalIngresos > 0 ? ((v / totalIngresos) * 100).toFixed(1) : '0'
                                                    return [`${viewCurrency === 'USD' ? 'US$' : '$'}${v.toLocaleString(undefined, { maximumFractionDigits: 0 })} (${pct}%)`, name || '']
                                                }}
                                            />
                                        </Sankey>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="h-full flex items-center justify-center text-zinc-500 text-xs bg-zinc-950/50 rounded-lg border border-white/5">Espectro de liquidez nulo o en fase neutral.</div>
                                )}
                            </div>
                            <div className="h-full w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={cashFlowData} margin={{ top: 10, right: 10, bottom: 0, left: 10 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                                        <XAxis dataKey="name" stroke="#52525b" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                                        <YAxis stroke="#52525b" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                                        <Tooltip cursor={{ fill: '#27272a', opacity: 0.4 }} contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px', color: '#fff' }} itemStyle={{ color: '#fff' }} formatter={(val: any) => `${viewCurrency === 'USD' ? 'US$' : '$'}${Number(val).toLocaleString()}`} />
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

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                <Card className="bg-zinc-900 border-zinc-800">
                    <CardContent className="p-6">
                        <CardTitle className="text-white text-sm mb-6">Tránsito Histórico (Unificado en {viewCurrency})</CardTitle>
                        <div className="h-[300px] w-full">
                            {comboData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <ComposedChart data={comboData} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                                        <XAxis dataKey="name" stroke="#52525b" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                                        <YAxis yAxisId="left" stroke="#52525b" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                                        <YAxis yAxisId="right" orientation="right" stroke="#52525b" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                                        <Tooltip contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px', color: '#fff' }} itemStyle={{ color: '#fff' }} formatter={(val: any) => val ? `${viewCurrency === 'USD' ? 'US$' : '$'}${Number(val).toLocaleString(undefined, { maximumFractionDigits: 0 })}` : '$0'} />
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
                        <CardTitle className="text-white text-sm flex justify-between items-center mb-6">
                            <span>Termografía de Egresos por Bóveda</span>
                            <span className="text-micro text-zinc-400 font-normal bg-zinc-950 px-2 py-1 rounded border border-zinc-800/80">Real y % Relativo</span>
                        </CardTitle>
                        <div className="h-[300px] w-full">
                            {walletPerformanceData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie 
                                            data={walletPerformanceData.filter(d => d.Egresos > 0)} 
                                            dataKey="Egresos" 
                                            nameKey="name" 
                                            cx="50%" 
                                            cy="50%" 
                                            innerRadius={70} 
                                            outerRadius={100} 
                                            stroke="none"
                                        >
                                            {walletPerformanceData.filter(d => d.Egresos > 0).map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={CATEGORY_PALETTE[index % CATEGORY_PALETTE.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip 
                                            contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px', color: '#fff' }} 
                                            itemStyle={{ color: '#fff' }} 
                                            formatter={(value: any, name: any) => {
                                                const totalEgresos = walletPerformanceData.reduce((acc, curr) => acc + curr.Egresos, 0);
                                                const pct = totalEgresos > 0 ? ((Number(value) / totalEgresos) * 100).toFixed(1) : '0';
                                                return [`${viewCurrency === 'USD' ? 'US$' : '$'}${Number(value).toLocaleString()} (${pct}%)`, name];
                                            }} 
                                        />
                                        <Legend wrapperStyle={{ fontSize: 11 }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex items-center justify-center text-zinc-500 text-xs border border-white/5 rounded-xl bg-zinc-950/50">Vacío histórico para este fragmento de tiempo y divisa.</div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* EXPANSIONES ANALÍTICAS OMNIDIMENSIONALES */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* 1. Contexto de Fuga */}
                <Card className="bg-zinc-900 border-zinc-800">
                    <CardContent className="p-6">
                        <CardTitle className="text-white text-sm mb-4">Aislamiento Contextual (Bajas)</CardTitle>
                        <div className="h-[250px] w-full">
                            {contextData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={contextData} innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value" stroke="none">
                                            {contextData.map((e, index) => <Cell key={index} fill={['#6366f1', '#a855f7', '#ec4899', '#f43f5e'][index % 4]} />)}
                                        </Pie>
                                        <Tooltip contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px', color: '#fff' }} itemStyle={{ color: '#fff' }} formatter={(val: any) => {
                                            const v = Number(val)
                                            const pct = contextTotal > 0 ? ((v / contextTotal) * 100).toFixed(1) : 0
                                            return `${viewCurrency === 'USD' ? 'US$' : '$'}${v.toLocaleString()} (${pct}%)`
                                        }} />
                                        <Legend wrapperStyle={{ fontSize: 11 }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex items-center justify-center text-zinc-500 text-xs text-center border border-dashed border-zinc-800 rounded-xl">Vacío Contextual.</div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* 2. Top Categorías */}
                <Card className="bg-zinc-900 border-zinc-800">
                    <CardContent className="p-6">
                        <CardTitle className="text-white text-sm mb-4">Termografía de Categorías (Bajas)</CardTitle>
                        <div className="h-[250px] w-full">
                            {categoryData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart layout="vertical" data={categoryData} margin={{ top: 0, right: 10, bottom: 0, left: 10 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={false} />
                                        <XAxis type="number" stroke="#52525b" axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
                                        <YAxis dataKey="name" type="category" width={80} stroke="#a1a1aa" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#a1a1aa' }} />
                                        <Tooltip cursor={{ fill: '#27272a', opacity: 0.4 }} contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px', color: '#fff' }} itemStyle={{ color: '#fff' }} formatter={(val: any) => {
                                            const v = Number(val)
                                            const pct = categoryTotal > 0 ? ((v / categoryTotal) * 100).toFixed(1) : 0
                                            return `${viewCurrency === 'USD' ? 'US$' : '$'}${v.toLocaleString()} (${pct}%)`
                                        }} />
                                        <Bar dataKey="value" fill="#f43f5e" radius={[0, 4, 4, 0]} barSize={12} />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex items-center justify-center text-zinc-500 text-xs text-center border border-dashed border-zinc-800 rounded-xl">Vacío Categórico.</div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* 3. Rendimiento de Carteras */}
                <Card className="bg-zinc-900 border-zinc-800">
                    <CardContent className="p-6">
                        <CardTitle className="text-white text-sm mb-4">Rendimiento Físico por Bóveda</CardTitle>
                        <div className="h-[250px] w-full">
                            {walletPerformanceData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={walletPerformanceData} margin={{ top: 10, right: 5, bottom: 0, left: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                                        <XAxis dataKey="name" stroke="#52525b" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                                        <YAxis stroke="#52525b" axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
                                        <Tooltip cursor={{ fill: '#27272a', opacity: 0.4 }} contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px', color: '#fff' }} itemStyle={{ color: '#fff' }} formatter={(val: any) => `${viewCurrency === 'USD' ? 'US$' : '$'}${Number(val).toLocaleString()}`} />
                                        <Legend wrapperStyle={{ fontSize: 11 }} />
                                        <Bar dataKey="Ingresos" fill="#10b981" radius={[4, 4, 0, 0]} barSize={15} />
                                        <Bar dataKey="Egresos" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={15} />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex items-center justify-center text-zinc-500 text-xs text-center border border-dashed border-zinc-800 rounded-xl">Vacío en Bóvedas.</div>
                            )}
                        </div>
                    </CardContent>
                </Card>

            </div>

            <Card id="tour-bitacora" className="bg-zinc-900 border-zinc-800 mt-6">
                <CardContent className="p-6">
                    <CardTitle className="text-white text-sm mb-6">Bitácora Operacional (Registro Puro Inmutable)</CardTitle>
                    <div className="scroll-fade-x rounded-xl border border-white/5">
                        <table className="w-full text-xs text-left text-zinc-400">
                            <thead className="uppercase bg-black/40 text-zinc-500 border-b border-white/5">
                                <tr>
                                    <th className="px-5 py-3 font-semibold">Fecha</th>
                                    <th className="px-5 py-3 font-semibold">Sentido</th>
                                    <th className="px-5 py-3 font-semibold">Referencia</th>
                                    <th className="px-5 py-3 font-semibold">Cartera</th>
                                    <th className="px-5 py-3 font-semibold">Categoría / Nivel</th>
                                    <th className="px-5 py-3 font-semibold tabular-nums text-right">Monto Original</th>
                                    <th className="px-5 py-3"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5 bg-zinc-900/50">
                                {paginatedExpenses.map(e => (
                                    <tr key={e.id} className="hover:bg-zinc-800/50 transition-colors">
                                        {editingExpenseId === e.id ? (
                                            <>
                                                <td className="px-5 py-3">
                                                    <input 
                                                        type="date" 
                                                        value={typeof editExpData.executed_at === 'string' ? editExpData.executed_at.substring(0,10) : format(new Date(editExpData.executed_at || new Date()), 'yyyy-MM-dd')} 
                                                        onChange={ev => setEditExpData({...editExpData, executed_at: ev.target.value})} 
                                                        className="bg-zinc-950 border border-zinc-800 text-white px-2 py-1 text-xs rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50" 
                                                    />
                                                </td>
                                                <td className="px-5 py-3">
                                                    <select 
                                                        value={editExpData.is_income ? 'true' : 'false'} 
                                                        onChange={ev => setEditExpData({...editExpData, is_income: ev.target.value === 'true', importance_level: ev.target.value === 'true' ? 'ESTRATEGICO' : 'FLEXIBLE', category: ev.target.value === 'true' ? INCOME_CATEGORIES[0] : PREDEFINED_CATEGORIES[0]})} 
                                                        className="bg-zinc-950 border border-zinc-800 text-white px-2 py-1 text-xs rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
                                                    >
                                                        <option value="false">Egreso</option>
                                                        <option value="true">Ingreso</option>
                                                    </select>
                                                </td>
                                                <td className="px-5 py-3">
                                                    <input 
                                                        type="text" 
                                                        value={editExpData.description || ''} 
                                                        onChange={ev => setEditExpData({...editExpData, description: ev.target.value})} 
                                                        className="bg-zinc-950 border border-zinc-800 text-white px-2 py-1 text-xs rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 w-full" 
                                                    />
                                                </td>
                                                <td className="px-5 py-3">
                                                    <select 
                                                        value={editExpData.wallet_id || ''} 
                                                        onChange={ev => setEditExpData({...editExpData, wallet_id: ev.target.value})} 
                                                        className="bg-zinc-950 border border-zinc-800 text-white px-2 py-1 text-xs rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
                                                    >
                                                        <option value="">Anónima</option>
                                                        {wallets.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                                                    </select>
                                                </td>
                                                <td className="px-5 py-3 flex gap-1 items-center flex-wrap">
                                                    <select 
                                                        value={editExpData.category || ''} 
                                                        onChange={ev => setEditExpData({...editExpData, category: ev.target.value})} 
                                                        className="bg-zinc-950 border border-zinc-800 text-white px-2 py-1 text-micro rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
                                                    >
                                                        {(editExpData.is_income ? INCOME_CATEGORIES : PREDEFINED_CATEGORIES).map(c => <option key={c} value={c}>{c}</option>)}
                                                    </select>
                                                    {!editExpData.is_income && (
                                                        <select 
                                                            value={editExpData.context || 'Desconocido'} 
                                                            onChange={ev => setEditExpData({...editExpData, context: ev.target.value})} 
                                                            className="bg-zinc-950 border border-zinc-800 text-white px-2 py-1 text-micro rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
                                                        >
                                                            <option value="Casa">Casa</option>
                                                            <option value="Trabajo">Trabajo</option>
                                                            <option value="Hijos">Hijos</option>
                                                            <option value="Desconocido">Desc</option>
                                                        </select>
                                                    )}
                                                    {!editExpData.is_income && (
                                                        <select 
                                                            value={editExpData.importance_level || 'FLEXIBLE'} 
                                                            onChange={ev => setEditExpData({...editExpData, importance_level: ev.target.value as any})} 
                                                            className="bg-zinc-950 border border-zinc-800 text-white px-2 py-1 text-micro rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
                                                        >
                                                            <option value="VITAL">Vital</option>
                                                            <option value="ESTRATEGICO">Estrat</option>
                                                            <option value="FLEXIBLE">Flex</option>
                                                            <option value="ELIMINABLE">Elim</option>
                                                        </select>
                                                    )}
                                                </td>
                                                <td className="px-5 py-3 text-right flex justify-end gap-1">
                                                    <select 
                                                        value={editExpData.currency || 'ARS'} 
                                                        onChange={ev => setEditExpData({...editExpData, currency: ev.target.value})} 
                                                        className="bg-zinc-950 border border-zinc-800 text-zinc-400 px-1 py-1 text-xs rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
                                                    >
                                                        <option value="ARS">ARS</option>
                                                        <option value="USD">USD</option>
                                                    </select>
                                                    <input 
                                                        type="number" 
                                                        value={editExpData.amount || ''} 
                                                        onChange={ev => setEditExpData({...editExpData, amount: Number(ev.target.value)})} 
                                                        className="bg-zinc-950 border border-zinc-800 text-white px-2 py-1 text-xs rounded outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 w-24 text-right" 
                                                    />
                                                </td>
                                                <td className="px-5 py-3 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button onClick={handleSaveExpenseEdit} className="touch-target text-emerald-500 hover:text-emerald-400 p-1 rounded hover:bg-emerald-500/10 transition"><Save className="w-4 h-4" /></button>
                                                        <button onClick={cancelEditingExpense} className="touch-target text-zinc-500 hover:text-zinc-300 p-1 rounded hover:bg-zinc-800 transition"><X className="w-4 h-4" /></button>
                                                    </div>
                                                </td>
                                            </>
                                        ) : (
                                            <>
                                                <td className="px-5 py-3 whitespace-nowrap text-zinc-300">{format(new Date(e.executed_at), 'dd/MM/yyyy')}</td>
                                                <td className="px-5 py-3">
                                                    {e.is_income ? (
                                                        <span className="flex items-center gap-1 text-emerald-400"><ArrowRightLeft className="w-3 h-3 rotate-90" /> Ingreso</span>
                                                    ) : (
                                                        <span className="flex items-center gap-1 text-red-400"><ArrowRightLeft className="w-3 h-3" /> Egreso</span>
                                                    )}
                                                </td>
                                                <td className="px-5 py-3 text-zinc-100 font-medium">{e.description}</td>
                                                <td className="px-5 py-3">
                                                    {e.wallet_id ? (
                                                        <span className="px-2 py-0.5 bg-emerald-900/20 text-emerald-400 border border-emerald-800/30 rounded-full text-micro font-medium tracking-wide">
                                                            {wallets.find(w => w.id === e.wallet_id)?.name || 'Desconocida'}
                                                        </span>
                                                    ) : (
                                                        <span className="text-zinc-500 italic">Pre-Registro</span>
                                                    )}
                                                </td>
                                                <td className="px-5 py-3 flex gap-2 w-full flex-wrap">
                                                    <span className="px-2 py-0.5 bg-zinc-800 rounded border border-zinc-700/50">{e.category}</span>
                                                    {e.context && (
                                                        <span className="px-2 py-0.5 bg-info-900/20 text-info-400 rounded border border-info-700/30">
                                                            {e.context}
                                                        </span>
                                                    )}
                                                    {!e.is_income && (
                                                        <span className="px-2 py-0.5 flex items-center gap-1 rounded border border-transparent" style={{ color: COLORS[e.importance_level], backgroundColor: `${COLORS[e.importance_level]}10` }}>
                                                            <div className="w-1 h-1 rounded-full" style={{ backgroundColor: COLORS[e.importance_level] }} />
                                                            {IMPORTANCE_LABELS[e.importance_level]}
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-5 py-3 tabular-nums text-white text-right font-medium">
                                                    <span className={privacyMode ? 'blur-md select-none opacity-50' : 'transition'}>
                                                        {e.is_income ? '+' : '-'}{e.currency} {Number(e.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3 text-right">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <button onClick={() => startEditingExpense(e)} className="touch-target text-zinc-500 hover:text-white transition-colors p-1 rounded hover:bg-zinc-800" aria-label="Editar">
                                                            <Edit2 className="w-4 h-4" />
                                                        </button>
                                                        <button onClick={() => handleDelete(e.id)} className="touch-target text-zinc-500 hover:text-red-400 transition-colors p-1 rounded hover:bg-red-400/10" aria-label="Eliminar">
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {totalPages > 1 && (
                        <div className="flex items-center justify-between border-t border-zinc-800/50 pt-4 mt-4 text-xs text-zinc-400">
                            <span>Mostrando página {bitacoraPage} de {totalPages}</span>
                            <div className="flex bg-zinc-900 border border-zinc-800 rounded overflow-hidden">
                                <button aria-label="Página anterior" 
                                    onClick={() => setBitacoraPage(p => Math.max(1, p - 1))} 
                                    disabled={bitacoraPage === 1}
                                    className="px-3 py-1.5 hover:bg-zinc-800 disabled:opacity-30 disabled:cursor-not-allowed transition"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </button>
                                <button aria-label="Página siguiente" 
                                    onClick={() => setBitacoraPage(p => Math.min(totalPages, p + 1))} 
                                    disabled={bitacoraPage === totalPages}
                                    className="px-3 py-1.5 hover:bg-zinc-800 disabled:opacity-30 disabled:cursor-not-allowed border-l border-zinc-800 transition"
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
