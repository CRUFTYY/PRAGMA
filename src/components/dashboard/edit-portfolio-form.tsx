'use client'

import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { Database } from '@/lib/database.types'
import { createPortal } from 'react-dom'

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
            alert("Error: " + error.message)
            setLoading(false)
        } else {
            router.refresh()
            onClose()
        }
    }

    return createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-xl p-8 bg-zinc-900 border border-white/10 rounded-3xl shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                <div className="mb-8">
                    <h2 className="text-xl font-bold text-white">Editar Portafolio</h2>
                    <p className="text-sm text-zinc-500">Actualiza los detalles de tu entidad de inversión.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-zinc-500">Nombre del Portafolio</label>
                        <input
                            type="text"
                            className="w-full bg-black border border-zinc-800 rounded-xl p-3 text-white focus:border-blue-500/50 outline-none transition-colors"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            placeholder="Ej: Cold Wallet, Broker USA..."
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-zinc-500">Moneda Base</label>
                        <select
                            className="w-full bg-black border border-zinc-800 rounded-xl p-3 text-white focus:border-blue-500/50 outline-none transition-colors"
                            value={currency}
                            onChange={e => setCurrency(e.target.value)}
                        >
                            <option value="USD">USD - Dólar Estadounidense</option>
                            <option value="EUR">EUR - Euro</option>
                            <option value="ARS">ARS - Peso Argentino</option>
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-zinc-500">Descripción (Opcional)</label>
                        <textarea
                            className="w-full bg-black border border-zinc-800 rounded-xl p-3 text-white focus:border-blue-500/50 outline-none transition-colors h-24 resize-none"
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            placeholder="Nota sobre el origen o propósito de los fondos..."
                        />
                    </div>

                    <div className="flex gap-4 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-4 bg-zinc-800 text-white font-bold uppercase tracking-[0.2em] text-xs hover:bg-zinc-700 transition-all rounded-2xl"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-[2] py-4 bg-white text-black font-extrabold uppercase tracking-[0.2em] text-xs hover:bg-zinc-200 active:scale-[0.98] transition-all rounded-2xl shadow-[0_10px_30px_rgba(255,255,255,0.05)]"
                        >
                            {loading ? 'Guardando...' : 'Actualizar Portafolio'}
                        </button>
                    </div>
                </form>
            </div>
        </div>,
        document.body
    )
}
