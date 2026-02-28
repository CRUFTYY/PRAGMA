import { DashboardLiveView } from '@/components/dashboard/dashboard-live-view'
import { SimulationProvider } from '@/context/simulation-context'
import { SimulatorPanel } from '@/components/dashboard/simulator-panel'

export default function DashmockPage() {
    const serializedPositions = [
        { symbol: 'BTC', type: 'CRYPTO', quantity: 2.5, averageCost: 45000 },
        { symbol: 'ETH', type: 'CRYPTO', quantity: 15.0, averageCost: 2200 },
        { symbol: 'SOL', type: 'CRYPTO', quantity: 150.0, averageCost: 65 },
        { symbol: 'NVDA', type: 'STOCK', quantity: 450, averageCost: 85.00 },
        { symbol: 'SPY', type: 'STOCK', quantity: 120, averageCost: 480.00 },
        { symbol: 'MSFT', type: 'STOCK', quantity: 80, averageCost: 310.00 },
        { symbol: 'AAPL', type: 'STOCK', quantity: 150, averageCost: 165.00 },
        { symbol: 'Liquidez', type: 'FIAT', quantity: 45000, averageCost: 1 }
    ];

    const mockTransactions = [
        { id: '1', asset_symbol: 'BTC', asset_type: 'CRYPTO', transaction_type: 'BUY', quantity: 2.5, price_per_unit: 45000, currency: 'USD', executed_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString() },
        { id: '2', asset_symbol: 'NVDA', asset_type: 'STOCK', transaction_type: 'BUY', quantity: 450, price_per_unit: 85, currency: 'USD', executed_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString() },
        { id: '3', asset_symbol: 'SPY', asset_type: 'STOCK', transaction_type: 'BUY', quantity: 120, price_per_unit: 480, currency: 'USD', executed_at: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString() },
        { id: '4', asset_symbol: 'ETH', asset_type: 'CRYPTO', transaction_type: 'BUY', quantity: 15, price_per_unit: 2200, currency: 'USD', executed_at: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString() },
        { id: '5', asset_symbol: 'SOL', asset_type: 'CRYPTO', transaction_type: 'BUY', quantity: 150, price_per_unit: 65, currency: 'USD', executed_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString() },
        { id: '6', asset_symbol: 'MSFT', asset_type: 'STOCK', transaction_type: 'BUY', quantity: 80, price_per_unit: 310, currency: 'USD', executed_at: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString() },
        { id: '7', asset_symbol: 'AAPL', asset_type: 'STOCK', transaction_type: 'BUY', quantity: 150, price_per_unit: 165, currency: 'USD', executed_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString() },
    ];

    return (
        <SimulationProvider>
            <div className="relative">
                <DashboardLiveView
                    initialPositions={serializedPositions as any}
                    transactions={mockTransactions as any}
                    portfolioName="Portafolio Principal"
                />
                <SimulatorPanel initialPositions={serializedPositions as any} />
            </div>
        </SimulationProvider>
    )
}
