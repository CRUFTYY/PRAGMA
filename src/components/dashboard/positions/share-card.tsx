'use client'

import React, { forwardRef, useEffect, useMemo, useState } from 'react'
import { SerializedAssetPosition, formatCurrency, formatPrice } from '@/lib/finance'
import { cleanSymbol } from '@/lib/utils'

export type CardVariant = 'discreto' | 'roi' | 'ganancia'

const QR_URL = 'https://pragma.investments/pricing?ref=PRAGMAUP10'
const COUPON = 'PRAGMAUP10'
const W = 520
const H = 340
const SANS_STACK = "'Inter', 'Segoe UI', 'Helvetica Neue', -apple-system, BlinkMacSystemFont, sans-serif"

const TYPE_LABELS: Record<string, string> = {
    CRYPTO: 'CRIPTO',
    STOCK: 'ACCIÓN',
    ETF: 'ETF',
    BOND: 'BONO AR',
    FIAT: 'FIAT',
    FUND: 'FONDO',
}

export interface ComputedPositionShareMetrics {
    pnl: number
    pnlPct: number
    isPos: boolean
    entryPrice: number
    exitOrCurrentPrice: number
    leverage: string
    direction: 'LONG' | 'SHORT'
}

export function computePositionShareMetrics(
    position: SerializedAssetPosition,
    isHistorical: boolean,
): ComputedPositionShareMetrics {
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

    const entryPrice = position.averageCost > 0 ? position.averageCost : 0
    const exitOrCurrentPrice = isHistorical
        ? position.exitPrice ??
          (position.averageCost > 0 && position.quantity !== 0
              ? position.averageCost + pnl / Math.abs(position.quantity)
              : 0)
        : position.currentPrice ||
          (position.currentValue && position.quantity
              ? Math.abs(position.currentValue) / Math.abs(position.quantity)
              : 0)

    const leverage = position.leverage && position.leverage > 1 ? `${position.leverage}x` : '1x'
    const direction: 'LONG' | 'SHORT' = position.isShort ? 'SHORT' : 'LONG'

    return {
        pnl,
        pnlPct,
        isPos,
        entryPrice,
        exitOrCurrentPrice,
        leverage,
        direction,
    }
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

function useMetallicTextureDataUrl(): string | null {
    const [src, setSrc] = useState<string | null>(null)
    useEffect(() => {
        let alive = true
        fetchAsDataUrl('/preview-v2/metallic-card-texture.jpg').then((d) => {
            if (alive && d) setSrc(d)
        })
        return () => {
            alive = false
        }
    }, [])
    return src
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
                    width: 88,
                    margin: 0,
                    color: { dark: '#eef2ef', light: '#00000000' },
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

function buildDialArcPath(cx: number, cy: number, r: number, startDeg: number, sweepDeg: number): string {
    const toRad = (deg: number) => ((deg - 90) * Math.PI) / 180
    const endDeg = startDeg + sweepDeg
    const sx = cx + r * Math.cos(toRad(startDeg))
    const sy = cy + r * Math.sin(toRad(startDeg))
    const ex = cx + r * Math.cos(toRad(endDeg))
    const ey = cy + r * Math.sin(toRad(endDeg))
    const largeArc = sweepDeg > 180 ? 1 : 0
    return `M ${sx.toFixed(2)} ${sy.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}`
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
    const metallicTexture = useMetallicTextureDataUrl()
    const assetLogo = useAssetLogoDataUrl(position.symbol, position.type)

    const { pnl, pnlPct, isPos, entryPrice, exitOrCurrentPrice, leverage, direction } = useMemo(
        () => computePositionShareMetrics(position, isHistorical),
        [position, isHistorical],
    )

    const stampDate = useMemo(
        () =>
            new Intl.DateTimeFormat('es-AR', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            })
                .format(new Date())
                .replace(/\./g, '')
                .toUpperCase(),
        [],
    )

    const typeLabel = TYPE_LABELS[position.type] || position.type
    const symbol = cleanSymbol(position.symbol)

    // Paleta calibrada Obsidian Titanium
    const accent = isPos ? '#4ade80' : '#f87171'
    const champagne = '#d6be92'
    const polarityTint = isPos ? 'rgba(74, 222, 128, 0.10)' : 'rgba(248, 113, 113, 0.10)'
    const signedPctText = `${isPos ? '+' : ''}${pnlPct.toFixed(2).replace('.', ',')}%`
    const heroText = variant === 'ganancia' ? `${isPos ? '+' : ''}${formatCurrency(pnl)}` : signedPctText
    const heroFontSize = heroText.length > 10 ? 42 : heroText.length > 8 ? 48 : 56

    const heroEyebrow =
        variant === 'discreto'
            ? 'RETORNO AUDITADO · SIN MONTOS'
            : variant === 'roi'
              ? 'RETORNO PORCENTUAL'
              : isHistorical
                ? 'RESULTADO REALIZADO'
                : 'RESULTADO FLOTANTE'

    // Geometría de arco horológico proporcional al retorno (28° a 220°)
    const arcSweep = Math.min(220, Math.max(28, 28 + Math.min(Math.abs(pnlPct), 150) * 1.28))
    const activeArcPath = buildDialArcPath(110, 110, 74, -125, arcSweep)
    const trackArcPath = buildDialArcPath(110, 110, 74, -125, 250)

    const metrics: Array<{ label: string; value: string; tone?: string }> =
        variant === 'discreto'
            ? [
                  { label: 'Entrada', value: entryPrice > 0 ? formatPrice(entryPrice) : '—' },
                  { label: 'Apalancamiento', value: leverage, tone: champagne },
                  { label: 'Dirección', value: direction, tone: accent },
              ]
            : variant === 'roi'
              ? [
                    { label: 'Apalancamiento', value: leverage, tone: champagne },
                    { label: 'Dirección', value: direction, tone: accent },
                    { label: 'Estado', value: isHistorical ? 'Cerrada' : 'Activa' },
                ]
              : [
                    { label: 'Entrada', value: entryPrice > 0 ? formatPrice(entryPrice) : '—' },
                    {
                        label: isHistorical ? 'Salida' : 'Actual',
                        value: exitOrCurrentPrice > 0 ? formatPrice(exitOrCurrentPrice) : '—',
                    },
                    { label: 'Apalancamiento', value: leverage, tone: champagne },
                ]

    const outerRadius = noBorderRadius ? 0 : 18
    const innerRadius = noBorderRadius ? 4 : 12

    return (
        <div
            ref={ref}
            style={{
                width: W,
                height: H,
                backgroundColor: '#090c0b',
                borderRadius: outerRadius,
                overflow: 'hidden',
                fontFamily: SANS_STACK,
                fontVariantNumeric: 'tabular-nums',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                border: '1px solid rgba(214, 190, 146, 0.28)',
                boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.10)',
                color: '#f8faf8',
                boxSizing: 'border-box',
            }}
        >
            {/* Capa 1: Textura real de titanio cepillado inlined */}
            {metallicTexture && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    src={metallicTexture}
                    alt=""
                    aria-hidden="true"
                    style={{
                        position: 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        objectPosition: 'center',
                        opacity: 0.56,
                        pointerEvents: 'none',
                    }}
                />
            )}

            {/* Capa 2: Viñeta direccional de estudio + reflejo metálico champagne y polaridad */}
            <div
                aria-hidden="true"
                style={{
                    position: 'absolute',
                    inset: 0,
                    background:
                        'linear-gradient(135deg, rgba(8,10,9,0.78) 0%, rgba(10,13,12,0.52) 48%, rgba(6,8,7,0.92) 100%)',
                    pointerEvents: 'none',
                }}
            />
            <div
                aria-hidden="true"
                style={{
                    position: 'absolute',
                    inset: 0,
                    background: `radial-gradient(ellipse 80% 60% at 18% 0%, rgba(214,190,146,0.12), transparent 62%), radial-gradient(circle at 86% 42%, ${polarityTint}, transparent 52%)`,
                    pointerEvents: 'none',
                }}
            />

            {/* Capa 3: Marco interior grabado + esquineros horológicos */}
            <div
                aria-hidden="true"
                style={{
                    position: 'absolute',
                    inset: 8,
                    borderRadius: innerRadius,
                    border: '1px solid rgba(255, 255, 255, 0.06)',
                    pointerEvents: 'none',
                }}
            />
            <CornerTick top={8} left={8} borderTop borderLeft />
            <CornerTick top={8} right={8} borderTop borderRight />
            <CornerTick bottom={8} left={8} borderBottom borderLeft />
            <CornerTick bottom={8} right={8} borderBottom borderRight />

            {/* Capa 4: Dial horológico derecho de precisión */}
            <svg
                aria-hidden="true"
                width={220}
                height={220}
                viewBox="0 0 220 220"
                style={{
                    position: 'absolute',
                    right: -20,
                    top: 44,
                    pointerEvents: 'none',
                }}
            >
                <circle cx={110} cy={110} r={92} fill="none" stroke="rgba(214,190,146,0.11)" strokeWidth={1} />
                <circle cx={110} cy={110} r={54} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={1} />
                {Array.from({ length: 24 }).map((_, i) => {
                    const angle = (i * 15 * Math.PI) / 180
                    const isMajor = i % 6 === 0
                    const r1 = isMajor ? 81 : 84
                    const r2 = 88
                    return (
                        <line
                            key={i}
                            x1={(110 + r1 * Math.cos(angle)).toFixed(2)}
                            y1={(110 + r1 * Math.sin(angle)).toFixed(2)}
                            x2={(110 + r2 * Math.cos(angle)).toFixed(2)}
                            y2={(110 + r2 * Math.sin(angle)).toFixed(2)}
                            stroke={isMajor ? 'rgba(214,190,146,0.34)' : 'rgba(255,255,255,0.12)'}
                            strokeWidth={isMajor ? 1.25 : 0.9}
                        />
                    )
                })}
                <path
                    d={trackArcPath}
                    fill="none"
                    stroke="rgba(255,255,255,0.09)"
                    strokeWidth={3}
                    strokeLinecap="round"
                />
                <path
                    d={activeArcPath}
                    fill="none"
                    stroke={accent}
                    strokeOpacity={0.78}
                    strokeWidth={3}
                    strokeLinecap="round"
                />
                <text
                    x={110}
                    y={104}
                    textAnchor="middle"
                    fill="#d6be92"
                    fontSize={9}
                    fontWeight={600}
                    letterSpacing={2}
                    style={{ fontFamily: SANS_STACK }}
                >
                    {direction}
                </text>
                <text
                    x={110}
                    y={122}
                    textAnchor="middle"
                    fill="#eef2ef"
                    fontSize={16}
                    fontWeight={600}
                    style={{ fontFamily: SANS_STACK, fontVariantNumeric: 'tabular-nums' }}
                >
                    {leverage}
                </text>
            </svg>

            {/* Header editorial */}
            <div
                style={{
                    position: 'relative',
                    zIndex: 2,
                    height: 50,
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '4px 26px 0',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.07)',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                    <div
                        style={{
                            width: 22,
                            height: 22,
                            borderRadius: 6,
                            backgroundColor: 'rgba(8, 10, 9, 0.8)',
                            border: '1px solid rgba(214, 190, 146, 0.34)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                        }}
                    >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={pragmaLogo}
                            alt="PRAGMA"
                            width={13}
                            height={13}
                            style={{ display: 'block', borderRadius: 2 }}
                        />
                    </div>
                    <span
                        style={{
                            fontSize: 11,
                            fontWeight: 600,
                            letterSpacing: '0.24em',
                            color: '#f8faf8',
                        }}
                    >
                        PRAGMA
                    </span>
                    <span
                        aria-hidden="true"
                        style={{
                            width: 1,
                            height: 11,
                            backgroundColor: 'rgba(255, 255, 255, 0.16)',
                        }}
                    />
                    <span
                        style={{
                            fontSize: 9.5,
                            fontWeight: 600,
                            letterSpacing: '0.16em',
                            textTransform: 'uppercase',
                            color: champagne,
                        }}
                    >
                        {isHistorical ? 'POSICIÓN CERRADA' : 'POSICIÓN ACTIVA'}
                    </span>
                </div>

                <span
                    style={{
                        fontSize: 9.5,
                        fontWeight: 500,
                        letterSpacing: '0.14em',
                        color: '#9aa39d',
                    }}
                >
                    {stampDate}
                </span>
            </div>

            {/* Cuerpo principal */}
            <div
                style={{
                    position: 'relative',
                    zIndex: 2,
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: '16px 26px 15px',
                }}
            >
                {/* Identidad del activo */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                    {showLogo && (
                        <div
                            style={{
                                width: 38,
                                height: 38,
                                borderRadius: 10,
                                overflow: 'hidden',
                                backgroundColor: 'rgba(255, 255, 255, 0.06)',
                                border: '1px solid rgba(255, 255, 255, 0.16)',
                                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12)',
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
                                    width={26}
                                    height={26}
                                    style={{ objectFit: 'contain', display: 'block', borderRadius: 6 }}
                                />
                            ) : (
                                <span
                                    style={{
                                        fontSize: 11,
                                        fontWeight: 600,
                                        color: '#eef2ef',
                                        letterSpacing: '0.04em',
                                    }}
                                >
                                    {symbol.slice(0, 3)}
                                </span>
                            )}
                        </div>
                    )}

                    <div style={{ minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span
                                style={{
                                    fontSize: 22,
                                    fontWeight: 600,
                                    letterSpacing: '-0.025em',
                                    color: '#f8faf8',
                                    lineHeight: 1.05,
                                }}
                            >
                                {symbol}
                            </span>
                            <span
                                style={{
                                    fontSize: 9.5,
                                    fontWeight: 600,
                                    letterSpacing: '0.12em',
                                    padding: '3px 7px',
                                    borderRadius: 5,
                                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                                    border: '1px solid rgba(214, 190, 146, 0.28)',
                                    color: champagne,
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
                                fontSize: 9.5,
                                fontWeight: 500,
                                color: '#9aa39d',
                                letterSpacing: '0.14em',
                                textTransform: 'uppercase',
                            }}
                        >
                            {typeLabel}
                        </span>
                    </div>
                </div>

                {/* Cifra protagonista */}
                <div style={{ maxWidth: 345 }}>
                    <div
                        style={{
                            fontSize: 9,
                            fontWeight: 600,
                            letterSpacing: '0.16em',
                            color: '#9aa39d',
                            textTransform: 'uppercase',
                            marginBottom: 4,
                        }}
                    >
                        {heroEyebrow}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
                        <span
                            style={{
                                fontSize: heroFontSize,
                                fontWeight: 600,
                                color: accent,
                                letterSpacing: '-0.045em',
                                lineHeight: 0.96,
                                fontVariantNumeric: 'tabular-nums',
                            }}
                        >
                            {heroText}
                        </span>
                        {variant === 'ganancia' && (
                            <span
                                style={{
                                    fontSize: 13,
                                    fontWeight: 600,
                                    color: accent,
                                    letterSpacing: '-0.01em',
                                    padding: '3px 7px',
                                    borderRadius: 6,
                                    backgroundColor: isPos ? 'rgba(74, 222, 128, 0.12)' : 'rgba(248, 113, 113, 0.12)',
                                    border: `1px solid ${isPos ? 'rgba(74, 222, 128, 0.28)' : 'rgba(248, 113, 113, 0.28)'}`,
                                }}
                            >
                                {signedPctText}
                            </span>
                        )}
                    </div>
                </div>

                {/* Tira inferior estructurada con separadores hairline */}
                <div style={{ display: 'flex', alignItems: 'stretch', maxWidth: 372 }}>
                    {metrics.map((m, idx) => (
                        <React.Fragment key={m.label}>
                            {idx > 0 && (
                                <div
                                    aria-hidden="true"
                                    style={{
                                        width: 1,
                                        backgroundColor: 'rgba(255, 255, 255, 0.10)',
                                        margin: '2px 18px',
                                    }}
                                />
                            )}
                            <MetricCell label={m.label} value={m.value} valueColor={m.tone} />
                        </React.Fragment>
                    ))}
                </div>
            </div>

            {/* Footer anodizado */}
            <div
                style={{
                    position: 'relative',
                    zIndex: 2,
                    height: 64,
                    flexShrink: 0,
                    backgroundColor: 'rgba(5, 7, 6, 0.74)',
                    borderTop: '1px solid rgba(214, 190, 146, 0.18)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 26px 4px',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div
                        style={{
                            width: 28,
                            height: 28,
                            borderRadius: 7,
                            backgroundColor: 'rgba(214, 190, 146, 0.08)',
                            border: '1px solid rgba(214, 190, 146, 0.32)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 11,
                            fontWeight: 600,
                            color: champagne,
                            flexShrink: 0,
                        }}
                    >
                        {(userName || 'I').trim().charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <div
                            style={{
                                fontSize: 12.5,
                                fontWeight: 600,
                                color: '#f8faf8',
                                lineHeight: 1.2,
                                letterSpacing: '-0.01em',
                            }}
                        >
                            {userName || 'Inversor'}
                        </div>
                        <div
                            style={{
                                fontSize: 9.5,
                                color: '#8e9892',
                                marginTop: 2,
                                letterSpacing: '0.04em',
                            }}
                        >
                            pragma.investments · Sin custodia
                        </div>
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                    <div style={{ textAlign: 'right' }}>
                        <div
                            style={{
                                fontSize: 8.5,
                                color: '#8e9892',
                                textTransform: 'uppercase',
                                letterSpacing: '0.14em',
                            }}
                        >
                            Código 10% OFF
                        </div>
                        <div
                            style={{
                                fontSize: 12.5,
                                fontWeight: 600,
                                color: champagne,
                                letterSpacing: '0.1em',
                                marginTop: 2,
                            }}
                        >
                            {COUPON}
                        </div>
                    </div>
                    <div
                        style={{
                            width: 38,
                            height: 38,
                            padding: 3,
                            borderRadius: 7,
                            backgroundColor: 'rgba(255, 255, 255, 0.04)',
                            border: '1px solid rgba(214, 190, 146, 0.22)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        {qr ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={qr} alt="QR PRAGMA" width={32} height={32} style={{ display: 'block' }} />
                        ) : (
                            <div
                                style={{
                                    width: 30,
                                    height: 30,
                                    backgroundColor: 'rgba(255,255,255,0.08)',
                                    borderRadius: 4,
                                }}
                            />
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
})

function CornerTick({
    top,
    right,
    bottom,
    left,
    borderTop,
    borderRight,
    borderBottom,
    borderLeft,
}: {
    top?: number
    right?: number
    bottom?: number
    left?: number
    borderTop?: boolean
    borderRight?: boolean
    borderBottom?: boolean
    borderLeft?: boolean
}) {
    const stroke = '1.25px solid rgba(214, 190, 146, 0.48)'
    return (
        <span
            aria-hidden="true"
            style={{
                position: 'absolute',
                top,
                right,
                bottom,
                left,
                width: 9,
                height: 9,
                borderTop: borderTop ? stroke : undefined,
                borderRight: borderRight ? stroke : undefined,
                borderBottom: borderBottom ? stroke : undefined,
                borderLeft: borderLeft ? stroke : undefined,
                pointerEvents: 'none',
            }}
        />
    )
}

function MetricCell({
    label,
    value,
    valueColor = '#f8faf8',
}: {
    label: string
    value: string
    valueColor?: string
}) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <span
                style={{
                    fontSize: 9,
                    fontWeight: 500,
                    color: '#8e9892',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                }}
            >
                {label}
            </span>
            <span
                style={{
                    fontSize: 13.5,
                    fontWeight: 600,
                    color: valueColor,
                    letterSpacing: '-0.015em',
                    fontVariantNumeric: 'tabular-nums',
                }}
            >
                {value}
            </span>
        </div>
    )
}
