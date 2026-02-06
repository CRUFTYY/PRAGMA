'use client'

import { motion } from 'framer-motion'
import { formatCurrency } from '@/lib/finance'

interface MetricCardsProps {
    netWorth: any
    totalCost: any
    globalROI: number
    globalUnrealizedPL: number
}

export function MetricCards({ netWorth, totalCost, globalROI, globalUnrealizedPL }: MetricCardsProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="p-6 rounded-2xl bg-stone-900/40 border border-white/5 backdrop-blur-sm group hover:border-white/20 transition-all"
            >
                <span className="text-xs uppercase tracking-widest text-zinc-500 font-semibold group-hover:text-zinc-300 transition-colors">Patrimonio Neto Est.</span>
                <div className="text-3xl font-mono text-white mt-2 tabular-nums">{formatCurrency(netWorth)}</div>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="p-6 rounded-2xl bg-stone-900/40 border border-white/5 backdrop-blur-sm group hover:border-white/20 transition-all"
            >
                <span className="text-xs uppercase tracking-widest text-zinc-500 font-semibold group-hover:text-zinc-300 transition-colors">Total Invertido (Costo)</span>
                <div className="text-3xl font-mono text-white mt-2 tabular-nums">{formatCurrency(totalCost)}</div>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="p-6 rounded-2xl bg-stone-900/40 border border-white/5 backdrop-blur-sm group hover:border-white/20 transition-all"
            >
                <span className="text-xs uppercase tracking-widest text-zinc-500 font-semibold group-hover:text-zinc-300 transition-colors">Retorno Global (ROI)</span>
                <div className={`text-3xl font-mono mt-2 tabular-nums ${globalROI >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {globalROI > 0 ? '+' : ''}{globalROI.toFixed(2)}% <span className="text-xl opacity-80">({globalUnrealizedPL > 0 ? '+' : ''}{formatCurrency(globalUnrealizedPL)})</span>
                </div>
            </motion.div>
        </div>
    )
}
