'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Building2, ScrollText, PieChart } from 'lucide-react'
import { extractCryptoBase } from '@/lib/exchanges'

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

/**
 * Extrae iniciales seguras por grapheme cluster (`Intl.Segmenter`)
 * para no cortar emojis ZWJ ni pares subrogados Unicode.
 */
function getSafeMonogram(raw: string): string {
    const clean = raw.trim()
    if (!clean) return '—'
    try {
        if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
            const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
            const graphemes = Array.from(segmenter.segment(clean), (s) => s.segment).filter((g) => g.trim().length > 0)
            if (graphemes.length === 0) return '—'
            const isAsciiTicker = /^[A-Za-z0-9.-]+$/.test(clean)
            if (isAsciiTicker) {
                return graphemes.slice(0, 2).join('').toUpperCase()
            }
            return graphemes[0].toUpperCase()
        }
    } catch {
        // Fallback abajo si Intl.Segmenter no está disponible
    }
    return Array.from(clean).slice(0, 2).join('').toUpperCase()
}

export function AssetLogo({ symbol, type, className = 'w-8 h-8' }: AssetLogoProps) {
    const cleanSymbol = (symbol ?? '').trim()
    const lookupKey = `${type}:${cleanSymbol}`
    const [failedPrimaryKey, setFailedPrimaryKey] = useState<string | null>(null)
    const [failedFallbackKey, setFailedFallbackKey] = useState<string | null>(null)

    if (!cleanSymbol) {
        return (
            <div className={`${className} bg-white/5 flex items-center justify-center rounded-lg text-zinc-500`}>
                <Building2 className="w-1/2 h-1/2" />
            </div>
        )
    }

    if (type === 'FIAT') {
        const sign = FIAT_SYMBOLS[cleanSymbol.toUpperCase()] ?? getSafeMonogram(cleanSymbol)
        return (
            <div className={`${className} bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center rounded-lg text-emerald-400 font-black text-micro`}>
                {sign}
            </div>
        )
    }

    if (type === 'BOND') {
        return (
            <div className={`${className} bg-white/5 flex items-center justify-center rounded-lg text-zinc-500`}>
                <ScrollText className="w-1/2 h-1/2" />
            </div>
        )
    }

    if (type === 'FUND') {
        return (
            <div className={`${className} bg-white/5 flex items-center justify-center rounded-lg text-zinc-500`}>
                <PieChart className="w-1/2 h-1/2" />
            </div>
        )
    }

    // Evitar 404 / ERR_BLOCKED_BY_ORB de CDNs externos con tickers no estándar o de prueba masiva (`A0001`..`A1000`, guiones, emojis, 1 letra)
    const isStandardRemoteTicker =
        /^[A-Za-z0-9]{2,8}(\.[A-Za-z]{2,4})?$/.test(cleanSymbol) && !/^A\d{4}$/.test(cleanSymbol)

    const imgError = failedPrimaryKey === lookupKey
    const fallbackError = failedFallbackKey === lookupKey

    if (!isStandardRemoteTicker || (imgError && fallbackError)) {
        return (
            <div
                aria-hidden="true"
                className={`${className} bg-white/[0.06] border border-white/[0.08] flex items-center justify-center rounded-lg text-[10px] font-semibold tracking-tight text-zinc-300 select-none overflow-hidden`}
            >
                {getSafeMonogram(cleanSymbol)}
            </div>
        )
    }

    if (type === 'CRYPTO') {
        const base = extractCryptoBase(cleanSymbol)
        const primarySrc = `https://assets.coincap.io/assets/icons/${base}@2x.png`
        const fallbackSrc = `https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/${base}.png`

        return (
            <div className={`${className} relative rounded-lg overflow-hidden bg-white/5`}>
                <Image
                    src={imgError ? fallbackSrc : primarySrc}
                    alt={base}
                    fill
                    className="object-contain p-0.5"
                    onError={() => (imgError ? setFailedFallbackKey(lookupKey) : setFailedPrimaryKey(lookupKey))}
                    unoptimized
                />
            </div>
        )
    }

    const stockFallback = `https://logo.clearbit.com/${cleanSymbol.toLowerCase().replace('.ba', '')}.com`

    return (
        <div className={`${className} relative rounded-lg overflow-hidden bg-white/5`}>
            <Image
                src={imgError ? stockFallback : `https://assets.parqet.com/logos/symbol/${cleanSymbol}?format=png`}
                alt={cleanSymbol}
                fill
                className="object-cover"
                onError={() => (imgError ? setFailedFallbackKey(lookupKey) : setFailedPrimaryKey(lookupKey))}
                unoptimized
            />
        </div>
    )
}
