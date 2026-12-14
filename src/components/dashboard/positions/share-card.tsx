'use client'

import React, { forwardRef, useEffect, useMemo, useState } from 'react'
import { SerializedAssetPosition, formatCurrency, formatPrice } from '@/lib/finance'
import { cleanSymbol } from '@/lib/utils'

export type CardVariant = 'discreto' | 'roi' | 'ganancia'
export type CardTheme = 'cordillera' | 'cristal' | 'relieve'

export const SHARE_CARD_THEMES: ReadonlyArray<{
    id: CardTheme
    label: string
    subtitle: string
    previewSrc: string
}> = [
    {
        id: 'cordillera',
        label: 'Cordillera',
        subtitle: 'Eclipse andino anamórfico',
        previewSrc: '/share-cards/cordillera-pos.jpg',
    },
    {
        id: 'cristal',
        label: 'Cristal',
        subtitle: 'Vidrio acanalado y luz líquida',
        previewSrc: '/share-cards/cristal-pos.jpg',
    },
    {
        id: 'relieve',
        label: 'Relieve',
        subtitle: 'Obsidiana esculpida y vetas',
        previewSrc: '/share-cards/relieve-pos.jpg',
    },
]

const QR_URL = 'https://pragma.investments/pricing?ref=PRAGMAUP10'
const COUPON = 'PRAGMAUP10'
const W = 520
const H = 340

const SANS_STACK = "var(--font-pv2-sans), 'Inter', -apple-system, BlinkMacSystemFont, sans-serif"
const SERIF_STACK = "var(--font-pv2-editorial), 'Lora', Georgia, serif"

const TYPE_LABELS: Record<string, string> = {
    CRYPTO: 'CRIPTO',
    STOCK: 'ACCIÓN',
    ETF: 'ETF',
    BOND: 'BONO AR',
    FIAT: 'FIAT',
    FUND: 'FONDO',
}

const dataUrlCache = new Map<string, string>()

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
    const cached = dataUrlCache.get(url)
    if (cached) return cached
    try {
        const res = await fetch(url)
        if (!res.ok) return null
        const blob = await res.blob()
        const result = await new Promise<string>((resolve) => {
            const reader = new FileReader()
            reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '')
            reader.onerror = () => resolve('')
            reader.readAsDataURL(blob)
        })
        if (result) dataUrlCache.set(url, result)
        return result || null
    } catch {
        return null
    }
}

function useCachedDataUrl(url: string): string | null {
    const [fetched, setFetched] = useState<{ url: string; data: string } | null>(null)
    const cached = dataUrlCache.get(url)

    useEffect(() => {
        if (dataUrlCache.has(url)) return
        let alive = true
        fetchAsDataUrl(url).then((d) => {
            if (alive && d) setFetched({ url, data: d })
        })
        return () => {
            alive = false
        }
    }, [url])

    if (cached) return cached
    return fetched && fetched.url === url ? fetched.data : null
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
                    color: { dark: '#edf2ee', light: '#00000000' },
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
    theme?: CardTheme
    userName: string
    showLogo?: boolean
    noBorderRadius?: boolean
}

