'use client'

import { TrendingUp, TrendingDown, Eye, EyeOff, Wallet, ArrowUpRight } from 'lucide-react'
import Decimal from 'decimal.js'
import { memo } from 'react'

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
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-zinc-900/50 backdrop-blur-xl p-8 md:p-10">
            {/* Ambient Glow */}
            <div className={`absolute top-0 right-0 w-[300px] h-[300px] bg-gradient-to-br ${isPositive ? 'from-emerald-500/10' : 'from-red-500/10'} to-transparent blur-3xl rounded-full pointer-events-none -mr-20 -mt-20`}></div>

            <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-white/5 rounded-lg border border-white/5">
                            <Wallet className="w-5 h-5 text-zinc-400" />
                        </div>
                        <span className="text-sm font-medium text-zinc-400 uppercase tracking-widest">Patrimonio Neto Total</span>
                        <button
                            onClick={togglePrivacyMode}
                            className="p-1.5 text-zinc-500 hover:text-white transition-colors rounded-md hover:bg-white/5"
                        >
                            {privacyMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                    </div>

                    <div className="flex items-baseline gap-4 flex-wrap">
                        <h1 className="text-5xl md:text-6xl font-black tracking-tighter text-white">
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

                {/* Secondary Metrics */}
                <div className="flex gap-8 md:gap-12">
                    <div className="space-y-1">
                        <span className="text-xs text-zinc-500 font-medium uppercase tracking-wide">Retorno Total</span>
                        <div className={`flex items-center gap-2 text-xl font-bold ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                            {isPositive ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                            <span>{isPositive ? '+' : ''}{globalROI.toFixed(2)}%</span>
                        </div>
                    </div>

                    <div className="space-y-1">
                        <span className="text-xs text-zinc-500 font-medium uppercase tracking-wide">Ganancia/Pérdida</span>
                        <div className={`flex items-center gap-2 text-xl font-bold ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                            {formatCurrency(globalUnrealizedPL, 2)}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
})
