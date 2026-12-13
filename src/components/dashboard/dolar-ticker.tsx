'use client'

import { memo } from 'react'
import { useRates } from '@/context/price-context'

// Extracted outside component — stable identity, no remounting
function RateItem({ label, value, dotClass }: { label: string; value: number; dotClass: string }) {
    return (
        <div className="flex flex-col items-center gap-0.5 flex-1 min-w-0">
            <div className="flex items-center gap-1">
                <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotClass}`} />
                <span className="text-[11px] uppercase font-medium tracking-[0.06em] text-[var(--pv2-faint)]">
                    {label}
                </span>
            </div>
            <span className="pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)] tabular-nums">
                ${Math.round(value).toLocaleString('es-AR')}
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
                    <div key={i} className="h-9 flex-1 pv2-dash-well" />
                ))}
            </div>
        )
    }

    return (
        <div className="flex gap-1 w-full px-1.5 py-2 pv2-dash-well">
            {dolarRates.blue && (
                <RateItem
                    label="Blue"
                    value={dolarRates.blue.venta}
                    dotClass="bg-[#60a5fa]"
                />
            )}
            {dolarRates.bolsa && (
                <RateItem
                    label="MEP"
                    value={dolarRates.bolsa.venta}
                    dotClass="bg-[var(--pv2-accent)]"
                />
            )}
            {dolarRates.contadoconliqui && (
                <RateItem
                    label="CCL"
                    value={dolarRates.contadoconliqui.venta}
                    dotClass="bg-[var(--pv2-champagne)]"
                />
            )}
            {dolarRates.cripto && (
                <RateItem
                    label="Cripto"
                    value={dolarRates.cripto.venta}
                    dotClass="bg-amber-400"
                />
            )}
        </div>
    )
})
