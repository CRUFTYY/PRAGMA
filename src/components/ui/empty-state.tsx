import { LucideIcon } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

type IconVariant = 'neutral' | 'warning' | 'error' | 'info' | 'success'

interface ActionDef {
    label: string
    href?: string
    onClick?: () => void
}

interface EmptyStateProps {
    icon: LucideIcon
    /**
     * Controls the color temperature of the icon container.
     * neutral  → zinc (informational, no data yet)
     * warning  → amber (caution, configuration needed)
     * error    → rose (critical, risk alert)
     * info     → blue (feature context, upgrade prompt)
     * success  → emerald (task complete, positive signal)
     */
    iconVariant?: IconVariant
    title: string
    description: string
    action?: ActionDef
    secondaryAction?: ActionDef
}

const variantStyles: Record<IconVariant, { wrapper: string; icon: string; border: string }> = {
    neutral: {
        wrapper: 'bg-white/5',
        icon:    'text-zinc-500',
        border:  'border-white/[0.06]',
    },
    warning: {
        wrapper: 'bg-amber-500/10',
        icon:    'text-amber-400',
        border:  'border-amber-500/10',
    },
    error: {
        wrapper: 'bg-rose-500/10',
        icon:    'text-rose-400',
        border:  'border-rose-500/10',
    },
    info: {
        wrapper: 'bg-blue-500/10',
        icon:    'text-blue-400',
        border:  'border-blue-500/10',
    },
    success: {
        wrapper: 'bg-emerald-500/10',
        icon:    'text-emerald-400',
        border:  'border-emerald-500/10',
    },
}

function ActionButton({ action, variant = 'primary' }: { action: ActionDef; variant?: 'primary' | 'ghost' }) {
    const primaryCls = 'inline-flex items-center justify-center px-6 py-2.5 bg-white text-black text-sm font-bold rounded-full hover:bg-zinc-200 hover:-translate-y-0.5 transition-all duration-200'
    const ghostCls   = 'inline-flex items-center justify-center px-6 py-2.5 bg-transparent text-zinc-400 text-sm font-bold rounded-full border border-white/15 hover:bg-white/5 hover:text-white hover:-translate-y-0.5 transition-all duration-200'
    const cls = variant === 'primary' ? primaryCls : ghostCls

    if (action.href) {
        return <Link href={action.href} className={cls}>{action.label}</Link>
    }
    return (
        <button onClick={action.onClick} className={cls}>
            {action.label}
        </button>
    )
}

export function EmptyState({
    icon: Icon,
    iconVariant = 'neutral',
    title,
    description,
    action,
    secondaryAction,
}: EmptyStateProps) {
    const { wrapper, icon, border } = variantStyles[iconVariant]

    return (
        <div className={cn(
            'flex flex-col items-center justify-center p-8 md:p-12 text-center',
            'bg-black/20 rounded-3xl min-h-[300px]',
            'border',
            border,
            'animate-in fade-in duration-300',
        )}>
            <div className={cn('w-16 h-16 rounded-full flex items-center justify-center mb-6', wrapper)}>
                <Icon className={cn('w-8 h-8', icon)} />
            </div>

            <h3 className="text-xl font-bold text-white mb-2">{title}</h3>

            <p className="text-sm text-zinc-400 max-w-sm mb-8 leading-relaxed">
                {description}
            </p>

            {(action || secondaryAction) && (
                <div className="flex flex-col sm:flex-row items-center gap-3">
                    {action && <ActionButton action={action} variant="primary" />}
                    {secondaryAction && <ActionButton action={secondaryAction} variant="ghost" />}
                </div>
            )}
        </div>
    )
}
