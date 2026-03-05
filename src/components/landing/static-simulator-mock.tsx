import { StaticWidgetCard } from '@/components/dashboard/widgets/static-widget-card'
import { AlertTriangle, TrendingDown } from 'lucide-react'

export function StaticSimulatorMock() {
    return (
        <StaticWidgetCard
            title="Simulador de Escenarios"
            subtitle="Stress Test: 2020 Crash"
            className="h-full min-h-[320px] border-red-500/20 bg-[var(--widget-bg)] backdrop-blur-md"
            action={<AlertTriangle className="w-4 h-4 text-red-500 animate-pulse" />}
        >
            <div className="p-[var(--card-padding-lg)] space-y-[var(--space-8)]">
                {/* Scenario Selector */}
                <div className="space-y-[var(--space-3)]">
                    <div className="flex justify-between text-sm text-[var(--text-tertiary)]">
                        <span>Escenario</span>
                        <span className="text-red-400 font-bold">COVID-19 Crash</span>
                    </div>
                    {/* Fake Slider Track */}
                    <div className="w-full h-2 bg-[var(--btn-bg-hover)] rounded-full relative overflow-hidden">
                        <div className="absolute left-0 top-0 h-full w-[75%] bg-gradient-to-r from-orange-500 to-red-600"></div>
                    </div>
                    <div className="flex justify-between text-[10px] font-mono text-[var(--text-tertiary)]">
                        <span>BAJO IMPACTO</span>
                        <span>CATASTRÓFICO</span>
                    </div>
                </div>

                {/* Impact Analysis */}
                <div className="grid grid-cols-2 gap-[var(--space-4)]">
                    <div className="bg-red-500/10 border border-red-500/20 p-[var(--space-4)] rounded-[var(--widget-radius)] flex flex-col items-center justify-center text-center">
                        <span className="text-xs text-red-300/70 mb-[var(--space-1)] uppercase tracking-wider">Cripto</span>
                        <span className="text-2xl font-black text-red-500">-50%</span>
                    </div>
                    <div className="bg-orange-500/10 border border-orange-500/20 p-[var(--space-4)] rounded-[var(--widget-radius)] flex flex-col items-center justify-center text-center">
                        <span className="text-xs text-orange-300/70 mb-[var(--space-1)] uppercase tracking-wider">Stocks</span>
                        <span className="text-2xl font-black text-orange-500">-34%</span>
                    </div>
                </div>

                {/* Net Worth Impact */}
                <div className="border-t border-[var(--widget-border)] pt-[var(--space-4)]">
                    <div className="flex justify-between items-end">
                        <div className="flex flex-col">
                            <span className="text-[10px] text-[var(--text-tertiary)] font-mono uppercase">Impacto en Patrimonio</span>
                            <div className="text-[var(--text-primary)] font-mono text-lg mt-[var(--space-1)]">$ 124,500 <span className="text-[var(--text-tertiary)]">→</span></div>
                        </div>
                        <div className="text-right">
                            <div className="text-red-500 font-black text-2xl">$ 72,850</div>
                            <div className="text-xs text-red-400 font-bold flex items-center justify-end gap-[var(--space-1)]">
                                <TrendingDown className="w-3 h-3" />
                                -41.5%
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </StaticWidgetCard>
    )
}
