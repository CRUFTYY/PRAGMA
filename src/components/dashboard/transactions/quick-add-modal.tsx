'use client'

import { useState } from 'react'
import { X, ArrowRight, Zap, Target, BookOpen, Clock } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface QuickAddModalProps {
    isOpen: boolean
    onClose: () => void
    activePortfolioId: string | null
}

export function QuickAddModal({ isOpen, onClose, activePortfolioId }: QuickAddModalProps) {
    const router = useRouter()

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }} 
                className="absolute inset-0 bg-black/80 backdrop-blur-md"
                onClick={onClose}
            />
            
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-sm bg-[#0A0A0B] border border-white/10 rounded-2xl shadow-2xl overflow-hidden p-6"
            >
                <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.15)]">
                            <Zap className="w-5 h-5 text-emerald-400" />
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-white tracking-tight leading-none">Nva. Operación</h2>
                            <p className="text-xs text-zinc-500 font-medium">Carga un activo al instante</p>
                        </div>
                    </div>
                    
                    <button onClick={onClose} className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-zinc-400 hover:text-white transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <div className="flex flex-col gap-3">
                    <Link 
                        href="/dashboard/transactions/add"
                        onClick={onClose}
                        className="group relative w-full flex items-center gap-4 bg-[#121212] border border-white/5 p-4 rounded-xl hover:border-emerald-500/30 transition-all duration-300 shadow-sm"
                    >
                        <div className="w-10 h-10 rounded-lg bg-zinc-800/50 flex items-center justify-center shrink-0 border border-white/5 group-hover:bg-emerald-500/10 group-hover:border-emerald-500/20 group-hover:text-emerald-400 text-zinc-400 transition-colors">
                            <BookOpen className="w-5 h-5" />
                        </div>
                        <div className="flex flex-col items-start flex-1 text-left">
                            <span className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">Vista Completa Avanzada</span>
                            <span className="text-xs text-zinc-500 line-clamp-1">Formulario completo con tesis</span>
                        </div>
                        <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-emerald-400 transition-colors shrink-0" />
                        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/0 via-emerald-500/0 to-emerald-500/5 opacity-0 group-hover:opacity-100 rounded-xl transition-opacity pointer-events-none" />
                    </Link>

                    <button 
                        onClick={() => {
                            // Temporary placeholder. We'll direct them to the advanced view for now 
                            // as the backend for the "quick modal" needs the complete form implementation.
                            onClose()
                            router.push('/dashboard/transactions/add')
                        }}
                        className="group relative w-full flex items-center gap-4 bg-[#121212] border border-white/5 p-4 rounded-xl hover:border-sky-500/30 transition-all duration-300 shadow-sm"
                    >
                        <div className="w-10 h-10 rounded-lg bg-zinc-800/50 flex items-center justify-center shrink-0 border border-white/5 group-hover:bg-sky-500/10 group-hover:border-sky-500/20 group-hover:text-sky-400 text-zinc-400 transition-colors">
                            <Clock className="w-5 h-5" />
                        </div>
                        <div className="flex flex-col items-start flex-1 text-left">
                            <span className="text-sm font-bold text-white group-hover:text-sky-400 transition-colors">Carga Rápida (Pronto)</span>
                            <span className="text-xs text-zinc-500 line-clamp-1">Solo ticker y monto</span>
                        </div>
                        <Target className="w-4 h-4 text-zinc-500 group-hover:text-sky-400 transition-colors shrink-0" />
                        <div className="absolute inset-0 bg-gradient-to-r from-sky-500/0 via-sky-500/0 to-sky-500/5 opacity-0 group-hover:opacity-100 rounded-xl transition-opacity pointer-events-none" />
                    </button>
                    
                </div>
            </motion.div>
        </div>
    )
}
