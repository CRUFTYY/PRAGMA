'use client'

import { motion } from 'framer-motion'

export function MainChartCard() {
    return (
        <div className="bg-[#121212] border border-white/5 rounded-xl p-6 flex flex-col shadow-lg lg:h-[420px] hover:border-white/10 transition-colors group">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-8 z-10">
                <div className="flex flex-col">
                    <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2">Global Liquidity Index</span>
                    <div className="flex items-baseline gap-4">
                        <h2 className="text-3xl lg:text-4xl font-black text-white font-mono tracking-tighter">$64,281.42</h2>
                        <span className="text-sm lg:text-base font-bold font-mono text-[#bef264]">+$1,204.10 (1.82%)</span>
                    </div>
                </div>
                
                {/* Time Selectors */}
                <div className="flex gap-1 md:gap-2">
                    {['1H', '1D', '1W', '1M', 'ALL'].map((time, idx) => (
                        <button key={time} className={`px-2 py-1 text-[10px] font-bold rounded ${idx === 1 ? 'text-[#bef264] bg-white/5' : 'text-zinc-600 hover:text-white transition-colors'}`}>
                            {time}
                        </button>
                    ))}
                </div>
            </div>

            {/* Simulated Chart Area using SVG */}
            <div className="flex-1 relative w-full h-full flex flex-col justify-end mt-4">
                {/* Y-Axis scale pseudo-labels */}
                <div className="absolute left-0 top-0 h-full w-8 flex flex-col justify-between text-[8px] font-mono text-zinc-700 font-bold z-0 pb-6">
                    <span>$65k</span>
                    <span>$64k</span>
                    <span>$63k</span>
                    <span>$62k</span>
                </div>

                <div className="relative w-full h-full ml-10 overflow-hidden flex items-end">
                    {/* Background Grid Lines */}
                    <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                        <div className="w-full h-[1px] bg-white/[0.02]"></div>
                        <div className="w-full h-[1px] bg-white/[0.02]"></div>
                        <div className="w-full h-[1px] bg-white/[0.02]"></div>
                        <div className="w-full h-[1px] bg-white/[0.02]"></div>
                    </div>

                    {/* Gradient under the line */}
                    <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
                        <defs>
                            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#bef264" stopOpacity="0.15" />
                                <stop offset="100%" stopColor="#bef264" stopOpacity="0" />
                            </linearGradient>
                        </defs>
                        <motion.path 
                            d="M 0 60 C 20 50, 30 70, 50 20 C 70 80, 80 80, 100 0 L 100 100 L 0 100 Z"
                            fill="url(#chartGradient)"
                            initial={{ opacity: 0, y: 50 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                        />
                        {/* Neon Line */}
                        <motion.path 
                            d="M 0 60 C 20 50, 30 70, 50 20 C 70 80, 80 80, 100 0"
                            fill="none"
                            stroke="#bef264"
                            strokeWidth="1.5"
                            vectorEffect="non-scaling-stroke"
                            style={{ filter: 'drop-shadow(0px 0px 8px rgba(190,242,100,0.4))' }}
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 1.5, ease: "easeInOut" }}
                        />
                    </svg>

                    {/* X-Axis scale */}
                    <div className="absolute bottom-0 left-0 w-full flex justify-between text-[8px] font-mono text-zinc-700 font-bold -mb-4">
                        <span>08:00</span>
                        <span>12:00</span>
                        <span>16:00</span>
                        <span>20:00</span>
                        <span>00:00</span>
                    </div>
                </div>
            </div>
        </div>
    )
}
