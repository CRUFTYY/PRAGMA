import { ExposureDashboard } from '@/components/dashboard/exposure/exposure-dashboard'
import { getValuedMockPositions } from '../_data'

export default function MockExposurePage() {
    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-1">
                <h1 className="text-3xl font-bold tracking-tight text-white">Análisis de Exposición</h1>
                <p className="text-zinc-400 text-sm">
                    Visualiza cómo se distribuye tu capital por divisas y sectores industriales.
                </p>
            </div>
            <ExposureDashboard positions={getValuedMockPositions()} />
        </div>
    )
}
