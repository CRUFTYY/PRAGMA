import { DashboardLiveView } from '@/components/dashboard/dashboard-live-view'
import { SimulationProvider } from '@/context/simulation-context'
import { SimulatorPanel } from '@/components/dashboard/simulator-panel'
import { MOCK_POSITIONS, getMockTransactions } from './_data'

export default function DashmockPage() {
    const mockTransactions = getMockTransactions()

    return (
        <SimulationProvider>
            <div className="relative">
                <DashboardLiveView
                    initialPositions={MOCK_POSITIONS as any}
                    transactions={mockTransactions as any}
                    portfolioName="Portafolio Principal"
                    isPro
                />
                <SimulatorPanel initialPositions={MOCK_POSITIONS as any} />
            </div>
        </SimulationProvider>
    )
}
