'use client'

import { cn } from '@/lib/utils'

/** Existing base skeleton — preserved for backwards compatibility */
function Skeleton({
    className,
    ...props
}: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn('animate-pulse rounded-md bg-white/5', className)}
            {...props}
        />
    )
}

interface SkeletonBlockProps {
    className?: string
    /** Stagger delay in ms — creates wave effect when multiple blocks animate together */
    delay?: number
}

/**
 * SkeletonBlock — scan-line shimmer for data-loading states.
 *
 * Design intent: a precise terminal-style beam crossing a dark field.
 * Not a pulse. Not gray rectangles. Data materializing.
 * Keyframe `sk-shine` is defined globally in globals.css.
 */
function SkeletonBlock({ className, delay = 0 }: SkeletonBlockProps) {
    return (
        <div
            className={cn(
                'relative overflow-hidden rounded-lg',
                'bg-gradient-to-br from-zinc-800/25 to-zinc-900/25',
                'border border-white/[0.03]',
                className,
            )}
        >
            <div
                data-sk-beam
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.055] to-transparent"
                style={{
                    animation: 'sk-shine 2.6s ease-in-out infinite',
                    animationDelay: `${delay}ms`,
                }}
            />
        </div>
    )
}

/**
 * UnifiedStatsGridSkeleton — pixel-perfect replica of the 4-card analytics grid.
 *
 * Staggered beam delays (0 → 450ms) produce a sequential left-to-right sweep —
 * like a Bloomberg terminal refreshing positions one column at a time.
 */
function UnifiedStatsGridSkeleton() {
    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
            {([0, 150, 300, 450] as const).map((delay, i) => (
                <div
                    key={i}
                    className="p-4 lg:p-5 rounded-2xl bg-surface border border-white/[0.04] min-h-[100px] flex flex-col justify-between"
                >
                    <SkeletonBlock className="h-[9px] w-[52px] rounded-sm" delay={delay} />
                    <div className="space-y-2 mt-4">
                        <SkeletonBlock className="h-6 w-[88px]" delay={delay + 60} />
                        <SkeletonBlock className="h-[9px] w-[64px] rounded-sm" delay={delay + 120} />
                    </div>
                </div>
            ))}
        </div>
    )
}

/**
 * CoherenceRadarSkeleton — concentric rings while radar data is computed.
 * Three rings at decreasing sizes — echoes the actual radar geometry.
 */
function CoherenceRadarSkeleton() {
    return (
        <div className="w-full space-y-3">
            <div className="h-[300px] flex items-center justify-center">
                <div className="relative w-52 h-52">
                    <SkeletonBlock className="absolute inset-0 rounded-full opacity-25" delay={0} />
                    <SkeletonBlock className="absolute inset-8 rounded-full opacity-45" delay={200} />
                    <SkeletonBlock className="absolute inset-16 rounded-full opacity-65" delay={400} />
                    {/* Center point */}
                    <div className="absolute inset-[46%] rounded-full bg-white/10" />
                </div>
            </div>
            <div className="flex items-center gap-3 px-2 pt-2 border-t border-white/[0.05]">
                <SkeletonBlock className="h-[9px] w-20 rounded-sm" delay={100} />
                <SkeletonBlock className="h-4 w-12" delay={200} />
                <SkeletonBlock className="h-[9px] w-24 rounded-sm" delay={300} />
            </div>
        </div>
    )
}

/**
 * CurrencyPieSkeleton — donut + legend stubs while exposure data loads.
 */
function CurrencyPieSkeleton() {
    return (
        <div className="h-[300px] flex items-center justify-center gap-10 mt-4">
            <div className="relative w-[160px] h-[160px] flex-shrink-0">
                <SkeletonBlock className="absolute inset-0 rounded-full" delay={0} />
                {/* Donut hole */}
                <div className="absolute inset-[26px] rounded-full bg-surface" />
            </div>
            <div className="flex flex-col gap-3">
                {([0, 150, 300, 450] as const).map((d) => (
                    <div key={d} className="flex items-center gap-2">
                        <SkeletonBlock className="h-3 w-3 rounded-sm flex-shrink-0" delay={d} />
                        <SkeletonBlock className="h-[9px] w-16 rounded-sm" delay={d + 60} />
                    </div>
                ))}
            </div>
        </div>
    )
}

export {
    Skeleton,
    SkeletonBlock,
    UnifiedStatsGridSkeleton,
    CoherenceRadarSkeleton,
    CurrencyPieSkeleton,
}
