import { ScrollText, TrendingUp, DollarSign, Wallet } from 'lucide-react'
import { calculateParity, estimateTIR } from '@/lib/bonds'
import { ARGENTINE_SOVEREIGN_BONDS } from '@/lib/bonds_data'
import { MOCK_BOND_PRICES } from '../_mock-views'

export default function MockBondsPage() {
    const rows = ARGENTINE_SOVEREIGN_BONDS.map(bond => {
        const price = MOCK_BOND_PRICES[bond.symbol] ?? 0
        return {
            bond,
            price,
            tir: estimateTIR(price, bond),
            parity: calculateParity(price, bond.residualValue),
        }
    })

    const best = rows.reduce((prev, curr) => (curr.tir > prev.tir ? curr : prev))
    const avgParity = rows.reduce((sum, r) => sum + r.parity, 0) / rows.length

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Bonos y Renta Fija</h1>
                <p className="text-zinc-400">TIR, paridad y próximos pagos de los bonos soberanos argentinos.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 rounded-2xl bg-surface border border-white/5 shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <TrendingUp className="w-12 h-12" />
                    </div>
                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1">Oportunidad TIR</p>
                    <h3 className="text-2xl font-black text-white">{best.bond.symbol}</h3>
                    <p className="text-sm text-emerald-400 mt-2 font-medium">+{best.tir.toFixed(1)}% Yield Est.</p>
                </div>
                <div className="p-6 rounded-2xl bg-surface border border-white/5 shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <DollarSign className="w-12 h-12" />
                    </div>
                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1">Paridad Promedio</p>
                    <h3 className="text-2xl font-black text-white">{avgParity.toFixed(2)}%</h3>
                    <p className="text-sm text-zinc-500 mt-2 font-medium">Riesgo Soberano</p>
                </div>
                <div className="p-6 rounded-2xl bg-surface border border-white/5 shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Wallet className="w-12 h-12" />
                    </div>
                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1">Próximo Cupón</p>
                    <h3 className="text-2xl font-black text-white">09 Jul 2026</h3>
                    <p className="text-sm text-zinc-500 mt-2 font-medium">Bonos Globales/Hard</p>
                </div>
            </div>

            <div className="rounded-3xl border border-white/5 bg-surface shadow-2xl overflow-hidden">
                <div className="scroll-fade-x">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-white/5 bg-white/[0.01]">
                                <th className="py-4 px-6 text-micro font-black uppercase tracking-widest text-zinc-500">Activo</th>
                                <th className="py-4 px-6 text-micro font-black uppercase tracking-widest text-zinc-500 text-right">Precio</th>
                                <th className="py-4 px-6 text-micro font-black uppercase tracking-widest text-zinc-500 text-right">TIR (%)</th>
                                <th className="py-4 px-6 text-micro font-black uppercase tracking-widest text-zinc-500 text-right">Paridad</th>
                                <th className="py-4 px-6 text-micro font-black uppercase tracking-widest text-zinc-500 text-center">Próximo Pago</th>
                                <th className="py-4 px-6 text-micro font-black uppercase tracking-widest text-zinc-500 text-right">Vencimiento</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map(({ bond, price, tir, parity }) => (
                                <tr key={bond.symbol} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors group">
                                    <td className="py-4 px-6">
                                        <div className="flex flex-col">
                                            <span className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">{bond.symbol}</span>
                                            <span className="text-micro text-zinc-500 uppercase tracking-tighter">{bond.name}</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6 text-right">
                                        <span className="text-sm font-mono text-zinc-300">
                                            {bond.currency === 'USD' ? 'u$s ' : '$ '}
                                            {price.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                                        </span>
                                    </td>
                                    <td className="py-4 px-6 text-right">
                                        <span className={`text-sm font-bold ${tir > 40 ? 'text-emerald-400' : 'text-zinc-300'}`}>{tir.toFixed(2)}%</span>
                                    </td>
                                    <td className="py-4 px-6 text-right">
                                        <span className="text-sm text-zinc-300">{parity.toFixed(2)}%</span>
                                    </td>
                                    <td className="py-4 px-6 text-center">
                                        <span className="text-micro px-2 py-0.5 rounded-full bg-white/5 text-zinc-400 font-medium">{bond.nextPaymentDate}</span>
                                    </td>
                                    <td className="py-4 px-6 text-right">
                                        <span className="text-sm text-zinc-400">{bond.maturityDate}</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="p-6 rounded-2xl bg-info-500/5 border border-info-500/10 flex items-start gap-4">
                <div className="p-2 rounded-lg bg-info-500/10 text-info-400">
                    <ScrollText className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                    <h4 className="text-sm font-bold text-white">Metodología de Cálculo</h4>
                    <p className="text-xs text-zinc-500 leading-relaxed">
                        Los rendimientos (TIR) mostrados son estimaciones basadas en el cronograma de cupones y amortización vigente para cada instrumento.
                        La paridad se calcula sobre el valor residual actual de bono. Datos provistos por Yahoo Finance con 15 min de retraso.
                    </p>
                </div>
            </div>
        </div>
    )
}
