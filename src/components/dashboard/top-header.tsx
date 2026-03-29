'use client'

import { createClient } from '@/lib/supabase'
import { useEffect, useState, useRef, useMemo, useCallback } from 'react'
import { Plus, Settings, ChevronDown, Wallet, Eye, EyeOff, Bell, ArrowRight, Activity, TrendingUp, DollarSign, Download, FileJson, FileSpreadsheet, Check, BarChart3, Bitcoin } from 'lucide-react'
import Link from 'next/link'
import { Database } from '@/lib/database.types'
import { useRouter, usePathname } from 'next/navigation'
import { switchPortfolio, switchAssetClass } from '@/app/actions'
import { motion, AnimatePresence } from 'framer-motion'
import { useSettings } from '@/context/price-context'
import { useLivePrices } from '@/context/price-context'
import { sileo as toast } from 'sileo'
import { QuickAddModal } from '@/components/dashboard/transactions/quick-add-modal'
import { GlobalSettingsModal } from '@/components/dashboard/settings-modal'
import { fetchExportData, downloadJSON, downloadCSV } from '@/lib/data-management'

type Portfolio = Database['public']['Tables']['portfolios']['Row']

// ─── Toggle Switch Component ─────────────────────────────────────
function ToggleSwitch({ enabled, onChange }: { enabled: boolean; onChange: () => void }) {
    return (
        <button
            onClick={(e) => { e.stopPropagation(); onChange() }}
            className={`relative inline-flex h-[22px] w-[40px] shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus-visible:outline-none ${enabled ? 'bg-emerald-500' : 'bg-zinc-700'}`}
            role="switch"
            aria-checked={enabled}
        >
            <span
                className={`pointer-events-none inline-block h-[18px] w-[18px] transform rounded-full bg-white shadow-lg ring-0 transition-transform duration-200 ease-in-out ${enabled ? 'translate-x-[18px]' : 'translate-x-0'}`}
            />
        </button>
    )
}

// ─── Asset Class Config ──────────────────────────────────────────
const ASSET_CLASS_CONFIG = [
    { key: 'STOCK', label: 'Acciones', icon: Activity, color: 'text-sky-400' },
    { key: 'ETF', label: 'ETFs', icon: BarChart3, color: 'text-violet-400' },
    { key: 'CRYPTO', label: 'Cripto', icon: Bitcoin, color: 'text-amber-400' },
] as const

interface TopHeaderProps {
    initialActiveId?: string | null
    initialAssetClass?: string | null
    profile?: any
}

