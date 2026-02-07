'use client'

import { motion } from 'framer-motion'
import { formatCurrency } from '@/lib/finance'
import { PrivacyMask } from '@/components/ui/privacy-mask'

interface MetricCardsProps {
    netWorth: any
    totalCost: any
    globalROI: number
    globalUnrealizedPL: number
    currency?: 'USD' | 'ARS'
}

export function MetricCards({ netWorth, totalCost, globalROI, globalUnrealizedPL, currency = 'USD' }: MetricCardsProps) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="p-5 md:p-6 rounded-2xl bg-stone-900/40 border border-white/5 backdrop-blur-sm group hover:border-white/20 transition-all"
            >
                <span className="text-[10px] md:text-xs uppercase tracking-widest text-zinc-500 font-semibold group-hover:text-zinc-300 transition-colors">Patrimonio Neto Est.</span>
                <div className="text-2xl md:text-3xl font-mono text-white mt-2 tabular-nums">
                    <PrivacyMask value={formatCurrency(netWorth, currency)} />
                </div>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="p-5 md:p-6 rounded-2xl bg-stone-900/40 border border-white/5 backdrop-blur-sm group hover:border-white/20 transition-all"
            >
                <span className="text-[10px] md:text-xs uppercase tracking-widest text-zinc-500 font-semibold group-hover:text-zinc-300 transition-colors">Total Invertido (Costo)</span>
                <div className="text-2xl md:text-3xl font-mono text-white mt-2 tabular-nums">
                    <PrivacyMask value={formatCurrency(totalCost, currency)} />
                </div>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="p-5 md:p-6 rounded-2xl bg-stone-900/40 border border-white/5 backdrop-blur-sm group hover:border-white/20 transition-all sm:col-span-2 lg:col-span-1"
            >
                <span className="text-[10px] md:text-xs uppercase tracking-widest text-zinc-500 font-semibold group-hover:text-zinc-300 transition-colors">Retorno Global (ROI)</span>
                <div className={`text-2xl md:text-3xl font-mono mt-2 tabular-nums flex flex-wrap items-baseline gap-2 ${globalROI >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    <span>{globalROI > 0 ? '+' : ''}{globalROI.toFixed(2)}%</span>
                    <span className="text-xs md:text-sm lg:text-base opacity-60 font-medium">
                        (
                        {globalUnrealizedPL > 0 ? '+' : ''}
                        <PrivacyMask value={formatCurrency(globalUnrealizedPL, currency)} blur={false} className="inline" />
                        )
                    </span>
                </div>
            </motion.div>
        </div>
    )
}
