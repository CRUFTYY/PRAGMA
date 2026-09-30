import { ArrowUpRight, DollarSign } from 'lucide-react'
import { cleanSymbol } from '@/lib/utils'

type DividendAsset = {
    symbol: string
    quantity: number
    dividendPerShare: number
    nextPaymentDate?: string | null
}

interface DividendCardProps {
    assets: DividendAsset[]
}

export function DividendCard({ assets }: DividendCardProps) {
    // Calculate total annual income
    const totalIncome = assets.reduce((sum, asset) => sum + (asset.quantity * asset.dividendPerShare), 0)

    // Sort by total payout to find top payers
    const topPayers = [...assets]
        .filter(a => a.dividendPerShare > 0)
        .map(a => ({ ...a, totalPayout: a.quantity * a.dividendPerShare }))
        .sort((a, b) => b.totalPayout - a.totalPayout)
        .slice(0, 3)

    return (
        <div className="p-6 rounded-3xl border border-white/5 bg-zinc-900/50 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-wider">Ingreso Pasivo Estimado</h3>
                    <p className="text-xs text-zinc-400 mt-1">Base Anual (TTM)</p>
                </div>
                <div className="p-3 bg-emerald-500/10 rounded-xl">
                    <DollarSign className="w-5 h-5 text-emerald-400" />
                </div>
            </div>

            <div>
                <div className="text-3xl font-bold text-emerald-400 font-mono tracking-tight">
                    ${totalIncome.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <p className="text-xs text-zinc-400 mt-2">
                    Proyección anual basada en dividendos declarados recientemente.
                </p>
            </div>

            {topPayers.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-white/5">
                    <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Top Payers</p>
                    {topPayers.map(asset => (
                        <div key={asset.symbol} className="flex items-center justify-between text-sm">
                            <div className="flex flex-col">
                                <span className="font-bold text-white">{cleanSymbol(asset.symbol)}</span>
                                {asset.nextPaymentDate && (
                                    <span className="text-[10px] text-zinc-400">Prox: {asset.nextPaymentDate}</span>
                                )}
                            </div>
                            <div className="flex flex-col items-end">
                                <div className="flex items-center gap-2">
                                    <span className="text-zinc-400 text-xs">{asset.quantity.toFixed(2)} acc.</span>
                                    <span className="text-emerald-400 font-mono font-bold">
                                        +${asset.totalPayout.toFixed(2)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {topPayers.length === 0 && (
                <div className="pt-4 border-t border-white/5 text-center py-4">
                    <p className="text-xs text-zinc-400 italic">No se detectaron activos con dividendos.</p>
                </div>
            )}
        </div>
    )
}
