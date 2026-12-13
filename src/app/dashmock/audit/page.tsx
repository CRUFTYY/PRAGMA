import { renderDashMockRoute } from '../_render-dashmock'

export default async function MockAuditPage({ searchParams }: { searchParams?: Promise<{ data?: string }> }) {
    return renderDashMockRoute({ initialRoute: 'gobernanza', searchParams })
}
