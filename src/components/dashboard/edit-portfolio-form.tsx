'use client'

import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { Database } from '@/lib/database.types'
import { createPortal } from 'react-dom'
import { toast } from 'sonner'
import { useDialogA11y } from '@/hooks/use-dialog-a11y'

type Portfolio = Database['public']['Tables']['portfolios']['Row']

interface EditPortfolioFormProps {
    portfolio: Portfolio;
    isOpen: boolean;
    onClose: () => void;
}

export function EditPortfolioForm({ portfolio, isOpen, onClose }: EditPortfolioFormProps) {
    const supabase = createClient()
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [name, setName] = useState(portfolio.name)
    const [description, setDescription] = useState(portfolio.description || '')
    const [currency, setCurrency] = useState(portfolio.currency)
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
        return () => setMounted(false)
    }, [])

    const dialogRef = useDialogA11y<HTMLDivElement>(isOpen && mounted, onClose)

    if (!isOpen || !mounted) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        const { error } = await supabase
            .from('portfolios')
            .update({
                name,
                description,
                currency,
            })
            .eq('id', portfolio.id)

        if (error) {
            toast.error('Error al actualizar el portafolio: ' + error.message)
            setLoading(false)
        } else {
            toast.success('Portafolio actualizado')
            onClose()
            router.refresh()
        }
    }

    return createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-[var(--space-4)] bg-black/60">
            <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="edit-portfolio-title" className="w-full max-w-xl p-[var(--card-padding-lg)] bg-zinc-950 border border-[var(--widget-border)] rounded-[var(--widget-radius)] shadow-[var(--shadow-xl)] animate-in fade-in zoom-in-95 duration-200">
                <div className="mb-[var(--space-8)]">
                    <h2 id="edit-portfolio-title" className="text-xl font-bold text-white">Editar portafolio</h2>
                    <p className="text-sm text-[var(--text-secondary)]">Actualiza los detalles de tu entidad de inversión.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-[var(--space-6)]">
                    <div className="space-y-[var(--space-2)]">
                        <label className="text-micro uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Nombre del Portafolio</label>
                        <input
                            type="text"
                            className="w-full bg-[var(--btn-bg-disabled)] border border-[var(--btn-border-default)] rounded-xl p-[var(--space-3)] text-[var(--text-primary)] focus:border-blue-500/50 outline-none transition-colors placeholder-[var(--text-muted)] focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)]"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            placeholder="Ej: Cold Wallet, Broker USA…"
                            required
                        />
                    </div>

                    <div className="space-y-[var(--space-2)]">
                        <label className="text-micro uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Moneda Base</label>
                        <select
                            className="w-full bg-[var(--btn-bg-disabled)] border border-[var(--btn-border-default)] rounded-xl p-[var(--space-3)] text-[var(--text-primary)] focus:border-blue-500/50 outline-none transition-colors placeholder-[var(--text-muted)] focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)]"
                            value={currency}
                            onChange={e => setCurrency(e.target.value)}
                        >
                            <option value="USD" className="bg-zinc-950 text-white">USD - Dólar Estadounidense</option>
                            <option value="EUR" className="bg-zinc-950 text-white">EUR - Euro</option>
                            <option value="ARS" className="bg-zinc-950 text-white">ARS - Peso Argentino</option>
                        </select>
                    </div>

                    <div className="space-y-[var(--space-2)]">
                        <label className="text-micro uppercase tracking-[0.2em] font-bold text-[var(--text-tertiary)]">Descripción (Opcional)</label>
                        <textarea
                            className="w-full bg-[var(--btn-bg-disabled)] border border-[var(--btn-border-default)] rounded-xl p-[var(--space-3)] text-[var(--text-primary)] focus:border-blue-500/50 outline-none transition-colors placeholder-[var(--text-muted)] focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)] h-24 resize-none"
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            placeholder="Nota sobre el origen o propósito de los fondos…"
                        />
                    </div>

                    <div className="flex gap-[var(--space-4)] pt-[var(--space-4)]">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-[var(--space-4)] bg-[var(--btn-bg-default)] border border-[var(--btn-border-default)] text-[var(--text-secondary)] font-bold uppercase tracking-[0.2em] text-xs hover:bg-[var(--btn-bg-hover)] transition rounded-2xl focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)]"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-[2] py-[var(--space-4)] bg-[var(--text-primary)] text-[var(--bg-primary)] font-extrabold uppercase tracking-[0.2em] text-xs hover:opacity-90 active:scale-[0.98] transition rounded-2xl shadow-[var(--widget-shadow-hover)] focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)]"
                        >
                            {loading ? 'Guardando…' : 'Actualizar Portafolio'}
                        </button>
                    </div>
                </form>
            </div>
        </div>,
        document.body
    )
}
