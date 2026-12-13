import Decimal from 'decimal.js'
import type { DemoAssetClass, DemoLogoKind, ValuedDemoPosition } from '@/components/preview-v2/demo-data'
import { ARGENTINE_SOVEREIGN_BONDS } from '@/lib/bonds_data'

const SOVEREIGN_BOND_SET = new Set([
    ...ARGENTINE_SOVEREIGN_BONDS.map((b) => b.symbol.toUpperCase()),
    'AL35',
    'GD29',
    'GD38',
    'AE38',
    'GD41',
    'GD46',
    'TX26',
    'TX28',
])

function isSovereignBondSymbol(symbol: string): boolean {
    const clean = symbol.toUpperCase().replace(/\.BA$/, '')
    return SOVEREIGN_BOND_SET.has(clean) || SOVEREIGN_BOND_SET.has(clean.replace(/[DC]$/, ''))
}

export const DASH_CLASS_COLORS: Record<DemoAssetClass, string> = {
    CEDEAR: '#e4e8e5',
    BOND: '#d6be92',
    CRYPTO: '#739e86',
    FIAT: '#5d6662',
}

export const DASH_CLASS_LABELS: Record<DemoAssetClass, string> = {
    CEDEAR: 'CEDEAR / Acciones',
    BOND: 'Bono AR',
    CRYPTO: 'Cripto',
    FIAT: 'Liquidez',
}

export function normalizeClassBucket(assetType?: string, symbol?: string): DemoAssetClass {
    const type = (assetType || '').toUpperCase()
    const sym = (symbol || '').toUpperCase().replace(/\.BA$/, '')
    if (type === 'FIAT' || type === 'CASH' || sym === 'LIQUIDEZ') return 'FIAT'
    if (type === 'CRYPTO') return 'CRYPTO'
    if (type === 'BOND' || type === 'BONO' || isSovereignBondSymbol(sym)) return 'BOND'
    return 'CEDEAR'
}

export function toLogoKind(assetType?: string, symbol?: string): DemoLogoKind {
    const bucket = normalizeClassBucket(assetType, symbol)
    if (bucket === 'BOND') return 'BOND'
    if (bucket === 'CRYPTO') return 'CRYPTO'
    if (bucket === 'FIAT') return 'FIAT'
    return 'STOCK'
}

export function fmtDashboardMoney(val: number, currency: 'USD' | 'ARS' = 'USD'): string {
    const safe = Number.isFinite(val) ? val : 0
    const abs = Math.abs(safe)
    const sign = safe < 0 ? '-' : ''
    const decimals = abs > 0 && abs < 10 ? 2 : 0
    const formatted = abs.toLocaleString('es-AR', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    })
    return `${sign}${currency === 'USD' ? 'US$ ' : '$ '}${formatted}`
}

export function fmtSignedPct(val: number): string {
    const safe = Number.isFinite(val) ? val : 0
    const sign = safe > 0 ? '+' : ''
    return `${sign}${safe.toFixed(1).replace('.', ',')}%`
}

export function getPerformanceTone(isPositive: boolean) {
    if (isPositive) {
        return {
            stroke: '#34d399',
            fillTop: '#22c55e',
            legendClass: 'bg-[var(--pv2-positive)]',
            textClass: 'text-[var(--pv2-positive)]',
            softClass: 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]',
        }
    }
    return {
        stroke: '#f87171',
        fillTop: '#ef4444',
        legendClass: 'bg-[var(--pv2-negative)]',
        textClass: 'text-[var(--pv2-negative)]',
        softClass: 'bg-[var(--pv2-negative-soft)] text-[var(--pv2-negative)]',
    }
}

