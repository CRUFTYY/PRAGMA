'use client'

import { ReactNode } from 'react'
import { GripVertical } from 'lucide-react'
import { Reorder, useDragControls, DragControls, m, Variants } from 'framer-motion'
import { transitions } from '@/lib/motion'
import { cn } from '@/lib/utils'

interface WidgetCardProps {
    id: string
    title: string
    subtitle?: string
    action?: ReactNode
    children: ReactNode
    className?: string
    isDraggable?: boolean
    reorder?: boolean // New prop to explicitly mark as part of a Reorder.Group
    dragControls?: DragControls
}

// Variants fuera del componente; spring firme del preset (se asienta en <300 ms).
const itemVariants: Variants = {
    hidden: { y: 12, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: transitions.spring },
}

export function WidgetCard({ 
    id, 
    title, 
    subtitle, 
    action, 
    children, 
    className, 
    isDraggable = false, 
    reorder = false,
    dragControls 
}: WidgetCardProps) {
    const internalControls = useDragControls()
    const controls = dragControls || internalControls

    // If it's not explicitly meant to be a reorder item (direct child of Reorder.Group), 
    // render as a regular m.div to prevent "Reorder.Item must be a child of Reorder.Group"
    // and to avoid invalid HTML nesting (li inside li).
    const shouldRenderAsReorderItem = reorder


    const cardClassName = cn(
        "group relative flex flex-col h-full pv2-dash-panel overflow-hidden transition-[border-color,transform] duration-200 select-none",
        isDraggable && "hover:border-[var(--pv2-line-strong)] hover:-translate-y-0.5",
        !isDraggable && "hover:border-[var(--pv2-line-strong)]",
        className
    )

    const layoutContent = (
        <>
            {/* Header */}
            <div className="flex items-center justify-between gap-3 px-4 py-3.5 border-b border-[var(--pv2-line)] bg-white/[0.02]">
                <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex flex-col min-w-0">
                        <h2 className="text-sm font-semibold text-[var(--pv2-ink-strong)] tracking-[-0.01em] truncate">{title}</h2>
                        {subtitle && <span className="pv2-mono text-micro text-[var(--pv2-faint)] mt-0.5">{subtitle}</span>}
                    </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                    {action && <div>{action}</div>}
                    {isDraggable && (
                        <div
                            className="p-1.5 text-zinc-500 hover:text-white cursor-grab active:cursor-grabbing rounded-md hover:bg-[var(--btn-bg-hover)] transition duration-[var(--transition-fast)] touch-none select-none"
                            onPointerDown={(e) => {
                                e.preventDefault()
                                controls.start(e)
                            }}
                        >
                            <GripVertical className="w-4 h-4" />
                        </div>
                    )}
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 p-0 overflow-auto">
                {children}
            </div>
        </>
    )

    if (shouldRenderAsReorderItem) {
        return (
            <Reorder.Item
                as="div"
                value={id}
                id={id}
                dragListener={false}
                dragControls={controls}
                layout={isDraggable ? true : undefined}
                transition={transitions.spring}
                variants={itemVariants}
                data-widget-card
                className={cardClassName}
            >
                {layoutContent}
            </Reorder.Item>
        )
    }

    return (
        <m.div
            variants={itemVariants}
            data-widget-card
            className={cardClassName}
        >
            {layoutContent}
        </m.div>
    )
}
