import { ProDashboardClient } from '@/components/dashboard/pro/pro-dashboard-client'
import { getMockValuedPositions, MOCK_GOALS } from '../_mock-views'

export const metadata = {
    title: 'PRO Hub — PRAGMA.investments',
    robots: { index: false, follow: false },
}

export default function MockProHubPage() {
    const positions = getMockValuedPositions()
    const netWorthUSD = positions.reduce((sum, p) => sum + (p.currentValue ?? 0), 0)

    return <ProDashboardClient goals={MOCK_GOALS} userId="demo" demo={{ positions, netWorthUSD }} />
}