export function TopHeader({ initialActiveId = null, initialAssetClass = null, profile }: TopHeaderProps) {
    const [portfolios, setPortfolios] = useState<Portfolio[]>([])
    const [portfolioTotals, setPortfolioTotals] = useState<Record<string, number>>({})
    const [activeId, setActiveId] = useState<string | null>(initialActiveId)
    const [assetClass, setAssetClass] = useState<string | null>(initialAssetClass)
    
    const [isDropdownOpen, setIsDropdownOpen] = useState(false)
    const [isNotifOpen, setIsNotifOpen] = useState(false)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [isSettingsOpen, setIsSettingsOpen] = useState(false)
    const [isExportOpen, setIsExportOpen] = useState(false)

    // Asset class visibility toggles (independent of each other)
    const [classVisibility, setClassVisibility] = useState<Record<string, boolean>>({
        STOCK: true,
        ETF: true,
        CRYPTO: true,
    })
    
    const { privacyMode, togglePrivacyMode } = useSettings()
    const { prices } = useLivePrices()
    const supabase = createClient()
    const pathname = usePathname()
    const dropdownRef = useRef<HTMLDivElement>(null)
    const notifRef = useRef<HTMLDivElement>(null)
    const exportRef = useRef<HTMLDivElement>(null)

    useEffect(() => setActiveId(initialActiveId), [initialActiveId])
    useEffect(() => setAssetClass(initialAssetClass), [initialAssetClass])

    // Sync initial asset class to visibility toggles
    useEffect(() => {
        if (initialAssetClass) {
            // If there's an active filter, only that class is "visible"
            setClassVisibility({
                STOCK: initialAssetClass === 'STOCK',
                ETF: initialAssetClass === 'ETF',
                CRYPTO: initialAssetClass === 'CRYPTO',
            })
        } else {
            setClassVisibility({ STOCK: true, ETF: true, CRYPTO: true })
        }
    }, [initialAssetClass])

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setIsDropdownOpen(false)
            }
            if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
                setIsNotifOpen(false)
            }
            if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
                setIsExportOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const handleSwitch = async (id: string | null) => {
        setActiveId(id)
        setIsDropdownOpen(false)
        await switchPortfolio(id)
    }

    const handleClassToggle = async (classKey: string) => {
        const newVisibility = { ...classVisibility, [classKey]: !classVisibility[classKey] }
        setClassVisibility(newVisibility)

        // Determine resulting filter: if exactly ONE class is ON, filter to it; otherwise show all
        const enabledClasses = Object.entries(newVisibility).filter(([, v]) => v).map(([k]) => k)
        
        if (enabledClasses.length === 1) {
            setAssetClass(enabledClasses[0])
            await switchAssetClass(enabledClasses[0])
        } else {
            // Multiple or zero classes enabled → show all (no filter)
            setAssetClass(null)
            await switchAssetClass(null)
        }
    }

    useEffect(() => {
        if (pathname?.startsWith('/dashmock')) {
            setPortfolios([
                { id: 'mock1', name: 'Portafolio Principal', currency: 'USD', user_id: 'mock', created_at: '2025-01-01', description: null },
                { id: 'mock2', name: 'Fondo de Retiro', currency: 'USD', user_id: 'mock', created_at: '2025-01-01', description: null },
                { id: 'mock3', name: 'Especulativo', currency: 'USD', user_id: 'mock', created_at: '2025-01-01', description: null }
            ])
            setPortfolioTotals({ mock1: 32450, mock2: 8150.40, mock3: 2302.50 })
            return
        }

        const fetchPortfolios = async () => {
            const { data } = await supabase
                .from('portfolios')
                .select('*')
                .order('created_at', { ascending: true })
            if (data) setPortfolios(data)
        }
        fetchPortfolios()
    }, [supabase, pathname])

    // Fetch per-portfolio totals from transactions (lightweight aggregation)
    useEffect(() => {
        if (portfolios.length === 0 || pathname?.startsWith('/dashmock')) return

        const fetchTotals = async () => {
            const { data: txs } = await supabase
                .from('transactions')
                .select('portfolio_id, asset_symbol, asset_type, transaction_type, quantity, price_per_unit, currency')

            if (!txs) return

            const totals: Record<string, number> = {}

            // Group transactions by portfolio and calculate net investment value
            for (const tx of txs) {
                if (!tx.portfolio_id) continue
                if (!totals[tx.portfolio_id]) totals[tx.portfolio_id] = 0

                const qty = Number(tx.quantity) || 0
                const price = Number(tx.price_per_unit) || 0
                const type = (tx.transaction_type || '').toUpperCase()

                if (type === 'BUY' || type === 'DEPOSIT') {
                    totals[tx.portfolio_id] += qty * (price || 1)
                } else if (type === 'SELL' || type === 'WITHDRAWAL') {
                    totals[tx.portfolio_id] -= qty * (price || 1)
                }
            }

            setPortfolioTotals(totals)
        }
        fetchTotals()
    }, [portfolios, supabase, pathname])

    const handleExportJSON = async () => {
        setIsExportOpen(false)
        try {
            await toast.promise((async () => {
                const data = await fetchExportData()
                downloadJSON(data, `pragma_export_${new Date().toISOString().split('T')[0]}.json`)
            })(), {
                loading: { title: 'Generando JSON...' },
                success: { title: 'Exportación completada' },
                error: { title: 'Error exportando JSON' }
            })
        } catch (e) { }
    }

    const handleExportCSV = async () => {
        setIsExportOpen(false)
        try {
            await toast.promise((async () => {
                const data = await fetchExportData()
                downloadCSV(data, `pragma_export_${new Date().toISOString().split('T')[0]}.csv`)
            })(), {
                loading: { title: 'Generando CSV...' },
                success: { title: 'Exportación completada' },
                error: { title: 'Error exportando CSV' }
            })
        } catch (e) { }
    }

    const activePortfolioName = activeId ? portfolios.find(p => p.id === activeId)?.name || 'Cargando...' : 'Todas las cuentas'

    const formatValue = useCallback((val: number) => {
        if (privacyMode) return '••••••'
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(Math.max(0, val))
    }, [privacyMode])

    // Total across all portfolios
    const globalTotal = useMemo(() => {
        return Object.values(portfolioTotals).reduce((sum, v) => sum + v, 0)
    }, [portfolioTotals])

    return (
        <>
            <div className="sticky top-0 z-40 bg-[var(--app-bg)]/80 backdrop-blur-lg border-b border-white/[0.04] px-4 md:px-8 py-3 w-full flex items-center justify-between">
                {/* Left: Portfolio Dropdown */}
                <div className="relative" ref={dropdownRef}>
                    <button 
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        className="flex items-center gap-2.5 px-3 py-1.5 focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)] rounded-lg hover:bg-white/[0.02] transition-colors border border-transparent hover:border-white/5 active:scale-[0.98]"
                    >
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0 border border-emerald-500/20">
                            <Wallet className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col items-start gap-0.5 min-w-0 max-w-[150px] md:max-w-xs">
                            <span className="text-sm font-bold text-white tracking-tight truncate w-full flex items-center gap-1.5">
                                {activePortfolioName}
                                <ChevronDown className={`w-3.5 h-3.5 text-zinc-500 shrink-0 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
                            </span>
                            {assetClass && (
                                <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Filtrado: {assetClass}</span>
                            )}
                        </div>
                    </button>

                    <AnimatePresence>
                        {isDropdownOpen && (
                            <motion.div 
                                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                                className="absolute left-0 top-[calc(100%+8px)] w-72 bg-[#0D0D0D] border border-white/[0.08] rounded-2xl shadow-[0_24px_80px_-12px_rgba(0,0,0,0.8)] overflow-hidden z-50 flex flex-col"
                            >
                                {/* ── SELECT PORTFOLIO ─────────────────── */}
                                <div className="px-4 pt-4 pb-1">
                                    <h4 className="text-[10px] font-bold uppercase tracking-[0.15em] text-zinc-500">SELECCIONAR PORTAFOLIO</h4>
                                </div>

                                <div className="px-2 pb-2 space-y-0.5">
                                    {portfolios.map(p => {
                                        const isActive = activeId === p.id
                                        const total = portfolioTotals[p.id] || 0
                                        return (
                                            <motion.button
                                                key={p.id}
                                                onClick={() => handleSwitch(p.id)}
                                                whileTap={{ scale: 0.97 }}
                                                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-150 group ${isActive ? 'bg-white/[0.05]' : 'hover:bg-white/[0.03]'}`}
                                            >
                                                {/* Check circle */}
                                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all duration-200 ${isActive ? 'border-emerald-500 bg-emerald-500' : 'border-zinc-700 group-hover:border-zinc-500'}`}>
                                                    {isActive && <Check className="w-3 h-3 text-black" strokeWidth={3} />}
                                                </div>

                                                {/* Name + Value */}
                                                <div className="flex flex-col items-start min-w-0 flex-1">
                                                    <span className={`text-sm font-semibold truncate w-full text-left transition-colors ${isActive ? 'text-white' : 'text-zinc-300 group-hover:text-white'}`}>
                                                        {p.name}
                                                    </span>
                                                    <span className={`text-xs font-mono transition-colors ${isActive ? 'text-emerald-400/80' : 'text-zinc-500 group-hover:text-zinc-400'}`}>
                                                        {formatValue(total)}
                                                    </span>
                                                </div>
                                            </motion.button>
                                        )
                                    })}
                                </div>

                                {/* ── ASSET CLASSES VISIBILITY ────────── */}
                                <div className="border-t border-white/[0.06]">
                                    <div className="px-4 pt-3 pb-1">
                                        <h4 className="text-[10px] font-bold uppercase tracking-[0.15em] text-zinc-500">VISIBILIDAD DE CLASES</h4>
                                    </div>

                                    <div className="px-2 pb-2 space-y-0.5">
                                        {ASSET_CLASS_CONFIG.map(({ key, label, icon: Icon, color }) => (
                                            <div
                                                key={key}
                                                className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-white/[0.03] transition-colors"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <Icon className={`w-4 h-4 ${classVisibility[key] ? color : 'text-zinc-600'} transition-colors`} />
                                                    <span className={`text-sm ${classVisibility[key] ? 'text-zinc-200' : 'text-zinc-500'} transition-colors`}>
                                                        {label}
                                                    </span>
                                                </div>
                                                <ToggleSwitch
                                                    enabled={classVisibility[key]}
                                                    onChange={() => handleClassToggle(key)}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* ── MANAGE ALL PORTFOLIOS ──────────── */}
                                <div className="border-t border-white/[0.06]">
                                    <Link
                                        href="/dashboard/portfolios/new"
                                        onClick={() => setIsDropdownOpen(false)}
                                        className="flex items-center justify-center gap-2 px-4 py-3 text-[11px] font-bold uppercase tracking-[0.12em] text-zinc-500 hover:text-zinc-300 transition-colors"
                                    >
                                        GESTIONAR PORTAFOLIOS
                                    </Link>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2 md:gap-3">
                    
                    {/* Privacy Toggle */}
                    <button 
                        onClick={togglePrivacyMode}
                        className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
                        title="Ocultar valores (Alt + P)"
                    >
                        {privacyMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>

                    {/* Notifications */}
                    <div className="relative" ref={notifRef}>
                        <button 
                            onClick={() => setIsNotifOpen(!isNotifOpen)}
                            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition-colors relative"
                        >
                            <Bell className="w-4 h-4" />
                        </button>
                        
                        <AnimatePresence>
                            {isNotifOpen && (
                                <motion.div 
                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                    transition={{ duration: 0.15 }}
                                    className="absolute right-0 top-[calc(100%+8px)] w-72 bg-[#121212] border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50 flex flex-col items-center justify-center p-8 text-center"
                                >
                                    <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-3">
                                        <Bell className="w-5 h-5 text-zinc-500" />
                                    </div>
                                    <p className="text-sm font-bold text-zinc-300">Sin notificaciones recientes</p>
                                    <p className="text-xs text-zinc-500 mt-1">Aquí verás alertas de precio, dividendos y actualizaciones.</p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Export / Download */}
                    <div className="relative" ref={exportRef}>
                        <button 
                            onClick={() => setIsExportOpen(!isExportOpen)}
                            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
                            title="Descargar Resumen"
                        >
                            <Download className="w-4 h-4" />
                        </button>

                        <AnimatePresence>
                            {isExportOpen && (
                                <motion.div 
                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                    transition={{ duration: 0.15 }}
                                    className="absolute right-0 top-[calc(100%+8px)] w-48 bg-[#121212] border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50 flex flex-col p-2"
                                >
                                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2 px-2 mt-1">Exportar Data</h4>
                                    
                                    <button
                                        onClick={handleExportCSV}
                                        className="w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-white/5 transition-colors group text-left"
                                    >
                                        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0 border border-emerald-500/20">
                                            <FileSpreadsheet className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-xs font-bold text-zinc-300 group-hover:text-white">Formato CSV</span>
                                            <span className="text-[10px] text-zinc-500 leading-tight">Para Excel</span>
                                        </div>
                                    </button>

                                    <button
                                        onClick={handleExportJSON}
                                        className="w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-white/5 transition-colors group text-left mt-1"
                                    >
                                        <div className="w-8 h-8 rounded-lg bg-sky-500/10 flex items-center justify-center shrink-0 border border-sky-500/20">
                                            <FileJson className="w-4 h-4 text-sky-400 group-hover:scale-110 transition-transform" />
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-xs font-bold text-zinc-300 group-hover:text-white">Formato JSON</span>
                                            <span className="text-[10px] text-zinc-500 leading-tight">Datos Estructurales</span>
                                        </div>
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Settings Gear */}
                    <button 
                        onClick={() => setIsSettingsOpen(true)}
                        className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
                        title="Configuración"
                    >
                        <Settings className="w-4 h-4" />
                    </button>

                    <div className="w-[1px] h-6 bg-white/10 mx-1 md:mx-2 hidden md:block" />

                    {/* Quick Operation Button */}
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 bg-white text-black px-3 md:px-4 py-1.5 md:py-2 rounded-lg font-bold text-xs md:text-sm hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)]"
                    >
                        <Plus className="w-4 h-4" />
                        <span className="hidden sm:inline">Operación</span>
                    </button>

                </div>
            </div>

            {/* Quick Add Transaction Modal */}
            <QuickAddModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                activePortfolioId={activeId}
            />

            {/* Global Settings Modal */}
            <GlobalSettingsModal
                isOpen={isSettingsOpen}
                onClose={() => setIsSettingsOpen(false)}
                profile={profile}
            />
        </>
    )
}
