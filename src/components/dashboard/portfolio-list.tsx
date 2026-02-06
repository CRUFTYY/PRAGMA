'use client'

import { createClient } from '@/lib/supabase'
import { useEffect, useState } from 'react'
import { Plus, Settings } from 'lucide-react'
import Link from 'next/link'
import { Database } from '@/lib/database.types'
import { DeleteConfirmation } from '@/components/ui/delete-confirmation'
import { useRouter } from 'next/navigation'

type Portfolio = Database['public']['Tables']['portfolios']['Row']

export function PortfolioList() {
    const [portfolios, setPortfolios] = useState<Portfolio[]>([])
    const [loading, setLoading] = useState(true)
    const supabase = createClient()
    const router = useRouter()

    const handleDelete = async (id: string) => {
        const { error } = await supabase.from('portfolios').delete().eq('id', id)
        if (error) {
            alert('Error al eliminar: ' + error.message)
        } else {
            setPortfolios(prev => prev.filter(p => p.id !== id))
            router.refresh()
        }
    }

    useEffect(() => {
        const fetchPortfolios = async () => {
            const { data, error } = await supabase
                .from('portfolios')
                .select('*')
                .order('created_at', { ascending: true })

            if (data) setPortfolios(data)
            setLoading(false)
        }

        fetchPortfolios()
    }, [supabase])

    if (loading) return <div className="text-zinc-500">Cargando portafolios...</div>

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-white">Mis Portafolios</h2>
                <Link href="/dashboard/portfolios/new" className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-white transition-colors border border-zinc-800 rounded px-3 py-1 hover:border-zinc-600">
                    <Plus className="w-3 h-3" /> Crear Nuevo
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {portfolios.map(portfolio => (
                    <div key={portfolio.id} className="p-5 border border-white/5 bg-white/[0.02] hover:bg-white/[0.04] transition-colors rounded-xl flex flex-col justify-between h-32 group">
                        <div>
                            <div className="flex justify-between items-start">
                                <h3 className="font-semibold text-white group-hover:text-blue-200 transition-colors">{portfolio.name}</h3>
                                <span className="text-xs font-mono text-zinc-600 border border-zinc-800 px-1 rounded">{portfolio.currency}</span>
                            </div>
                            <p className="text-sm text-zinc-500 line-clamp-2 mt-1">{portfolio.description || "Sin descripción"}</p>
                        </div>
                        <div className="flex justify-between items-end mt-4">
                            <span className="text-xs text-zinc-600 group-hover:text-zinc-400 transition-colors flex items-center gap-1 cursor-not-allowed">
                                <Settings className="w-3 h-3" /> Configurar
                            </span>
                            <DeleteConfirmation
                                title="¿Eliminar Portafolio?"
                                description="Esta acción eliminará el portafolio y TODAS sus transacciones asociadas permanentemente. No se puede deshacer."
                                onConfirm={() => handleDelete(portfolio.id)}
                            />
                        </div>
                    </div>
                ))}

                {portfolios.length === 0 && (
                    <div className="col-span-full py-12 text-center border border-dashed border-zinc-800 rounded-xl">
                        <p className="text-zinc-500 mb-4">No tienes portafolios activos.</p>
                        <Link href="/dashboard/portfolios/new" className="px-4 py-2 bg-white text-black text-sm font-bold rounded-full hover:bg-zinc-200 transition-colors">
                            Crear el primero
                        </Link>
                    </div>
                )}
            </div>
        </div>
    )
}
