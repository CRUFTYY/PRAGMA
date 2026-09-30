'use client'

import { createClient } from '@/lib/supabase'
import { useEffect, useState } from 'react'
import { Plus, Settings, Briefcase, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { Database } from '@/lib/database.types'
import { useRouter, usePathname } from 'next/navigation'
import { switchPortfolio } from '@/app/actions'
import { motion } from 'framer-motion'

type Portfolio = Database['public']['Tables']['portfolios']['Row']

interface SidebarPortfoliosProps {
    initialActiveId?: string | null
}

export function SidebarPortfolios({ initialActiveId = null }: SidebarPortfoliosProps) {
    const [portfolios, setPortfolios] = useState<Portfolio[]>([])
    const [loading, setLoading] = useState(true)
    const [activeId, setActiveId] = useState<string | null>(initialActiveId)
    const supabase = createClient()

    const pathname = usePathname()

    useEffect(() => {
        setActiveId(initialActiveId)
    }, [initialActiveId])

    const handleSwitch = async (id: string | null) => {
        setActiveId(id)
        await switchPortfolio(id)
    }

    useEffect(() => {
        if (pathname?.startsWith('/dashmock')) {
            setPortfolios([
                { id: 'mock1', name: 'Tech Growth', currency: 'USD', user_id: 'mock', created_at: '2025-01-01', description: null },
                { id: 'mock2', name: 'Dividend Yield', currency: 'USD', user_id: 'mock', created_at: '2025-01-01', description: null },
                { id: 'mock3', name: 'Crypto DJ Degen', currency: 'USD', user_id: 'mock', created_at: '2025-01-01', description: null }
            ])
            setLoading(false)
            return
        }

        const fetchPortfolios = async () => {
            const { data } = await supabase
                .from('portfolios')
                .select('*')
                .order('created_at', { ascending: true })

            if (data) setPortfolios(data)
            setLoading(false)
        }

        fetchPortfolios()
    }, [supabase, pathname])

    if (loading) return <div className="px-4 py-2 text-xs text-zinc-400 animate-pulse">Cargando...</div>

    return (
        <div className="px-3 mt-6">
            <div className="flex items-center justify-between px-2 mb-2">
                <h3 className="text-[10px] uppercase tracking-widest text-[var(--text-tertiary)] font-bold">Mis Portafolios</h3>
                <Link href="/dashboard/portfolios/new" className="text-[var(--text-tertiary)] hover:text-white transition-colors duration-[var(--transition-base)]">
                    <Plus className="w-3 h-3" />
                </Link>
            </div>

            <div className="space-y-1">
                {/* Global View Button */}
                <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleSwitch(null)}
                    className={`w-full flex items-center justify-between group px-2 py-2 rounded-lg transition-colors duration-[var(--transition-base)] ${!activeId ? 'bg-[var(--tab-bg-active)] text-white shadow-[var(--tab-shadow-active)]' : 'hover:bg-[var(--btn-bg-hover)] text-[var(--text-secondary)]'}`}
                >
                    <div className="flex items-center gap-2">
                        <div className={`w-6 h-6 rounded flex items-center justify-center text-[10px] font-bold shrink-0 transition-colors duration-[var(--transition-base)] ${!activeId ? 'bg-white text-black' : 'bg-[var(--btn-bg-disabled)] text-[var(--text-tertiary)] group-hover:text-white group-hover:bg-[var(--btn-bg-hover)]'}`}>
                            ALL
                        </div>
                        <span className={`text-xs transition-colors duration-[var(--transition-base)] ${!activeId ? 'text-[var(--text-primary)] font-medium' : 'text-[var(--text-secondary)] group-hover:text-white'}`}>
                            Global
                        </span>
                    </div>
                </motion.button>

                {portfolios.map(portfolio => {
                    const isActive = activeId === portfolio.id
                    return (
                        <motion.button
                            key={portfolio.id}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleSwitch(portfolio.id)}
                            className={`w-full flex items-center justify-between group px-2 py-2 rounded-lg transition-colors duration-[var(--transition-base)] ${isActive ? 'bg-[var(--tab-bg-active)] text-white shadow-[var(--tab-shadow-active)]' : 'hover:bg-[var(--btn-bg-hover)] text-[var(--text-secondary)]'}`}
                        >
                            <div className="flex items-center gap-2 overflow-hidden">
                                <div className={`w-6 h-6 rounded flex items-center justify-center text-[10px] font-bold shrink-0 transition-colors duration-[var(--transition-base)] ${isActive ? 'bg-white text-black' : 'bg-[var(--btn-bg-disabled)] text-[var(--text-tertiary)] group-hover:text-white group-hover:bg-[var(--btn-bg-hover)]'}`}>
                                    {portfolio.currency.substring(0, 1)}
                                </div>
                                <span className={`text-xs truncate transition-colors duration-[var(--transition-base)] ${isActive ? 'text-[var(--text-primary)] font-medium' : 'text-[var(--text-secondary)] group-hover:text-white'}`}>
                                    {portfolio.name}
                                </span>
                            </div>
                            <Settings className={`w-3 h-3 transition-opacity duration-[var(--transition-base)] hover:text-white ${isActive ? 'text-[var(--text-tertiary)] opacity-100' : 'text-[var(--text-tertiary)] opacity-0 group-hover:opacity-100'}`} />
                        </motion.button>
                    )
                })}

                {portfolios.length === 0 && (
                    <div className="px-2 py-3 border border-dashed border-[var(--border-subtle)] rounded-lg text-center">
                        <p className="text-[10px] text-[var(--text-tertiary)] mb-2">Sin portafolios</p>
                        <Link href="/dashboard/portfolios/new" className="block w-full py-1 bg-[var(--btn-bg-disabled)] text-[var(--text-secondary)] text-[10px] rounded hover:bg-[var(--btn-bg-hover)] hover:text-white transition-colors duration-[var(--transition-base)]">
                            Crear
                        </Link>
                    </div>
                )}
            </div>
        </div>
    )
}
