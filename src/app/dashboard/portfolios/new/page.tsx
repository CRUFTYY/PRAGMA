'use client'

import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { z } from 'zod'

export default function NewPortfolioPage() {
    const supabase = createClient()
    const router = useRouter()
    const [name, setName] = useState('')
    const [currency, setCurrency] = useState('USD')

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        const nameSchema = z.string().min(1, 'Agrega un nombre').max(50, 'Nombre demasiado largo').trim()
        const parsedName = nameSchema.safeParse(name)

        if (!parsedName.success) {
            alert(parsedName.error.issues[0].message)
            return
        }

        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { error } = await supabase.from('portfolios').insert({
            user_id: user.id,
            name: parsedName.data,
            currency
        })

        if (error) {
            console.error('[NewPortfolio] Error creating portfolio:', error)
            alert('Error al crear portafolio: ' + (error.message || 'Error desconocido'))
            return
        }

        router.push('/dashboard')
        router.refresh()
    }

    return (
        <div className="max-w-md mx-auto mt-10">
            <h1 className="text-2xl font-bold text-white mb-6">Nuevo Portafolio</h1>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm text-zinc-400 mb-1">Nombre del Portafolio</label>
                    <input
                        type="text" required
                        className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-white"
                        value={name} onChange={e => setName(e.target.value)}
                    />
                </div>
                <div>
                    <label className="block text-sm text-zinc-400 mb-1">Moneda Base</label>
                    <select
                        className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-white"
                        value={currency} onChange={e => setCurrency(e.target.value)}
                    >
                        <option value="USD">USD - Dólar Estadounidense</option>
                        <option value="EUR">EUR - Euro</option>
                        <option value="ARS">ARS - Peso Argentino</option>
                    </select>
                </div>
                <button className="w-full bg-white text-black font-bold py-2 rounded mt-4">Crear</button>
            </form>
        </div>
    )
}
