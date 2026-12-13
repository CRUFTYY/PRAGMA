
'use client'

import { TrendingUp, TrendingDown, Eye, EyeOff, Wallet } from 'lucide-react'
import { memo } from 'react'
import Link from 'next/link'
import { PrivacyMask } from '@/components/ui/privacy-mask'
import { m, Variants } from 'framer-motion'
import { transitions } from '@/lib/motion'
import { NumberTicker } from '@/components/ui/number-ticker'
import type { VariationData, VariationPeriod } from '@/hooks/use-portfolio-variations'

interface NetWorthHeroProps {
    netWorth: number
    totalCost: number
    globalROI: number
    globalUnrealizedPL: number
    currency: 'USD' | 'ARS'
    privacyMode: boolean
    togglePrivacyMode: () => void
    setCurrency: (currency: 'USD' | 'ARS') => void
    variations?: Record<VariationPeriod, VariationData | null>
    isVariationsLoading?: boolean
    isPro?: boolean
}

// Variants fuera del componente: objetos estables entre renders.
const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.04, delayChildren: 0.04 } },
}

const itemVariants: Variants = {
    hidden: { y: 12, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: transitions.spring },
}

export const NetWorthHero = memo(function NetWorthHero({
    netWorth,
    totalCost,
    globalROI,
    globalUnrealizedPL,
    currency,
    privacyMode,
    togglePrivacyMode,
    setCurrency,
    variations,
    isVariationsLoading,
    isPro = false
}: NetWorthHeroProps) {
    const isPositive = globalUnrealizedPL >= 0

    return (
        <m.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            id="tour-net-worth"
            className="pv2-dash-stage relative overflow-hidden p-6 md:p-8"
        >
            {/* Sutil acento estático de borde superior */}
            <div
                className="pointer-events-none absolute top-0 right-0 w-80 h-80 rounded-full -mr-28 -mt-28 opacity-40"
                style={{ background: `radial-gradient(circle at center, ${isPositive ? 'rgba(22, 193, 114, 0.14)' : 'rgba(239, 68, 68, 0.14)'} 0%, transparent 70%)` }}
                aria-hidden="true"
            />

            <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                {/* Left: Net Worth */}
                <m.div variants={itemVariants} className="space-y-3">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-white/5 rounded-lg border border-white/5">
                            <Wallet className="w-4 h-4 text-zinc-400" />
                        </div>
                        <h1 className="text-xs font-medium text-zinc-400 uppercase tracking-widest mb-0">Patrimonio neto total</h1>
                        <m.button
                            onClick={togglePrivacyMode}
                            whileHover={{ scale: 1.08 }}
                            whileTap={{ scale: 0.95 }}
                            className="touch-target p-1.5 text-zinc-400 hover:text-white transition duration-[var(--transition-base)] rounded-md hover:bg-[var(--btn-bg-hover)] focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)]"
                            aria-label={privacyMode ? "Mostrar valores" : "Ocultar valores"}
                            aria-pressed={privacyMode}
                        >
                            {privacyMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </m.button>
                    </div>

                    <div className="flex items-baseline gap-4 flex-wrap">
                        <p className="font-semibold tracking-tight text-[var(--pv2-ink-strong)] pv2-mono tabular-nums" style={{ fontSize: 'clamp(1.75rem, 1.2rem + 2.5vw, 3rem)' }}>
                            <NumberTicker value={netWorth} currency={currency} isPrivacy={privacyMode} decimals={0} />
                        </p>
                        <div className="flex items-center h-8 rounded-full bg-[#0a0d0c] border border-[var(--pv2-line)] p-0.5">
                            <m.button
                                onClick={() => setCurrency('USD')}
                                whileTap={{ scale: 0.95 }}
                                className={`px-3 h-full rounded-full text-xs pv2-mono font-semibold transition-colors duration-[var(--transition-fast)] flex items-center justify-center focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)] ${currency === 'USD' ? 'bg-[#f8faf8] text-[#080a09]' : 'text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'}`}
                            >
                                USD
                            </m.button>
                            <m.button
                                onClick={() => setCurrency('ARS')}
                                whileTap={{ scale: 0.95 }}
                                className={`px-3 h-full rounded-full text-xs pv2-mono font-semibold transition-colors duration-[var(--transition-fast)] flex items-center justify-center focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)] ${currency === 'ARS' ? 'bg-[#f8faf8] text-[#080a09]' : 'text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'}`}
                            >
                                ARS
                            </m.button>
                        </div>
                    </div>
                </m.div>

                {/* Right: Key metrics — single presentation, no duplication */}
                <m.div variants={itemVariants} className="flex flex-wrap gap-x-6 gap-y-4 md:gap-10 items-end">
                    <div className="space-y-1">
                        <span className="text-micro text-zinc-400 font-medium uppercase tracking-wide">Total Invertido</span>
                        <div className="text-base font-mono text-zinc-300">
                            <PrivacyMask value={<NumberTicker value={totalCost} currency={currency} decimals={0} />} />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <span className="text-micro text-zinc-400 font-medium uppercase tracking-wide">ROI</span>
                        <div className={`flex items-center gap-1.5 text-lg font-bold ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                            {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                            <span><NumberTicker value={globalROI} decimals={2} prefix={isPositive ? '+' : ''} />%</span>
                        </div>
                    </div>

                    <div className="space-y-1">
                        <span className="text-micro text-zinc-400 font-medium uppercase tracking-wide">P/L</span>
                        <div className={`text-lg font-bold font-mono ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                            <PrivacyMask value={<NumberTicker value={globalUnrealizedPL} currency={currency} decimals={2} prefix={isPositive ? '+' : ''} />} />
                        </div>
                    </div>
                </m.div>
            </div>

            {/* Historical Variations (Dynamic) */}
            <m.div variants={itemVariants} className="relative z-10 mt-6 pt-5 border-t border-[var(--pv2-line)] flex flex-wrap gap-3 items-center">
                <span className="text-[11px] pv2-mono text-[var(--pv2-faint)] uppercase tracking-[0.12em] mr-2">Variación</span>
                
                {!isPro ? (
                    <Link href="/pricing" className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0e1712] border border-[rgba(22,193,114,0.3)] transition-colors hover:border-[rgba(22,193,114,0.5)]">
                        <span className="text-[11px] pv2-mono font-medium text-[#d1fae5] flex items-center gap-1.5">
                            <span className="w-3.5 h-3.5 flex items-center justify-center rounded-full bg-[#16c172] text-[#080a09]">
                                <svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                            </span>
                            Desbloquear variación histórica con PRO
                        </span>
                    </Link>
                ) : isVariationsLoading ? (
                    <div className="flex gap-2">
                        <div className="w-24 h-7 bg-white/5 rounded-full animate-pulse"></div>
                        <div className="w-24 h-7 bg-white/5 rounded-full animate-pulse"></div>
                    </div>
                ) : variations ? (
                    <>
                        {(['1D', '7D', '1M'] as VariationPeriod[]).map(period => {
                            const data = variations[period]
                            if (!data || !data.isActive) return null

                            const isPos = data.value >= 0
                            const label = period === '1D' ? 'Diaria' : period === '7D' ? 'Semanal' : 'Mensual'

                            return (
                                <div key={period} className="pv2-dash-well flex items-center gap-2 px-3 py-1.5 rounded-full">
                                    <span className="text-[11px] pv2-mono text-[var(--pv2-muted)]">{label}</span>
                                    <div className={`flex items-center gap-1 text-xs font-semibold pv2-mono tabular-nums ${isPos ? 'text-[#34d399]' : 'text-[#f87171]'}`}>
                                        {isPos ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                        <PrivacyMask value={<NumberTicker value={data.value} currency={currency} decimals={0} prefix={isPos ? '+' : ''} />} />
                                        <span className="opacity-70 ml-0.5">({isPos ? '+' : ''}{data.pct.toFixed(2)}%)</span>
                                    </div>
                                </div>
                            )
                        })}
                    </>
                ) : null}
            </m.div>
        </m.div>
    )
})
