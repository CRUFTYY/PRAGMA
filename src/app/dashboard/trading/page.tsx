import { TradingJournalView } from '@/components/dashboard/trading/trading-journal-view'
import { DashboardSectionTabs } from '@/components/dashboard/dashboard-section-tabs'

export const metadata = { title: 'Trading Journal · PRAGMA' }

export default function TradingJournalPage() {
    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
                        Diario de Trading
                    </h1>
                    <p className="text-sm text-[var(--pv2-muted)] mt-0.5">
                        Seguimiento operativo de entradas, salidas, disciplina y métricas de ejecución.
                    </p>
                </div>
                <DashboardSectionTabs group="gobernanza" />
            </div>
            <TradingJournalView />
        </div>
    )
}
