'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { Pencil, FileSpreadsheet, Plus } from 'lucide-react'
import { formatCurrency } from '@/lib/finance'
import { TransactionDeleteButton } from '@/components/dashboard/transaction-delete-button'
import { EditTransactionForm } from '@/components/dashboard/edit-transaction-form'
import { CsvImporter } from '@/components/dashboard/csv-importer'
import Link from 'next/link'

interface TransactionsListProps {
    transactions: any[]
    portfolios: { id: string, name: string }[]
}

export function TransactionsList({ transactions, portfolios }: TransactionsListProps) {
    const [editingTx, setEditingTx] = useState<any | null>(null)
    const [showImporter, setShowImporter] = useState(false)

    return (
        <>
            <div className="flex justify-between items-center mb-6">
                <div className="flex gap-3">
                    <Link
                        href="/dashboard/transactions/add"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-white text-black text-sm font-bold rounded-full hover:bg-zinc-200 transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        Nueva Transacción
                    </Link>
                    <button
                        onClick={() => setShowImporter(true)}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 text-white text-sm font-bold rounded-full hover:bg-zinc-800 transition-colors"
                    >
                        <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
                        Importar CSV
                    </button>
                </div>
            </div>

            <div className="border border-white/5 rounded-2xl overflow-hidden bg-stone-950/20 backdrop-blur-xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm min-w-[800px]">
                        <thead className="bg-white/5 text-zinc-500 uppercase tracking-widest text-[10px] font-bold">
                            <tr>
                                <th className="p-4 md:p-5">Fecha</th>
                                <th className="p-4 md:p-5">Activo</th>
                                <th className="p-4 md:p-5 text-center">Tipo</th>
                                <th className="p-4 md:p-5 text-right">Cantidad</th>
                                <th className="p-4 md:p-5 text-right">Precio Unit.</th>
                                <th className="p-4 md:p-5 text-right">Total</th>
                                <th className="p-4 md:p-5">Portafolio</th>
                                <th className="p-4 md:p-5 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {transactions?.map((tx) => (
                                <tr key={tx.id} className="hover:bg-white/[0.03] transition-colors group">
                                    <td className="p-4 md:p-5 text-zinc-400 font-mono text-[10px] md:text-xs">
                                        {format(new Date(tx.executed_at), 'dd MMM yyyy HH:mm', { locale: es })}
                                    </td>
                                    <td className="p-4 md:p-5">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-white uppercase">{tx.asset_symbol}</span>
                                            <span className="text-[8px] text-zinc-600 font-bold uppercase">{tx.asset_type}</span>
                                        </div>
                                    </td>
                                    <td className="p-4 md:p-5 text-center">
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${tx.transaction_type === 'BUY' ? 'bg-green-500/10 text-green-400' :
                                            tx.transaction_type === 'SELL' ? 'bg-red-500/10 text-red-400' :
                                                'bg-blue-500/10 text-blue-400'
                                            }`}>
                                            {tx.transaction_type}
                                        </span>
                                    </td>
                                    <td className="p-4 md:p-5 text-right font-mono text-zinc-300 tabular-nums">
                                        {tx.quantity}
                                    </td>
                                    <td className="p-4 md:p-5 text-right font-mono text-zinc-500 tabular-nums">
                                        {tx.price_per_unit ? formatCurrency(tx.price_per_unit) : '-'}
                                    </td>
                                    <td className="p-4 md:p-5 text-right font-mono text-white tabular-nums font-bold">
                                        {tx.price_per_unit ? formatCurrency(tx.quantity * tx.price_per_unit) : '-'}
                                    </td>
                                    <td className="p-4 md:p-5 text-zinc-500 text-xs">
                                        <div className="truncate max-w-[100px]">{tx.portfolios?.name}</div>
                                    </td>
                                    <td className="p-4 md:p-5 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                onClick={() => setEditingTx(tx)}
                                                className="p-2 text-zinc-500 hover:text-white transition-colors rounded-lg hover:bg-white/5"
                                            >
                                                <Pencil className="w-4 h-4" />
                                            </button>
                                            <TransactionDeleteButton id={tx.id} />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {(!transactions || transactions.length === 0) && (
                                <tr>
                                    <td colSpan={8} className="p-12 text-center text-zinc-500 italic">
                                        No se encontraron transacciones.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {editingTx && (
                <EditTransactionForm
                    key={editingTx.id}
                    transaction={editingTx}
                    isOpen={!!editingTx}
                    onClose={() => setEditingTx(null)}
                />
            )}

            {showImporter && (
                <CsvImporter
                    portfolios={portfolios}
                    onClose={() => setShowImporter(false)}
                />
            )}
        </>
    )
}
