import { Info, Activity } from 'lucide-react'

export function OrderVelocityCard({ volume, avgVolume }: { volume?: number, avgVolume?: number }) {
    const vol = volume || 0
    const avg = avgVolume || 1 // Avoid division by zero
    const ratio = Math.min((vol / avg) * 100, 100)
    const isHigh = vol > avg

    return (
        <div className="bg-[#121212] border border-white/5 rounded-xl p-6 flex flex-col shadow-lg relative overflow-hidden group hover:border-white/10 transition-colors">
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-[#bef264]" />
                    <h3 className="text-sm font-bold text-white tracking-tight">Market Activity</h3>
                </div>
                <Info className="w-4 h-4 text-zinc-600 cursor-pointer hover:text-white transition-colors" />
            </div>

            <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center text-xs font-semibold">
                        <span className="text-zinc-400">Volume Velocity</span>
                        <span className={isHigh ? 'text-[#bef264]' : 'text-zinc-500'}>
                            {ratio.toFixed(1)}% of Avg
                        </span>
                    </div>
                    {/* Velocity Bar */}
                    <div className="w-full h-1.5 rounded-full overflow-hidden bg-zinc-900 border border-white/5">
                        <div 
                            className={`h-full transition-all duration-1000 ${isHigh ? 'bg-[#bef264] shadow-[0_0_10px_rgba(190,242,100,0.5)]' : 'bg-zinc-700'}`} 
                            style={{ width: `${ratio}%` }}
                        ></div>
                    </div>
                </div>

                <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                    <span>3M AVG BENCHMARK</span>
                    <span className="text-zinc-400">{isHigh ? 'ABOVE AVERAGE' : 'NORMAL'}</span>
                </div>
            </div>
        </div>
    )
}