export function getHealthTone(score: number) {
    const safe = Number.isFinite(score) ? score : 0
    if (safe >= 70) {
        return {
            tier: 'healthy' as const,
            label: 'Sólida',
            hex: '#34d399',
            fill: 'rgba(52, 211, 153, 0.14)',
            spoke: 'rgba(52, 211, 153, 0.55)',
            textClass: 'text-[var(--pv2-positive)]',
            bgClass: 'bg-[var(--pv2-positive)]',
            softClass: 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]',
        }
    }
    if (safe >= 45) {
        return {
            tier: 'warning' as const,
            label: 'Atención',
            hex: '#fbbf24',
            fill: 'rgba(251, 191, 36, 0.14)',
            spoke: 'rgba(251, 191, 36, 0.55)',
            textClass: 'text-[var(--pv2-warning)]',
            bgClass: 'bg-[var(--pv2-warning)]',
            softClass: 'bg-[var(--pv2-warning-soft)] text-[var(--pv2-warning)]',
        }
    }
    return {
        tier: 'critical' as const,
        label: 'Crítica',
        hex: '#f87171',
        fill: 'rgba(248, 113, 113, 0.15)',
        spoke: 'rgba(248, 113, 113, 0.55)',
        textClass: 'text-[var(--pv2-negative)]',
        bgClass: 'bg-[var(--pv2-negative)]',
        softClass: 'bg-[var(--pv2-negative-soft)] text-[var(--pv2-negative)]',
    }
}

export interface ClassBreakdownItem {
    cls: DemoAssetClass
    label: string
    color: string
    value: number
    pct: number
}

export interface LivePositionLike {
    symbol: string
    type: string
    quantity: number
    averageCost?: number
    currentPrice?: number
    currentValue: number
    currentValueARS?: number
    totalCost?: number
    unrealizedPL?: number
    unrealizedPLPercent?: number
}

export function buildClassBreakdown(
    positions: ReadonlyArray<LivePositionLike>,
    currency: 'USD' | 'ARS',
): { items: ClassBreakdownItem[]; total: number; usdSharePct: number } {
    const totals: Record<DemoAssetClass, InstanceType<typeof Decimal>> = {
        CEDEAR: new Decimal(0),
        BOND: new Decimal(0),
        CRYPTO: new Decimal(0),
        FIAT: new Decimal(0),
    }

    let grandTotal = new Decimal(0)
    let usdExposed = new Decimal(0)

    for (const pos of positions) {
        const raw = currency === 'ARS' ? (pos.currentValueARS ?? pos.currentValue) : pos.currentValue
        const val = new Decimal(Number.isFinite(raw) ? Math.max(0, raw) : 0)
        if (val.lte(0)) continue

        const bucket = normalizeClassBucket(pos.type, pos.symbol)
        totals[bucket] = totals[bucket].plus(val)
        grandTotal = grandTotal.plus(val)

        // En Argentina: CEDEARs, Bonos soberanos, Cripto y Liquidez USD protegen exposición cambiaria;
        // solo saldos ARS puros quedan en moneda local.
        const sym = (pos.symbol || '').toUpperCase()
        if (!(bucket === 'FIAT' && (sym === 'ARS' || sym === 'PESOS'))) {
            usdExposed = usdExposed.plus(val)
        }
    }

    const totalNum = grandTotal.toNumber()
    const items = (Object.keys(totals) as DemoAssetClass[])
        .map((cls) => {
            const v = totals[cls].toNumber()
            const pct = grandTotal.gt(0) ? totals[cls].div(grandTotal).times(100).toNumber() : 0
            return {
                cls,
                label: DASH_CLASS_LABELS[cls],
                color: DASH_CLASS_COLORS[cls],
                value: v,
                pct,
            }
        })
        .filter((item) => item.value > 0)

    const usdSharePct = grandTotal.gt(0)
        ? Number(usdExposed.div(grandTotal).times(100).toFixed(1))
        : 0

    return { items, total: totalNum, usdSharePct }
}

