'use client'

import React, { forwardRef, useEffect, useState } from 'react'
import { SerializedAssetPosition, formatCurrency, formatPrice } from '@/lib/finance'
import { cleanSymbol } from '@/lib/utils'

export type CardVariant = 'roi' | 'ganancia'
const QR_URL = 'https://pragma.investments/pricing?ref=PRAGMAUP10'
const COUPON = 'PRAGMAUP10'
const W = 520
const H = 340

function usePragmaLogoDataUrl(): string {
    const [src, setSrc] = useState('/logo.svg')
    useEffect(() => {
        fetch('/logo.svg')
            .then((r) => r.text())
            .then((svg) => setSrc('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)))
            .catch(() => {})
    }, [])
    return src
}

async function fetchAsDataUrl(url: string): Promise<string | null> {
    try {
        const res = await fetch(url)
        if (!res.ok) return null
        const blob = await res.blob()
        return new Promise<string>((resolve) => {
            const reader = new FileReader()
            reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '')
            reader.onerror = () => resolve('')
            reader.readAsDataURL(blob)
        })
    } catch {
        return null
    }
}

function useAssetLogoDataUrl(symbol: string, type: string): string | null {
    const [src, setSrc] = useState<string | null>(null)
    useEffect(() => {
        let alive = true
        fetchAsDataUrl(`/api/asset-logo?symbol=${encodeURIComponent(symbol)}&type=${encodeURIComponent(type)}`).then(
            (d) => {
                if (alive && d) setSrc(d)
            },
        )
        return () => {
            alive = false
        }
    }, [symbol, type])
    return src
}

function useQR(url: string): string | null {
    const [src, setSrc] = useState<string | null>(null)
    useEffect(() => {
        let alive = true
        import('qrcode')
            .then((QR) =>
                QR.toDataURL(url, {
                    width: 84,
                    margin: 0,
                    color: { dark: '#e4e8e5', light: '#00000000' },
                    errorCorrectionLevel: 'M',
                }),
            )
            .then((d) => {
                if (alive) setSrc(d)
            })
            .catch(() => {})
        return () => {
            alive = false
        }
    }, [url])
    return src
}

export interface ShareCardProps {
    position: SerializedAssetPosition
    isHistorical: boolean
    variant: CardVariant
    userName: string
    showLogo?: boolean
    noBorderRadius?: boolean
}

export const ShareCard = forwardRef<HTMLDivElement, ShareCardProps>(function ShareCard(
    { position, isHistorical, variant, userName, showLogo = true, noBorderRadius = false },
    ref,
) {
    const qr = useQR(QR_URL)
    const pragmaLogo = usePragmaLogoDataUrl()
    const assetLogo = useAssetLogoDataUrl(position.symbol, position.type)

    const pnl = isHistorical ? position.realizedPL || 0 : position.unrealizedPL || 0
    const isPos = pnl >= 0

    const pnlPct = isHistorical
        ? (() => {
              const base =
                  position.realizedCost && position.realizedCost > 0
                      ? position.realizedCost
                      : Math.abs(position.totalCost)
              if (!base) return 0
              const lev = position.leverage && position.leverage > 1 ? position.leverage : 1
              return (pnl / (lev > 1 ? base / lev : base)) * 100
          })()
        : position.unrealizedPLPercent || 0

    const entryPrice = position.averageCost
    const currentPrice = isHistorical
        ? position.averageCost + pnl / (Math.abs(position.quantity) || 1)
        : position.currentPrice ||
          (position.currentValue && position.quantity
              ? Math.abs(position.currentValue) / Math.abs(position.quantity)
              : 0)

    const direction = position.isShort ? 'SHORT' : 'LONG'
    const typeLabels: Record<string, string> = {
        CRYPTO: 'CRIPTO',
        STOCK: 'ACCIÓN',
        ETF: 'ETF',
        BOND: 'BONO AR',
        FIAT: 'FIAT',
        FUND: 'FONDO',
    }
    const typeLabel = typeLabels[position.type] || position.type
    const symbol = cleanSymbol(position.symbol)
    const leverage = position.leverage && position.leverage > 1 ? `${position.leverage}x` : '1x'

    // Calibrated Obsidian Editorial polarity palette (no neon glare)
    const accent = isPos ? '#4ade80' : '#f87171'
    const accentSoft = isPos ? 'rgba(34, 197, 94, 0.14)' : 'rgba(248, 113, 113, 0.14)'
    const accentBorder = isPos ? 'rgba(74, 222, 128, 0.32)' : 'rgba(248, 113, 113, 0.32)'
    const heroText =
        variant === 'roi'
            ? `${isPos ? '+' : ''}${pnlPct.toFixed(2).replace('.', ',')}%`
            : `${isPos ? '+' : ''}${formatCurrency(pnl)}`

    return (
        <div
            ref={ref}
            style={{
                width: W,
                height: H,
                background: 'linear-gradient(155deg, #101312 0%, #090c0b 55%, #070908 100%)',
                borderRadius: noBorderRadius ? 0 : 20,
                overflow: 'hidden',
                fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                border: '1px solid rgba(255,255,255,0.12)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.1)',
                color: '#f8faf8',
            }}
        >
            {/* Subtle top hairline polarity accent (1.5px editorial rule) */}
            <div style={{ height: 2, width: '100%', background: accent, opacity: 0.85, flexShrink: 0 }} />

            {/* Header */}
            <div
                style={{
                    height: 54,
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 26px',
                    borderBottom: '1px solid rgba(255,255,255,0.07)',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={pragmaLogo} alt="PRAGMA" width={18} height={18} style={{ display: 'block', borderRadius: 4 }} />
                    <span
                        style={{
                            fontSize: 12,
                            fontWeight: 600,
                            letterSpacing: '0.14em',
                            color: '#f8faf8',
                            fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
                        }}
                    >
                        PRAGMA<span style={{ color: '#9aa39d' }}>.INVESTMENTS</span>
                    </span>
                </div>

                <span
                    style={{
                        fontSize: 10,
                        fontWeight: 600,
                        letterSpacing: '0.12em',
                        textTransform: 'uppercase',
                        color: '#d6be92',
                        fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
                    }}
                >
                    {isHistorical ? 'POSICIÓN CERRADA' : 'POSICIÓN ACTIVA'}
                </span>
            </div>

            {/* Body */}
            <div
                style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: '20px 26px 18px',
                }}
            >
                {/* Asset identity row */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                        {showLogo && (
                            <div
                                style={{
                                    width: 34,
                                    height: 34,
                                    borderRadius: 10,
                                    overflow: 'hidden',
                                    background: 'rgba(255,255,255,0.06)',
                                    border: '1px solid rgba(255,255,255,0.12)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                }}
                            >
                                {assetLogo ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                        src={assetLogo}
                                        alt={symbol}
                                        width={24}
                                        height={24}
                                        style={{ objectFit: 'contain', display: 'block' }}
                                    />
                                ) : (
                                    <span
                                        style={{
                                            fontSize: 11,
                                            fontWeight: 600,
                                            color: '#e4e8e5',
                                            fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
                                        }}
                                    >
                                        {symbol.slice(0, 3)}
                                    </span>
                                )}
                            </div>
                        )}
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span
                                    style={{
                                        fontSize: 20,
                                        fontWeight: 600,
                                        letterSpacing: '-0.02em',
                                        color: '#f8faf8',
                                        fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
                                        lineHeight: 1,
                                    }}
                                >
                                    {symbol}
                                </span>
                                <span
                                    style={{
                                        fontSize: 10,
                                        fontWeight: 600,
                                        padding: '3px 7px',
                                        borderRadius: 6,
                                        background: accentSoft,
                                        border: `1px solid ${accentBorder}`,
                                        color: accent,
                                        fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
                                        lineHeight: 1,
                                    }}
                                >
                                    {direction} · {leverage}
                                </span>
                            </div>
                            <span
                                style={{
                                    display: 'block',
                                    marginTop: 4,
                                    fontSize: 10,
                                    color: '#9aa39d',
                                    letterSpacing: '0.08em',
                                    fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
                                }}
                            >
                                {typeLabel}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Primary Hero Metric */}
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                    <span
                        style={{
                            fontSize: 54,
                            fontWeight: 600,
                            color: accent,
                            letterSpacing: '-0.03em',
                            lineHeight: 1,
                            fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
                        }}
                    >
                        {heroText}
                    </span>
                    {variant === 'ganancia' && (
                        <span
                            style={{
                                fontSize: 15,
                                fontWeight: 600,
                                color: accent,
                                opacity: 0.85,
                                fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
                            }}
                        >
                            {isPos ? '+' : ''}
                            {pnlPct.toFixed(2).replace('.', ',')}%
                        </span>
                    )}
                </div>

                {/* Structured 3-column metrics strip */}
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 32 }}>
                    <MetricCell label="Entrada" value={formatPrice(entryPrice)} />
                    <MetricCell label={isHistorical ? 'Salida' : 'Precio actual'} value={formatPrice(currentPrice || 0)} />
                    <MetricCell label="Apalancamiento" value={leverage} />
                </div>
            </div>

            {/* Footer */}
            <div
                style={{
                    height: 68,
                    flexShrink: 0,
                    background: 'rgba(255,255,255,0.025)',
                    borderTop: '1px solid rgba(255,255,255,0.07)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 26px',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div
                        style={{
                            width: 32,
                            height: 32,
                            borderRadius: '50%',
                            background: 'rgba(255,255,255,0.08)',
                            border: '1px solid rgba(255,255,255,0.14)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 12,
                            fontWeight: 600,
                            color: '#f8faf8',
                        }}
                    >
                        {(userName || 'U').charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: '#f8faf8', lineHeight: 1.2 }}>
                            {userName || 'Inversor'}
                        </div>
                        <div style={{ fontSize: 10, color: '#9aa39d', marginTop: 2 }}>
                            Gobernanza de capital auditada
                        </div>
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ textAlign: 'right' }}>
                        <div
                            style={{
                                fontSize: 9,
                                color: '#9aa39d',
                                textTransform: 'uppercase',
                                letterSpacing: '0.1em',
                                fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
                            }}
                        >
                            Código 10% OFF
                        </div>
                        <div
                            style={{
                                fontSize: 13,
                                fontWeight: 600,
                                color: '#d6be92',
                                letterSpacing: '0.06em',
                                fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
                                marginTop: 2,
                            }}
                        >
                            {COUPON}
                        </div>
                    </div>
                    <div
                        style={{
                            width: 40,
                            height: 40,
                            padding: 3,
                            borderRadius: 8,
                            background: 'rgba(255,255,255,0.04)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        {qr ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={qr} alt="QR PRAGMA" width={34} height={34} style={{ display: 'block' }} />
                        ) : (
                            <div style={{ width: 32, height: 32, background: 'rgba(255,255,255,0.08)', borderRadius: 4 }} />
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
})

function MetricCell({ label, value }: { label: string; value: string }) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <span
                style={{
                    fontSize: 10,
                    color: '#9aa39d',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
                }}
            >
                {label}
            </span>
            <span
                style={{
                    fontSize: 14,
                    fontWeight: 600,
                    color: '#f8faf8',
                    fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
                }}
            >
                {value}
            </span>
        </div>
    )
}
