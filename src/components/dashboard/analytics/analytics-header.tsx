'use client'

import { useRouter } from 'next/navigation'
import { SmartSearch, MarketAsset } from '@/components/dashboard/smart-search'

export function AnalyticsHeader({ symbol }: { symbol: string }) {
    const router = useRouter()

    return (
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8">
            <div>
                <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest mb-1">TERMINAL / ASSETS / {symbol}</p>
                <h1 className="text-4xl font-black text-white tracking-tighter">Asset Analytics</h1>
            </div>
            <div className="flex flex-col gap-4 items-end w-full md:w-auto">
                <div className="w-full md:w-80 relative z-50">
                    <SmartSearch 
                        defaultValue={symbol}
                        onSelect={(asset: MarketAsset) => {
                            // Convert BINANCE:BTCUSDT to BTC-USD if needed, or just use raw symbol
                            let cleanSym = asset.symbol;
                            if (asset.exchange === 'Binance' || cleanSym.startsWith('BINANCE:')) {
                                cleanSym = cleanSym.replace('BINANCE:', '').replace('USDT', '-USD');
                            }
                            router.push(`/dashboard/analytics?symbol=${encodeURIComponent(cleanSym)}`)
                        }} 
                    />
                </div>
            </div>
        </div>
    )
}
