import { AssetSummaryCard } from '@/components/dashboard/analytics/asset-summary-card'
import { OrderVelocityCard } from '@/components/dashboard/analytics/order-velocity-card'
import { MainChartCard } from '@/components/dashboard/analytics/main-chart-card'
import { StatCard } from '@/components/dashboard/analytics/stat-card'

export default function AnalyticsPage() {
    return (
        <div className="flex-1 w-full max-w-7xl mx-auto flex flex-col pt-8 md:pt-12 px-6 pb-24">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8">
                <div>
                    <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest mb-1">TERMINAL / ASSETS / DETAIL</p>
                    <h1 className="text-4xl font-black text-white tracking-tighter">Asset Analytics</h1>
                </div>
                <div className="flex bg-[#121212] border border-white/5 rounded-lg p-1">
                    <button className="px-4 py-1.5 text-xs font-bold text-[#A3E635] bg-white/[0.05] rounded-md shadow-inner">Real-time</button>
                    <button className="px-4 py-1.5 text-xs font-bold text-zinc-500 hover:text-white rounded-md transition-colors">Historical</button>
                </div>
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                
                {/* Left Column */}
                <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-5">
                    <AssetSummaryCard />
                    <OrderVelocityCard />
                </div>

                {/* Right Column */}
                <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-5">
                    <MainChartCard />
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        <StatCard label="24H VOLUME" value="$1.2B" />
                        <StatCard label="MARKET CAP" value="$1.24T" />
                        <StatCard label="DOMINANCE" value="52.1%" />
                    </div>
                </div>

            </div>
        </div>
    )
}
