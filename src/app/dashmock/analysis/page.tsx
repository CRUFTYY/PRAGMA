import { ArbitrageCalculator } from '@/components/dashboard/arbitrage-calculator'
import { GapHistoryChart } from '@/components/dashboard/gap-history-chart'
import { InflationVsDollarChart } from '@/components/dashboard/inflation-vs-dollar-chart'
import { DividendCard } from '@/components/dashboard/dividend-card'
import { MOCK_DIVIDEND_ASSETS } from '../_mock-views'

export default function MockAnalysisPage() {
    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white flex items-center gap-3">
                    Deep Argentina
                    <span className="px-2 py-0.5 rounded text-micro bg-sky-500/20 text-sky-400 border border-sky-500/30 font-mono uppercase tracking-widest">PRO</span>
                </h1>
                <p className="text-zinc-500 mt-1 text-sm">Herramientas avanzadas de arbitraje y localización de mercado.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-5 gap-8">
                <div className="lg:col-span-2 xl:col-span-3 space-y-8">
                    <div id="tour-deep-gap"><GapHistoryChart /></div>
                    <div id="tour-deep-inflation"><InflationVsDollarChart /></div>
                </div>
                <div className="xl:col-span-2 space-y-8">
                    <div id="tour-deep-arbitrage"><ArbitrageCalculator /></div>
                    <div id="tour-deep-dividends"><DividendCard assets={MOCK_DIVIDEND_ASSETS} /></div>
                </div>
            </div>
        </div>
    )
}
