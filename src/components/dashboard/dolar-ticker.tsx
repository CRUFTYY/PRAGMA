'use client'

import { memo } from 'react'
import { useRates } from '@/context/price-context'

// ✅ Extracted outside component — stable identity, no remounting
function RateItem({ label, value, color }: { label: string, value: number, color: string }) {
    return (
        <div className="flex items-center justify-between px-2 py-1.5 rounded bg-white/5 border border-white/5 w-full">
            <div className="flex items-center gap-1.5">
                <div className={`w-1.5 h-1.5 rounded-full ${color}`}></div>
                <span className="text-[9px] uppercase font-bold text-zinc-400">{label}</span>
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
            <div className="grid grid-cols-2 gap-2 animate-pulse w-full">
                <div className="h-8 bg-white/5 rounded"></div>
                <div className="h-8 bg-white/5 rounded"></div>
                <div className="h-8 bg-white/5 rounded"></div>
                <div className="h-8 bg-white/5 rounded"></div>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-2 gap-2 animate-in fade-in duration-700 w-full">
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
