'use client'

import { ParsedTransaction } from '@/lib/csv-parsers'
import { AlertCircle, Check, Loader2 } from 'lucide-react'

interface ImportPreviewProps {
    data: ParsedTransaction[]
    onConfirm: () => void
    onCancel: () => void
    isUploading: boolean
}

export function ImportPreview({ data, onConfirm, onCancel, isUploading }: ImportPreviewProps) {
    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-xl font-bold text-white">Vista Previa</h3>
                    <p className="text-[var(--text-secondary)] text-sm">Se han detectado {data.length} transacciones.</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={onCancel}
                        disabled={isUploading}
                        className="px-4 py-2 rounded-xl text-[var(--text-secondary)] hover:text-white hover:bg-white/5 transition-colors text-sm font-medium"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={onConfirm}
                        disabled={isUploading}
                        className="px-[var(--space-6)] py-[var(--space-2)] rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm transition-all duration-[var(--transition-base)] shadow-[var(--shadow-lg)] shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-[var(--space-2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--btn-focus-ring)]"
                    >
                        {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                        Confirmar e Importar
                    </button>
                </div>
            </div>

            <div className="border border-[var(--widget-border)] rounded-[var(--widget-radius)] overflow-hidden bg-[var(--widget-bg)] max-h-[400px] overflow-y-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-[var(--widget-header-bg)] sticky top-0">
                        <tr>
                            <th className="p-4 font-medium text-[var(--text-secondary)]">Fecha</th>
                            <th className="p-4 font-medium text-[var(--text-secondary)]">Activo</th>
                            <th className="p-4 font-medium text-[var(--text-secondary)]">Tipo</th>
                            <th className="p-4 font-medium text-[var(--text-secondary)] text-right">Cantidad</th>
                            <th className="p-4 font-medium text-[var(--text-secondary)] text-right">Precio</th>
                            <th className="p-4 font-medium text-[var(--text-secondary)]">Moneda</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--widget-border)]">
                        {data.map((tx, i) => (
                            <tr key={i} className="hover:bg-[var(--btn-bg-hover)] transition-colors duration-[var(--transition-base)]">
                                <td className="p-4 text-[var(--text-secondary)] font-mono text-xs">{tx.date.split('T')[0]}</td>
                                <td className="p-4 font-bold text-white">{tx.symbol}</td>
                                <td className="p-4">
                                    <span className={`
                                        text-[10px] font-bold px-2 py-0.5 rounded border
                                        ${tx.type === 'BUY' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                            tx.type === 'SELL' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                                                'bg-blue-500/10 text-blue-400 border-blue-500/20'}
                                    `}>
                                        {tx.type}
                                    </span>
                                </td>
                                <td className="p-4 text-right font-mono text-[var(--text-secondary)]">{tx.quantity}</td>
                                <td className="p-4 text-right font-mono text-[var(--text-secondary)]">${tx.price}</td>
                                <td className="p-4 text-[var(--text-tertiary)] text-xs">{tx.currency}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-200 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <p>
                    Asegúrate de que los datos sean correctos. Esta acción importará las transacciones directamente a tu base de datos.
                    Las fechas deben estar en formato ISO o compatible.
                </p>
            </div>
        </div>
    )
}
