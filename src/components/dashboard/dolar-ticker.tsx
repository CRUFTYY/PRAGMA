'use client'

import { memo } from 'react'
import { useRates } from '@/context/price-context'

// ✅ Extracted outside component — stable identity, no remounting
function RateItem({ label, value, color }: { label: string, value: number, color: string }) {
    return (
        <div className="flex flex-col items-center gap-0.5 flex-1">
            <div className="flex items-center gap-1">
                <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${color}`}></div>
                <span className="text-[10px] uppercase font-bold text-[var(--text-tertiary)]">{label}</span>
            </div>
            <span className="text-[10px] font-mono font-bold text-white">
                ${Math.floor(value)}
            </span>
        </div>
    )
}

export const DolarTicker = memo(function DolarTicker() {
    const { dolarRates } = useRates()

    if (!dolarRates || Object.keys(dolarRates).length === 0) {
        return (
            <div className="flex gap-1 animate-pulse w-full">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-8 flex-1 bg-[var(--widget-bg)] border border-[var(--widget-border)] rounded"></div>
                ))}
            </div>
        )
    }

    return (
        <div className="flex gap-1 animate-in fade-in duration-700 w-full px-1 py-1 rounded bg-[var(--widget-bg)] border border-[var(--widget-border)]">
            {dolarRates.blue && (
                <RateItem
                    label="Blue"
                    value={dolarRates.blue.venta}
                    color="bg-blue-500 shadow-[0_0_6px_rgba(59,130,246,0.5)]"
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
