import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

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
                "group relative flex flex-col h-full bg-stone-900/40 border border-white/5 rounded-2xl overflow-hidden backdrop-blur-sm transition-all select-none",
                className
            )}
        >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/5 bg-white/[0.02]">
                <div className="flex items-center gap-4">
                    <div className="flex flex-col">
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider">{title}</h3>
                        {subtitle && <span className="text-[9px] text-zinc-500 font-mono mt-0.5">{subtitle}</span>}
                    </div>
                    {action && <div>{action}</div>}
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 p-0 overflow-auto">
                {children}
            </div>
        </div>
    )
}
