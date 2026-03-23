import { Info } from 'lucide-react'

export function OrderVelocityCard({ isPositive }: { isPositive?: boolean }) {
    return (
        <div className="bg-[#121212] border border-white/5 rounded-xl p-6 flex flex-col shadow-lg relative overflow-hidden group hover:border-white/10 transition-colors">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-sm font-bold text-white tracking-tight">Order Velocity</h3>
                <Info className="w-4 h-4 text-zinc-600 cursor-pointer hover:text-white transition-colors" />
            </div>

            <div className="flex flex-col gap-5">
                {/* Buy Orders */}
                <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center text-xs font-semibold">
                        <span className="text-zinc-400">Buy Orders</span>
                        <span className="text-[#A3E635]">62.4%</span>
                    </div>
                    {/* Integrated Progress Bar (matching screenshot style) */}
                    <div className="w-full h-1.5 flex gap-1 rounded-full overflow-hidden bg-zinc-900 border border-white/5">
                        <div className="h-full bg-[#bef264] shadow-[0_0_10px_rgba(190,242,100,0.5)]" style={{ width: '62.4%' }}></div>
                        <div className="h-full bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.3)]" style={{ width: '37.6%' }}></div>
                    </div>
                </div>

                {/* Sell Orders */}
                <div className="flex justify-between items-center text-xs font-semibold">
                    <span className="text-zinc-500">Sell Orders</span>
                    <span className="text-rose-500 opacity-80">37.6%</span>
                </div>
            </div>
        </div>
    )
}
