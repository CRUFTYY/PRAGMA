import { LucideIcon } from 'lucide-react'
import Link from 'next/link'

interface EmptyStateProps {
    icon: LucideIcon
    title: string
    description: string
    action?: {
        label: string
        href?: string
        onClick?: () => void
    }
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center p-8 md:p-12 text-center bg-black/20 border border-white/5 rounded-3xl min-h-[300px]">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-6">
                <Icon className="w-8 h-8 text-zinc-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
            <p className="text-sm text-zinc-400 max-w-sm mb-8 leading-relaxed">
                {description}
            </p>
            {action && (
                action.href ? (
                    <Link
                        href={action.href}
                        className="inline-flex items-center justify-center px-6 py-2.5 bg-white text-black text-sm font-bold rounded-full hover:bg-zinc-200 hover:-translate-y-0.5 transition-all duration-200"
                    >
                        {action.label}
                    </Link>
                ) : (
                    <button
                        onClick={action.onClick}
                        className="inline-flex items-center justify-center px-6 py-2.5 bg-white text-black text-sm font-bold rounded-full hover:bg-zinc-200 hover:-translate-y-0.5 transition-all duration-200"
                    >
                        {action.label}
                    </button>
                )
            )}
        </div>
    )
}
