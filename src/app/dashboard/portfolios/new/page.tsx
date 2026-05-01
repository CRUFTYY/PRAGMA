'use client'

import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { z } from 'zod'
import { toast } from 'sonner'
import { AlertCircle, Loader2 } from 'lucide-react'

const nameSchema = z.string().min(1, 'Agrega un nombre').max(50, 'Nombre demasiado largo').trim()

export default function NewPortfolioPage() {
    const supabase = createClient()
    const router = useRouter()
    const [name, setName] = useState('')
    const [currency, setCurrency] = useState('USD')
    const [loading, setLoading] = useState(false)
    const [nameError, setNameError] = useState<string | null>(null)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setNameError(null)

        const parsedName = nameSchema.safeParse(name)
        if (!parsedName.success) {
            setNameError(parsedName.error.issues[0].message)
            return
        }

        setLoading(true)
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
            router.push('/auth')
            return
        }

        const { error } = await supabase.from('portfolios').insert({
            user_id: user.id,
            name: parsedName.data,
            currency
        })

        if (error) {
            console.error('[NewPortfolio] Error creating portfolio:', error)
            toast.error('Error al crear portafolio: ' + (error.message || 'Error desconocido'))
            setLoading(false)
            return
        }

        toast.success('Portafolio creado exitosamente')
        router.push('/dashboard')
        router.refresh()
    }

    return (
        <div className="max-w-md mx-auto mt-10">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-white">Nuevo Portafolio</h1>
                <p className="text-sm text-zinc-500 mt-1">Agrupá tus inversiones por broker, wallet o estrategia.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1.5">
                    <label htmlFor="portfolio-name" className="block text-sm font-medium text-zinc-400">
                        Nombre del Portafolio
                    </label>
                    <input
                        id="portfolio-name"
                        type="text"
                        required
                        placeholder="Ej: Broker USA, Cold Wallet, Largo Plazo..."
                        className={`w-full bg-zinc-900 border rounded-lg px-3 py-2.5 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 transition-colors ${
                            nameError
                                ? 'border-red-500/60 focus:ring-red-500/30'
                                : 'border-zinc-800 focus:ring-white/20 focus:border-zinc-600'
                        }`}
                        value={name}
                        onChange={e => {
                            setName(e.target.value)
                            if (nameError) setNameError(null)
                        }}
                    />
                    {nameError && (
                        <p className="flex items-center gap-1.5 text-sm text-red-400">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            {nameError}
                        </p>
                    )}
                </div>

                <div className="space-y-1.5">
                    <label htmlFor="portfolio-currency" className="block text-sm font-medium text-zinc-400">
                        Moneda Base
                    </label>
                    <select
                        id="portfolio-currency"
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-zinc-600 transition-colors"
                        value={currency}
                        onChange={e => setCurrency(e.target.value)}
                    >
                        <option value="USD">USD — Dólar Estadounidense</option>
                        <option value="EUR">EUR — Euro</option>
                        <option value="ARS">ARS — Peso Argentino</option>
                    </select>
                    <p className="text-xs text-zinc-600">
                        Define el denominador para calcular rendimientos y PnL en este portafolio.
                    </p>
                </div>

                <div className="flex gap-3 pt-2">
                    <button
                        type="button"
                        onClick={() => router.back()}
                        disabled={loading}
                        className="flex-1 py-2.5 border border-zinc-800 text-zinc-400 font-semibold rounded-lg hover:bg-zinc-900 hover:text-white transition-colors disabled:opacity-50"
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex-[2] py-2.5 bg-white text-black font-bold rounded-lg hover:bg-zinc-200 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Creando...
                            </>
                        ) : 'Crear Portafolio'}
                    </button>
                </div>
            </form>
        </div>
    )
}
