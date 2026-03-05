'use client'

import { ReactNode } from 'react'
import { GripVertical } from 'lucide-react'
import { Reorder, useDragControls, DragControls, motion, Variants } from 'framer-motion'
import { cn } from '@/lib/utils'

interface WidgetCardProps {
    id: string
    title: string
    subtitle?: string
    action?: ReactNode
    children: ReactNode
    className?: string
    isDraggable?: boolean
    dragControls?: DragControls
}

export function WidgetCard({ id, title, subtitle, action, children, className, isDraggable = false, dragControls }: WidgetCardProps) {
    const internalControls = useDragControls()
    const controls = dragControls || internalControls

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

    if (dragControls) {
        // Consumer-controlled dragging (e.g. nested in another Reorder.Item)
        // Renders as a div, not a Reorder.Item, but uses provided controls for the handle.
        return (
            <motion.div
                variants={itemVariants}
                data-widget-card
                className={cn(
                    "group relative flex flex-col h-full bg-[var(--widget-bg)] border border-[var(--widget-border)] rounded-[var(--widget-radius)] overflow-hidden transition-all duration-[var(--transition-base)] select-none shadow-[var(--widget-shadow)] backdrop-blur-sm",
                    isDraggable && "hover:border-[var(--widget-border-hover)] hover:shadow-[var(--widget-shadow-hover)] hover:bg-[var(--widget-bg-hover)] hover:-translate-y-0.5",
                    !isDraggable && "hover:border-[var(--widget-border-hover)] hover:shadow-[var(--widget-shadow-hover)]",
                    className
                )}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-[var(--widget-border)] bg-[var(--widget-header-bg)]">
                    <div className="flex items-center gap-4">
                        <div className="flex flex-col">
                            <div className="flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/50"></div>
                                <h3 className="text-sm font-bold text-white uppercase tracking-wider">{title}</h3>
                            </div>
                            {subtitle && <span className="text-[9px] text-zinc-500 font-mono mt-0.5">{subtitle}</span>}
                        </div>
                        {action && <div>{action}</div>}
                    </div>

                    {
                        isDraggable && (
                            <div
                                className="p-1.5 text-zinc-600 hover:text-white cursor-grab active:cursor-grabbing rounded-md hover:bg-[var(--btn-bg-hover)] transition-all duration-[var(--transition-fast)] touch-none select-none"
                                onPointerDown={(e) => {
                                    e.preventDefault()
                                    controls.start(e)
                                }}
                            >
                                <GripVertical className="w-4 h-4" />
                            </div>
                        )
                    }
                </div>

                {/* Content */}
                <div className="flex-1 p-0 overflow-auto">
                    {children}
                </div>
            </motion.div>
        )
    }

    return (
        <Reorder.Item
            value={id}
            id={id}
            dragListener={false}
            dragControls={controls}
            layout={isDraggable ? true : undefined}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            variants={itemVariants} // Reorder.Item is a motion component
            data-widget-card
            className={cn(
                "group relative flex flex-col h-full bg-[var(--widget-bg)] border border-[var(--widget-border)] rounded-[var(--widget-radius)] overflow-hidden transition-all duration-[var(--transition-base)] select-none shadow-[var(--widget-shadow)] backdrop-blur-sm",
                isDraggable && "hover:border-[var(--widget-border-hover)] hover:shadow-[var(--widget-shadow-hover)] hover:bg-[var(--widget-bg-hover)] hover:-translate-y-0.5",
                !isDraggable && "hover:border-[var(--widget-border-hover)] hover:shadow-[var(--widget-shadow-hover)]",
                className
            )}
        >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-[var(--widget-border)] bg-[var(--widget-header-bg)]">
                <div className="flex items-center gap-4">
                    <div className="flex flex-col">
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider">{title}</h3>
                        {subtitle && <span className="text-[9px] text-zinc-500 font-mono mt-0.5">{subtitle}</span>}
                    </div>
                    {action && <div>{action}</div>}
                </div>

                {
                    isDraggable && (
                        <div
                            className="p-1.5 text-zinc-600 hover:text-white cursor-grab active:cursor-grabbing rounded-md hover:bg-[var(--btn-bg-hover)] transition-all duration-[var(--transition-fast)] touch-none select-none"
                            onPointerDown={(e) => {
                                e.preventDefault()
                                controls.start(e)
                            }}
                        >
                            <GripVertical className="w-4 h-4" />
                        </div>
                    )
                }
            </div>

            {/* Content */}
            <div className="flex-1 p-0 overflow-auto">
                {children}
            </div>
        </Reorder.Item>
    )
}
