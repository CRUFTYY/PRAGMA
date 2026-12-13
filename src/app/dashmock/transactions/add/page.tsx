import { renderDashMockRoute } from '../../_render-dashmock'

export default async function MockAddTransactionPage({ searchParams }: { searchParams?: Promise<{ data?: string }> }) {
    return renderDashMockRoute({ initialRoute: 'cartera', searchParams })
}
