import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

import { GlowCard } from '@/components/ui/spotlight-card'

interface StaticWidgetCardProps {
    title: string
    subtitle?: string
    action?: ReactNode
    children: ReactNode
    className?: string
}

export function StaticWidgetCard({ title, subtitle, action, children, className }: StaticWidgetCardProps) {
    return (
        <div
            className={cn(
                "group relative flex flex-col h-full bg-[var(--widget-bg)] border border-[var(--widget-border)] rounded-[var(--widget-radius)] overflow-hidden transition-all duration-[var(--transition-base)] select-none shadow-[var(--widget-shadow)] backdrop-blur-sm hover:border-[var(--widget-border-hover)] hover:shadow-[var(--widget-shadow-hover)]",
                className
            )}
        >
            <GlowCard customSize={true} glowColor="white" className="flex flex-col w-full h-full">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-[var(--widget-border)] bg-[var(--widget-header-bg)]">
                    <div className="flex items-center gap-4">
                        <div className="flex flex-col">
                            <h3 className="text-sm font-bold text-white uppercase tracking-wider">{title}</h3>
                            {subtitle && <span className="text-[9px] text-zinc-400 font-mono mt-0.5">{subtitle}</span>}
                        </div>
                        {action && <div>{action}</div>}
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 p-0 overflow-auto">
                    {children}
                </div>
            </GlowCard>
        </div>
    )
}
