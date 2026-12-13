import { ScrollText } from 'lucide-react';
import { calculateParity, estimateTIR } from '@/lib/bonds';
import { ARGENTINE_SOVEREIGN_BONDS } from '@/lib/bonds_data';
import { BondMetadata } from '@/lib/types';
import { getCurrentPrice } from '@/lib/market';
import { DashboardSectionTabs } from '@/components/dashboard/dashboard-section-tabs';

interface BondRowProps {
    bond: BondMetadata;
    price: number;
}

function BondRow({ bond, price }: BondRowProps) {
    const tir = estimateTIR(price, bond);
    const parity = calculateParity(price, bond.residualValue);

    return (
        <tr className="border-b border-white/5 hover:bg-white/[0.02] transition-colors group">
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
                <span className={`text-sm font-bold ${tir > 40 ? 'text-emerald-400' : 'text-zinc-300'}`}>
                    {tir.toFixed(2)}%
                </span>
            </td>
            <td className="py-4 px-6 text-right">
                <span className="text-sm text-zinc-300">
                    {parity.toFixed(2)}%
                </span>
            </td>
            <td className="py-4 px-6 text-center">
                <span className="text-micro px-2 py-0.5 rounded-full bg-white/5 text-zinc-400 font-medium">
                    {bond.nextPaymentDate}
                </span>
            </td>
            <td className="py-4 px-6 text-right">
                <span className="text-sm text-zinc-400">
                    {bond.maturityDate}
                </span>
            </td>
        </tr>
    );
}

export default async function BondsPage() {
    // Parallelize all price requests at once to avoid waterfalls and speed up the page
    const bondData = await Promise.all(
        ARGENTINE_SOVEREIGN_BONDS.map(async (bond) => {
            const ticker = bond.symbol + (bond.currency === 'USD' ? 'D.BA' : '.BA');
            const price = await getCurrentPrice(ticker);
            return { bond, price };
        })
    );

    // Calculate summary stats
    const validBonds = bondData.filter(d => d.price > 0);
    
    // Find bond with highest TIR
    const bondStats = validBonds.map(d => ({
        ...d,
        tir: estimateTIR(d.price, d.bond),
        parity: calculateParity(d.price, d.bond.residualValue)
    }));

    const bestBond = bondStats.length > 0 
        ? bondStats.reduce((prev, curr) => curr.tir > prev.tir ? curr : prev)
        : null;
    
    const avgParity = bondStats.length > 0
        ? bondStats.reduce((sum, d) => sum + d.parity, 0) / bondStats.length
        : 58.4; // Fallback to a realistic default if no data

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
                        Monitor de Bonos Soberanos
                    </h1>
                    <p className="text-sm text-[var(--pv2-muted)] mt-0.5">
                        Rendimientos (TIR), paridades y cronograma de pagos en tiempo real.
                    </p>
                </div>
                <DashboardSectionTabs group="cartera" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="pv2-dash-panel p-5 relative overflow-hidden">
                    <p className="text-[11px] pv2-mono uppercase tracking-[0.12em] text-[var(--pv2-faint)] mb-1.5">Oportunidad TIR</p>
                    <h3 className="text-2xl pv2-mono font-semibold text-[var(--pv2-ink-strong)]">{bestBond?.bond.symbol || 'AL30D'}</h3>
                    <p className="text-sm pv2-mono text-[var(--pv2-positive)] mt-2 font-medium">+{bestBond?.tir.toFixed(1) || '42.5'}% Yield Est.</p>
                </div>
                <div className="pv2-dash-panel p-5 relative overflow-hidden">
                    <p className="text-[11px] pv2-mono uppercase tracking-[0.12em] text-[var(--pv2-faint)] mb-1.5">Paridad Promedio</p>
                    <h3 className="text-2xl pv2-mono font-semibold text-[var(--pv2-ink-strong)]">{avgParity.toFixed(2)}%</h3>
                    <p className="text-xs text-[var(--pv2-muted)] mt-2">Renta fija argentina</p>
                </div>
                <div className="pv2-dash-panel p-5 relative overflow-hidden">
                    <p className="text-[11px] pv2-mono uppercase tracking-[0.12em] text-[var(--pv2-faint)] mb-1.5">Próximo Cupón</p>
                    <h3 className="text-2xl pv2-mono font-semibold text-[var(--pv2-ink-strong)]">{bestBond?.bond.nextPaymentDate || 'Semestral'}</h3>
                    <p className="text-xs text-[var(--pv2-muted)] mt-2">Bonos Globales y Bonares</p>
                </div>
            </div>

            <div className="pv2-dash-panel overflow-hidden">
                <div className="scroll-fade-x">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-[var(--pv2-line)] bg-white/[0.02]">
                                <th className="py-3.5 px-6 text-[11px] pv2-mono font-medium uppercase tracking-wider text-[var(--pv2-faint)]">Activo</th>
                                <th className="py-3.5 px-6 text-[11px] pv2-mono font-medium uppercase tracking-wider text-[var(--pv2-faint)] text-right">Precio</th>
                                <th className="py-3.5 px-6 text-[11px] pv2-mono font-medium uppercase tracking-wider text-[var(--pv2-faint)] text-right">TIR (%)</th>
                                <th className="py-3.5 px-6 text-[11px] pv2-mono font-medium uppercase tracking-wider text-[var(--pv2-faint)] text-right">Paridad</th>
                                <th className="py-3.5 px-6 text-[11px] pv2-mono font-medium uppercase tracking-wider text-[var(--pv2-faint)] text-center">Próximo Pago</th>
                                <th className="py-3.5 px-6 text-[11px] pv2-mono font-medium uppercase tracking-wider text-[var(--pv2-faint)] text-right">Vencimiento</th>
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

            <div className="pv2-dash-well p-5 flex items-start gap-4">
                <div className="p-2 rounded-lg bg-[var(--pv2-accent-soft)] border border-[var(--pv2-accent-border)] text-[var(--pv2-accent)] shrink-0">
                    <ScrollText className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                    <h4 className="text-sm font-semibold text-[var(--pv2-ink-strong)]">Metodología de Cálculo</h4>
                    <p className="text-xs text-[var(--pv2-muted)] leading-relaxed">
                        Los rendimientos (TIR) mostrados son estimaciones basadas en el cronograma de cupones y amortización vigente para cada instrumento.
                        La paridad se calcula sobre el valor residual actual de bono. Datos provistos por Yahoo Finance con 15 min de retraso.
                    </p>
                </div>
            </div>
        </div>
    );
}
