import { renderDashMockRoute } from '../_render-dashmock'

export default async function MockAnalysisPage({ searchParams }: { searchParams?: Promise<{ data?: string }> }) {
    return renderDashMockRoute({ initialRoute: 'deep-ar', searchParams })
}
