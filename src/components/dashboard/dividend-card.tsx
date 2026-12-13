import Decimal from 'decimal.js'
import { AssetLogo } from '@/components/ui/asset-logo'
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
    const payers = assets
        .filter((a) => a.dividendPerShare > 0)
        .map((a) => {
            const totalDec = new Decimal(a.quantity).times(a.dividendPerShare)
            return {
                ...a,
                totalPayout: totalDec.toDecimalPlaces(2).toNumber(),
            }
        })
        .sort((a, b) => b.totalPayout - a.totalPayout)

    const totalIncome = payers
        .reduce((sum, a) => sum.plus(a.totalPayout), new Decimal(0))
        .toDecimalPlaces(2)
        .toNumber()

    return (
        <div className="pv2-dash-panel p-4 sm:p-6 space-y-5 h-full flex flex-col justify-between">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                        Calendario estimado de dividendos
                    </h2>
                    <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                        Flujo anual proyectado sobre tus CEDEARs y acciones pagadoras (TTM).
                    </p>
                </div>
                <span className="pv2-sensitive pv2-mono text-sm font-semibold text-[var(--pv2-positive)] shrink-0">
                    US$ {totalIncome.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / año
                </span>
            </div>

            {payers.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--pv2-line)] bg-white/[0.02] p-8 text-center my-auto space-y-1.5">
                    <p className="text-sm font-medium text-[var(--pv2-ink-strong)]">
                        Sin tenencias pagadoras de dividendos detectadas
                    </p>
                    <p className="text-xs text-[var(--pv2-muted)]">
                        Al sumar acciones o CEDEARs distribuidores (SPY, KO, AAPL, MSFT) verás acá sus cobros estimados.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {payers.slice(0, 6).map((asset) => {
                        const sym = cleanSymbol(asset.symbol)
                        return (
                            <div
                                key={asset.symbol}
                                className="pv2-dash-well p-4 space-y-2"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <AssetLogo symbol={sym} type="STOCK" className="w-6 h-6 shrink-0" />
                                        <span className="pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)] truncate">
                                            {sym}
                                        </span>
                                    </div>
                                    <span className="pv2-mono text-[11px] text-[var(--pv2-muted)] shrink-0">
                                        {asset.quantity.toLocaleString('es-AR', { maximumFractionDigits: 2 })} acc.
                                    </span>
                                </div>
                                <p className="pv2-sensitive pv2-mono text-base font-semibold text-[var(--pv2-positive)]">
                                    +US$ {asset.totalPayout.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </p>
                                <p className="text-[11px] text-[var(--pv2-muted)]">
                                    {asset.nextPaymentDate ? `Próx. est.: ${asset.nextPaymentDate}` : 'Distribución periódica TTM'}
                                </p>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
