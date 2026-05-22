'use client'

import { useState, useRef } from 'react'
import { Lock, Sparkles } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { UpgradeModal } from './upgrade-modal'

interface ProFeatureGateProps {
    /** Whether the current user has an active PRO subscription */
    isPro: boolean
    /** Descriptive label shown on the lock overlay */
    featureLabel?: string
    /** Children are rendered normally for PRO users, blurred for Free users */
    children: React.ReactNode
    /** Optional: blur intensity in px (default 6) */
    blurPx?: number
    /** Optional: show mock children even for free users (for demonstrative blurred content) */
    showMock?: boolean
}

/**
 * ProFeatureGate
 *
 * Wraps a premium UI section. PRO users see the content as-is.
 * Free users see a blurred overlay with an animated gold lock badge and
 * an upgrade modal triggered on click.
 *
 * Usage:
 *   <ProFeatureGate isPro={isPro} featureLabel="Ratios Avanzados">
 *     <SomeProComponent />
 *   </ProFeatureGate>
 */
export function ProFeatureGate({
    isPro,
    featureLabel = 'Función Premium',
    children,
    blurPx = 6,
    showMock = true,
}: ProFeatureGateProps) {
    const [upgradeOpen, setUpgradeOpen] = useState(false)
    const containerRef = useRef<HTMLDivElement>(null)

    // PRO users: render children as-is
    if (isPro) return <>{children}</>

    return (
        <>
            <div
                ref={containerRef}
                className="relative overflow-hidden rounded-2xl cursor-pointer group"
                onClick={() => setUpgradeOpen(true)}
                role="button"
                tabIndex={0}
                aria-label={`Desbloquear ${featureLabel} — PRO`}
                onKeyDown={(e) => e.key === 'Enter' && setUpgradeOpen(true)}
            >
                {/* Blurred content */}
                {showMock && (
                    <div
                        style={{ filter: `blur(${blurPx}px)` }}
                        className="pointer-events-none select-none"
                        aria-hidden="true"
                    >
                        {children}
                    </div>
                )}

                {/* Overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/30 to-black/70 pointer-events-none" />

                {/* Lock Badge — centered, animated */}
                <motion.div
                    className="absolute inset-0 flex flex-col items-center justify-center gap-3"
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                >
                    {/* Gold lock icon with glow */}
                    <motion.div
                        className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-600 flex items-center justify-center shadow-[0_0_30px_rgba(251,191,36,0.5)] group-hover:shadow-[0_0_45px_rgba(251,191,36,0.7)] transition-shadow duration-300"
                        whileHover={{ scale: 1.1, rotate: -5 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    >
                        <Lock className="w-6 h-6 text-zinc-950" />
                    </motion.div>

                    {/* Label */}
                    <div className="text-center px-4">
                        <p className="text-sm font-black text-white tracking-wide">{featureLabel}</p>
                        <div className="inline-flex items-center gap-1.5 mt-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 backdrop-blur-sm">
                            <Sparkles className="w-3 h-3 text-indigo-400" />
                            <span className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest">Solo PRO</span>
                        </div>
                    </div>

                    {/* Hover CTA */}
                    <AnimatePresence>
                        <motion.p
                            className="text-[11px] text-zinc-400 group-hover:text-white transition-colors"
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                        >
                            Clic para desbloquear →
                        </motion.p>
                    </AnimatePresence>
                </motion.div>
            </div>

            <UpgradeModal open={upgradeOpen} onOpenChange={setUpgradeOpen} />
        </>
    )
}
