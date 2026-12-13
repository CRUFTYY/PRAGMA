import { renderDashMockRoute } from '../_render-dashmock'

export default async function MockExposurePage({ searchParams }: { searchParams?: Promise<{ data?: string }> }) {
    return renderDashMockRoute({ initialRoute: 'cartera', searchParams })
}
