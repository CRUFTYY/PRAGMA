'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Building2, Bitcoin, ScrollText, PieChart } from 'lucide-react'

interface AssetLogoProps {
    symbol: string
    type: 'STOCK' | 'CRYPTO' | 'FIAT' | 'BOND' | 'FUND'
    className?: string
}

export function AssetLogo({ symbol, type, className = "w-8 h-8" }: AssetLogoProps) {
    const [error, setError] = useState(false)

    if (error || !symbol || type === 'BOND' || type === 'FUND') {
        const Icon = type === 'CRYPTO' ? Bitcoin : (type === 'BOND' ? ScrollText : (type === 'FUND' ? PieChart : Building2))
        return (
            <div className={`${className} bg-white/5 flex items-center justify-center rounded-lg text-zinc-500`}>
                <Icon className="w-1/2 h-1/2" />
            </div>
        )
    }

    // Determine URL based on type
    let src = ''
    if (type === 'STOCK') {
        // Parqet is great for US stocks
        src = `https://assets.parqet.com/logos/symbol/${symbol}?format=png`
    } else if (type === 'CRYPTO') {
        // CoinCap requires lowercase and stripped symbols (e.g. BTC instead of BINANCE:BTCUSDT)
        // We assume symbol might come in dirty
        const cleanSymbol = symbol.replace('BINANCE:', '').replace('USDT', '').toLowerCase()
        src = `https://assets.coincap.io/assets/icons/${cleanSymbol}@2x.png`
    } else if (type === 'FIAT') {
        // Flag CDN or generic
        // Trying a flag CDN based on currency code (e.g. USD -> US, ARS -> AR)
        // Mapping is hard without a map. Fallback to icon for now or simple circle flags if available.
        // Let's use a generic icon for FIAT for now to avoid broken flags
        return (
            <div className={`${className} bg-white/5 flex items-center justify-center rounded-lg text-green-500 font-bold border border-green-500/20`}>
                $
            </div>
        )
    }

    return (
        <div className={`${className} relative rounded-lg overflow-hidden bg-white/5`}>
            <Image
                src={src}
                alt={symbol}
                fill
                className="object-cover"
                onError={() => setError(true)}
                unoptimized
            />
        </div>
    )
}
