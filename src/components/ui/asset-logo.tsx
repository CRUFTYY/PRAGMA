'use client'

import { useState } from 'react'
import Image from 'next/image'
import { extractCryptoBase } from '@/lib/exchanges'

interface AssetLogoProps {
    symbol: string
    type: 'STOCK' | 'CRYPTO' | 'FIAT' | 'BOND' | 'FUND'
    className?: string
}

const FIAT_SYMBOLS: Record<string, string> = {
    USD: '$',
    ARS: '$',
    EUR: '€',
    BRL: 'R$',
    GBP: '£',
    JPY: '¥',
    CHF: 'Fr',
    CLP: '$',
    UYU: '$',
    MXN: '$',
    PEN: 'S/',
    COP: '$',
    CNY: '¥',
    USDT: '₮',
    USDC: '₵',
    DAI: '◈',
}

const CRYPTO_EXCHANGE_PREFIX = /^(BINANCE|BYBIT|COINBASE|KRAKEN|OKX|OKEX|BINGX|BITSTAMP|KUCOIN|BITGET|GATE|MEXC|HUOBI|HTX):/i
const CRYPTO_PAIR_SUFFIX = /(USDT|USDC|FDUSD|BUSD|TUSD|-USD|\/USD|-USDT|\/USDT|\sUSDT|\sUSDC)$/i
const KNOWN_ARG_STOCK_ALIASES: Record<string, string> = {
    YPFD: 'YPF',
    GGAL: 'GGAL',
    BMA: 'BMA',
    BBAR: 'BBAR',
    SUPV: 'SUPV',
    PAM: 'PAM',
    PAMP: 'PAM',
    TGSU2: 'TGS',
    EDN: 'EDN',
    CRES: 'CRESY',
    IRSA: 'IRS',
    LOMA: 'LOMA',
    CEPU: 'CEPU',
    TECO2: 'TEO',
    VIST: 'VIST',
    MELI: 'MELI',
    GLOB: 'GLOB',
    DESP: 'DESP',
    BIOX: 'BIOX',
}

/**
 * Extrae iniciales seguras por grapheme cluster (`Intl.Segmenter`)
 * para no cortar emojis ZWJ ni pares subrogados Unicode.
 */
function getSafeMonogram(raw: string): string {
    const clean = raw.trim().replace(/^[A-Z0-9_-]+:/i, '')
    if (!clean) return '—'
    try {
        if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
            const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
            const graphemes = Array.from(segmenter.segment(clean), (s) => s.segment).filter((g) => g.trim().length > 0)
            if (graphemes.length === 0) return '—'
            if (/^[A-Za-z0-9.-]+$/.test(clean)) {
                return graphemes.slice(0, 3).join('').toUpperCase()
            }
            return graphemes[0].toUpperCase()
        }
    } catch {
        // Fallback below
    }
    return Array.from(clean).slice(0, 3).join('').toUpperCase()
}

function normalizeStockTicker(raw: string): string {
    let s = raw.trim().toUpperCase()
    s = s.replace(/^(NYSE|NASDAQ|AMEX|BCBA|BYMA|ARCA|BATS):/, '')
    s = s.replace(/\.(BA|US|AR|MX|SA)$/i, '')
    return KNOWN_ARG_STOCK_ALIASES[s] ?? s
}