export const ShareCard = forwardRef<HTMLDivElement, ShareCardProps>(function ShareCard(
    { position, isHistorical, variant, theme = 'cordillera', userName, showLogo = true, noBorderRadius = false },
    ref,
) {
    const { pnl, pnlPct, isPos, entryPrice, exitOrCurrentPrice, leverage, direction } = useMemo(
        () => computePositionShareMetrics(position, isHistorical),
        [position, isHistorical],
    )

    const backdropUrl = `/share-cards/${theme}-${isPos ? 'pos' : 'neg'}.jpg`
    const backdropDataUrl = useCachedDataUrl(backdropUrl) ?? backdropUrl
    const pragmaLogo = useCachedDataUrl('/logo.svg') ?? '/logo.svg'
    const assetLogo = useCachedDataUrl(
        `/api/asset-logo?symbol=${encodeURIComponent(position.symbol)}&type=${encodeURIComponent(position.type)}`,
    )
    const qr = useQR(QR_URL)

    const typeLabel = TYPE_LABELS[position.type] || position.type
    const symbol = cleanSymbol(position.symbol)

    const accent = isPos ? '#4ade80' : '#f87171'
    const metalAccent = isPos ? '#d6be92' : '#d8a39b'
    const heroInk = isPos ? '#f2f7f4' : '#fde8e8'

    const absPctStr = Math.abs(pnlPct).toFixed(2).replace('.', ',')
    const pctFull = `${isPos ? '+' : '-'}${absPctStr}%`
    const absUsdStr = formatCurrency(Math.abs(pnl))
    const heroFullText = variant === 'ganancia' ? `${isPos ? '+' : '-'}${absUsdStr}` : pctFull
    const heroFontSize = heroFullText.length > 10 ? 40 : heroFullText.length > 8 ? 48 : 54

    const heroEyebrow =
        variant === 'discreto'
            ? 'RETORNO AUDITADO · MODO DISCRETO'
            : variant === 'roi'
              ? 'RETORNO PORCENTUAL'
              : isHistorical
                ? 'RESULTADO REALIZADO'
                : 'RESULTADO FLOTANTE'

    const metrics: Array<{ label: string; value: string; tone?: string }> =
        variant === 'discreto'
            ? [
                  { label: 'Entrada', value: entryPrice > 0 ? formatPrice(entryPrice) : '—' },
                  { label: 'Apalancamiento', value: leverage, tone: metalAccent },
                  { label: 'Dirección', value: direction, tone: accent },
              ]
            : variant === 'roi'
              ? [
                    { label: 'Apalancamiento', value: leverage, tone: metalAccent },
                    { label: 'Dirección', value: direction, tone: accent },
                    { label: 'Estado', value: isHistorical ? 'Cerrada' : 'Activa' },
                ]
              : [
                    { label: 'Entrada', value: entryPrice > 0 ? formatPrice(entryPrice) : '—' },
                    {
                        label: isHistorical ? 'Salida' : 'Actual',
                        value: exitOrCurrentPrice > 0 ? formatPrice(exitOrCurrentPrice) : '—',
                    },
                    { label: 'Apalancamiento', value: leverage, tone: metalAccent },
                ]

    const outerRadius = noBorderRadius ? 0 : 18
    const outerBorder =
        theme === 'cordillera'
            ? isPos
                ? '1px solid rgba(214, 190, 146, 0.44)'
                : '1px solid rgba(216, 130, 130, 0.38)'
            : theme === 'cristal'
              ? '1px solid rgba(255, 255, 255, 0.22)'
              : '1px solid rgba(255, 255, 255, 0.14)'

    const headerBorder =
        theme === 'relieve' ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid rgba(255, 255, 255, 0.09)'

    const leftContrastScrim =
        theme === 'cristal'
            ? 'linear-gradient(90deg, rgba(6, 9, 8, 0.56) 0%, rgba(6, 9, 8, 0.26) 48%, rgba(6, 9, 8, 0.04) 76%, transparent 100%)'
            : theme === 'cordillera'
              ? 'linear-gradient(125deg, rgba(5, 8, 7, 0.42) 0%, rgba(5, 8, 7, 0.16) 45%, transparent 72%)'
              : 'linear-gradient(90deg, rgba(8, 10, 10, 0.22) 0%, transparent 55%)'

    return (
        <div
            ref={ref}
            style={{
                width: W,
                height: H,
                backgroundColor: '#080a09',
                borderRadius: outerRadius,
                overflow: 'hidden',
                fontFamily: SANS_STACK,
                fontVariantNumeric: 'tabular-nums',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                border: outerBorder,
                boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.12)',
                color: '#f8faf8',
                boxSizing: 'border-box',
            }}
        >
            {/* Lámina artística de estudio full-bleed */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
                src={backdropDataUrl}
                alt=""
                aria-hidden="true"
                style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center',
                    pointerEvents: 'none',
                }}
            />

            {/* Velo direccional sutil solo en el área de lectura izquierda */}
            <div
                aria-hidden="true"
                style={{
                    position: 'absolute',
                    inset: 0,
                    background: leftContrastScrim,
                    pointerEvents: 'none',
                }}
            />

            {/* Destello especular superior-izquierdo solo en Cristal */}
            {theme === 'cristal' && (
                <div
                    aria-hidden="true"
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: 240,
                        height: 80,
                        background:
                            'radial-gradient(ellipse at 14% 0%, rgba(255, 248, 232, 0.22), transparent 68%)',
                        pointerEvents: 'none',
                    }}
                />
            )}

            {/* Header superior */}
            <div
                style={{
                    position: 'relative',
                    zIndex: 2,
                    height: 48,
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 22px',
                    borderBottom: headerBorder,
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                    <div
                        style={{
                            width: 20,
                            height: 20,
                            borderRadius: 5,
                            backgroundColor: 'rgba(6, 8, 7, 0.88)',
                            border: '1px solid rgba(255, 255, 255, 0.16)',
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
                    <span style={{ display: 'inline-flex', alignItems: 'baseline', lineHeight: 1 }}>
                        <span
                            style={{
                                fontSize: 11,
                                fontWeight: 600,
                                letterSpacing: '0.26em',
                                color: '#f8faf8',
                            }}
                        >
                            PRAGMA
                        </span>
                        <span
                            style={{
                                fontSize: 10,
                                fontWeight: 400,
                                letterSpacing: '0.2em',
                                color: metalAccent,
                                opacity: 0.9,
                            }}
                        >
                            .INVESTMENTS
                        </span>
                    </span>
                </div>

                <span
                    style={{
                        fontSize: 9,
                        fontWeight: 500,
                        letterSpacing: '0.2em',
                        textTransform: 'uppercase',
                        color: metalAccent,
                    }}
                >
                    {isHistorical ? 'POSICIÓN CERRADA' : 'POSICIÓN ACTIVA'}
                </span>
            </div>

            {/* Bloque principal: Activo + Cifra protagonista */}
            <div
                style={{
                    position: 'relative',
                    zIndex: 2,
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    padding: theme === 'cordillera' ? '12px 24px 6px' : '16px 24px 10px',
                    gap: 10,
                }}
            >
                {/* Identidad del activo */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, maxWidth: 340 }}>
                    {showLogo && (
                        <div
                            style={{
                                width: 32,
                                height: 32,
                                borderRadius: 8,
                                overflow: 'hidden',
                                backgroundColor: 'rgba(255, 255, 255, 0.07)',
                                border: '1px solid rgba(255, 255, 255, 0.16)',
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
                                    width={22}
                                    height={22}
                                    style={{ objectFit: 'contain', display: 'block', borderRadius: 5 }}
                                />
                            ) : (
                                <span
                                    style={{
                                        fontSize: 10,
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

                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 9, minWidth: 0, flexWrap: 'wrap' }}>
                        <span
                            style={{
                                fontSize: 21,
                                fontWeight: 600,
                                letterSpacing: '-0.025em',
                                color: '#f8faf8',
                                lineHeight: 1,
                            }}
                        >
                            {symbol}
                        </span>
                        <span
                            style={{
                                fontSize: 9.5,
                                fontWeight: 500,
                                letterSpacing: '0.14em',
                                color: 'rgba(226, 232, 228, 0.72)',
                                textTransform: 'uppercase',
                            }}
                        >
                            {typeLabel} · {direction} · {leverage}
                        </span>
                    </div>
                </div>

                {/* Cifra protagonista con tipografía óptica tabular */}
                <div style={{ maxWidth: 350 }}>
                    <div
                        style={{
                            fontSize: 8.5,
                            fontWeight: 500,
                            letterSpacing: '0.2em',
                            color: 'rgba(214, 222, 217, 0.6)',
                            textTransform: 'uppercase',
                            marginBottom: 4,
                        }}
                    >
                        {heroEyebrow}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 11 }}>
                        <span
                            style={{
                                fontSize: heroFontSize,
                                fontWeight: 500,
                                letterSpacing: '-0.045em',
                                lineHeight: 0.96,
                                fontVariantNumeric: 'tabular-nums',
                                fontFeatureSettings: '"tnum" 1, "cv05" 1',
                                display: 'inline-flex',
                                alignItems: 'baseline',
                            }}
                        >
                            <span style={{ color: accent, fontWeight: 400, marginRight: 1 }}>{isPos ? '+' : '-'}</span>
                            <span style={{ color: heroInk }}>
                                {variant === 'ganancia' ? absUsdStr : absPctStr}
                            </span>
                            {variant !== 'ganancia' && (
                                <span
                                    style={{
                                        color: accent,
                                        fontWeight: 300,
                                        fontSize: '0.62em',
                                        marginLeft: 2,
                                        opacity: 0.9,
                                    }}
                                >
                                    %
                                </span>
                            )}
                        </span>

                        {variant === 'ganancia' && (
                            <span
                                style={{
                                    fontSize: 12.5,
                                    fontWeight: 500,
                                    color: accent,
                                    letterSpacing: '-0.015em',
                                    fontVariantNumeric: 'tabular-nums',
                                    padding: '3px 8px',
                                    borderRadius: 6,
                                    backgroundColor: isPos ? 'rgba(74, 222, 128, 0.12)' : 'rgba(248, 113, 113, 0.12)',
                                    border: `1px solid ${isPos ? 'rgba(74, 222, 128, 0.28)' : 'rgba(248, 113, 113, 0.28)'}`,
                                }}
                            >
                                {pctFull}
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* Zona inferior: específica por edición (Cordillera bandeja flotante / Cristal banda esmerilada / Relieve abierto) */}
            {theme === 'cordillera' ? (
                <div
                    style={{
                        position: 'relative',
                        zIndex: 2,
                        margin: '0 18px 14px',
                        borderRadius: 11,
                        backgroundColor: 'rgba(7, 10, 9, 0.76)',
                        border: '1px solid rgba(255, 255, 255, 0.11)',
                        boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.08)',
                        padding: '10px 16px 9px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 9,
                    }}
                >
                    <MetricsStrip metrics={metrics} maxWidth={390} />
                    <div style={{ height: 1, backgroundColor: 'rgba(255, 255, 255, 0.08)' }} />
                    <FooterContent userName={userName} metalAccent={metalAccent} qr={qr} compact />
                </div>
            ) : theme === 'cristal' ? (
                <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ padding: '0 24px 14px' }}>
                        <MetricsStrip metrics={metrics} maxWidth={370} />
                    </div>
                    <div
                        style={{
                            height: 58,
                            backgroundColor: 'rgba(6, 9, 8, 0.72)',
                            borderTop: '1px solid rgba(255, 255, 255, 0.12)',
                            padding: '0 22px',
                            display: 'flex',
                            alignItems: 'center',
                        }}
                    >
                        <FooterContent userName={userName} metalAccent={metalAccent} qr={qr} />
                    </div>
                </div>
            ) : (
                <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ padding: '0 24px 14px' }}>
                        <MetricsStrip metrics={metrics} maxWidth={365} />
                    </div>
                    <div
                        style={{
                            height: 56,
                            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                            padding: '0 22px',
                            display: 'flex',
                            alignItems: 'center',
                        }}
                    >
                        <FooterContent userName={userName} metalAccent={metalAccent} qr={qr} />
                    </div>
                </div>
            )}
        </div>
    )
})

