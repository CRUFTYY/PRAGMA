import { DiagnosticView } from '@/components/dashboard/diagnostic/diagnostic-components'
import { getMockExpenses, MOCK_COMMERCIAL_PRODUCTS, MOCK_DIAGNOSTIC_WALLETS } from '../_mock-views'

export const metadata = { title: 'Diagnóstico Financiero | PRAGMA.investments' }

export default function MockDiagnosticPage() {
    return (
        <div className="w-full mx-auto max-w-[var(--content-max-width)] fade-in">
            <DiagnosticView
                expenses={getMockExpenses() as any}
                initialProducts={MOCK_COMMERCIAL_PRODUCTS as any}
                initialWallets={MOCK_DIAGNOSTIC_WALLETS as any}
                initialSyncEnabled={false}
            />
        </div>
    )
}
