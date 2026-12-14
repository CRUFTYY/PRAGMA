'use client'

import React, { useState } from 'react'
import { Share2, Eye, EyeOff, Target, ChevronRight } from 'lucide-react'
import { formatCurrency, formatPrice, SerializedAssetPosition } from '@/lib/finance'
import { cleanSymbol } from '@/lib/utils'
import { AssetLogo } from '@/components/ui/asset-logo'
import { PrivacyMask } from '@/components/ui/privacy-mask'
import { PositionDetailPanel } from '@/components/dashboard/positions/position-detail-panel'
import { ShareCardModal } from '@/components/dashboard/positions/share-card-modal'
import { useOrdersCount } from '@/components/dashboard/positions/orders-count-provider'
import { fmtSignedPct, toLogoKind } from '@/lib/dashboard-presenter'

interface Props {
    position: SerializedAssetPosition
    portfolioId: string
    isHistorical?: boolean
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    history?: any[]
    userName?: string
}

const ASSET_TYPE_LABELS: Record<string, string> = {
    CRYPTO: 'Cripto',
    STOCK: 'Acción / CEDEAR',
    ETF: 'ETF',
    BOND: 'Bono AR',
    FUND: 'Fondo',
    FIAT: 'Liquidez',
}

export const PositionCard = React.memo(function PositionCard({
    position,
    portfolioId,
    isHistorical = false,
    history = [],
    userName = 'Usuario',
}: Props) {
    const [isDetailOpen, setIsDetailOpen] = useState(false)
    const [isShareOpen, setIsShareOpen] = useState(false)
    const [hideCostBase, setHideCostBase] = useState(false)
    const pendingOrdersCount = useOrdersCount(position.symbol)

    const pnl = isHistorical ? (position.realizedPL || 0) : (position.unrealizedPL || 0)
    const isPositive = pnl >= 0
    const pnlPercent = isHistorical
        ? (() => {
              const base =
                  position.realizedCost && position.realizedCost > 0
                      ? position.realizedCost
                      : Math.abs(position.totalCost)
              if (base === 0) return 0
              const leverage = position.leverage && position.leverage > 1 ? position.leverage : 1
              const margin = leverage > 1 ? base / leverage : base
              return (pnl / margin) * 100
          })()
        : position.unrealizedPLPercent || 0

    const currentPrice = isHistorical
        ? position.exitPrice ??
          (position.averageCost > 0 && position.quantity !== 0
              ? position.averageCost + pnl / Math.abs(position.quantity)
              : 0)
        : position.currentPrice ||
          (position.currentValue && position.quantity
              ? Math.abs(position.currentValue) / Math.abs(position.quantity)
              : 0)

    const leverage = position.leverage && position.leverage > 1 ? position.leverage : 1
    const absTotalCost = Math.abs(position.totalCost)
    const investedCapital = isHistorical
        ? position.realizedCost || absTotalCost
        : leverage > 1
          ? absTotalCost / leverage
          : absTotalCost
    const finalOrCurrentValue = isHistorical
        ? (position.realizedCost || Math.abs(position.totalCost)) + pnl
        : position.currentValue || 0

    const displayTicker = cleanSymbol(position.symbol)
    const typeLabel = ASSET_TYPE_LABELS[position.type] ?? position.type
    const logoKind = toLogoKind(position.type, position.symbol)

    return (
        <article className="pv2-dash-panel flex flex-col justify-between p-5 hover:border-white/[0.15] transition-colors">
            {/* Encabezado: Logo real + Ticker + Clase / Dirección */}
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                    <AssetLogo symbol={position.symbol} type={logoKind} className="w-10 h-10 shrink-0" />
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <h3 className="pv2-mono text-base font-semibold text-[var(--pv2-ink-strong)] truncate">
                                {displayTicker}
                            </h3>
                            {position.isShort && (
                                <span className="pv2-mono text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[var(--pv2-negative-soft)] text-[var(--pv2-negative)]">
                                    SHORT
                                </span>
                            )}
                            {leverage > 1 && (
                                <span className="pv2-mono text-[10px] font-semibold px-1.5 py-0.5 rounded bg-white/[0.08] text-[var(--pv2-champagne)]">
                                    {leverage}x
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-[var(--pv2-muted)] truncate mt-0.5">{typeLabel}</p>
                    </div>
                </div>

                <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <span
                        className={`pv2-mono text-[11px] font-medium px-2 py-0.5 rounded-md border ${
                            isHistorical
                                ? 'border-[var(--pv2-line)] bg-white/[0.02] text-[var(--pv2-faint)]'
                                : 'border-[var(--pv2-line-strong)] bg-white/[0.04] text-[var(--pv2-ink)]'
                        }`}
                    >
                        {isHistorical ? 'Cerrada' : 'Abierta'}
                    </span>
                    {!isHistorical && pendingOrdersCount > 0 && (
                        <button
                            type="button"
                            onClick={() => setIsDetailOpen(true)}
                            className="pv2-mono text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[var(--pv2-champagne-soft)] border border-[var(--pv2-champagne-border)] text-[var(--pv2-champagne)] inline-flex items-center gap-1 cursor-pointer hover:opacity-85 transition-opacity"
                            title={`${pendingOrdersCount} orden${pendingOrdersCount > 1 ? 'es' : ''} TP/SL activa${pendingOrdersCount > 1 ? 's' : ''}`}
                        >
                            <Target className="w-3 h-3" aria-hidden="true" />
                            <span>{pendingOrdersCount} TP/SL</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Resultado principal: ROI % + PnL nominal con polaridad semántica */}
            <div className="mt-5 pb-4 border-b border-[var(--pv2-line)] flex items-baseline justify-between gap-3 flex-wrap">
                <div>
                    <p className="text-[11px] text-[var(--pv2-faint)]">
                        {isHistorical ? 'Resultado realizado' : 'Resultado flotante'}
                    </p>
                    <p
                        className={`pv2-mono text-2xl font-semibold tracking-tight mt-0.5 tabular-nums ${
                            isPositive ? 'text-[var(--pv2-positive)]' : 'text-[var(--pv2-negative)]'
                        }`}
                    >
                        {fmtSignedPct(pnlPercent)}
                    </p>
                </div>
                <span
                    className={`pv2-mono text-xs font-semibold px-2.5 py-1 rounded-md tabular-nums ${
                        isPositive
                            ? 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]'
                            : 'bg-[var(--pv2-negative-soft)] text-[var(--pv2-negative)]'
                    }`}
                >
                    {isPositive ? '+' : ''}
                    <PrivacyMask value={formatCurrency(pnl)} />
                </span>
            </div>

            {/* Grilla limpia 2×2 sin cajas anidadas */}
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3.5 py-4 text-xs">
                <div className="space-y-0.5 min-w-0">
                    <dt className="flex items-center justify-between gap-1 text-[11px] text-[var(--pv2-faint)]">
                        <span>Entrada</span>
                        <button
                            type="button"
                            onClick={() => setHideCostBase((v) => !v)}
                            aria-label={hideCostBase ? 'Mostrar precio de entrada' : 'Ocultar precio de entrada'}
                            className="text-[var(--pv2-faint)] hover:text-[var(--pv2-ink-strong)] transition-colors cursor-pointer"
                        >
                            {hideCostBase ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        </button>
                    </dt>
                    <dd
                        className={`pv2-mono font-semibold text-[var(--pv2-ink-strong)] tabular-nums truncate transition-[filter] ${
                            hideCostBase ? 'blur-sm select-none' : ''
                        }`}
                    >
                        {position.averageCost > 0 ? formatPrice(position.averageCost) : '—'}
                    </dd>
                </div>

                <div className="space-y-0.5 min-w-0 text-right">
                    <dt className="text-[11px] text-[var(--pv2-faint)]">
                        {isHistorical ? 'Precio salida' : 'Precio actual'}
                    </dt>
                    <dd className="pv2-mono font-semibold text-[var(--pv2-ink-strong)] tabular-nums truncate">
                        <PrivacyMask value={currentPrice > 0 ? formatPrice(currentPrice) : '—'} />
                    </dd>
                </div>

                <div className="space-y-0.5 min-w-0">
                    <dt className="text-[11px] text-[var(--pv2-faint)]">Invertido</dt>
                    <dd className="pv2-mono font-semibold text-[var(--pv2-ink)] tabular-nums truncate">
                        <PrivacyMask value={formatCurrency(investedCapital)} />
                    </dd>
                    <p className="pv2-mono text-[10px] text-[var(--pv2-faint)] tabular-nums truncate">
                        <PrivacyMask
                            value={`${Math.abs(position.quantity).toLocaleString('es-AR', { maximumFractionDigits: 4 })} u.`}
                        />
                    </p>
                </div>

                <div className="space-y-0.5 min-w-0 text-right">
                    <dt className="text-[11px] text-[var(--pv2-faint)]">
                        {isHistorical ? 'Capital final' : 'Valuación'}
                    </dt>
                    <dd className="pv2-mono font-semibold text-[var(--pv2-ink-strong)] tabular-nums truncate">
                        <PrivacyMask value={formatCurrency(finalOrCurrentValue)} />
                    </dd>
                </div>
            </dl>

            {/* Acciones claras en español */}
            <div className="pt-3.5 border-t border-[var(--pv2-line)] flex items-center gap-2 mt-auto">
                <button
                    type="button"
                    onClick={() => setIsDetailOpen(true)}
                    className="flex-1 min-h-[38px] px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-[var(--pv2-line)] text-xs font-medium text-[var(--pv2-ink-strong)] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                    <span>Detalle y órdenes</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[var(--pv2-muted)]" aria-hidden="true" />
                </button>

                <button
                    id={`share-btn-${position.symbol}`}
                    type="button"
                    onClick={() => setIsShareOpen(true)}
                    aria-label={`Compartir posición ${displayTicker}`}
                    className="min-h-[38px] px-3 rounded-xl border border-[var(--pv2-line)] bg-transparent hover:bg-white/[0.05] text-xs font-medium text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
                >
                    <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Compartir</span>
                </button>
            </div>

            <PositionDetailPanel
                isOpen={isDetailOpen}
                onClose={() => setIsDetailOpen(false)}
                position={position}
                portfolioId={portfolioId}
                isHistorical={isHistorical}
                history={history}
            />

            <ShareCardModal
                isOpen={isShareOpen}
                onClose={() => setIsShareOpen(false)}
                position={position}
                isHistorical={isHistorical}
                userName={userName}
            />
        </article>
    )
})
