'use client'

import { m } from 'framer-motion'
import { transitions } from '@/lib/motion'
import { memo } from 'react'
import { formatCurrency } from '@/lib/finance'
import { PrivacyMask } from '@/components/ui/privacy-mask'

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
            <m.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={transitions.base}
                className="rounded-2xl bg-[var(--widget-bg)] border border-[var(--widget-border)] shadow-[var(--widget-shadow)] backdrop-blur-sm group hover:border-[var(--widget-border-hover)] hover:shadow-[var(--widget-shadow-hover)] transition duration-[var(--transition-base)] p-5 md:p-6 flex flex-col justify-center"
            >
                <span className="text-micro md:text-xs uppercase tracking-widest text-zinc-500 font-semibold group-hover:text-zinc-300 transition-colors">Total Invertido (Costo)</span>
                <div className="text-2xl md:text-3xl font-mono text-white mt-2 tabular-nums">
                        <PrivacyMask value={formatCurrency(totalCost, currency)} />
                    </div>
            </m.div>

            <m.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...transitions.base, delay: 0.04 }}
                className="rounded-2xl bg-[var(--widget-bg)] border border-[var(--widget-border)] shadow-[var(--widget-shadow)] backdrop-blur-sm group hover:border-[var(--widget-border-hover)] hover:shadow-[var(--widget-shadow-hover)] transition duration-[var(--transition-base)] p-5 md:p-6 flex flex-col justify-center"
            >
                <span className="text-micro md:text-xs uppercase tracking-widest text-zinc-500 font-semibold group-hover:text-zinc-300 transition-colors">Retorno Global (ROI)</span>
                <div className={`text-2xl md:text-3xl font-mono mt-2 tabular-nums flex flex-wrap items-baseline gap-2 ${globalROI >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        <span>{globalROI > 0 ? '+' : ''}{globalROI.toFixed(2)}%</span>
                        <span className="text-xs md:text-sm lg:text-base opacity-80 font-medium">
                            (
                            {globalUnrealizedPL > 0 ? '+' : ''}
                            <PrivacyMask value={formatCurrency(globalUnrealizedPL, currency)} blur={false} className="inline" />
                            )
                        </span>
                    </div>
            </m.div>
        </div>
    )
})
