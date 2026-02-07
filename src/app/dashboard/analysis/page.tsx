import { ArbitrageCalculator } from '@/components/dashboard/arbitrage-calculator'
import { GapHistoryChart } from '@/components/dashboard/gap-history-chart'
import { InflationVsDollarChart } from '@/components/dashboard/inflation-vs-dollar-chart'

export default function AnalysisPage() {
    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white flex items-center gap-3">
                    Deep Argentina
                    <span className="px-2 py-0.5 rounded text-[10px] bg-sky-500/20 text-sky-400 border border-sky-500/30 font-mono uppercase tracking-widest">PRO</span>
                </h1>
                <p className="text-zinc-500 mt-1 text-sm">Herramientas avanzadas de arbitraje y localización de mercado.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <ArbitrageCalculator />
                <div className="space-y-8">
                    <GapHistoryChart />
                    <InflationVsDollarChart />
                </div>
            </div>
        </div>
    )
}
