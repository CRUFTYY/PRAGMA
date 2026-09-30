
'use client'

import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import { TrendingUp, TrendingDown, Eye, EyeOff, Wallet } from 'lucide-react'
import { memo } from 'react'
import Link from 'next/link'
import { PrivacyMask } from '@/components/ui/privacy-mask'
import { motion, Variants } from 'framer-motion'
import { NumberTicker } from '@/components/ui/number-ticker'
import { useRef } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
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

    const heroRef = useRef<HTMLDivElement>(null)
    const reducedMotion = usePrefersReducedMotion()

    useGSAP(() => {
        if (reducedMotion) return;
        if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover)').matches) return;

        const xTo1 = gsap.quickTo('.bg-glow-1', 'x', { duration: 1, ease: 'power3.out' })
        const yTo1 = gsap.quickTo('.bg-glow-1', 'y', { duration: 1, ease: 'power3.out' })
        const xTo2 = gsap.quickTo('.bg-glow-2', 'x', { duration: 1.5, ease: 'power3.out' })
        const yTo2 = gsap.quickTo('.bg-glow-2', 'y', { duration: 1.5, ease: 'power3.out' })

        const handleMouseMove = (e: MouseEvent) => {
            if (!heroRef.current) return
            const { clientX, clientY } = e
            const { left, top, width, height } = heroRef.current.getBoundingClientRect()
            const x = (clientX - left) / width - 0.5
            const y = (clientY - top) / height - 0.5

            xTo1(x * -50) // opposite direction
            yTo1(y * -50)
            xTo2(x * 30)  // same direction
            yTo2(y * 30)
        }

        const currentRef = heroRef.current
        currentRef?.addEventListener('mousemove', handleMouseMove)
        return () => currentRef?.removeEventListener('mousemove', handleMouseMove)
    }, { scope: heroRef })

    // Framer Motion Variants
    const containerVariants: Variants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
                delayChildren: 0.1
            }
        }
    }

    const itemVariants: Variants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: {
                type: 'spring',
                stiffness: 100,
                damping: 20
            }
        }
    }

    const glowVariants: Variants = {
        hidden: { opacity: 0, scale: 0.8 },
        visible: {
            opacity: 1,
            scale: 1,
            transition: { duration: 2, ease: "easeOut" }
        }
    }

    return (
        <motion.div
            ref={heroRef}
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            id="tour-net-worth"
            className="relative overflow-hidden rounded-3xl border border-white/[0.12] bg-zinc-900/60 p-6 md:p-8 shadow-[0_4px_24px_-4px_rgba(0,0,0,0.6),0_0_1px_rgba(255,255,255,0.08)] backdrop-blur-sm"
        >
            {/* Ambient Glow */}
            <motion.div variants={glowVariants} className={`bg-glow-1 absolute top-0 right-0 w-[400px] h-[400px] bg-gradient-to-br ${isPositive ? 'from-emerald-500/15 via-emerald-400/5' : 'from-red-500/15 via-red-400/5'} to-transparent blur-3xl rounded-full pointer-events-none -mr-24 -mt-24`} aria-hidden="true"></motion.div>
            <motion.div variants={glowVariants} className={`bg-glow-2 absolute bottom-0 left-0 w-[200px] h-[200px] bg-gradient-to-tr ${isPositive ? 'from-emerald-500/5' : 'from-red-500/5'} to-transparent blur-2xl rounded-full pointer-events-none -ml-12 -mb-12`} aria-hidden="true"></motion.div>

            <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                {/* Left: Net Worth */}
                <motion.div variants={itemVariants} className="space-y-3">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-white/5 rounded-lg border border-white/5">
                            <Wallet className="w-4 h-4 text-zinc-400" />
                        </div>
                        <span className="text-xs font-medium text-zinc-400 uppercase tracking-widest">Patrimonio Neto Total</span>
                        <motion.button
                            onClick={togglePrivacyMode}
                            whileHover={{ scale: 1.1, rotate: 5 }}
                            whileTap={{ scale: 0.9 }}
                            className="p-1.5 text-zinc-400 hover:text-white transition-all duration-[var(--transition-base)] rounded-md hover:bg-[var(--btn-bg-hover)] focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)]"
                            aria-label={privacyMode ? "Mostrar valores" : "Ocultar valores"}
                        >
                            {privacyMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </motion.button>
                    </div>

                    <div className="flex items-baseline gap-4 flex-wrap">
                        <h1 className="font-black tracking-tighter text-white" style={{ fontSize: 'clamp(1.75rem, 1.2rem + 2.5vw, 3rem)' }}>
                            <NumberTicker value={netWorth} currency={currency} isPrivacy={privacyMode} decimals={0} />
                        </h1>
                        <div className="flex items-center h-7 rounded-full bg-white/5 border border-white/5 overflow-hidden">
                            <motion.button
                                onClick={() => setCurrency('USD')}
                                whileTap={{ scale: 0.95 }}
                                className={`px-3 h-full text-xs font-bold transition-colors duration-[var(--transition-fast)] flex items-center justify-center focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)] ${currency === 'USD' ? 'text-white bg-white/10' : 'text-zinc-400 hover:text-white hover:bg-[var(--btn-bg-hover)]'}`}
                            >
                                USD
                            </motion.button>
                            <div className="w-[1px] h-3 bg-white/10"></div>
                            <motion.button
                                onClick={() => setCurrency('ARS')}
                                whileTap={{ scale: 0.95 }}
                                className={`px-3 h-full text-xs font-bold transition-colors duration-[var(--transition-fast)] flex items-center justify-center focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)] ${currency === 'ARS' ? 'text-blue-400 bg-white/10' : 'text-zinc-400 hover:text-white hover:bg-[var(--btn-bg-hover)]'}`}
                            >
                                ARS
                            </motion.button>
                        </div>
                    </div>
                </motion.div>

                {/* Right: Key metrics — single presentation, no duplication */}
                <motion.div variants={itemVariants} className="flex flex-wrap gap-x-6 gap-y-4 md:gap-10 items-end">
                    <div className="space-y-1">
                        <span className="text-[10px] text-zinc-400 font-medium uppercase tracking-wide">Total Invertido</span>
                        <div className="text-base font-mono text-zinc-300">
                            <PrivacyMask value={<NumberTicker value={totalCost} currency={currency} decimals={0} />} />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <span className="text-[10px] text-zinc-400 font-medium uppercase tracking-wide">ROI</span>
                        <div className={`flex items-center gap-1.5 text-lg font-bold ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                            {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                            <span><NumberTicker value={globalROI} decimals={2} prefix={isPositive ? '+' : ''} />%</span>
                        </div>
                    </div>

                    <div className="space-y-1">
                        <span className="text-[10px] text-zinc-400 font-medium uppercase tracking-wide">P/L</span>
                        <div className={`text-lg font-bold font-mono ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                            <PrivacyMask value={<NumberTicker value={globalUnrealizedPL} currency={currency} decimals={2} prefix={isPositive ? '+' : ''} />} />
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Historical Variations (Dynamic) */}
            <motion.div variants={itemVariants} className="relative z-10 mt-6 pt-5 border-t border-white/[0.06] flex flex-wrap gap-3 items-center">
                <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider mr-2">Variación</span>
                
                {!isPro ? (
                    <Link href="/pricing" className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 backdrop-blur-md transition-colors hover:bg-indigo-500/20">
                        <span className="text-[10px] font-bold text-indigo-400 flex items-center gap-1">
                            <span className="w-3 h-3 flex items-center justify-center rounded-full bg-indigo-500 text-white">
                                <svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                            </span>
                            DESBLOQUEAR CON PRO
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
                                <div key={period} className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/20 border border-white/5 backdrop-blur-md">
                                    <span className="text-[10px] font-bold text-zinc-400">{label}</span>
                                    <div className={`flex items-center gap-1 text-xs font-bold font-mono ${isPos ? 'text-emerald-400' : 'text-red-400'}`}>
                                        {isPos ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                        <PrivacyMask value={<NumberTicker value={data.value} currency={currency} decimals={0} prefix={isPos ? '+' : ''} />} />
                                        <span className="opacity-70 ml-0.5">({isPos ? '+' : ''}{data.pct.toFixed(2)}%)</span>
                                    </div>
                                </div>
                            )
                        })}
                    </>
                ) : null}
            </motion.div>
        </motion.div>
    )
})