function MetricsStrip({
    metrics,
    maxWidth,
}: {
    metrics: Array<{ label: string; value: string; tone?: string }>
    maxWidth: number
}) {
    return (
        <div style={{ display: 'flex', alignItems: 'stretch', maxWidth }}>
            {metrics.map((m, idx) => (
                <React.Fragment key={m.label}>
                    {idx > 0 && (
                        <div
                            aria-hidden="true"
                            style={{
                                width: 1,
                                backgroundColor: 'rgba(255, 255, 255, 0.12)',
                                margin: '2px 18px',
                            }}
                        />
                    )}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <span
                            style={{
                                fontSize: 8.5,
                                fontWeight: 500,
                                color: 'rgba(212, 220, 215, 0.58)',
                                letterSpacing: '0.16em',
                                textTransform: 'uppercase',
                            }}
                        >
                            {m.label}
                        </span>
                        <span
                            style={{
                                fontSize: 13.5,
                                fontWeight: 500,
                                color: m.tone ?? '#f5f7f6',
                                letterSpacing: '-0.015em',
                                fontVariantNumeric: 'tabular-nums',
                                fontFeatureSettings: '"tnum" 1, "cv05" 1',
                            }}
                        >
                            {m.value}
                        </span>
                    </div>
                </React.Fragment>
            ))}
        </div>
    )
}

