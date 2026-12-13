import { renderDashMockRoute } from '../_render-dashmock'

export default async function MockProPage({ searchParams }: { searchParams?: Promise<{ data?: string }> }) {
    return renderDashMockRoute({ initialRoute: 'riesgo', searchParams })
}
