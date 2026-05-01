'use client'

import { createClient } from '@/lib/supabase'
import { useEffect, useState } from 'react'
import { Plus, Settings, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { Database } from '@/lib/database.types'
import { DeleteConfirmation } from '@/components/ui/delete-confirmation'
import { useRouter } from 'next/navigation'
import { EditPortfolioForm } from './edit-portfolio-form'
import { toast } from 'sonner'

type Portfolio = Database['public']['Tables']['portfolios']['Row']

export function PortfolioList({ hideHeader = false }: { hideHeader?: boolean }) {
    const [portfolios, setPortfolios] = useState<Portfolio[]>([])
    const [loading, setLoading] = useState(true)
    const [editingPortfolio, setEditingPortfolio] = useState<Portfolio | null>(null)
    const supabase = createClient()
    const router = useRouter()

    const handleDelete = async (id: string) => {
        const { error } = await supabase.from('portfolios').delete().eq('id', id)
        if (error) {
            toast.error('Error al eliminar el portafolio: ' + error.message)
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

    if (loading) return <div className="text-[var(--text-secondary)]">Cargando portafolios...</div>

    return (
        <div className="space-y-4">
            {!hideHeader && (
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold text-white">Mis Portafolios</h2>
                    <Link href="/dashboard/portfolios/new" className="flex items-center gap-[var(--space-2)] text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)] hover:text-white transition-colors duration-[var(--transition-base)] border border-[var(--btn-border-default)] rounded px-[var(--space-3)] py-[var(--space-1)] hover:border-[var(--btn-border-hover)]">
                        <Plus className="w-3 h-3" /> Crear Nuevo
                    </Link>
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-[var(--space-4)] md:gap-[var(--space-6)]">
                {portfolios.map(portfolio => (
                    <div key={portfolio.id} className="p-[var(--card-padding-lg)] border border-[var(--widget-border)] bg-[var(--widget-bg)] hover:bg-[var(--btn-bg-hover)] transition-all duration-[var(--transition-base)] rounded-[var(--widget-radius)] flex flex-col justify-between min-h-[160px] group relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-[var(--space-2)] opacity-5 group-hover:opacity-10 transition-opacity duration-[var(--transition-base)] pointer-events-none">
                            <div className="text-4xl font-bold font-mono uppercase text-white">{portfolio.currency}</div>
                        </div>
                        <div className="relative z-10">
                            <div className="flex justify-between items-start">
                                <h3 className="font-bold text-white group-hover:text-blue-200 transition-colors duration-[var(--transition-base)]">{portfolio.name}</h3>
                            </div>
                            <p className="text-xs text-[var(--text-secondary)] line-clamp-2 mt-[var(--space-1)] max-w-[80%]">{portfolio.description || "Sin descripción"}</p>
                        </div>
                        <div className="relative z-10 flex justify-between items-end mt-[var(--space-4)]">
                            <button
                                onClick={() => setEditingPortfolio(portfolio)}
                                className="text-xs text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors duration-[var(--transition-base)] flex items-center gap-[var(--space-1)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--btn-focus-ring)] rounded"
                            >
                                <Settings className="w-3 h-3" /> Configurar
                            </button>
                            <DeleteConfirmation
                                title="¿Eliminar Portafolio?"
                                description="Esta acción eliminará el portafolio y TODAS sus transacciones asociadas permanentemente. No se puede deshacer."
                                onConfirm={() => handleDelete(portfolio.id)}
                                trigger={
                                    <button className="text-xs text-[var(--text-tertiary)] hover:text-red-400 transition-colors duration-[var(--transition-base)] flex items-center gap-[var(--space-1)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--btn-focus-ring)] rounded">
                                        <Trash2 className="w-3 h-3" /> Eliminar
                                    </button>
                                }
                            />
                        </div>
                    </div>
                ))}

                {portfolios.length === 0 && (
                    <div className="col-span-full py-12 text-center border border-dashed border-[var(--border-subtle)] rounded-[var(--widget-radius)]">
                        <p className="text-[var(--text-tertiary)] mb-[var(--space-4)]">No tienes portafolios activos.</p>
                        <Link href="/dashboard/portfolios/new" className="px-[var(--space-4)] py-[var(--space-2)] bg-[var(--text-primary)] text-[var(--bg-primary)] text-sm font-bold rounded-full hover:opacity-90 transition-opacity duration-[var(--transition-base)]">
                            Crear el primero
                        </Link>
                    </div>
                )}
            </div>

            {editingPortfolio && (
                <EditPortfolioForm
                    key={editingPortfolio.id}
                    portfolio={editingPortfolio}
                    isOpen={!!editingPortfolio}
                    onClose={() => setEditingPortfolio(null)}
                />
            )}
        </div>
    )
}
