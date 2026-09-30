'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, Check } from 'lucide-react'

export function PortfolioFilter({ 
    allPortfolios, 
    validPortfolioId 
}: { 
    allPortfolios: { id: string, name: string }[] | null, 
    validPortfolioId: string | undefined 
}) {
    const [isOpen, setIsOpen] = useState(false)
    const dropdownRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const selectedName = validPortfolioId ? allPortfolios?.find(p => p.id === validPortfolioId)?.name : 'Portafolio Principal'

    return (
        <div className="relative w-max" ref={dropdownRef}>
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className={`flex items-center justify-between gap-8 bg-[#18181B] border transition-colors rounded-xl px-4 py-3 min-w-[280px] hover:bg-[#202025] ${isOpen ? 'border-zinc-700' : 'border-zinc-800'}`}
            >
                <span className="text-sm font-semibold text-white">
                    {validPortfolioId ? selectedName : 'Portafolio Principal'}
                </span>
                <ChevronDown className={`w-4 h-4 text-zinc-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div 
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        transition={{ duration: 0.15 }}
                        className="absolute z-50 top-[calc(100%+8px)] left-0 w-full bg-[#18181B] border border-zinc-800 shadow-2xl rounded-xl py-3 overflow-hidden"
                    >
                        <div className="px-4 py-2 text-[9px] uppercase tracking-widest font-bold text-zinc-400 mb-1">
                            Portafolios
                        </div>
                        
                        <div className="flex flex-col">
                            <button 
                                onClick={() => {
                                    document.cookie = 'pragma_portfolio_id=; path=/; max-age=0;';
                                    window.location.reload();
                                }}
                                className="w-full text-left px-4 py-2.5 text-sm text-zinc-300 hover:text-white hover:bg-white/[0.04] transition-colors flex justify-between items-center"
                            >
                                Portafolio Principal
                                {!validPortfolioId && <Check className="w-4 h-4 text-emerald-400" />}
                            </button>
                            
                            {allPortfolios?.map(p => (
                                <button 
                                    key={p.id}
                                    onClick={() => {
                                        document.cookie = `pragma_portfolio_id=${p.id}; path=/; max-age=31536000;`;
                                        window.location.reload();
                                    }}
                                    className="w-full text-left px-4 py-2.5 text-sm text-zinc-300 hover:text-white hover:bg-white/[0.04] transition-colors flex justify-between items-center"
                                >
                                    {p.name}
                                    {validPortfolioId === p.id && <Check className="w-4 h-4 text-emerald-400" />}
                                </button>
                            ))}
                        </div>

                        <div className="mt-3 pt-4 pb-1 border-t border-zinc-800/80">
                            <div className="px-4 py-2 text-[9px] uppercase tracking-widest font-bold text-zinc-400 mb-1">
                                Clases de Activos
                            </div>
                            <div className="flex flex-col gap-1 px-3">
                                <label className="flex items-center gap-3 px-2 py-2 cursor-pointer hover:bg-white/[0.02] rounded-lg group transition-colors">
                                    <div className="w-3.5 h-3.5 rounded-full flex items-center justify-center bg-emerald-400"></div>
                                    <span className="text-sm text-zinc-300 group-hover:text-white transition-colors">Acciones</span>
                                </label>
                                <label className="flex items-center gap-3 px-2 py-2 cursor-pointer hover:bg-white/[0.02] rounded-lg group transition-colors">
                                    <div className="w-3.5 h-3.5 rounded-full flex items-center justify-center bg-emerald-400"></div>
                                    <span className="text-sm text-zinc-300 group-hover:text-white transition-colors">ETFs</span>
                                </label>
                                <label className="flex items-center gap-3 px-2 py-2 cursor-pointer hover:bg-white/[0.02] rounded-lg group transition-colors">
                                    <div className="w-3.5 h-3.5 rounded-full border border-zinc-700 bg-transparent relative flex items-center justify-center"></div>
                                    <span className="text-sm text-zinc-300 group-hover:text-white transition-colors">Cripto</span>
                                </label>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
