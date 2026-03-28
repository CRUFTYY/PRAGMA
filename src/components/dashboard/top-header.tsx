'use client'

import { createClient } from '@/lib/supabase'
import { useEffect, useState, useRef } from 'react'
import { Plus, Settings, ChevronDown, Wallet, Eye, EyeOff, Bell, ArrowRight, Activity, TrendingUp, DollarSign, Download, FileJson, FileSpreadsheet } from 'lucide-react'
import Link from 'next/link'
import { Database } from '@/lib/database.types'
import { useRouter, usePathname } from 'next/navigation'
import { switchPortfolio, switchAssetClass } from '@/app/actions'
import { motion, AnimatePresence } from 'framer-motion'
import { useSettings } from '@/context/price-context'
import { sileo as toast } from 'sileo'
import { QuickAddModal } from '@/components/dashboard/transactions/quick-add-modal'
import { GlobalSettingsModal } from '@/components/dashboard/settings-modal'

type Portfolio = Database['public']['Tables']['portfolios']['Row']

interface TopHeaderProps {
    initialActiveId?: string | null
    initialAssetClass?: string | null
    profile?: any
}

export function TopHeader({ initialActiveId = null, initialAssetClass = null, profile }: TopHeaderProps) {
    const [portfolios, setPortfolios] = useState<Portfolio[]>([])
    const [activeId, setActiveId] = useState<string | null>(initialActiveId)
    const [assetClass, setAssetClass] = useState<string | null>(initialAssetClass)
    
    const [isDropdownOpen, setIsDropdownOpen] = useState(false)
    const [isNotifOpen, setIsNotifOpen] = useState(false)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [isSettingsOpen, setIsSettingsOpen] = useState(false)
    const [isExportOpen, setIsExportOpen] = useState(false)
    
    const { privacyMode, togglePrivacyMode } = useSettings()
    const supabase = createClient()
    const pathname = usePathname()
    const dropdownRef = useRef<HTMLDivElement>(null)
    const notifRef = useRef<HTMLDivElement>(null)
    const exportRef = useRef<HTMLDivElement>(null)

    useEffect(() => setActiveId(initialActiveId), [initialActiveId])
    useEffect(() => setAssetClass(initialAssetClass), [initialAssetClass])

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

    const handleClassSwitch = async (type: string | null) => {
        setAssetClass(type)
        setIsDropdownOpen(false)
        await switchAssetClass(type)
    }

    useEffect(() => {
        if (pathname?.startsWith('/dashmock')) {
            setPortfolios([
                { id: 'mock1', name: 'Portafolio Principal', currency: 'USD', user_id: 'mock', created_at: '2025-01-01', description: null },
                { id: 'mock2', name: 'Fondo de Retiro', currency: 'USD', user_id: 'mock', created_at: '2025-01-01', description: null },
                { id: 'mock3', name: 'Especulativo', currency: 'USD', user_id: 'mock', created_at: '2025-01-01', description: null }
            ])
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

    const fetchExportData = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) throw new Error("No user")
        const { data, error } = await supabase.from('transactions').select('*').eq('user_id', user.id)
        if (error) throw error
        return data
    }

    const handleExportJSON = async () => {
        setIsExportOpen(false)
        try {
            await toast.promise((async () => {
                const data = await fetchExportData()
                const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
                const url = URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = `pragma_export_${new Date().toISOString().split('T')[0]}.json`
                document.body.appendChild(a)
                a.click()
                document.body.removeChild(a)
                URL.revokeObjectURL(url)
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
                if (!data || data.length === 0) throw new Error("Sin datos")
                
                const headers = Object.keys(data[0])
                const rows = data.map(row => headers.map(header => {
                    const val = row[header]
                    // Escape quotes and commas
                    if (typeof val === 'string') {
                        return `"${val.replace(/"/g, '""')}"`
                    }
                    return val
                }).join(','))
                
                const csvContent = [headers.join(','), ...rows].join('\n')
                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
                const url = URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = `pragma_export_${new Date().toISOString().split('T')[0]}.csv`
                document.body.appendChild(a)
                a.click()
                document.body.removeChild(a)
                URL.revokeObjectURL(url)
            })(), {
                loading: { title: 'Generando CSV...' },
                success: { title: 'Exportación completada' },
                error: { title: 'Error exportando CSV' }
            })
        } catch (e) { }
    }

    const activePortfolioName = activeId ? portfolios.find(p => p.id === activeId)?.name || 'Cargando...' : 'Todas las cuentas'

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
                                <ChevronDown className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                            </span>
                            {assetClass && (
                                <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Fltrado: {assetClass}</span>
                            )}
                        </div>
                    </button>

                    <AnimatePresence>
                        {isDropdownOpen && (
                            <motion.div 
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                transition={{ duration: 0.15 }}
                                className="absolute left-0 top-[calc(100%+8px)] w-64 bg-[#121212] border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50 flex flex-col"
                            >
                                {/* Portfolios Section */}
                                <div className="p-2 border-b border-white/5 bg-white/[0.01]">
                                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2 px-2 mt-1">PORTAFOLIOS</h4>
                                    <button
                                        onClick={() => handleSwitch(null)}
                                        className={`w-full flex items-center justify-between px-2 py-2 rounded-lg text-xs font-medium transition-colors ${!activeId && !assetClass ? 'text-emerald-400 bg-emerald-500/10' : 'text-zinc-300 hover:text-white hover:bg-white/5'}`}
                                    >
                                        Todas las cuentas
                                        {!activeId && !assetClass && <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
                                    </button>
                                    {portfolios.map(p => (
                                        <button
                                            key={p.id}
                                            onClick={() => handleSwitch(p.id)}
                                            className={`w-full flex items-center justify-between px-2 py-2 rounded-lg text-xs font-medium transition-colors ${activeId === p.id ? 'text-emerald-400 bg-emerald-500/10' : 'text-zinc-300 hover:text-white hover:bg-white/5'}`}
                                        >
                                            <span className="truncate">{p.name}</span>
                                            {activeId === p.id && <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
                                        </button>
                                    ))}
                                </div>

                                {/* Asset Classes Filter Section */}
                                <div className="p-2 bg-gradient-to-b from-transparent to-[#0A0A0B]">
                                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2 px-2 mt-1">CLASES DE ACTIVOS</h4>
                                    
                                    <button
                                        onClick={() => handleClassSwitch(null)}
                                        className="w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-white/5 transition-colors group"
                                    >
                                        <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${!assetClass ? 'border-sky-500' : 'border-zinc-700 group-hover:border-zinc-500'}`}>
                                            {!assetClass && <div className="w-2 h-2 rounded-full bg-sky-500" />}
                                        </div>
                                        <span className={`text-xs ${!assetClass ? 'text-white font-medium' : 'text-zinc-400 group-hover:text-zinc-300'}`}>Todos</span>
                                    </button>
                                    
                                    <button
                                        onClick={() => handleClassSwitch('STOCK')}
                                        className="w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-white/5 transition-colors group"
                                    >
                                        <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${assetClass === 'STOCK' ? 'border-sky-500' : 'border-zinc-700 group-hover:border-zinc-500'}`}>
                                            {assetClass === 'STOCK' && <div className="w-2 h-2 rounded-full bg-sky-500" />}
                                        </div>
                                        <span className={`text-xs ${assetClass === 'STOCK' ? 'text-white font-medium' : 'text-zinc-400 group-hover:text-zinc-300'}`}>Acciones</span>
                                    </button>

                                    <button
                                        onClick={() => handleClassSwitch('ETF')}
                                        className="w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-white/5 transition-colors group"
                                    >
                                        <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${assetClass === 'ETF' ? 'border-sky-500' : 'border-zinc-700 group-hover:border-zinc-500'}`}>
                                            {assetClass === 'ETF' && <div className="w-2 h-2 rounded-full bg-sky-500" />}
                                        </div>
                                        <span className={`text-xs ${assetClass === 'ETF' ? 'text-white font-medium' : 'text-zinc-400 group-hover:text-zinc-300'}`}>ETFs</span>
                                    </button>

                                    <button
                                        onClick={() => handleClassSwitch('CRYPTO')}
                                        className="w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-white/5 transition-colors group"
                                    >
                                        <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${assetClass === 'CRYPTO' ? 'border-sky-500' : 'border-zinc-700 group-hover:border-zinc-500'}`}>
                                            {assetClass === 'CRYPTO' && <div className="w-2 h-2 rounded-full bg-sky-500" />}
                                        </div>
                                        <span className={`text-xs ${assetClass === 'CRYPTO' ? 'text-white font-medium' : 'text-zinc-400 group-hover:text-zinc-300'}`}>Cripto</span>
                                    </button>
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
                            <div className="absolute top-2 right-2.5 w-1.5 h-1.5 bg-rose-500 rounded-full border border-[var(--app-bg)] shadow-[0_0_8px_rgba(244,63,94,0.6)]" />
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