function FooterContent({
    userName,
    metalAccent,
    qr,
    compact = false,
}: {
    userName: string
    metalAccent: string
    qr: string | null
    compact?: boolean
}) {
    return (
        <div
            style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
            }}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <span
                    style={{
                        fontSize: 12,
                        fontWeight: 500,
                        color: '#f2f5f3',
                        letterSpacing: '0.02em',
                        whiteSpace: 'nowrap',
                    }}
                >
                    {userName || 'Inversor'}
                </span>
                <span aria-hidden="true" style={{ color: 'rgba(255,255,255,0.28)', fontSize: 11 }}>
                    ·
                </span>
                <span
                    style={{
                        fontFamily: SERIF_STACK,
                        fontSize: 11.5,
                        fontWeight: 400,
                        color: metalAccent,
                        letterSpacing: '0.04em',
                        whiteSpace: 'nowrap',
                    }}
                >
                    pragma.investments
                </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                <div style={{ textAlign: 'right' }}>
                    <div
                        style={{
                            fontSize: 7.5,
                            color: 'rgba(212, 220, 215, 0.56)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.18em',
                        }}
                    >
                        Código 10% OFF
                    </div>
                    <div
                        style={{
                            fontSize: 11,
                            fontWeight: 500,
                            color: metalAccent,
                            letterSpacing: '0.16em',
                            marginTop: 1,
                        }}
                    >
                        {COUPON}
                    </div>
                </div>
                <div
                    style={{
                        width: compact ? 32 : 34,
                        height: compact ? 32 : 34,
                        padding: 2,
                        borderRadius: 6,
                        backgroundColor: 'rgba(255, 255, 255, 0.04)',
                        border: '1px solid rgba(255, 255, 255, 0.14)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    {qr ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            src={qr}
                            alt="QR pragma.investments"
                            width={compact ? 26 : 28}
                            height={compact ? 26 : 28}
                            style={{ display: 'block' }}
                        />
                    ) : (
                        <div
                            style={{
                                width: 24,
                                height: 24,
                                backgroundColor: 'rgba(255,255,255,0.08)',
                                borderRadius: 3,
                            }}
                        />
                    )}
                </div>
            </div>
        </div>
    )
}
