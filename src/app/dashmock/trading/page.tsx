import { renderDashMockRoute } from '../_render-dashmock'

export default async function MockTradingPage({ searchParams }: { searchParams?: Promise<{ data?: string }> }) {
    return renderDashMockRoute({ initialRoute: 'gobernanza', searchParams })
}
