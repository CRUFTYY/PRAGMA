'use client'

import { useEffect, useState } from 'react'
import { Bell, Trash2, ArrowUp, ArrowDown, Plus } from 'lucide-react'
import { CreateAlertDialog } from '../alerts/create-alert-dialog'
import { toast } from 'sonner'

interface Alert {
    id: string
    symbol: string
    target_price: number // prisma decimal comes as string or number depending on config, but API returns number usually
    condition: 'ABOVE' | 'BELOW'
    is_active: boolean
}

export function AlertsWidget() {
    const [alerts, setAlerts] = useState<Alert[]>([])
    const [loading, setLoading] = useState(true)
    const [tab, setTab] = useState<'ACTIVE' | 'HISTORY'>('ACTIVE')

    const fetchAlerts = async () => {
        try {
            const res = await fetch('/api/alerts')
            if (res.ok) {
                const data = await res.json()
                if (Array.isArray(data)) {
                    setAlerts(data)
                } else {
                    console.error('API did not return an array', data)
                    setAlerts([])
                }
            }
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchAlerts()
    }, [])

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation() // Prevent triggering other clicks
        // Optimistic update
        setAlerts(prev => prev.filter(a => a.id !== id))

        try {
            await fetch(`/api/alerts/${id}`, { method: 'DELETE' })
            toast.success('Alerta eliminada')
        } catch (error) {
            toast.error('Error al eliminar')
            fetchAlerts() // Revert
        }
    }

    const displayedAlerts = alerts.filter(a => tab === 'ACTIVE' ? a.is_active : !a.is_active)

    return (
        <div className="h-full flex flex-col">
            {/* Tabs */}
            <div className="flex items-center gap-2 p-1 bg-zinc-900/50 rounded-lg mb-2 mx-1">
                <button
                    onClick={() => setTab('ACTIVE')}
                    className={`flex-1 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md transition-all ${tab === 'ACTIVE' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'
                        }`}
                >
                    Activas ({alerts.filter(a => a.is_active).length})
                </button>
                <button
                    onClick={() => setTab('HISTORY')}
                    className={`flex-1 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md transition-all ${tab === 'HISTORY' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'
                        }`}
                >
                    Historial
                </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 p-1">
                {loading ? (
                    <div className="text-center py-8 text-zinc-500 text-xs">Cargando alertas...</div>
                ) : displayedAlerts.length === 0 ? (
                    <div className="text-center py-8 flex flex-col items-center justify-center gap-2">
                        <Bell className="w-8 h-8 text-zinc-800" />
                        <span className="text-zinc-500 text-xs">
                            {tab === 'ACTIVE' ? 'No tienes alertas activas' : 'No hay alertas pasadas'}
                        </span>
                    </div>
                ) : (
                    displayedAlerts.map(alert => (
                        <div key={alert.id} className={`bg-zinc-900/50 border border-zinc-800 rounded-lg p-3 flex items-center justify-between group ${!alert.is_active ? 'opacity-60 grayscale' : ''}`}>
                            <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${alert.condition === 'ABOVE' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                                    {alert.condition === 'ABOVE' ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                                </div>
                                <div>
                                    <div className="font-bold text-sm tracking-wide">{alert.symbol}</div>
                                    <div className="text-xs text-zinc-500">
                                        {alert.condition === 'ABOVE' ? 'Mayor a' : 'Menor a'} <span className="text-white font-mono">${alert.target_price}</span>
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={(e) => handleDelete(alert.id, e)}
                                className="opacity-0 group-hover:opacity-100 transition-opacity p-2 text-zinc-600 hover:text-red-400"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    ))
                )}
            </div>

            <div className="pt-4 border-t border-white/5 mt-auto">
                <CreateAlertDialog onCreated={fetchAlerts}>
                    <button className="w-full flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors">
                        <Plus className="w-3 h-3" /> Nueva Alerta
                    </button>
                </CreateAlertDialog>
            </div>
        </div>
    )
}
