'use client'

import { motion } from 'framer-motion'
import { memo } from 'react'
import { formatCurrency } from '@/lib/finance'
import { PrivacyMask } from '@/components/ui/privacy-mask'
import { GlowCard } from '@/components/ui/spotlight-card'

interface MetricCardsProps {
    netWorth: any
    totalCost: any
    globalROI: number
    globalUnrealizedPL: number
    currency?: 'USD' | 'ARS'
}

export const MetricCards = memo(function MetricCards({ netWorth, totalCost, globalROI, globalUnrealizedPL, currency = 'USD' }: MetricCardsProps) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="rounded-2xl bg-[var(--widget-bg)] border border-[var(--widget-border)] shadow-[var(--widget-shadow)] backdrop-blur-sm group hover:border-[var(--widget-border-hover)] hover:shadow-[var(--widget-shadow-hover)] transition-all duration-[var(--transition-base)]"
            >
                <GlowCard customSize={true} glowColor="white" className="p-5 md:p-6 flex flex-col w-full h-full">
                    <span className="text-[10px] md:text-xs uppercase tracking-widest text-zinc-500 font-semibold group-hover:text-zinc-300 transition-colors">Total Invertido (Costo)</span>
                    <div className="text-2xl md:text-3xl font-mono text-white mt-2 tabular-nums">
                        <PrivacyMask value={formatCurrency(totalCost, currency)} />
                    </div>
                </GlowCard>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="rounded-2xl bg-[var(--widget-bg)] border border-[var(--widget-border)] shadow-[var(--widget-shadow)] backdrop-blur-sm group hover:border-[var(--widget-border-hover)] hover:shadow-[var(--widget-shadow-hover)] transition-all duration-[var(--transition-base)]"
            >
                <GlowCard customSize={true} glowColor="white" className="p-5 md:p-6 flex flex-col w-full h-full">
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
                </GlowCard>
            </motion.div>
        </div>
    )
})
