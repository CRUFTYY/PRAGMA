'use client'

import { useState } from 'react'
import { DragDropZone } from './import/drag-drop-zone'
import { ImportPreview } from './import/import-preview'
import { parseCSV, ParsedTransaction } from '@/lib/csv-parsers'
import { createClient } from '@/lib/supabase'
import { sileo as toast } from 'sileo'
import { useRouter } from 'next/navigation'
import { Loader2, X } from 'lucide-react'
import { transactionSchema } from '@/lib/validations/transaction'
import { useDialogA11y } from '@/hooks/use-dialog-a11y'

interface Portfolio {
    id: string
    name: string
}

interface CsvImporterProps {
    portfolios: Portfolio[]
    onClose: () => void
}

export function CsvImporter({ portfolios, onClose }: CsvImporterProps) {
    const [step, setStep] = useState<'upload' | 'preview' | 'uploading'>('upload')
    const [parsedData, setParsedData] = useState<ParsedTransaction[]>([])
    const [selectedPortfolio, setSelectedPortfolio] = useState<string>(portfolios[0]?.id || '')
    const router = useRouter()
    const supabase = createClient()

    const handleFileSelected = async (file: File) => {
        try {
            const result = await parseCSV(file)
            if (result.errors.length > 0) {
                toast.error({
                    title: 'Error al leer el archivo',
                    description: result.errors[0] // Show first error
                })
                return
            }
            if (result.data.length === 0) {
                toast.warning({ title: 'El archivo parece estar vacío' })
                return
            }
            setParsedData(result.data)
            setStep('preview')
        } catch (error) {
            toast.error({ title: 'Error procesando el archivo CSV' })
        }
    }

    const handleConfirmImport = async () => {
        if (!selectedPortfolio) {
            toast.error({ title: 'Debes seleccionar un portafolio destino' })
            return
        }

        setStep('uploading')
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('No usuario autenticado')

            // Validate through Schema
            const toInsert: any[] = []

            for (let i = 0; i < parsedData.length; i++) {
                const tx = parsedData[i]
                const rawRow = {
                    portfolio_id: selectedPortfolio,
                    asset_symbol: tx.symbol,
                    asset_type: 'STOCK',
                    transaction_type: tx.type,
                    quantity: tx.quantity,
                    price_per_unit: tx.price || undefined,
                    currency: tx.currency,
                    executed_at: tx.date,
                    notes: `Importado desde CSV. ${tx.notes || ''}`
                }

                const parsed = transactionSchema.safeParse(rawRow)
                if (!parsed.success) {
                    throw new Error(`Error en fila ${i + 1}: ${parsed.error.issues[0].message}`)
                }

                // Add to final array with user_id & creation date
                toInsert.push({
                    user_id: user.id,
                    ...parsed.data,
                    created_at: new Date().toISOString()
                })
            }

            const { error } = await supabase
                .from('transactions')
                .insert(toInsert)

            if (error) throw error

            toast.success({ title: `${toInsert.length} transacciones importadas con éxito` })
            router.refresh()
            onClose()
        } catch (error: any) {
            console.error(error)
            toast.error({
                title: 'Error al importar',
                description: error.message || 'Error al guardar en base de datos'
            })
            setStep('preview')
        }
    }

    const dialogRef = useDialogA11y<HTMLDivElement>(true, onClose)

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-[var(--space-4)] bg-black/80 animate-in fade-in duration-200">
            <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="csv-import-title" className="bg-zinc-950 border border-[var(--widget-border)] rounded-[var(--widget-radius)] w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-[var(--shadow-xl)] relative">
                <button
                    onClick={onClose}
                    aria-label="Cerrar importador"
                    className="absolute top-[var(--space-4)] right-[var(--space-4)] p-2.5 rounded-full hover:bg-[var(--btn-bg-hover)] transition-colors duration-[var(--transition-base)] z-10 focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)]"
                >
                    <X className="w-5 h-5 text-[var(--text-secondary)]" />
                </button>

                <div className="p-[var(--card-padding-lg)]">
                    <h2 id="csv-import-title" className="text-2xl font-black text-white mb-[var(--space-2)]">Importar historial</h2>
                    <p className="text-[var(--text-secondary)] mb-[var(--space-8)]">Sube tu archivo CSV para poblar tu portafolio masivamente.</p>

                    {/* Portfolio Selector */}
                    <div className="mb-[var(--space-8)]">
                        <label className="block text-xs font-bold uppercase text-[var(--text-tertiary)] mb-[var(--space-2)]">
                            Portafolio Destino
                        </label>
                        <select
                            value={selectedPortfolio}
                            onChange={(e) => setSelectedPortfolio(e.target.value)}
                            className="w-full bg-[var(--btn-bg-disabled)] border border-[var(--btn-border-default)] rounded-xl p-[var(--space-3)] text-white outline-none transition-colors duration-[var(--transition-base)] focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)]"
                        >
                            <option value="" disabled className="bg-zinc-950 text-white">Selecciona un portafolio</option>
                            {portfolios.map(p => (
                                <option key={p.id} value={p.id} className="bg-zinc-950 text-white">{p.name}</option>
                            ))}
                        </select>
                    </div>

                    {step === 'upload' && (
                        <DragDropZone onFileSelected={handleFileSelected} />
                    )}

                    {step === 'preview' || step === 'uploading' ? (
                        <ImportPreview
                            data={parsedData}
                            onConfirm={handleConfirmImport}
                            onCancel={() => setStep('upload')}
                            isUploading={step === 'uploading'}
                        />
                    ) : null}
                </div>
            </div>
        </div>
    )
}
