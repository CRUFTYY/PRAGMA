import { renderDashMockRoute } from '../_render-dashmock'

export default async function MockDiagnosticPage({ searchParams }: { searchParams?: Promise<{ data?: string }> }) {
    return renderDashMockRoute({ initialRoute: 'diagnostico', searchParams })
}