export function AssetLogo({ symbol, type, className = 'w-8 h-8' }: AssetLogoProps) {
    const cleanSymbol = (symbol ?? '').trim()
    const isLikelyCrypto =
        type === 'CRYPTO' ||
        CRYPTO_EXCHANGE_PREFIX.test(cleanSymbol) ||
        CRYPTO_PAIR_SUFFIX.test(cleanSymbol)

    const resolvedType = isLikelyCrypto ? 'CRYPTO' : type
    const lookupKey = `${resolvedType}:${cleanSymbol}`
    const [errorState, setErrorState] = useState<{ key: string; stage: number }>({ key: '', stage: 0 })
    const stage = errorState.key === lookupKey ? errorState.stage : 0

    if (!cleanSymbol) {
        return (
            <div
                aria-hidden="true"
                className={`${className} bg-white/[0.05] border border-white/[0.08] flex items-center justify-center rounded-lg pv2-mono text-[10px] font-semibold text-[var(--pv2-muted)]`}
            >
                —
            </div>
        )
    }

    if (resolvedType === 'FIAT') {
        const upper = cleanSymbol.toUpperCase()
        const sign = FIAT_SYMBOLS[upper] ?? getSafeMonogram(cleanSymbol)
        return (
            <div
                aria-hidden="true"
                className={`${className} bg-white/[0.06] border border-white/[0.12] flex items-center justify-center rounded-lg pv2-mono text-[11px] font-semibold text-[var(--pv2-ink-strong)] select-none`}
            >
                {sign}
            </div>
        )
    }

    if (resolvedType === 'BOND') {
        const bondCode = cleanSymbol.toUpperCase().replace(/\.BA$/, '').slice(0, 4)
        return (
            <div
                aria-hidden="true"
                className={`${className} bg-[var(--pv2-champagne-soft)] border border-[var(--pv2-champagne-border)] flex items-center justify-center rounded-lg pv2-mono text-[9px] font-semibold tracking-tight text-[var(--pv2-champagne)] select-none`}
            >
                {bondCode}
            </div>
        )
    }

    if (resolvedType === 'FUND') {
        return (
            <div
                aria-hidden="true"
                className={`${className} bg-white/[0.05] border border-white/[0.1] flex items-center justify-center rounded-lg pv2-mono text-[10px] font-semibold text-[var(--pv2-ink)] select-none`}
            >
                {getSafeMonogram(cleanSymbol).slice(0, 2)}
            </div>
        )
    }

    if (resolvedType === 'CRYPTO') {
        const base = extractCryptoBase(cleanSymbol)
        const validBase = /^[a-z0-9]{2,12}$/.test(base) && !/^a\d{4}$/.test(base)
        const sources = validBase
            ? [
                  `https://assets.coincap.io/assets/icons/${base}@2x.png`,
                  `https://cdn.jsdelivr.net/gh/spothq/cryptocurrency-icons@master/128/color/${base}.png`,
                  `https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/${base}.png`,
              ]
            : []

        if (!validBase || stage >= sources.length) {
            return (
                <div
                    aria-hidden="true"
                    className={`${className} bg-white/[0.06] border border-white/[0.1] flex items-center justify-center rounded-lg pv2-mono text-[10px] font-semibold tracking-tight text-[var(--pv2-ink-strong)] select-none overflow-hidden`}
                >
                    {(base || getSafeMonogram(cleanSymbol)).slice(0, 3).toUpperCase()}
                </div>
            )
        }

        return (
            <div className={`${className} relative rounded-lg overflow-hidden bg-white/[0.05] border border-white/[0.07] shrink-0`}>
                <Image
                    src={sources[stage]}
                    alt={base.toUpperCase()}
                    fill
                    className="object-contain p-0.5"
                    onError={() => setErrorState({ key: lookupKey, stage: stage + 1 })}
                    unoptimized
                />
            </div>
        )
    }

    const stockTicker = normalizeStockTicker(cleanSymbol)
    const validStock = /^[A-Z0-9.-]{1,10}$/.test(stockTicker) && !/^A\d{4}$/.test(stockTicker)
    const stockSources = validStock
        ? [
              `https://assets.parqet.com/logos/symbol/${encodeURIComponent(stockTicker)}?format=png`,
              `https://financialmodelingprep.com/image-stock/${encodeURIComponent(stockTicker)}.png`,
              `https://storage.googleapis.com/iex/api/logos/${encodeURIComponent(stockTicker)}.png`,
          ]
        : []

    if (!validStock || stage >= stockSources.length) {
        return (
            <div
                aria-hidden="true"
                className={`${className} bg-white/[0.06] border border-white/[0.1] flex items-center justify-center rounded-lg pv2-mono text-[10px] font-semibold tracking-tight text-[var(--pv2-ink-strong)] select-none overflow-hidden`}
            >
                {getSafeMonogram(stockTicker || cleanSymbol).slice(0, 3)}
            </div>
        )
    }

    return (
        <div className={`${className} relative rounded-lg overflow-hidden bg-white/[0.05] border border-white/[0.07] shrink-0`}>
            <Image
                src={stockSources[stage]}
                alt={stockTicker}
                fill
                className="object-cover"
                onError={() => setErrorState({ key: lookupKey, stage: stage + 1 })}
                unoptimized
            />
        </div>
    )
}
