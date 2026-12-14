'use client'

import { useState } from 'react'
import { Share2, ArrowRight } from 'lucide-react'
import { SerializedAssetPosition, formatCurrency } from '@/lib/finance'
import { cleanSymbol } from '@/lib/utils'
import { AssetLogo } from '@/components/ui/asset-logo'
import { ShareCardModal } from '@/components/dashboard/positions/share-card-modal'
import { fmtSignedPct, toLogoKind } from '@/lib/dashboard-presenter'

export function HistoricalPositionsList({
    positions,
    userName = 'Usuario',
}: {
    positions: SerializedAssetPosition[]
    userName?: string
}) {
    if (positions.length === 0) return null

    return (
        <section className="pv2-dash-panel overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--pv2-line)] flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                        Posiciones cerradas
                    </h2>
                    <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                        Rendimiento realizado histórico de instrumentos que ya liquidaste.
                    </p>
                </div>
                <span className="pv2-mono text-xs text-[var(--pv2-muted)] px-2.5 py-1 rounded-lg bg-white/[0.04] border border-[var(--pv2-line)]">
                    {positions.length} cerradas
                </span>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                    <thead>
                        <tr className="border-b border-[var(--pv2-line)] text-[11px] text-[var(--pv2-faint)]">
                            <th className="py-2.5 px-5 font-medium">Activo</th>
                            <th className="py-2.5 px-4 font-medium text-right">Retorno</th>
                            <th className="py-2.5 px-4 font-medium text-right">Capital inicial → final</th>
                            <th className="py-2.5 px-4 font-medium text-right">Resultado neto</th>
                            <th className="py-2.5 px-5 font-medium text-right">Compartir</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--pv2-line-soft)]">
                        {positions.map((pos) => (
                            <HistoricalRow key={`hist-${pos.symbol}`} pos={pos} userName={userName} />
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    )
}

function HistoricalRow({ pos, userName }: { pos: SerializedAssetPosition; userName: string }) {
    const [isShareOpen, setIsShareOpen] = useState(false)

    const displayTicker = cleanSymbol(pos.symbol)
    const pnl = pos.realizedPL || 0
    const isPositive = pnl >= 0
    const base = pos.realizedCost && pos.realizedCost > 0 ? pos.realizedCost : Math.abs(pos.totalCost)
    const leverage = pos.leverage && pos.leverage > 1 ? pos.leverage : 1
    const margin = leverage > 1 ? base / leverage : base
    const pnlPercent = margin > 0 ? (pnl / margin) * 100 : 0
    const finalCap = (pos.realizedCost || Math.abs(pos.totalCost)) + pnl

    return (
        <>
            <tr className="hover:bg-white/[0.025] transition-colors">
                <td className="py-3.5 px-5">
                    <div className="flex items-center gap-3 min-w-0">
                        <AssetLogo symbol={pos.symbol} type={toLogoKind(pos.type, pos.symbol)} className="w-8 h-8 shrink-0" />
                        <span className="pv2-mono font-semibold text-sm text-[var(--pv2-ink-strong)] truncate">
                            {displayTicker}
                        </span>
                    </div>
                </td>

                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <span
                        className={`pv2-mono text-xs font-semibold px-2 py-0.5 rounded-md tabular-nums ${
                            isPositive
                                ? 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]'
                                : 'bg-[var(--pv2-negative-soft)] text-[var(--pv2-negative)]'
                        }`}
                    >
                        {fmtSignedPct(pnlPercent)}
                    </span>
                </td>

                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2 pv2-mono tabular-nums">
                        <span className="text-[var(--pv2-muted)]">{formatCurrency(base)}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[var(--pv2-faint)] shrink-0" aria-hidden="true" />
                        <span className={`font-semibold ${isPositive ? 'text-[var(--pv2-positive)]' : 'text-[var(--pv2-negative)]'}`}>
                            {formatCurrency(finalCap)}
                        </span>
                    </div>
                </td>

                <td
                    className={`py-3.5 px-4 text-right pv2-mono font-semibold whitespace-nowrap tabular-nums ${
                        isPositive ? 'text-[var(--pv2-positive)]' : 'text-[var(--pv2-negative)]'
                    }`}
                >
                    {isPositive ? '+' : ''}
                    {formatCurrency(pnl)}
                </td>

                <td className="py-3.5 px-5 text-right">
                    <button
                        id={`hist-share-btn-${pos.symbol}`}
                        type="button"
                        onClick={() => setIsShareOpen(true)}
                        aria-label={`Compartir posición ${displayTicker}`}
                        title="Compartir resultado"
                        className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[var(--pv2-line)] bg-white/[0.02] hover:bg-white/[0.08] text-[var(--pv2-muted)] hover:text-white transition-colors cursor-pointer"
                    >
                        <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                </td>
            </tr>

            <ShareCardModal
                isOpen={isShareOpen}
                onClose={() => setIsShareOpen(false)}
                position={pos}
                isHistorical={true}
                userName={userName}
            />
        </>
    )
}
