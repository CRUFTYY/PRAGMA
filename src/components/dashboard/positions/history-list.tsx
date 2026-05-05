'use client'

import { formatCurrency, EnrichedTransaction } from '@/lib/finance'

export function HistoryList({ transactions }: { transactions: EnrichedTransaction[] }) {
    // Sort transactions by date descending (newest first)
    const recentTx = [...transactions].sort((a, b) => new Date(b.executed_at).getTime() - new Date(a.executed_at).getTime()).slice(0, 5)

    if (recentTx.length === 0) return null;

    return (
        <div className="w-full mt-8">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-zinc-800">
                <h2 className="text-lg font-bold text-white tracking-tight">Historial Reciente</h2>
                <button className="text-emerald-400 text-sm font-semibold flex items-center gap-1 hover:text-emerald-300 transition-colors">
                    Ver Todo <span className="text-lg leading-none">&rarr;</span>
                </button>
            </div>

            <div className="flex flex-col gap-1">
                {recentTx.map((tx) => {
                    const type = tx.transaction_type || tx.type;
                    const isBuy = type === 'BUY' || type === 'DEPOSIT';
                    const isSell = type === 'SELL' || type === 'WITHDRAWAL';
                    const symbol = tx.asset_symbol || tx.symbol;
                    
                    const totalValue = (tx.quantity || 0) * (tx.price_per_unit || 0);

                    // Map transaction types to strings
                    let typeString = 'OTRO';
                    if (isBuy) typeString = 'COMPRA';
                    if (isSell) typeString = 'VENTA';
                    if (type === 'DIVIDEND') typeString = 'DIVIDENDO';

                    return (
                        <div key={tx.id} className="grid grid-cols-4 items-center px-4 py-4 hover:bg-white/[0.02] rounded-xl transition-colors border-b border-transparent hover:border-zinc-800/50">
                            {/* Date */}
                            <div className="text-sm font-mono text-zinc-400">
                                {new Date(tx.executed_at).toLocaleString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).replace(',', '')}
                            </div>
                            
                            {/* Asset */}
                            <div className="flex items-center gap-3">
                                {tx.asset_type !== 'FIAT' ? (
                                    <div className="w-6 h-6 rounded bg-white flex items-center justify-center overflow-hidden flex-shrink-0">
                                        <img 
                                            src={`https://storage.googleapis.com/iex/api/logos/${symbol}.png`}
                                            alt={symbol}
                                            className="w-full h-full object-contain p-0.5"
                                            onError={(e) => {
                                                const target = e.target as HTMLImageElement;
                                                target.src = `https://ui-avatars.com/api/?name=${symbol}&background=121212&color=fff&size=64`;
                                            }}
                                        />
                                    </div>
                                ) : (
                                    <div className="w-6 h-6 rounded bg-zinc-800 flex items-center justify-center flex-shrink-0 text-[10px] font-bold text-white">
                                        FIAT
                                    </div>
                                )}
                                <span className="font-bold text-white">{symbol}</span>
                            </div>

                            {/* Type Badge */}
                            <div className="flex justify-start">
                                <span className={`px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded border ${
                                    isBuy ? 'bg-[#064E3B] text-[#10B981] border-[#047857]' 
                                    : isSell ? 'bg-[#7F1D1D] text-[#EF4444] border-[#B91C1C]'
                                    : 'bg-zinc-800 text-zinc-300 border-zinc-600'
                                }`}>
                                    {typeString}
                                </span>
                            </div>

                            {/* Values */}
                            <div className="flex justify-end items-center gap-8 font-mono text-sm">
                                <div className="text-zinc-300 text-right min-w-[80px]">
                                    {tx.quantity} <span className="text-zinc-500">un.</span>
                                </div>
                                <div className="text-white font-bold text-right min-w-[100px]">
                                    {formatCurrency(totalValue)}
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
