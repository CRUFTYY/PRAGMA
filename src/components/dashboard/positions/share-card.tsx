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
            width: 80, margin: 1,
            color: { dark: '#0a0a0b', light: '#ffffff' },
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
    /** When true: no border-radius (for PNG capture — avoids transparent corner pixels) */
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

        const investment   = isHistorical ? (position.realizedCost || Math.abs(position.totalCost)) : Math.abs(position.totalCost)
        const currentValue = isHistorical ? investment + pnl : (position.currentValue || 0)

        const direction   = position.isShort ? 'SHORT' : 'LONG'
        const typeLabels: Record<string, string> = { CRYPTO:'CRIPTO', STOCK:'ACCIÓN', BOND:'BONO', FIAT:'FIAT', FUND:'FONDO' }
        const typeLabel   = typeLabels[position.type] || position.type
        const symbol      = cleanSymbol(position.symbol)
        const posLabel    = isHistorical ? 'Retorno Realizado' : 'PnL no realizado'
        const showAmounts = variant === 'ganancia'

        const accent  = isPos ? '#34d399' : '#f87171'
        const accentBg = isPos ? 'rgba(52,211,153,0.13)' : 'rgba(248,113,113,0.13)'
        const accentBd = isPos ? 'rgba(52,211,153,0.32)' : 'rgba(248,113,113,0.32)'
        const bgGrad  = isPos
            ? 'linear-gradient(145deg,#07090A 0%,#091510 55%,#07090A 100%)'
            : 'linear-gradient(145deg,#07090A 0%,#150909 55%,#07090A 100%)'

        const now = new Date()
        const ts  = `${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')} · ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`

        const heroText = variant === 'roi' ? `${isPos?'+':''}${pnlPct.toFixed(2)}%` : `${isPos?'+':''}${formatCurrency(pnl)}`

        return (
            <div ref={ref} style={{
                width: W, height: H,
                background: bgGrad,
                borderRadius: noBorderRadius ? 0 : 16, overflow: 'hidden',
                fontFamily: "'Inter','Helvetica Neue',Arial,sans-serif",
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                border: '1px solid rgba(255,255,255,0.09)',
                boxSizing: 'border-box',
            }}>
                {/* ── Left accent strip */}
                <div style={{ position:'absolute', left:0, top:0, bottom:0, width:3, background:`linear-gradient(to bottom,${accent} 0%,${accent}44 60%,transparent 100%)` }} />

                {/* ── Large faint watermark — visual depth */}
                <div style={{ position:'absolute', right:-10, bottom:-20, fontSize:150, fontWeight:900, color:accent, opacity:0.04, lineHeight:1, letterSpacing:'-0.04em', pointerEvents:'none', userSelect:'none', whiteSpace:'nowrap', fontFamily:"'Inter','Helvetica Neue',Arial,sans-serif" }}>
                    {isPos ? '+' : ''}{pnlPct.toFixed(0)}%
                </div>

                {/* ── Glow corner */}
                <div style={{ position:'absolute', top:-60, right:-60, width:200, height:200, borderRadius:'50%', background:`radial-gradient(circle,${isPos?'rgba(52,211,153,0.12)':'rgba(248,113,113,0.12)'} 0%,transparent 70%)`, pointerEvents:'none' }} />

                {/* ════ HEADER 46px ════ */}
                <div style={{ height:46, flexShrink:0, display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 20px 0 18px' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8, flexShrink:0 }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={pragmaLogo} alt="PRAGMA" width={16} height={16} style={{ display:'block', opacity:0.9, flexShrink:0 }} />
                        <span style={{ fontSize:13, fontWeight:900, letterSpacing:'0.02em', color:'#fff', whiteSpace:'nowrap' }}>
                            PRAGMA<span style={{ color: accent }}>.investments</span>
                        </span>
                    </div>
                    <div style={{ display:'flex', alignItems:'flex-end', gap:3, flexShrink:0 }}>
                        {[10,20,7,16,5].map((h,i) => (
                            <div key={i} style={{ width:3, height:h, borderRadius:2, background:accent, opacity:[0.28,0.68,0.18,0.45,0.14][i] }} />
                        ))}
                        <div style={{ width:7, height:7, borderRadius:'50%', background:accent, boxShadow:`0 0 6px ${accent}cc`, marginBottom:1, marginLeft:3 }} />
                    </div>
                </div>

                {/* ════ BODY flex:1 ════ */}
                <div style={{ flex:1, display:'flex', flexDirection:'column', padding:'16px 20px 10px 18px' }}>

                    {/* Symbol row */}
                    <div style={{ display:'flex', alignItems:'center', gap:7, flexWrap:'nowrap', overflow:'hidden', marginBottom:14 }}>
                        {showLogo && assetLogo && (
                            <div style={{ width:24, height:24, borderRadius:'50%', overflow:'hidden', background:'rgba(255,255,255,0.1)', border:'1px solid rgba(255,255,255,0.15)', flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center' }}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={assetLogo} alt={symbol} width={20} height={20} style={{ objectFit:'contain', display:'block' }} />
                            </div>
                        )}
                        <span style={{ fontSize:18, fontWeight:900, color:'#fff', letterSpacing:'-0.02em', flexShrink:0, whiteSpace:'nowrap', lineHeight:1 }}>{symbol}</span>
                        <V /><span style={{ fontSize:11, fontWeight:700, color:accent, flexShrink:0, whiteSpace:'nowrap', lineHeight:1 }}>{direction}</span>
                        <V /><span style={{ fontSize:9, fontWeight:600, color:'rgba(255,255,255,0.45)', textTransform:'uppercase', letterSpacing:'0.05em', flexShrink:0, whiteSpace:'nowrap', lineHeight:1 }}>{typeLabel}</span>
                        {position.leverage && position.leverage > 1 && (
                            <><V /><span style={{ fontSize:9, fontWeight:800, color:'#f59e0b', flexShrink:0, whiteSpace:'nowrap', lineHeight:1 }}>{position.leverage}X</span></>
                        )}
                    </div>

                    {/* Sub label */}
                    <div style={{ fontSize:9, fontWeight:600, letterSpacing:'0.1em', color:'rgba(255,255,255,0.3)', textTransform:'uppercase', marginBottom:6, lineHeight:1 }}>
                        {variant === 'roi' ? `ROI · ${posLabel}` : `Ganancia Neta · ${posLabel}`}
                    </div>

                    {/* Hero */}
                    <div style={{ fontSize: variant === 'roi' ? 64 : 48, fontWeight:900, color:accent, letterSpacing:'-0.03em', lineHeight:1, textShadow:`0 0 50px ${accent}33`, whiteSpace:'nowrap' }}>
                        {heroText}
                    </div>

                    {variant === 'ganancia' && (
                        <div style={{ fontSize:14, fontWeight:700, color:accent, opacity:0.55, marginTop:6, whiteSpace:'nowrap', lineHeight:1 }}>
                            {isPos?'+':''}{pnlPct.toFixed(2)}%
                        </div>
                    )}

                    {/* Prices inline */}
                    <div style={{ flex:1, display:'flex', alignItems:'flex-end', gap:18, flexWrap:'nowrap', overflow:'hidden' }}>
                        <Pr label={isHistorical ? 'Precio salida' : 'Último precio'} value={formatPrice(currentPrice || 0)} />
                        <Pr label="Precio entrada" value={formatPrice(entryPrice)} />
                        {showAmounts && <Pr label="Inversión" value={formatCurrency(investment)} />}
                        {showAmounts && <Pr label={isHistorical ? 'Capital final' : 'Valor actual'} value={formatCurrency(currentValue)} />}
                    </div>
                </div>

                {/* ════ FOOTER 76px ════ */}
                <div style={{ height:76, flexShrink:0, borderTop:'1px solid rgba(255,255,255,0.07)', display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 28px 0 18px' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10, flexShrink:0, minWidth:0 }}>
                        <div style={{ width:36, height:36, borderRadius:'50%', flexShrink:0, background:'linear-gradient(135deg,rgba(255,255,255,0.2),rgba(255,255,255,0.05))', border:'1.5px solid rgba(255,255,255,0.16)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, fontWeight:900, color:'#fff' }}>
                            {(userName||'?').charAt(0).toUpperCase()}
                        </div>
                        <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
                            <div style={{ fontSize:13, fontWeight:800, color:'#fff', letterSpacing:'-0.01em', lineHeight:1, whiteSpace:'nowrap' }}>{userName||'Usuario'}</div>
                            <div style={{ fontSize:9, fontWeight:500, color:'rgba(255,255,255,0.4)', whiteSpace:'nowrap', lineHeight:1 }}>{ts}</div>
                        </div>
                    </div>

                    <div style={{ display:'flex', alignItems:'center', gap:12, flexShrink:0 }}>
                        <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:4 }}>
                            <div style={{ fontSize:8, fontWeight:600, color:'rgba(255,255,255,0.28)', letterSpacing:'0.06em', textTransform:'uppercase', whiteSpace:'nowrap', lineHeight:1 }}>Código de invitación</div>
                            <div style={{ fontSize:14, fontWeight:900, color:accent, letterSpacing:'0.1em', whiteSpace:'nowrap', lineHeight:1, marginTop:1 }}>{COUPON}</div>
                            <div style={{ fontSize:9, fontWeight:800, color:accent, background:accentBg, border:`1px solid ${accentBd}`, borderRadius:4, padding:'3px 8px', textTransform:'uppercase', letterSpacing:'0.05em', whiteSpace:'nowrap', lineHeight:1, marginTop:1 }}>10% OFF PRO</div>
                        </div>
                        <div style={{ width:48, height:48, borderRadius:8, background:'#fff', padding:3, flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden' }}>
                            {qr
                                // eslint-disable-next-line @next/next/no-img-element
                                ? <img src={qr} alt="QR" width={42} height={42} style={{ display:'block', borderRadius:2 }} />
                                : <div style={{ width:42, height:42, background:'rgba(0,0,0,0.05)', borderRadius:2 }} />
                            }
                        </div>
                    </div>
                </div>
            </div>
        )
    }
)

function V() { return <div style={{ width:1, height:13, background:'rgba(255,255,255,0.35)', flexShrink:0 }} /> }

function Pr({ label, value }: { label: string; value: string }) {
    return (
        <div style={{ display:'flex', flexDirection:'column', gap:3, flexShrink:0 }}>
            <span style={{ fontSize:8, fontWeight:600, color:'rgba(255,255,255,0.35)', textTransform:'uppercase', letterSpacing:'0.06em', whiteSpace:'nowrap', lineHeight:1 }}>{label}</span>
            <span style={{ fontSize:13, fontWeight:800, color:'rgba(255,255,255,0.85)', fontVariantNumeric:'tabular-nums', whiteSpace:'nowrap', lineHeight:1 }}>{value}</span>
        </div>
    )
}
