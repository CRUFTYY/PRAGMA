'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Building2, Bitcoin, ScrollText, PieChart, DollarSign } from 'lucide-react'
import { extractCryptoBase } from '@/lib/exchanges'
import { ASSET_LOGOS_ENABLED } from '@/lib/asset-logos'

interface AssetLogoProps {
    symbol: string
    type: 'STOCK' | 'CRYPTO' | 'FIAT' | 'BOND' | 'FUND'
    className?: string
}

const FIAT_SYMBOLS: Record<string, string> = {
    USD: '$', ARS: '$', EUR: '€', BRL: 'R$', GBP: '£',
    JPY: '¥', CHF: 'Fr', CLP: '$', UYU: '$', MXN: '$',
    PEN: 'S/', COP: '$', CNY: '¥', USDT: '₮', USDC: '₵', DAI: '◈',
}

export function AssetLogo({ symbol, type, className = "w-8 h-8" }: AssetLogoProps) {
    const [imgError, setImgError] = useState(false)
    const [fallbackError, setFallbackError] = useState(false)

    if (!symbol) {
        return (
            <div className={`${className} bg-white/5 flex items-center justify-center rounded-lg text-zinc-400`}>
                <Building2 className="w-1/2 h-1/2" />
            </div>
        )
    }

    if (type === 'FIAT') {
        const sign = FIAT_SYMBOLS[symbol.toUpperCase()] ?? symbol.slice(0, 1)
        return (
            <div className={`${className} bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center rounded-lg text-emerald-400 font-black text-[10px]`}>
                {sign}
            </div>
        )
    }

    if (type === 'BOND') {
        return (
            <div className={`${className} bg-white/5 flex items-center justify-center rounded-lg text-zinc-400`}>
                <ScrollText className="w-1/2 h-1/2" />
            </div>
        )
    }

    if (type === 'FUND') {
        return (
            <div className={`${className} bg-white/5 flex items-center justify-center rounded-lg text-zinc-400`}>
                <PieChart className="w-1/2 h-1/2" />
            </div>
        )
    }

    if (!ASSET_LOGOS_ENABLED) {
        const label = (type === 'CRYPTO' ? extractCryptoBase(symbol) : symbol).toUpperCase().slice(0, 4)
        return (
            <div role="img" aria-label={symbol} className={`${className} bg-white/5 border border-white/10 flex items-center justify-center rounded-lg text-zinc-200 font-black text-[10px] overflow-hidden`}>
                {label}
            </div>
        )
    }

    if (type === 'CRYPTO') {
        // Extract clean base token from any exchange format
        const base = extractCryptoBase(symbol)  // e.g. "paxg", "btc", "gold"

        // Primary: CoinCap icons (covers most crypto tokens)
        const primarySrc = `https://assets.coincap.io/assets/icons/${base}@2x.png`
        // Fallback: CryptoIcons
        const fallbackSrc = `https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/${base}.png`

        if (imgError && fallbackError) {
            return (
                <div className={`${className} bg-white/5 flex items-center justify-center rounded-lg text-zinc-400`}>
                    <Bitcoin className="w-1/2 h-1/2" />
                </div>
            )
        }

        return (
            <div className={`${className} relative rounded-lg overflow-hidden bg-white/5`}>
                <Image
                    src={imgError ? fallbackSrc : primarySrc}
                    alt={base}
                    fill
                    className="object-contain p-0.5"
                    onError={() => imgError ? setFallbackError(true) : setImgError(true)}
                    unoptimized
                />
            </div>
        )
    }

    // STOCK
    if ((imgError && fallbackError)) {
        return (
            <div className={`${className} bg-white/5 flex items-center justify-center rounded-lg text-zinc-400`}>
                <Building2 className="w-1/2 h-1/2" />
            </div>
        )
    }

    const stockFallback = `https://logo.clearbit.com/${symbol.toLowerCase().replace('.ba', '')}.com`

    return (
        <div className={`${className} relative rounded-lg overflow-hidden bg-white/5`}>
            <Image
                src={imgError ? stockFallback : `https://assets.parqet.com/logos/symbol/${symbol}?format=png`}
                alt={symbol}
                fill
                className="object-cover"
                onError={() => imgError ? setFallbackError(true) : setImgError(true)}
                unoptimized
            />
        </div>
    )
}