export function toSculpturalRingRows(
    positions: ReadonlyArray<LivePositionLike>,
    currency: 'USD' | 'ARS',
): ValuedDemoPosition[] {
    const values = positions.map((pos) => {
        const raw = currency === 'ARS' ? (pos.currentValueARS ?? pos.currentValue) : pos.currentValue
        return new Decimal(Number.isFinite(raw) ? Math.max(0, raw) : 0)
    })
    const sum = values.reduce((acc, v) => acc.plus(v), new Decimal(0))

    return positions
        .map((pos, idx) => {
            const valDec = values[idx]
            const val = valDec.toNumber()
            const weightPct = sum.gt(0) ? valDec.div(sum).times(100).toNumber() : 0
            const cost = pos.totalCost ?? 0
            const pnl = pos.unrealizedPL ?? 0
            const roiPct = pos.unrealizedPLPercent ?? 0
            const avgCost = pos.averageCost ?? 0
            const curPrice = pos.currentPrice ?? avgCost
            const bucket = normalizeClassBucket(pos.type, pos.symbol)

            return {
                symbol: pos.symbol,
                name: pos.symbol,
                assetClass: bucket,
                logoType: toLogoKind(pos.type, pos.symbol),
                broker: bucket === 'CRYPTO' ? 'Exchange' : bucket === 'FIAT' ? 'Liquidez' : 'Comitente',
                quantity: pos.quantity,
                averageCostUsd: avgCost,
                currentPriceUsd: curPrice,
                effectivePriceUsd: curPrice,
                valueUsd: val,
                costUsd: cost,
                plUsd: pnl,
                plPct: roiPct,
                weightPct,
            }
        })
        .filter((r) => r.valueUsd > 0)
        .sort((a, b) => b.valueUsd - a.valueUsd)
}

export function computeCompositeHealth(radarData: ReadonlyArray<{ A: number }>): number {
    if (!radarData || radarData.length === 0) return 0
    let sum = new Decimal(0)
    let min = 100
    for (const item of radarData) {
        const val = Number.isFinite(item.A) ? item.A : 0
        sum = sum.plus(val)
        if (val < min) min = val
    }
    const avg = sum.div(radarData.length).toNumber()
    // Penaliza cuellos de botella (<50) suavemente igual que el Radar de Salud
    const factor = min < 50 ? 0.8 + (min / 50) * 0.2 : 1
    return Number((avg * factor).toFixed(1))
}

export function normalizeSearch(value: string): string {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
}

export function tokenizeQuery(raw: string): string[] {
    return normalizeSearch(raw).trim().split(/\s+/).filter(Boolean)
}

export function matchesAllTokens(haystack: string, tokens: string[]): boolean {
    if (tokens.length === 0) return true
    const norm = normalizeSearch(haystack)
    return tokens.every((tok) => norm.includes(tok))
}

function findNormalizedSpan(source: string, needleNorm: string): { start: number; end: number } | null {
    if (!source || !needleNorm) return null
    let normText = ''
    const startMap: number[] = []
    for (let i = 0; i < source.length; ) {
        const cp = source.codePointAt(i) ?? 0
        const ch = String.fromCodePoint(cp)
        const base = ch
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
        for (let k = 0; k < base.length; k++) {
            normText += base[k]
            startMap.push(i)
        }
        i += ch.length
    }
    const idx = normText.indexOf(needleNorm)
    if (idx < 0) return null
    const rawStart = startMap[idx] ?? 0
    const lastNormIdx = idx + needleNorm.length - 1
    let rawEnd = (startMap[lastNormIdx] ?? rawStart) + 1
    while (rawEnd < source.length && /[\u0300-\u036f]/.test(source[rawEnd])) {
        rawEnd += 1
    }
    return { start: rawStart, end: rawEnd }
}

export function extractHighlightSnippet(
    text: string,
    rawQuery: string,
    tokens: string[],
): { prefix: string; match: string; suffix: string } | null {
    if (!text.trim() || tokens.length === 0) return null
    const trimmedPhrase = normalizeSearch(rawQuery).trim()
    let span = trimmedPhrase ? findNormalizedSpan(text, trimmedPhrase) : null
    if (!span) {
        const sortedTokens = [...tokens].sort((a, b) => b.length - a.length)
        for (const tok of sortedTokens) {
            span = findNormalizedSpan(text, tok)
            if (span) break
        }
    }
    if (!span) return null
    const winStart = Math.max(0, span.start - 36)
    const winEnd = Math.min(text.length, span.end + 64)
    const prefix = (winStart > 0 ? '…' : '') + text.slice(winStart, span.start)
    const match = text.slice(span.start, span.end)
    const suffix = text.slice(span.end, winEnd) + (winEnd < text.length ? '…' : '')
    return { prefix, match, suffix }
}
