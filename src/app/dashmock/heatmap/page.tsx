import { HeatmapView } from '@/components/dashboard/heatmap-view'
import { getValuedMockPositions } from '../_data'

export default function MockHeatmapPage() {
    const positions = getValuedMockPositions()
    const totalNetWorth = positions.reduce((acc, p) => acc + (p.currentValue ?? 0), 0)

    // Misma forma que arma /dashboard/heatmap, sin la liquidez
    const assets = positions
        .filter(p => p.type !== 'FIAT')
        .map(p => ({
            symbol: p.symbol,
            quantity: p.quantity,
            value: p.currentValue ?? 0,
            weight: totalNetWorth > 0 ? ((p.currentValue ?? 0) / totalNetWorth) * 100 : 0,
            pl: p.unrealizedPL ?? 0,
            plPercent: p.unrealizedPLPercent ?? 0,
            type: p.type,
        }))
        .sort((a, b) => b.value - a.value)

    return <HeatmapView assets={assets} />
}
