'use client'

import { useEffect, useState } from 'react'
import { Bell, Trash2, ArrowUp, ArrowDown, Plus } from 'lucide-react'
import { CreateAlertDialog } from '../alerts/create-alert-dialog'
import { toast } from 'sonner'

interface Alert {
    id: string
    symbol: string
    target_price: number
    condition: 'ABOVE' | 'BELOW'
    is_active: boolean
}

export function AlertsWidget() {
    const [alerts, setAlerts] = useState<Alert[]>([])
    const [loading, setLoading] = useState(true)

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
        e.stopPropagation()
        setAlerts(prev => prev.filter(a => a.id !== id))

        try {
            await fetch(`/api/alerts/${id}`, { method: 'DELETE' })
            toast.success('Alerta eliminada')
        } catch (error) {
            toast.error('Error al eliminar')
            fetchAlerts()
        }
    }

    // Unified list: active first, then inactive
    const sortedAlerts = [...alerts].sort((a, b) => {
        if (a.is_active === b.is_active) return 0
        return a.is_active ? -1 : 1
    })

    return (
        <div className="h-full flex flex-col">
            {/* Unified list — no tabs */}
            <div className="flex-1 overflow-y-auto space-y-2">
                {loading ? (
                    <div className="text-center py-8 text-zinc-500 text-xs">Cargando alertas...</div>
                ) : sortedAlerts.length === 0 ? (
                    <div className="text-center py-10 flex flex-col items-center justify-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                            <Bell className="w-5 h-5 text-zinc-700" />
                        </div>
                        <div className="space-y-1">
                            <span className="text-zinc-400 text-sm font-medium block">Sin alertas configuradas</span>
                            <span className="text-zinc-600 text-xs block">Recibí notificaciones cuando un activo alcance tu precio objetivo.</span>
                        </div>
                    </div>
                ) : (
                    sortedAlerts.map(alert => (
                        <div key={alert.id} className={`bg-zinc-900/50 border border-zinc-800 rounded-lg p-3 flex items-center justify-between group transition-opacity ${!alert.is_active ? 'opacity-40' : ''}`}>
                            <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${alert.condition === 'ABOVE' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                                    {alert.condition === 'ABOVE' ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-bold text-sm tracking-wide">{alert.symbol}</span>
                                        {!alert.is_active && (
                                            <span className="text-[9px] uppercase tracking-wider font-bold text-zinc-600 bg-zinc-800 px-1.5 py-0.5 rounded">Disparada</span>
                                        )}
                                    </div>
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
