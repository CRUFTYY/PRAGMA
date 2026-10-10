'use client'

import { useEffect, useState } from 'react'
import { Bell, Trash2, ArrowUp, ArrowDown, Plus, Loader2 } from 'lucide-react'
import { CreateAlertDialog } from '../alerts/create-alert-dialog'
import { sileo as toast } from 'sileo'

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
    const [showTriggered, setShowTriggered] = useState(false)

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
            toast.success({ title: 'Alerta eliminada' })
        } catch (error) {
            toast.error({ title: 'Error al eliminar' })
            fetchAlerts()
        }
    }

    const activeAlerts = alerts.filter(a => a.is_active)
    const triggeredAlerts = alerts.filter(a => !a.is_active)

    return (
        <div className="h-full flex flex-col gap-4">
            {/* Header with Search/Actions */}
            <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                    <span className="text-micro font-bold uppercase tracking-wider text-zinc-500 bg-zinc-900 px-2 py-0.5 rounded-full border border-zinc-800">
                        {activeAlerts.length} Active
                    </span>
                    {triggeredAlerts.length > 0 && (
                        <button 
                            onClick={() => setShowTriggered(!showTriggered)}
                            className={`text-micro font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border transition-colors ${showTriggered ? 'bg-zinc-800 text-zinc-300 border-zinc-700' : 'text-zinc-500 border-zinc-800 hover:border-zinc-700'}`}
                        >
                            {triggeredAlerts.length} Historial
                        </button>
                    )}
                </div>

                <CreateAlertDialog onCreated={fetchAlerts}>
                    <button className="flex items-center gap-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition duration-[var(--transition-base)]">
                        <Plus className="w-3.5 h-3.5" /> Nueva Alerta
                    </button>
                </CreateAlertDialog>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto min-h-[400px] max-h-[600px] space-y-6 pr-2 -mr-2 scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent">
                {loading ? (
                    <div className="text-center py-20 text-zinc-500 text-xs">
                        <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 opacity-50" />
                        Cargando alertas...
                    </div>
                ) : activeAlerts.length === 0 && triggeredAlerts.length === 0 ? (
                    <div className="text-center py-16 flex flex-col items-center justify-center gap-4 bg-zinc-900/20 rounded-2xl border border-dashed border-zinc-800">
                        <div className="w-14 h-14 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center shadow-inner">
                            <Bell className="w-6 h-6 text-zinc-500" />
                        </div>
                        <div className="space-y-1 max-w-[240px]">
                            <span className="text-zinc-200 text-sm font-bold block">Sin alertas</span>
                            <span className="text-zinc-500 text-xs block leading-relaxed">Configura avisos de precio para actuar rápido ante movimientos del mercado.</span>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Active Alerts Section */}
                        <div className="space-y-3">
                            {activeAlerts.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {activeAlerts.map(alert => (
                                        <div key={alert.id} className="bg-zinc-900/50 border border-zinc-800/80 rounded-xl p-3.5 flex items-center justify-between group transition hover:border-emerald-500/40 hover:bg-zinc-900 shadow-sm hover:shadow-emerald-500/5">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${alert.condition === 'ABOVE' ? 'bg-emerald-500/5 text-emerald-400 border-emerald-500/10' : 'bg-red-500/5 text-red-500 border-red-500/10'}`}>
                                                    {alert.condition === 'ABOVE' ? <ArrowUp className="w-5 h-5" /> : <ArrowDown className="w-5 h-5" />}
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-bold text-sm tracking-wide text-white">{alert.symbol}</span>
                                                        <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${alert.condition === 'ABOVE' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                                                    </div>
                                                    <div className="text-micro text-zinc-500 font-medium">
                                                        {alert.condition === 'ABOVE' ? 'Al superar' : 'Al caer de'} <span className="text-zinc-300 font-mono tracking-tight">${new Intl.NumberFormat('en-US').format(alert.target_price)}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <button aria-label="Eliminar alertas"
                                                onClick={(e) => handleDelete(alert.id, e)}
                                                className="opacity-0 group-hover:opacity-100 transition p-2 text-zinc-500 hover:text-red-400 hover:bg-red-500/5 rounded-lg"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-10 bg-zinc-900/10 rounded-xl border border-dashed border-zinc-800/50 text-zinc-500 text-micro uppercase tracking-widest font-bold">
                                    No hay alertas activas
                                </div>
                            )}
                        </div>

                        {/* Triggered Alerts History */}
                        {showTriggered && triggeredAlerts.length > 0 && (
                            <div className="pt-6 border-t border-zinc-800 animate-in fade-in slide-in-from-top-4 duration-500">
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className="text-micro uppercase font-bold text-zinc-500 tracking-[0.2em]">Historial de Disparos</h4>
                                    <span className="text-micro text-zinc-500 italic">Auto-archivadas</span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                                    {triggeredAlerts.map(alert => (
                                        <div key={alert.id} className="bg-zinc-950/40 border border-zinc-900 rounded-lg px-3 py-2.5 flex items-center justify-between group grayscale hover:grayscale-0 transition duration-300 opacity-60 hover:opacity-100">
                                            <div className="flex items-center gap-3">
                                                <div className="text-zinc-500 group-hover:text-zinc-500 transition-colors">
                                                    {alert.condition === 'ABOVE' ? <ArrowUp className="w-3.5 h-3.5" /> : <ArrowDown className="w-3.5 h-3.5" />}
                                                </div>
                                                <div>
                                                    <span className="font-bold text-xs text-zinc-500 group-hover:text-zinc-400 transition-colors">{alert.symbol}</span>
                                                    <div className="text-micro text-zinc-500 font-mono tracking-tight">
                                                        Meta: ${new Intl.NumberFormat('en-US').format(alert.target_price)}
                                                    </div>
                                                </div>
                                            </div>
                                            <button aria-label="Eliminar alerta"
                                                onClick={(e) => handleDelete(alert.id, e)}
                                                className="touch-target opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100 transition p-1.5 text-zinc-500 hover:text-red-400"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    )
}
