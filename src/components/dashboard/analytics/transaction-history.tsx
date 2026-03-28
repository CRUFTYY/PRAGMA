'use client'

import React from 'react'
import { formatCurrency } from '@/lib/finance'
import { PrivacyMask } from '@/components/ui/privacy-mask'

interface Transaction {
    id?: string
    transaction_type: string
    executed_at: string
    quantity: number
    price_per_unit: number
}

interface Props {
    transactions: Transaction[]
}

export function TransactionHistory({ transactions }: Props) {
    return (
        <div className="bg-[#0A0A0B] border border-white/[0.04] rounded-2xl p-5 flex flex-col h-full min-h-[380px]">
            <h3 className="text-[10px] font-black uppercase tracking-[0.15em] text-zinc-600 mb-5 pb-3 border-b border-white/[0.04]">
                Actividad Reciente
            </h3>
            <div className="flex flex-col gap-5 overflow-y-auto custom-scrollbar pr-1 flex-1">
                {transactions.length > 0 ? (
                    transactions.slice(0, 15).map((tx, idx) => {
                        const type = tx.transaction_type
                        const isBuy = type === 'BUY' || type === 'DEPOSIT' || type === 'ADJUSTMENT'
                        const total = (tx.quantity || 0) * (tx.price_per_unit || 0)
                        
                        return (
                            <div key={tx.id || idx} className="flex justify-between items-start group">
                                <div className="flex flex-col">
                                    <span className={`text-[10px] font-black uppercase tracking-widest mb-0.5 ${
                                        isBuy ? 'text-emerald-400' : 'text-rose-400'
                                    }`}>
                                        {type === 'ADJUSTMENT' ? 'AJUSTE' : isBuy ? 'COMPRA' : 'VENTA'}
                                    </span>
                                    <span className="text-[9px] font-mono text-zinc-700 group-hover:text-zinc-500 transition-colors">
                                        {new Date(tx.executed_at).toLocaleDateString('es-ES', { 
                                            day: '2-digit', month: 'short', year: 'numeric'
                                        })}
                                    </span>
                                </div>
                                <div className="flex flex-col items-end text-right">
                                    <span className="text-[11px] font-bold font-mono text-zinc-300 mb-0.5">
                                        {tx.quantity} @ <PrivacyMask value={formatCurrency(tx.price_per_unit || 0)} />
                                    </span>
                                    <span className="text-[10px] font-mono text-zinc-600">
                                        <PrivacyMask value={formatCurrency(total)} />
                                    </span>
                                </div>
                            </div>
                        )
                    })
                ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-center flex-1">
                        <div className="text-zinc-800 text-2xl mb-2">📋</div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-700">Sin transacciones</p>
                        <p className="text-[9px] text-zinc-800 mt-1">No hay operaciones registradas para este activo</p>
                    </div>
                )}
            </div>
        </div>
    )
}
