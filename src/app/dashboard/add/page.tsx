'use client'

import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function AddAssetPage() {
    const supabase = createClient()
    const router = useRouter()
    const [loading, setLoading] = useState(false)

    const [formData, setFormData] = useState({
        symbol: '',
        name: '',
        quantity: '',
        category: 'Protection', // Default
        thesis_text: '',
        exit_condition: ''
    })

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            alert('Usuario no autenticado')
            return
        }

        const { error } = await supabase
            .from('assets')
            .insert({
                user_id: user.id,
                symbol: formData.symbol,
                name: formData.name,
                quantity: parseFloat(formData.quantity),
                category: formData.category,
                thesis_text: formData.thesis_text,
                exit_condition: formData.exit_condition
            })

        if (error) {
            alert('Error al guardar: ' + error.message)
            setLoading(false)
        } else {
            router.push('/dashboard')
            router.refresh()
        }
    }

    return (
        <div className="max-w-2xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Inyección de Activos</h1>
                <p className="text-zinc-400">
                    Añadir un activo es un acto de compromiso. Define tu tesis.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

                <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-zinc-300">Símbolo / Ticker</label>
                        <input
                            type="text" required placeholder="BTC"
                            className="w-full bg-stone-900 border border-white/10 rounded-md p-3 text-white focus:outline-none focus:border-white/30"
                            value={formData.symbol}
                            onChange={e => setFormData({ ...formData, symbol: e.target.value.toUpperCase() })}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-zinc-300">Nombre</label>
                        <input
                            type="text" required placeholder="Bitcoin"
                            className="w-full bg-stone-900 border border-white/10 rounded-md p-3 text-white focus:outline-none focus:border-white/30"
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-zinc-300">Cantidad</label>
                        <input
                            type="number" step="any" required placeholder="0.5"
                            className="w-full bg-stone-900 border border-white/10 rounded-md p-3 text-white focus:outline-none focus:border-white/30"
                            value={formData.quantity}
                            onChange={e => setFormData({ ...formData, quantity: e.target.value })}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-zinc-300">Categoría Sistémica</label>
                        <select
                            className="w-full bg-stone-900 border border-white/10 rounded-md p-3 text-white focus:outline-none focus:border-white/30"
                            value={formData.category}
                            onChange={e => setFormData({ ...formData, category: e.target.value })}
                        >
                            <option value="Protection">Protección</option>
                            <option value="Growth">Crecimiento</option>
                            <option value="Speculation">Especulación</option>
                        </select>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300 flex justify-between">
                        <span>Tesis de Inversión</span>
                        <span className="text-xs text-zinc-500 uppercase tracking-widest">Obligatorio</span>
                    </label>
                    <textarea
                        required rows={4}
                        placeholder="¿Por qué estás comprando esto? ¿Cuál es la narrativa fundamental?"
                        className="w-full bg-stone-900 border border-white/10 rounded-md p-3 text-white focus:outline-none focus:border-white/30 resize-none"
                        value={formData.thesis_text}
                        onChange={e => setFormData({ ...formData, thesis_text: e.target.value })}
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300 flex justify-between">
                        <span>Condición de Salida</span>
                        <span className="text-xs text-zinc-500 uppercase tracking-widest">Crucial</span>
                    </label>
                    <textarea
                        required rows={2}
                        placeholder="¿Qué tiene que pasar para que vendas? Define tu invalidez."
                        className="w-full bg-stone-900 border border-white/10 rounded-md p-3 text-white focus:outline-none focus:border-white/30 resize-none"
                        value={formData.exit_condition}
                        onChange={e => setFormData({ ...formData, exit_condition: e.target.value })}
                    />
                </div>

                <div className="pt-4">
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-white text-black font-bold py-4 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Registrando en Blockchain...' : 'Inyectar Activo al Sistema'}
                    </button>
                </div>

            </form>
        </div>
    )
}
