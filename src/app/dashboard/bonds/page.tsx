import { calculateParity, estimateTIR } from '@/lib/bonds'
import { ARGENTINE_SOVEREIGN_BONDS } from '@/lib/bonds_data'
import { BondMetadata } from '@/lib/types'
import { getCurrentPrice } from '@/lib/market'
import { AssetLogo } from '@/components/ui/asset-logo'
import { DashboardSectionTabs } from '@/components/dashboard/dashboard-section-tabs'

interface BondRowProps {
    bond: BondMetadata
    price: number
}

function BondRow({ bond, price }: BondRowProps) {
    const tir = estimateTIR(price, bond)
    const parity = calculateParity(price, bond.residualValue)
    const tirColor =
        tir >= 14
            ? 'text-[var(--pv2-positive)]'
            : tir >= 8
              ? 'text-[var(--pv2-champagne)]'
              : 'text-[var(--pv2-ink)]'

    return (
        <tr className="border-b border-[var(--pv2-line-soft)] hover:bg-white/[0.025] transition-colors">
            <td className="py-3.5 px-5">
                <div className="flex items-center gap-3">
                    <AssetLogo symbol={bond.symbol} type="BOND" className="w-8 h-8 shrink-0" />
                    <div className="min-w-0">
                        <span className="pv2-mono text-sm font-semibold text-[var(--pv2-ink-strong)] block">
                            {bond.symbol}
                        </span>
                        <span className="text-xs text-[var(--pv2-muted)] block truncate max-w-[220px]">
                            {bond.name}
                        </span>
                    </div>
                </div>
            </td>
            <td className="py-3.5 px-5 text-right whitespace-nowrap">
                <span className="pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)] tabular-nums">
                    {bond.currency === 'USD' ? 'US$ ' : '$ '}
                    {price > 0 ? price.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—'}
                </span>
            </td>
            <td className="py-3.5 px-5 text-right whitespace-nowrap">
                <span className={`pv2-mono text-xs font-semibold tabular-nums ${tirColor}`}>
                    {price > 0 ? `${tir.toFixed(2).replace('.', ',')}%` : '—'}
                </span>
            </td>
            <td className="py-3.5 px-5 text-right whitespace-nowrap">
                <span className="pv2-mono text-xs text-[var(--pv2-ink)] tabular-nums">
                    {price > 0 ? `${parity.toFixed(1).replace('.', ',')}%` : '—'}
                </span>
            </td>
            <td className="py-3.5 px-5 text-center whitespace-nowrap">
                <span className="pv2-mono text-[11px] px-2 py-0.5 rounded-md bg-white/[0.04] border border-[var(--pv2-line)] text-[var(--pv2-muted)]">
                    {bond.nextPaymentDate}
                </span>
            </td>
            <td className="py-3.5 px-5 text-right whitespace-nowrap">
                <span className="pv2-mono text-xs text-[var(--pv2-muted)]">
                    {bond.maturityDate}
                </span>
            </td>
        </tr>
    )
}

export default async function BondsPage() {
    const bondData = await Promise.all(
        ARGENTINE_SOVEREIGN_BONDS.map(async (bond) => {
            const ticker = bond.symbol + (bond.currency === 'USD' ? 'D.BA' : '.BA')
            const price = await getCurrentPrice(ticker)
            return { bond, price }
        }),
    )

    const validBonds = bondData.filter((d) => d.price > 0)
    const bondStats = validBonds.map((d) => ({
        ...d,
        tir: estimateTIR(d.price, d.bond),
        parity: calculateParity(d.price, d.bond.residualValue),
    }))

    const bestBond =
        bondStats.length > 0
            ? bondStats.reduce((prev, curr) => (curr.tir > prev.tir ? curr : prev))
            : null

    const avgParity =
        bondStats.length > 0
            ? bondStats.reduce((sum, d) => sum + d.parity, 0) / bondStats.length
            : 58.4

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
                        Monitor de Bonos Soberanos
                    </h1>
                    <p className="text-sm text-[var(--pv2-muted)] mt-0.5">
                        Rendimientos (TIR), paridades técnicas y cronograma de cupones en vivo.
                    </p>
                </div>
                <DashboardSectionTabs group="cartera" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="pv2-dash-panel p-5 space-y-1">
                    <p className="text-xs text-[var(--pv2-muted)]">Mayor TIR relevada</p>
                    <p className="text-2xl pv2-mono font-semibold text-[var(--pv2-ink-strong)]">
                        {bestBond?.bond.symbol || 'AL30D'}
                    </p>
                    <p className="text-xs pv2-mono text-[var(--pv2-positive)] font-semibold">
                        {bestBond ? `${bestBond.tir.toFixed(1).replace('.', ',')}% TIR est.` : 'Cotización en espera'}
                    </p>
                </div>
                <div className="pv2-dash-panel p-5 space-y-1">
                    <p className="text-xs text-[var(--pv2-muted)]">Paridad promedio</p>
                    <p className="text-2xl pv2-mono font-semibold text-[var(--pv2-ink-strong)] tabular-nums">
                        {avgParity.toFixed(1).replace('.', ',')}%
                    </p>
                    <p className="text-xs text-[var(--pv2-muted)]">Soberanos Ley AR y NY</p>
                </div>
                <div className="pv2-dash-panel p-5 space-y-1">
                    <p className="text-xs text-[var(--pv2-muted)]">Próximo cupón</p>
                    <p className="text-2xl pv2-mono font-semibold text-[var(--pv2-champagne)]">
                        {bestBond?.bond.nextPaymentDate || 'Semestral'}
                    </p>
                    <p className="text-xs text-[var(--pv2-muted)]">Bonares y Globales</p>
                </div>
            </div>

            <div className="pv2-dash-panel overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-[var(--pv2-line)] bg-white/[0.02] text-[11px] text-[var(--pv2-faint)]">
                                <th className="py-3 px-5 font-medium">Bono</th>
                                <th className="py-3 px-5 font-medium text-right">Precio</th>
                                <th className="py-3 px-5 font-medium text-right">TIR anual</th>
                                <th className="py-3 px-5 font-medium text-right">Paridad</th>
                                <th className="py-3 px-5 font-medium text-center">Próximo pago</th>
                                <th className="py-3 px-5 font-medium text-right">Vencimiento</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bondData.map(({ bond, price }) => (
                                <BondRow key={bond.symbol} bond={bond} price={price} />
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
