import { StaticWidgetCard } from '@/components/dashboard/widgets/static-widget-card'
import { AlertTriangle, TrendingDown } from 'lucide-react'

export function StaticSimulatorMock() {
    return (
        <StaticWidgetCard
            title="Simulador de Escenarios"
            subtitle="Stress Test: 2020 Crash"
            className="h-full min-h-[320px] border-red-500/20 bg-stone-900/60"
            action={<AlertTriangle className="w-4 h-4 text-red-500 animate-pulse" />}
        >
            <div className="p-6 space-y-8">
                {/* Scenario Selector */}
                <div className="space-y-3">
                    <div className="flex justify-between text-sm text-zinc-400">
                        <span>Escenario</span>
                        <span className="text-red-400 font-bold">COVID-19 Crash</span>
                    </div>
                    {/* Fake Slider Track */}
                    <div className="w-full h-2 bg-white/10 rounded-full relative overflow-hidden">
                        <div className="absolute left-0 top-0 h-full w-[75%] bg-gradient-to-r from-orange-500 to-red-600"></div>
                    </div>
                    <div className="flex justify-between text-[10px] font-mono text-zinc-600">
                        <span>BAJO IMPACTO</span>
                        <span>CATASTRÓFICO</span>
                    </div>
                </div>

                {/* Impact Analysis */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex flex-col items-center justify-center text-center">
                        <span className="text-xs text-red-300/70 mb-1 uppercase tracking-wider">Cripto</span>
                        <span className="text-2xl font-black text-red-500">-50%</span>
                    </div>
                    <div className="bg-orange-500/10 border border-orange-500/20 p-4 rounded-xl flex flex-col items-center justify-center text-center">
                        <span className="text-xs text-orange-300/70 mb-1 uppercase tracking-wider">Stocks</span>
                        <span className="text-2xl font-black text-orange-500">-34%</span>
                    </div>
                </div>

                {/* Net Worth Impact */}
                <div className="border-t border-white/5 pt-4">
                    <div className="flex justify-between items-end">
                        <div className="flex flex-col">
                            <span className="text-[10px] text-zinc-500 font-mono uppercase">Impacto en Patrimonio</span>
                            <div className="text-white font-mono text-lg mt-1">$ 124,500 <span className="text-zinc-600">→</span></div>
                        </div>
                        <div className="text-right">
                            <div className="text-red-500 font-black text-2xl">$ 72,850</div>
                            <div className="text-xs text-red-400 font-bold flex items-center justify-end gap-1">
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
