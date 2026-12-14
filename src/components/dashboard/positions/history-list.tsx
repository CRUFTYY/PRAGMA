'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { formatCurrency, EnrichedTransaction } from '@/lib/finance'
import { cleanSymbol } from '@/lib/utils'
import { AssetLogo } from '@/components/ui/asset-logo'
import { toLogoKind } from '@/lib/dashboard-presenter'

export function HistoryList({ transactions }: { transactions: EnrichedTransaction[] }) {
    const recentTx = [...transactions]
        .sort((a, b) => new Date(b.executed_at).getTime() - new Date(a.executed_at).getTime())
        .slice(0, 6)

    if (recentTx.length === 0) return null

    return (
        <section className="pv2-dash-panel overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--pv2-line)] flex items-center justify-between gap-3">
                <div>
                    <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                        Últimas operaciones
                    </h2>
                    <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                        Movimientos más recientes cargados en tu cartera.
                    </p>
                </div>
                <Link
                    href="/dashboard/transactions"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--pv2-accent)] hover:underline shrink-0"
                >
                    <span>Ver todas</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                    <thead>
                        <tr className="border-b border-[var(--pv2-line)] text-[11px] text-[var(--pv2-faint)]">
                            <th className="py-2.5 px-5 font-medium">Fecha</th>
                            <th className="py-2.5 px-4 font-medium">Activo</th>
                            <th className="py-2.5 px-4 font-medium">Tipo</th>
                            <th className="py-2.5 px-4 font-medium text-right">Cantidad</th>
                            <th className="py-2.5 px-5 font-medium text-right">Monto</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--pv2-line-soft)]">
                        {recentTx.map((tx) => {
                            const type = tx.transaction_type || tx.type
                            const isBuy = type === 'BUY' || type === 'DEPOSIT' || type === 'TRANSFER_IN'
                            const isSell = type === 'SELL' || type === 'WITHDRAWAL' || type === 'TRANSFER_OUT'
                            const rawSymbol = tx.asset_symbol || tx.symbol || ''
                            const displayTicker = cleanSymbol(rawSymbol)
                            const totalValue = (tx.quantity || 0) * (tx.price_per_unit || 0)

                            let typeLabel = 'Ajuste'
                            if (type === 'BUY') typeLabel = 'Compra'
                            else if (type === 'SELL') typeLabel = 'Venta'
                            else if (type === 'DIVIDEND') typeLabel = 'Dividendo'
                            else if (type === 'DEPOSIT' || type === 'TRANSFER_IN') typeLabel = 'Ingreso'
                            else if (type === 'WITHDRAWAL' || type === 'TRANSFER_OUT') typeLabel = 'Egreso'

                            return (
                                <tr key={tx.id} className="hover:bg-white/[0.025] transition-colors">
                                    <td className="py-3 px-5 pv2-mono text-[var(--pv2-muted)] whitespace-nowrap">
                                        {new Date(tx.executed_at).toLocaleDateString('es-AR', {
                                            day: '2-digit',
                                            month: 'short',
                                            year: '2-digit',
                                        })}
                                    </td>
                                    <td className="py-3 px-4">
                                        <div className="flex items-center gap-2.5">
                                            <AssetLogo
                                                symbol={rawSymbol}
                                                type={toLogoKind(tx.asset_type, rawSymbol)}
                                                className="w-6 h-6 shrink-0"
                                            />
                                            <span className="pv2-mono font-semibold text-[var(--pv2-ink-strong)]">
                                                {displayTicker}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="py-3 px-4">
                                        <span
                                            className={`pv2-mono text-[10px] font-semibold px-2 py-0.5 rounded ${
                                                isBuy
                                                    ? 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]'
                                                    : isSell
                                                      ? 'bg-[var(--pv2-negative-soft)] text-[var(--pv2-negative)]'
                                                      : 'bg-white/[0.07] text-[var(--pv2-ink)]'
                                            }`}
                                        >
                                            {typeLabel}
                                        </span>
                                    </td>
                                    <td className="py-3 px-4 text-right pv2-mono text-[var(--pv2-ink)] whitespace-nowrap tabular-nums">
                                        {Number(tx.quantity).toLocaleString('es-AR', { maximumFractionDigits: 4 })} u.
                                    </td>
                                    <td className="py-3 px-5 text-right pv2-mono font-semibold text-[var(--pv2-ink-strong)] whitespace-nowrap tabular-nums">
                                        {formatCurrency(totalValue)}
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        </section>
    )
}
