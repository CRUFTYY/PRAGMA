import { Info, Activity } from 'lucide-react'

export function OrderVelocityCard({ volume, avgVolume }: { volume?: number, avgVolume?: number }) {
    const vol = volume || 0
    const avg = avgVolume || 0
    
    // If we have no meaningful data, show a neutral state
    const hasData = vol > 0 && avg > 0
    const ratio = hasData ? Math.min((vol / avg) * 100, 100) : 0
    const isHigh = hasData && vol > avg

    return (
        <div className="bg-surface-2 border border-white/5 rounded-xl p-6 flex flex-col shadow-lg relative overflow-hidden group hover:border-white/10 transition-colors">
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-400" />
                    <h3 className="text-sm font-bold text-white tracking-tight">Market Activity</h3>
                </div>
                <Info className="w-4 h-4 text-zinc-500 cursor-pointer hover:text-white transition-colors" />
            </div>

            <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center text-xs font-semibold">
                        <span className="text-zinc-400">Volume Velocity</span>
                        <span className={isHigh ? 'text-emerald-400' : (hasData ? 'text-zinc-500' : 'text-zinc-500')}>
                            {hasData ? `${ratio.toFixed(1)}% of Avg` : 'No Data'}
                        </span>
                    </div>
                    {/* Velocity Bar */}
                    <div className="w-full h-1.5 rounded-full overflow-hidden bg-zinc-900 border border-white/5">
                        <div 
                            className={`h-full transition-[width,left,background-color] duration-1000 ${isHigh ? 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.5)]' : (hasData ? 'bg-zinc-700' : 'bg-transparent')}`} 
                            style={{ width: `${hasData ? ratio : 0}%` }}
                        ></div>
                    </div>
                </div>

                <div className="flex justify-between items-center text-micro font-bold uppercase tracking-wider text-zinc-500">
                    <span>3M AVG BENCHMARK</span>
                    <span className="text-zinc-400">{hasData ? (isHigh ? 'ABOVE AVERAGE' : 'NORMAL') : 'PENDING'}</span>
                </div>
            </div>
        </div>
    )
}
