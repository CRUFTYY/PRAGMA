import { renderDashMockRoute } from '../_render-dashmock'

export default async function MockTransactionsPage({ searchParams }: { searchParams?: Promise<{ data?: string }> }) {
    return renderDashMockRoute({ initialRoute: 'cartera', searchParams })
}
