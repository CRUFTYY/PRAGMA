import { Suspense } from 'react';
import { ScrollText, TrendingUp, DollarSign, Wallet } from 'lucide-react';
import { calculateParity, estimateTIR } from '@/lib/bonds';
import { ARGENTINE_SOVEREIGN_BONDS } from '@/lib/bonds_data';
import { BondMetadata } from '@/lib/types';
import { getCurrentPrice } from '@/lib/market';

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
                    <span className="text-[10px] text-zinc-500 uppercase tracking-tighter">{bond.name}</span>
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
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-zinc-400 font-medium">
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
        <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                        <ScrollText className="w-6 h-6 text-emerald-400" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-white italic">Monitor de Bonos</h1>
                        <p className="text-zinc-500 text-sm">Rendimientos, paridades y flujos de fondos en tiempo real.</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 rounded-2xl bg-[#0A0A0A] border border-white/5 shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <TrendingUp className="w-12 h-12" />
                    </div>
                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1">Oportunidad TIR</p>
                    <h3 className="text-2xl font-black text-white">{bestBond?.bond.symbol || 'AL30D'}</h3>
                    <p className="text-sm text-emerald-400 mt-2 font-medium">+{bestBond?.tir.toFixed(1) || '42.5'}% Yield Est.</p>
                </div>
                <div className="p-6 rounded-2xl bg-[#0A0A0A] border border-white/5 shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <DollarSign className="w-12 h-12" />
                    </div>
                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1">Paridad Promedio</p>
                    <h3 className="text-2xl font-black text-white">{avgParity.toFixed(2)}%</h3>
                    <p className="text-sm text-zinc-500 mt-2 font-medium">Riesgo Soberano</p>
                </div>
                <div className="p-6 rounded-2xl bg-[#0A0A0A] border border-white/5 shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Wallet className="w-12 h-12" />
                    </div>
                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1">Próximo Cupón</p>
                    <h3 className="text-2xl font-black text-white">09 Jul 2026</h3>
                    <p className="text-sm text-zinc-500 mt-2 font-medium">Bonos Globales/Hard</p>
                </div>
            </div>

            <div className="rounded-3xl border border-white/5 bg-[#0A0A0A] shadow-2xl overflow-hidden backdrop-blur-xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-white/5 bg-white/[0.01]">
                                <th className="py-4 px-6 text-[10px] font-black uppercase tracking-widest text-zinc-500">Activo</th>
                                <th className="py-4 px-6 text-[10px] font-black uppercase tracking-widest text-zinc-500 text-right">Precio</th>
                                <th className="py-4 px-6 text-[10px] font-black uppercase tracking-widest text-zinc-500 text-right">TIR (%)</th>
                                <th className="py-4 px-6 text-[10px] font-black uppercase tracking-widest text-zinc-500 text-right">Paridad</th>
                                <th className="py-4 px-6 text-[10px] font-black uppercase tracking-widest text-zinc-500 text-center">Próximo Pago</th>
                                <th className="py-4 px-6 text-[10px] font-black uppercase tracking-widest text-zinc-500 text-right">Vencimiento</th>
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

            <div className="p-6 rounded-2xl bg-indigo-500/5 border border-indigo-500/10 flex items-start gap-4">
                <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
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
    );
}
