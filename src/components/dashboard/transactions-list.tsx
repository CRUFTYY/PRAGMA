'use client'

import { useState, Fragment } from 'react'
import { PrivacyMask } from '@/components/ui/privacy-mask'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { Pencil, FileSpreadsheet, Plus, BookOpen, FileText } from 'lucide-react'
import { AssetLogo } from '@/components/ui/asset-logo'
import { formatCurrency, formatPrice } from '@/lib/finance'
import { cleanSymbol } from '@/lib/utils'
import { TransactionDeleteButton } from '@/components/dashboard/transaction-delete-button'
import { EditTransactionForm } from '@/components/dashboard/edit-transaction-form'
import { CsvImporter } from '@/components/dashboard/csv-importer'
import { EmptyState } from '@/components/ui/empty-state'
import Link from 'next/link'

interface TransactionsListProps {
    transactions: any[]
    portfolios: { id: string, name: string }[]
}

export function TransactionsList({ transactions, portfolios }: TransactionsListProps) {
    const [editingTx, setEditingTx] = useState<any | null>(null)
    const [showImporter, setShowImporter] = useState(false)
    const [expandedTx, setExpandedTx] = useState<string | null>(null)
    const [expandedNote, setExpandedNote] = useState<string | null>(null)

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
                        className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--btn-bg-default)] border border-[var(--btn-border-default)] text-[var(--btn-text-hover)] text-sm font-bold rounded-full hover:bg-[var(--btn-bg-hover)] hover:border-[var(--btn-border-hover)] hover:-translate-y-0.5 shadow-[var(--btn-shadow-hover)] transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
                    >
                        <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
                        Importar CSV
                    </button>
                </div>
            </div>

            <div className="border border-[var(--widget-border)] rounded-[var(--widget-radius)] overflow-hidden bg-[var(--widget-bg)] shadow-[var(--widget-shadow)]">
                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left text-sm min-w-[800px]">
                        <thead className="bg-[var(--widget-header-bg)] text-[var(--text-tertiary)] uppercase tracking-widest text-[10px] font-bold">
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
                        <tbody className="divide-y divide-[var(--widget-border)]">
                            {transactions?.map((tx) => (
                                <Fragment key={tx.id}>
                                    <tr
                                        className="hover:bg-[var(--btn-bg-hover)] transition-colors duration-[var(--transition-base)] group cursor-pointer"
                                        onClick={() => setExpandedTx(expandedTx === tx.id ? null : tx.id)}
                                    >
                                        <td className="p-4 md:p-5 text-zinc-400 font-mono text-[10px] md:text-xs">
                                            {format(new Date(tx.executed_at), 'dd MMM yyyy HH:mm', { locale: es })}
                                        </td>
                                        <td className="p-4 md:p-5">
                                            <div className="flex items-center gap-3">
                                                <AssetLogo symbol={tx.asset_symbol} type={tx.asset_type as 'STOCK' | 'CRYPTO'} className="w-8 h-8 rounded-lg" />
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-white uppercase flex items-center gap-2">
                                                        {cleanSymbol(tx.asset_symbol)}
                                                        {tx.notes && <BookOpen className="w-3 h-3 text-emerald-400" />}
                                                    </span>
                                                    <span className="text-[10px] text-zinc-500 font-bold uppercase">{tx.asset_type}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4 md:p-5 text-center">
                                            <div className="flex items-center justify-center gap-1.5 flex-wrap">
                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${tx.transaction_type === 'BUY' ? 'bg-emerald-500/10 text-emerald-400' :
                                                    tx.transaction_type === 'SELL' ? 'bg-red-500/10 text-red-400' :
                                                        'bg-blue-500/10 text-blue-400'
                                                    }`}>
                                                    {tx.transaction_type}
                                                </span>
                                                {tx.is_short && (
                                                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-red-500/10 text-red-400">
                                                        SHORT
                                                    </span>
                                                )}
                                                {tx.leverage && Number(tx.leverage) > 1 && (
                                                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500/10 text-amber-400">
                                                        {Number(tx.leverage)}x
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="p-4 md:p-5 text-right font-mono text-zinc-300 tabular-nums">
                                            <PrivacyMask value={String(tx.quantity)} />
                                        </td>
                                        <td className="p-4 md:p-5 text-right font-mono text-zinc-500 tabular-nums">
                                            {tx.price_per_unit ? (
                                                <PrivacyMask
                                                    value={tx.currency === 'USD'
                                                        ? formatPrice(tx.price_per_unit)
                                                        : `${tx.price_per_unit.toLocaleString('en-US', { minimumFractionDigits: Math.abs(tx.price_per_unit) < 1 ? 4 : 2, maximumFractionDigits: Math.abs(tx.price_per_unit) < 1 ? 4 : 2 })} ${tx.currency}`}
                                                    blur={false}
                                                />
                                            ) : '-'}
                                        </td>
                                        <td className="p-4 md:p-5 text-right font-mono text-white tabular-nums font-bold">
                                            {tx.price_per_unit ? (
                                                <PrivacyMask 
                                                    value={tx.currency === 'USD'
                                                        ? formatCurrency(tx.leverage && Number(tx.leverage) > 1
                                                            ? (tx.quantity * tx.price_per_unit) / Number(tx.leverage)
                                                            : tx.quantity * tx.price_per_unit)
                                                        : `${(tx.quantity * tx.price_per_unit).toLocaleString()} ${tx.currency}`}
                                                />
                                            ) : '-'}
                                        </td>
                                        <td className="p-4 md:p-5 text-zinc-500 text-xs">
                                            <div className="truncate max-w-[100px]" title={tx.portfolios?.name}>{tx.portfolios?.name}</div>
                                        </td>
                                        <td className="p-4 md:p-5 text-right">
                                            <div className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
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
                                    {expandedTx === tx.id && tx.notes && (
                                        <tr className="bg-[var(--btn-bg-default)]">
                                            <td colSpan={8} className="p-4 md:p-6 relative">
                                                <div className="absolute left-0 top-0 bottom-0 w-1 bg-green-500/50"></div>
                                                <div className="ml-4 space-y-2">
                                                    <div className="flex items-center gap-2 text-emerald-400 text-[10px] uppercase tracking-widest font-bold">
                                                        <BookOpen className="w-3 h-3" /> Tesis de Inversión
                                                    </div>
                                                    <p className="text-sm font-mono text-zinc-300 leading-relaxed max-w-4xl">
                                                        {tx.notes}
                                                    </p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </Fragment>
                            ))}
                            {(!transactions || transactions.length === 0) && (
                                <tr>
                                    <td colSpan={8} className="p-8">
                                        <EmptyState
                                            icon={FileText}
                                            iconVariant="neutral"
                                            title="Sin Transacciones"
                                            description="Registrá tu primera operación para comenzar a rastrear tu portafolio."
                                            action={{ label: 'Nueva Transacción', href: '/dashboard/transactions/add' }}
                                            secondaryAction={{ label: 'Importar CSV', onClick: () => setShowImporter(true) }}
                                        />
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Cards View */}
                <div className="md:hidden flex flex-col divide-y divide-[var(--widget-border)]">
                    {transactions?.map((tx) => (
                        <div key={tx.id} className="p-4 hover:bg-white/5 transition-colors flex flex-col gap-3">
                            <div className="flex justify-between items-start">
                                <div className="flex items-center gap-3">
                                    <AssetLogo symbol={tx.asset_symbol} type={tx.asset_type as 'STOCK' | 'CRYPTO'} className="w-10 h-10 rounded-lg" />
                                    <div className="flex flex-col">
                                        <span className="font-bold text-white uppercase flex items-center gap-2">
                                            {cleanSymbol(tx.asset_symbol)}
                                            {tx.notes && <BookOpen className="w-3 h-3 text-emerald-400" />}
                                        </span>
                                        <span className="text-[10px] text-zinc-500 font-mono">
                                            {format(new Date(tx.executed_at), 'dd MMM yyyy', { locale: es })}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-1">
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${tx.transaction_type === 'BUY' ? 'bg-emerald-500/10 text-emerald-400' :
                                        tx.transaction_type === 'SELL' ? 'bg-red-500/10 text-red-400' :
                                            'bg-blue-500/10 text-blue-400'
                                        }`}>
                                        {tx.transaction_type}
                                    </span>
                                    {tx.is_short && (
                                        <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-red-500/10 text-red-400">SHORT</span>
                                    )}
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-3 gap-3 bg-black/20 p-3 rounded-xl border border-white/5">
                                <div className="flex flex-col">
                                    <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Cantidad</span>
                                    <span className="text-sm font-mono text-zinc-300">
                                        <PrivacyMask value={String(tx.quantity)} />
                                    </span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Precio</span>
                                    <span className="text-sm font-mono text-zinc-300">
                                        {tx.price_per_unit ? (
                                            <PrivacyMask value={tx.currency === 'USD' ? formatPrice(tx.price_per_unit) : `${tx.price_per_unit} ${tx.currency}`} blur={false} />
                                        ) : '-'}
                                    </span>
                                </div>
                                <div className="flex flex-col items-end">
                                    <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Total</span>
                                    <span className="text-sm font-mono text-white font-bold">
                                        {tx.price_per_unit ? (
                                            <PrivacyMask value={tx.currency === 'USD'
                                                ? formatCurrency(tx.leverage && Number(tx.leverage) > 1
                                                    ? (tx.quantity * tx.price_per_unit) / Number(tx.leverage)
                                                    : tx.quantity * tx.price_per_unit)
                                                : `${(tx.quantity * tx.price_per_unit).toLocaleString()} ${tx.currency}`}
                                            />
                                        ) : '-'}
                                    </span>
                                </div>
                            </div>

                            <div className="flex justify-between items-center mt-1">
                                <span className="text-xs text-zinc-500 truncate max-w-[120px]">{tx.portfolios?.name}</span>
                                <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                                    <button onClick={() => setEditingTx(tx)} className="p-2 text-zinc-500 hover:text-white transition-colors rounded-lg">
                                        <Pencil className="w-4 h-4" />
                                    </button>
                                    <TransactionDeleteButton id={tx.id} />
                                </div>
                            </div>

                            {tx.notes && (
                                <div className="mt-2 pl-3 border-l-2 border-green-500/50">
                                    <div className="flex items-center justify-between gap-2 mb-1">
                                        <div className="flex items-center gap-2 text-emerald-400 text-[10px] uppercase tracking-widest font-bold">
                                            <BookOpen className="w-3 h-3" /> Tesis
                                        </div>
                                        {tx.notes.length > 120 && (
                                            <button
                                                onClick={() => setExpandedNote(expandedNote === tx.id ? null : tx.id)}
                                                className="text-[10px] text-zinc-500 hover:text-zinc-300 transition-colors"
                                            >
                                                {expandedNote === tx.id ? 'ver menos' : 'ver más'}
                                            </button>
                                        )}
                                    </div>
                                    <p className={`text-xs font-mono text-zinc-400 ${expandedNote === tx.id ? '' : 'line-clamp-3'}`}>
                                        {tx.notes}
                                    </p>
                                </div>
                            )}
                        </div>
                    ))}
                    {(!transactions || transactions.length === 0) && (
                        <div className="p-4">
                            <EmptyState
                                icon={FileText}
                                iconVariant="neutral"
                                title="Sin Transacciones"
                                description="Registrá tu primera operación para comenzar a rastrear tu portafolio."
                                action={{ label: 'Nueva Transacción', href: '/dashboard/transactions/add' }}
                                secondaryAction={{ label: 'Importar CSV', onClick: () => setShowImporter(true) }}
                            />
                        </div>
                    )}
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
