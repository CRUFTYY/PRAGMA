'use client'

import { AssetLogo } from '@/components/ui/asset-logo'
import { PrivacyMask } from '@/components/ui/privacy-mask'
import { formatCurrency } from '@/lib/finance'
import Decimal from 'decimal.js'

interface AssetsWidgetProps {
    positions: any[]
    currency: 'USD' | 'ARS'
    getRate: (type: string) => number
}

export function AssetsWidget({ positions, currency, getRate }: AssetsWidgetProps) {
    const formatMoney = (amount: any) => {
        return formatCurrency(new Decimal(amount).toNumber(), currency)
    }

    return (
        <div className="w-full">
            <table className="w-full text-left text-sm">
                <thead className="bg-white/5 text-zinc-500 uppercase tracking-widest text-[10px] font-bold">
                    <tr>
                        <th className="p-4 font-bold text-white">Activo</th>
                        <th className="p-4 text-right hidden md:table-cell">Cantidad</th>
                        <th className="p-4 text-right hidden lg:table-cell">Precio Prom.</th>
                        <th className="p-4 text-right font-mono hidden lg:table-cell">Mercado</th>
                        <th className="p-4 text-right">Valor ({currency})</th>
                        <th className="p-4 text-right">PNL %</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                    {positions.map((pos) => {
                        const displayValue = currency === 'USD' ? pos.currentValue : (pos as any).currentValueARS

                        const displayPrice = currency === 'USD' ? (pos.currentPrice || 0) : new Decimal(pos.currentPrice || 0).times(getRate(pos.type)).toNumber()
                        const displayCost = currency === 'USD' ? pos.averageCost : new Decimal(pos.averageCost).times(getRate(pos.type)).toNumber()

                        const isCash = pos.symbol === 'Liquidez';

                        return (
                            <tr key={pos.symbol} className="hover:bg-white/[0.03] transition-colors group">
                                <td className="p-4 font-bold text-white uppercase flex items-center gap-3">
                                    {isCash ?
                                        <div className="w-8 h-8 rounded-lg bg-green-500/20 text-green-400 flex items-center justify-center font-bold">$</div>
                                        : <AssetLogo symbol={pos.symbol} type={pos.type as 'STOCK' | 'CRYPTO' | 'FIAT'} className="w-8 h-8 rounded-lg" />
                                    }
                                    {pos.symbol}
                                </td>
                                <td className="p-4 text-right font-mono text-zinc-300 hidden md:table-cell">{isCash ? '-' : pos.quantity}</td>
                                <td className="p-4 text-right font-mono text-zinc-500 hidden lg:table-cell">
                                    {isCash ? '-' : <PrivacyMask value={formatCurrency(displayCost, currency)} blur={false} />}
                                </td>
                                <td className="p-4 text-right font-mono text-zinc-300 hidden lg:table-cell">
                                    {isCash ? '1.00' : <PrivacyMask value={formatCurrency(displayPrice, currency)} blur={false} />}
                                </td>
                                <td className="p-4 text-right font-mono text-white font-bold">
                                    <PrivacyMask value={formatMoney(displayValue)} />
                                </td>
                                <td className={`p-4 text-right font-mono ${pos.unrealizedPLPercent?.gte(0) ? 'text-green-400' : 'text-red-400'}`}>
                                    {isCash ? '-' : <>{pos.unrealizedPLPercent?.gte(0) ? '+' : ''}{pos.unrealizedPLPercent?.toFixed(2)}%</>}
                                </td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </div>
    )
}
