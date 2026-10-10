'use client'

import { useRouter } from 'next/navigation'
import { SmartSearch, MarketAsset } from '@/components/dashboard/smart-search'
import { AssetLogo } from '@/components/ui/asset-logo'
import { formatCurrency } from '@/lib/finance'

interface Props {
    symbol: string
    meta?: {
        shortName?: string
        longName?: string
        regularMarketPrice?: number
        previousClose?: number
        fiftyTwoWeekLow?: number
        fiftyTwoWeekHigh?: number
    }
    assetType?: string
}

export function AnalyticsHeader({ symbol, meta, assetType }: Props) {
    const router = useRouter()

    const price = meta?.regularMarketPrice || 0
    const prevClose = meta?.previousClose || price
    const change = price - prevClose
    const changePercent = prevClose > 0 ? (change / prevClose) * 100 : 0
    const isPositive = change >= 0

    // 52W Position
    const low52 = meta?.fiftyTwoWeekLow || 0
    const high52 = meta?.fiftyTwoWeekHigh || 0
    const range52 = high52 - low52
    const position52Pct = range52 > 0 ? ((price - low52) / range52) * 100 : 0

    const resolvedType: 'STOCK' | 'CRYPTO' | 'FIAT' | 'BOND' = 
        assetType === 'CRYPTO' ? 'CRYPTO' : 
        assetType === 'BOND' ? 'BOND' : 
        assetType === 'FIAT' ? 'FIAT' : 
        (symbol.includes('-') || symbol.length > 5) ? 'CRYPTO' : 'STOCK'

    return (
        <div className="flex flex-col gap-6 mb-8">
            {/* Breadcrumb + Search Row */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <p className="text-micro text-zinc-500 font-mono uppercase tracking-widest">
                    ANALYTICS / ASSETS / <span className="text-zinc-400">{symbol}</span>
                </p>
                <div className="w-full md:w-72 relative z-50">
                    <SmartSearch 
                        defaultValue={symbol}
                        onSelect={(asset: MarketAsset) => {
                            let cleanSym = asset.symbol;
                            if (asset.exchange === 'Binance' || cleanSym.startsWith('BINANCE:')) {
                                cleanSym = cleanSym.replace('BINANCE:', '').replace('USDT', '-USD');
                            }
                            router.push(`/dashboard/analytics?symbol=${encodeURIComponent(cleanSym)}`)
                        }} 
                    />
                </div>
            </div>

            {/* Digital Header: Logo + Name + Price + 52W */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div className="flex items-center gap-5">
                    <AssetLogo 
                        symbol={symbol} 
                        type={resolvedType}
                        className="w-14 h-14 rounded-2xl shadow-lg" 
                    />
                    <div className="flex flex-col">
                        <div className="flex items-baseline gap-3">
                            <h1 className="text-3xl font-black text-white tracking-tighter leading-none mb-0">
                                {meta?.shortName || meta?.longName || symbol.split('-')[0]}
                            </h1>
                            <span className="text-micro text-zinc-500 font-mono font-bold bg-white/5 px-2 py-0.5 rounded-md">
                                {symbol}
                            </span>
                        </div>
                        <div className="flex items-baseline gap-3 mt-1.5">
                            <span className="text-2xl font-mono font-black text-white tracking-tighter">
                                {formatCurrency(price)}
                            </span>
                            <span className={`text-sm font-mono font-bold ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                                {isPositive ? '+' : ''}{formatCurrency(change)} ({isPositive ? '+' : ''}{changePercent.toFixed(2)}%)
                            </span>
                        </div>
                    </div>
                </div>

                {/* 52W Range Bar */}
                {low52 > 0 && (
                    <div className="flex flex-col gap-1.5 min-w-[200px]">
                        <div className="flex justify-between text-micro font-mono text-zinc-500 uppercase tracking-widest">
                            <span>52W Rango</span>
                            <span className="text-zinc-400 font-bold">{position52Pct.toFixed(0)}%</span>
                        </div>
                        <div className="relative h-1.5 bg-white/5 rounded-full overflow-hidden">
                            <div 
                                className="absolute top-0 left-0 h-full rounded-full bg-gradient-to-r from-red-400 via-amber-400 to-emerald-400 transition-[width,left,background-color]"
                                style={{ width: `${Math.min(100, Math.max(0, position52Pct))}%` }}
                            />
                        </div>
                        <div className="flex justify-between text-micro font-mono text-zinc-500">
                            <span>{formatCurrency(low52)}</span>
                            <span>{formatCurrency(high52)}</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
