'use client'

import { memo } from 'react'
import { useRates } from '@/context/price-context'

// ✅ Extracted outside component — stable identity, no remounting
function RateItem({ label, value, color }: { label: string, value: number, color: string }) {
    return (
        <div className="flex items-center justify-between px-[var(--space-2)] py-[var(--space-1\.5)] rounded bg-[var(--widget-bg)] border border-[var(--widget-border)] w-full shadow-[var(--widget-shadow)] transition-all duration-[var(--transition-base)] hover:border-[var(--widget-border-hover)] hover:shadow-[var(--widget-shadow-hover)] hover:-translate-y-0.5">
            <div className="flex items-center gap-[var(--space-1\.5)]">
                <div className={`w-[var(--space-1\.5)] h-[var(--space-1\.5)] rounded-full ${color}`}></div>
                <span className="text-[9px] uppercase font-bold text-[var(--text-tertiary)]">{label}</span>
            </div>
            <span className="text-xs font-mono font-bold text-white">
                ${Math.floor(value)}
            </span>
        </div>
    )
}

export const DolarTicker = memo(function DolarTicker() {
    const { dolarRates } = useRates()

    if (!dolarRates || Object.keys(dolarRates).length === 0) {
        return (
            <div className="grid grid-cols-2 gap-[var(--space-2)] animate-pulse w-full">
                <div className="h-[var(--space-8)] bg-[var(--widget-bg)] border border-[var(--widget-border)] rounded"></div>
                <div className="h-[var(--space-8)] bg-[var(--widget-bg)] border border-[var(--widget-border)] rounded"></div>
                <div className="h-[var(--space-8)] bg-[var(--widget-bg)] border border-[var(--widget-border)] rounded"></div>
                <div className="h-[var(--space-8)] bg-[var(--widget-bg)] border border-[var(--widget-border)] rounded"></div>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-2 gap-[var(--space-2)] animate-in fade-in duration-700 w-full">
            {dolarRates.blue && (
                <RateItem
                    label="Blue"
                    value={dolarRates.blue.venta}
                    color="bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]"
                />
            )}
            {dolarRates.bolsa && (
                <RateItem
                    label="MEP"
                    value={dolarRates.bolsa.venta}
                    color="bg-emerald-500"
                />
            )}
            {dolarRates.contadoconliqui && (
                <RateItem
                    label="CCL"
                    value={dolarRates.contadoconliqui.venta}
                    color="bg-purple-500"
                />
            )}
            {dolarRates.cripto && (
                <RateItem
                    label="Cripto"
                    value={dolarRates.cripto.venta}
                    color="bg-orange-500"
                />
            )}
        </div>
    )
})
