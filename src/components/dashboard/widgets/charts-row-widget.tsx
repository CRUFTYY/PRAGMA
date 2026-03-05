'use client'

import { memo } from 'react'
import { useDragControls, Reorder, Variants } from 'framer-motion'
import { WidgetCard } from './widget-card'
import { AllocationChart } from '@/components/dashboard/allocation-chart'
import { CoherenceRadar } from '@/components/dashboard/coherence-radar'

interface ChartsRowWidgetProps {
    id: string
    isDraggable: boolean
    allocationData: any
    radarData: any
}

export const ChartsRowWidget = memo(function ChartsRowWidget({ id, isDraggable, allocationData, radarData }: ChartsRowWidgetProps) {
    const controls = useDragControls()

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

    return (
        <Reorder.Item
            value={id}
            id={id}
            dragListener={false}
            dragControls={controls}
            layout={isDraggable ? true : undefined}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            variants={itemVariants}
            className="mb-6" // Add spacing wrapper logic here if needed, or rely on parent space-y
        >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                <WidgetCard
                    id="allocation"
                    title="Distribución de Capital"
                    isDraggable={isDraggable}
                    dragControls={controls} // Pass parent controls
                >
                    <AllocationChart data={allocationData} />
                </WidgetCard>
                <WidgetCard
                    id="radar"
                    title="Radar de Coherencia"
                    subtitle="Valuación de Tesis"
                    isDraggable={isDraggable}
                    dragControls={controls} // Pass parent controls
                >
                    <CoherenceRadar data={radarData} />
                </WidgetCard>
            </div>
        </Reorder.Item>
    )
})
