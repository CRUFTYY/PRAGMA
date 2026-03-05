
'use client'

import { TrendingUp, TrendingDown, Eye, EyeOff, Wallet } from 'lucide-react'
import { memo } from 'react'
import { PrivacyMask } from '@/components/ui/privacy-mask'

interface NetWorthHeroProps {
    netWorth: number
    totalCost: number
    globalROI: number
    globalUnrealizedPL: number
    currency: 'USD' | 'ARS'
    privacyMode: boolean
    togglePrivacyMode: () => void
    setCurrency: (currency: 'USD' | 'ARS') => void
}

export const NetWorthHero = memo(function NetWorthHero({
    netWorth,
    totalCost,
    globalROI,
    globalUnrealizedPL,
    currency,
    privacyMode,
    togglePrivacyMode,
    setCurrency
}: NetWorthHeroProps) {

    const formatCurrency = (value: number, decimals: number = 0) => {
        if (privacyMode) return '••••••'
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
        }).format(value)
    }

    const isPositive = globalUnrealizedPL >= 0

    return (
        <div id="tour-net-worth" className="relative overflow-hidden rounded-3xl border border-white/10 bg-zinc-900/50 p-6 md:p-8">
            {/* Ambient Glow — using pseudo-element via CSS would be ideal, but keeping as div for dynamic color */}
            <div className={`absolute top-0 right-0 w-[300px] h-[300px] bg-gradient-to-br ${isPositive ? 'from-emerald-500/10' : 'from-red-500/10'} to-transparent blur-3xl rounded-full pointer-events-none -mr-20 -mt-20`} aria-hidden="true"></div>

            <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                {/* Left: Net Worth */}
                <div className="space-y-3">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-white/5 rounded-lg border border-white/5">
                            <Wallet className="w-4 h-4 text-zinc-400" />
                        </div>
                        <span className="text-xs font-medium text-zinc-400 uppercase tracking-widest">Patrimonio Neto Total</span>
                        <button
                            onClick={togglePrivacyMode}
                            className="p-1.5 text-zinc-400 hover:text-white transition-all duration-[var(--transition-base)] rounded-md hover:bg-[var(--btn-bg-hover)] focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)] active:scale-[0.95]"
                            aria-label={privacyMode ? "Mostrar valores" : "Ocultar valores"}
                        >
                            {privacyMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                    </div>

                    <div className="flex items-baseline gap-4 flex-wrap">
                        <h1 className="font-black tracking-tighter text-white" style={{ fontSize: 'clamp(1.75rem, 1.2rem + 2.5vw, 3rem)' }}>
                            {formatCurrency(netWorth, 0)}
                        </h1>
                        <div className="flex items-center h-7 rounded-full bg-white/5 border border-white/5 overflow-hidden">
                            <button
                                onClick={() => setCurrency('USD')}
                                className={`px-3 h-full text-xs font-bold transition-all duration-[var(--transition-fast)] flex items-center justify-center focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)] ${currency === 'USD' ? 'text-white bg-white/10' : 'text-zinc-500 hover:text-white hover:bg-[var(--btn-bg-hover)]'}`}
                            >
                                USD
                            </button>
                            <div className="w-[1px] h-3 bg-white/10"></div>
                            <button
                                onClick={() => setCurrency('ARS')}
                                className={`px-3 h-full text-xs font-bold transition-all duration-[var(--transition-fast)] flex items-center justify-center focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)] ${currency === 'ARS' ? 'text-blue-400 bg-white/10' : 'text-zinc-500 hover:text-white hover:bg-[var(--btn-bg-hover)]'}`}
                            >
                                ARS
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right: Key metrics — single presentation, no duplication */}
                <div className="flex gap-6 md:gap-10 items-end">
                    <div className="space-y-1">
                        <span className="text-[10px] text-zinc-400 font-medium uppercase tracking-wide">Total Invertido</span>
                        <div className="text-base font-mono text-zinc-300">
                            <PrivacyMask value={formatCurrency(totalCost, 0)} />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <span className="text-[10px] text-zinc-400 font-medium uppercase tracking-wide">ROI</span>
                        <div className={`flex items-center gap-1.5 text-lg font-bold ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                            {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                            <span>{isPositive ? '+' : ''}{globalROI.toFixed(2)}%</span>
                        </div>
                    </div>

                    <div className="space-y-1">
                        <span className="text-[10px] text-zinc-400 font-medium uppercase tracking-wide">P/L</span>
                        <div className={`text-lg font-bold font-mono ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                            <PrivacyMask value={formatCurrency(globalUnrealizedPL, 2)} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
})
