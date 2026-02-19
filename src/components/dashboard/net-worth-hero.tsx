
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
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-zinc-900/50 backdrop-blur-xl p-6 md:p-8">
            {/* Ambient Glow */}
            <div className={`absolute top-0 right-0 w-[300px] h-[300px] bg-gradient-to-br ${isPositive ? 'from-emerald-500/10' : 'from-red-500/10'} to-transparent blur-3xl rounded-full pointer-events-none -mr-20 -mt-20`}></div>

            <div className="relative z-10 space-y-6">
                {/* Row 1: Net Worth + Currency Toggle */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                    <div className="space-y-3">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-white/5 rounded-lg border border-white/5">
                                <Wallet className="w-4 h-4 text-zinc-400" />
                            </div>
                            <span className="text-xs font-medium text-zinc-400 uppercase tracking-widest">Patrimonio Neto Total</span>
                            <button
                                onClick={togglePrivacyMode}
                                className="p-1.5 text-zinc-500 hover:text-white transition-colors rounded-md hover:bg-white/5"
                            >
                                {privacyMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>

                        <div className="flex items-baseline gap-4 flex-wrap">
                            <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-white">
                                {formatCurrency(netWorth, 0)}
                            </h1>
                            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/5">
                                <button
                                    onClick={() => setCurrency('USD')}
                                    className={`text-xs font-bold transition-colors ${currency === 'USD' ? 'text-white' : 'text-zinc-500 hover:text-white'}`}
                                >
                                    USD
                                </button>
                                <span className="text-zinc-700">|</span>
                                <button
                                    onClick={() => setCurrency('ARS')}
                                    className={`text-xs font-bold transition-colors ${currency === 'ARS' ? 'text-blue-400' : 'text-zinc-500 hover:text-white'}`}
                                >
                                    ARS
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* ROI + P/L — right side on desktop */}
                    <div className="flex gap-8 md:gap-10">
                        <div className="space-y-1">
                            <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-wide">Retorno Total</span>
                            <div className={`flex items-center gap-1.5 text-lg font-bold ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                                {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                                <span>{isPositive ? '+' : ''}{globalROI.toFixed(2)}%</span>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-wide">Ganancia/Pérdida</span>
                            <div className={`text-lg font-bold ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                                {formatCurrency(globalUnrealizedPL, 2)}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Row 2: Secondary metrics inline */}
                <div className="flex items-center gap-6 pt-4 border-t border-white/5">
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">Total Invertido</span>
                        <span className="text-sm font-mono text-zinc-300">
                            <PrivacyMask value={formatCurrency(totalCost, 0)} />
                        </span>
                    </div>
                    <div className="w-px h-4 bg-white/10"></div>
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">ROI</span>
                        <span className={`text-sm font-mono font-bold ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                            {isPositive ? '+' : ''}{globalROI.toFixed(2)}%
                            <span className="text-xs opacity-60 ml-1">
                                (<PrivacyMask value={formatCurrency(globalUnrealizedPL, 2)} blur={false} className="inline" />)
                            </span>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    )
})
