'use client'

import { memo } from 'react'
import { useDragControls, Reorder, m, Variants } from 'framer-motion'
import { transitions } from '@/lib/motion'
import { WidgetCard } from './widget-card'
import { AllocationChart } from '@/components/dashboard/allocation-chart'
import { CoherenceRadar } from '@/components/dashboard/coherence-radar'

interface ChartsRowWidgetProps {
    id: string
    isDraggable: boolean
    allocationData: any
    radarData: any
}

const itemVariants: Variants = {
    hidden: { y: 12, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: transitions.spring },
}

export const ChartsRowWidget = memo(function ChartsRowWidget({ id, isDraggable, allocationData, radarData }: ChartsRowWidgetProps) {
    const controls = useDragControls()

    const content = (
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
    )

    // Fuera del modo edición: sin drag ni layout (no crea nodos de projection)
    if (!isDraggable) {
        return <m.div variants={itemVariants} className="mb-6">{content}</m.div>
    }

    return (
        <Reorder.Item
            as="div"
            value={id}
            id={id}
            dragListener={false}
            dragControls={controls}
            layout
            transition={transitions.spring}
            variants={itemVariants}
            className="mb-6"
        >
            {content}
        </Reorder.Item>
    )
})
