'use client'

import React, { forwardRef, useEffect, useState } from 'react'
import { SerializedAssetPosition, formatCurrency, formatPrice } from '@/lib/finance'
import { cleanSymbol } from '@/lib/utils'

export type CardVariant = 'roi' | 'ganancia'
const QR_URL = 'https://pragma.investments/pricing?ref=PRAGMAUP10'
const COUPON = 'PRAGMAUP10'
const W = 520, H = 340

function usePragmaLogoDataUrl(): string {
    const [src, setSrc] = useState('/logo.svg')
    useEffect(() => {
        fetch('/logo.svg').then(r => r.text())
            .then(svg => setSrc('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)))
            .catch(() => {})
    }, [])
    return src
}

async function fetchAsDataUrl(url: string): Promise<string | null> {
    try {
        const res = await fetch(url)
        if (!res.ok) throw new Error()
        const blob = await res.blob()
        return new Promise<string>(resolve => {
            const r = new FileReader()
            r.onload = () => resolve(r.result as string)
            r.onerror = () => resolve('')
            r.readAsDataURL(blob)
        })
    } catch { return null }
}

function useAssetLogoDataUrl(symbol: string, type: string): string | null {
    const [src, setSrc] = useState<string | null>(null)
    useEffect(() => {
        let alive = true
        fetchAsDataUrl(`/api/asset-logo?symbol=${encodeURIComponent(symbol)}&type=${encodeURIComponent(type)}`)
            .then(d => { if (alive && d) setSrc(d) })
        return () => { alive = false }
    }, [symbol, type])
    return src
}

function useQR(url: string): string | null {
    const [src, setSrc] = useState<string | null>(null)
    useEffect(() => {
        let alive = true
        import('qrcode').then(QR => QR.toDataURL(url, {
            width: 80, margin: 0,
            color: { dark: '#ffffff', light: '#00000000' },
            errorCorrectionLevel: 'M',
        })).then(d => { if (alive) setSrc(d) }).catch(() => {})
        return () => { alive = false }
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

export const ShareCard = forwardRef<HTMLDivElement, ShareCardProps>(
    function ShareCard({ position, isHistorical, variant, userName, showLogo = true, noBorderRadius = false }, ref) {
        const qr         = useQR(QR_URL)
        const pragmaLogo = usePragmaLogoDataUrl()
        const assetLogo  = useAssetLogoDataUrl(position.symbol, position.type)

        const pnl   = isHistorical ? (position.realizedPL || 0) : (position.unrealizedPL || 0)
        const isPos = pnl >= 0

        const pnlPct = isHistorical
            ? (() => {
                const base = position.realizedCost && position.realizedCost > 0 ? position.realizedCost : Math.abs(position.totalCost)
                if (!base) return 0
                const lev = position.leverage && position.leverage > 1 ? position.leverage : 1
                return (pnl / (lev > 1 ? base / lev : base)) * 100
            })()
            : (position.unrealizedPLPercent || 0)

        const entryPrice   = position.averageCost
        const currentPrice = isHistorical
            ? position.averageCost + pnl / (Math.abs(position.quantity) || 1)
            : position.currentPrice || (position.currentValue && position.quantity ? Math.abs(position.currentValue) / Math.abs(position.quantity) : 0)

        const direction   = position.isShort ? 'SHORT' : 'LONG'
        const typeLabels: Record<string, string> = { CRYPTO:'CRIPTO', STOCK:'ACCIÓN', BOND:'BONO', FIAT:'FIAT', FUND:'FONDO' }
        const typeLabel   = typeLabels[position.type] || position.type
        const symbol      = cleanSymbol(position.symbol)
        const showAmounts = variant === 'ganancia'

        const accent   = isPos ? '#34d399' : '#f87171'
        const accentBg = isPos ? 'rgba(52,211,153,0.15)' : 'rgba(248,113,113,0.15)'
        const accentBd = isPos ? 'rgba(52,211,153,0.4)'  : 'rgba(248,113,113,0.4)'
        const bgGrad   = isPos
            ? 'linear-gradient(135deg, #070A08 0%, #060e0a 45%, #050606 100%)'
            : 'linear-gradient(135deg, #0A0707 0%, #0e0606 45%, #050606 100%)'

        const now = new Date()
        const ts  = `${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')} · ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`

        const heroText = variant === 'roi' ? `${isPos?'+':''}${pnlPct.toFixed(2)}%` : `${isPos?'+':''}${formatCurrency(pnl)}`
        const isHighPerformance = Math.abs(pnlPct) >= 15

        return (
            <div ref={ref} style={{
                width: W, height: H,
                background: bgGrad,
                borderRadius: noBorderRadius ? 0 : 28, overflow: 'hidden',
                fontFamily: "var(--font-hanken),'Helvetica Neue',Arial,sans-serif",
                position: 'relative', display: 'flex', flexDirection: 'column',
                border: '1px solid rgba(255,255,255,0.12)',
                // Glassmorphism rim lights & base border
                boxShadow: `inset 0 1px 0 rgba(255,255,255,0.15), inset 1px 0 0 rgba(255,255,255,0.06), 0 24px 48px rgba(0,0,0,0.6)`,
            }}>
                {/* ── Top-Right corner glow */}
                <div style={{ position:'absolute', top:-120, right:-120, width:350, height:350, borderRadius:'50%', background:`radial-gradient(circle,${accentBg} 0%,transparent 65%)`, pointerEvents:'none' }} />

                {/* ════ HEADER 64px ════ */}
                <div style={{ height:64, flexShrink:0, display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 24px 0 22px' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8, flexShrink:0 }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={pragmaLogo} alt="PRAGMA" width={18} height={18} style={{ display:'block', opacity:0.95, flexShrink:0 }} />
                        <span style={{ fontSize:14, fontWeight:900, letterSpacing:'0.02em', color:'#fff', whiteSpace:'nowrap' }}>
                            PRAGMA<span style={{ color: accent }}>.investments</span>
                        </span>
                    </div>
                </div>

                {/* ════ BODY flex:1 ════ */}
                <div style={{ flex:1, display:'flex', flexDirection:'column', padding:'4px 24px 10px 22px', position:'relative' }}>

                    {/* Sparkline Background */}
                    <div style={{ position:'absolute', left:0, right:15, bottom:45, height:90, pointerEvents:'none', opacity:0.6 }}>
                        <Sparkline isPos={isPos} color={accent} />
                    </div>

                    {/* Symbol row */}
                    <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'nowrap', overflow:'hidden', marginBottom:18, position:'relative', zIndex:10 }}>
                        {showLogo && assetLogo && (
                            <div style={{ width:26, height:26, borderRadius:'50%', overflow:'hidden', background:'linear-gradient(135deg,rgba(255,255,255,0.15),rgba(255,255,255,0.03))', border:'1px solid rgba(255,255,255,0.2)', flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 4px 12px rgba(0,0,0,0.4)' }}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={assetLogo} alt={symbol} width={18} height={18} style={{ objectFit:'contain', display:'block' }} />
                            </div>
                        )}
                        <span style={{ fontSize:22, fontWeight:900, color:'#fff', letterSpacing:'-0.02em', flexShrink:0, whiteSpace:'nowrap', lineHeight:1 }}>{symbol}</span>
                        <div style={{ display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:800, color:accent, background:accentBg, border:`1px solid ${accentBd}`, borderRadius:100, padding:'3px 8px 2px', flexShrink:0, whiteSpace:'nowrap', lineHeight:1, marginLeft: 2 }}>{direction}</div>
                        <V /><span style={{ fontSize:11, fontWeight:700, color:'rgba(255,255,255,0.5)', textTransform:'uppercase', letterSpacing:'0.06em', flexShrink:0, whiteSpace:'nowrap', lineHeight:1 }}>{typeLabel}</span>
                    </div>

                    {/* Hero */}
                    <div style={{ position:'relative', zIndex:10, marginTop: 'auto', marginBottom: 'auto' }}>
                        <div style={{ fontSize:72, fontWeight:900, color:accent, letterSpacing:'-0.04em', lineHeight:1, textShadow:`0 8px 32px ${accent}44`, whiteSpace:'nowrap' }}>
                            {heroText}
                        </div>
                        {variant === 'ganancia' && (
                            <div style={{ fontSize:16, fontWeight:800, color:accent, opacity:0.65, marginTop:8, whiteSpace:'nowrap', lineHeight:1, paddingLeft:4 }}>
                                {isPos?'+':''}{pnlPct.toFixed(2)}%
                            </div>
                        )}
                    </div>

                    {/* Prices inline */}
                    <div style={{ display:'flex', alignItems:'flex-end', gap:24, flexWrap:'nowrap', overflow:'hidden', position:'relative', zIndex:10, marginTop:10 }}>
                        <Pr label="Último Precio" value={formatPrice(currentPrice || 0)} />
                        <Pr label="Precio Entrada" value={formatPrice(entryPrice)} />
                        <Pr label="Apalancamiento" value={position.leverage && position.leverage > 1 ? `${position.leverage}X` : '1X'} />
                    </div>
                </div>

                {/* ════ FOOTER 76px ════ */}
                {/* Unified lower glassmorphism panel tab */}
                <div style={{ height:76, flexShrink:0, background:'rgba(255,255,255,0.025)', borderTop:'1px solid rgba(255,255,255,0.06)', display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 32px 0 30px', position:'relative', zIndex:10 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:12, flexShrink:0, minWidth:0 }}>
                        <div style={{ width:40, height:40, borderRadius:'50%', flexShrink:0, background:'linear-gradient(135deg,rgba(255,255,255,0.25),rgba(255,255,255,0.05))', border:'1px solid rgba(255,255,255,0.2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:15, fontWeight:900, color:'#fff', boxShadow:'0 2px 10px rgba(0,0,0,0.3)' }}>
                            {(userName||'?').charAt(0).toUpperCase()}
                        </div>
                        <div style={{ display:'flex', flexDirection:'column', gap:0, justifyContent: 'center' }}>
                            <div style={{ fontSize:14, fontWeight:800, color:'#fff', letterSpacing:'-0.01em', lineHeight:1, whiteSpace:'nowrap' }}>{userName||'Usuario'}</div>
                        </div>
                    </div>

                    {/* Ref Pill Module */}
                    <div style={{ display:'flex', alignItems:'center', gap:12, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:100, padding:'6px 6px 6px 16px', boxShadow:`inset 0 1px 0 rgba(255,255,255,0.02), 0 4px 12px rgba(0,0,0,0.1)` }}>
                        <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:4 }}>
                            <div style={{ fontSize:11, fontWeight:600, color:'rgba(255,255,255,0.4)', letterSpacing:'0.08em', textTransform:'uppercase', whiteSpace:'nowrap', lineHeight:1 }}>Únete a Pragma</div>
                            <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                                <div style={{ fontSize:15, fontWeight:900, color:'#fff', letterSpacing:'0.05em', whiteSpace:'nowrap', lineHeight:1 }}>{COUPON}</div>
                                <div style={{ fontSize:11, fontWeight:800, color:accent, background:accentBg, border:`1px solid ${accentBd}`, borderRadius:6, padding:'4px 6px', textTransform:'uppercase', letterSpacing:'0.05em', whiteSpace:'nowrap', lineHeight:1 }}>10% OFF</div>
                            </div>
                        </div>
                        <div style={{ width:40, height:40, flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center' }}>
                            {qr
                                // eslint-disable-next-line @next/next/no-img-element
                                ? <img src={qr} alt="QR" width={40} height={40} style={{ display:'block', opacity: 0.85 }} />
                                : <div style={{ width:36, height:36, background:'rgba(255,255,255,0.1)', borderRadius:8 }} />
                            }
                        </div>
                    </div>
                </div>
            </div>
        )
    }
)

function V() { return <div style={{ width:1, height:14, background:'rgba(255,255,255,0.3)', flexShrink:0 }} /> }

function Pr({ label, value }: { label: string; value: string }) {
    return (
        <div style={{ display:'flex', flexDirection:'column', gap:4, flexShrink:0 }}>
            <span style={{ fontSize:11, fontWeight:600, color:'rgba(255,255,255,0.55)', textTransform:'uppercase', letterSpacing:'0.06em', whiteSpace:'nowrap', lineHeight:1, textShadow:'0 2px 4px rgba(0,0,0,0.8)' }}>{label}</span>
            <span style={{ fontSize:15, fontWeight:800, color:'#ffffff', whiteSpace:'nowrap', lineHeight:1, fontFamily:"'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'Liberation Mono', 'Courier New', monospace", textShadow:'0 2px 8px rgba(0,0,0,0.9)' }}>{value}</span>
        </div>
    )
}

function Sparkline({ isPos, color }: { isPos: boolean; color: string }) {
    // Pro-level multi-wave bezier paths
    const pathData = isPos
        ? "M 0 70 C 12 75, 20 60, 32 65 S 45 45, 55 50 S 70 25, 80 30 S 92 10, 100 5"
        : "M 0 15 C 12 10, 20 25, 32 20 S 45 40, 55 35 S 70 60, 80 55 S 92 75, 100 80"

    const areaPathData = `${pathData} L 100 85 L 0 85 Z`
    const dotYPos = isPos ? (5 / 85) * 100 : (80 / 85) * 100;

    return (
        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
            <svg width="100%" height="100%" viewBox="0 0 100 85" preserveAspectRatio="none" style={{ overflow: 'visible' }}>
                <defs>
                    <linearGradient id={`sparkArea-${isPos}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={color} stopOpacity="0.5" />
                        <stop offset="100%" stopColor={color} stopOpacity="0.0" />
                    </linearGradient>
                    <linearGradient id={`sparkLine-${isPos}`} x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor={color} stopOpacity="0.1" />
                        <stop offset="30%" stopColor={color} stopOpacity="0.7" />
                        <stop offset="100%" stopColor={color} stopOpacity="1" />
                    </linearGradient>
                </defs>

                {/* ── High-end Chart Guidelines ── */}
                <line x1="0" y1="20" x2="100" y2="20" stroke="rgba(255,255,255,0.06)" strokeWidth="1" strokeDasharray="2,2" vectorEffect="non-scaling-stroke" />
                <line x1="0" y1="65" x2="100" y2="65" stroke="rgba(255,255,255,0.06)" strokeWidth="1" strokeDasharray="2,2" vectorEffect="non-scaling-stroke" />

                <path d={areaPathData} fill={`url(#sparkArea-${isPos})`} />
                <path
                    d={pathData}
                    fill="none"
                    stroke={`url(#sparkLine-${isPos})`}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                    style={{ filter: `drop-shadow(0px 8px 8px ${color}66)` }}
                />
            </svg>
            <div style={{
                position: 'absolute',
                right: -4,
                top: `${dotYPos}%`,
                transform: 'translateY(-50%)',
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: '#fff',
                border: `2px solid ${color}`,
                boxShadow: `0 0 16px ${color}, 0 0 4px ${color}`
            }} />
        </div>
    )
}
