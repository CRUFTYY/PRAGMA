'use client'

import { BinanceForm } from '@/components/dashboard/connections/binance-form'
import { useState, useEffect } from 'react'
import { Loader2, RefreshCw } from 'lucide-react'

export default function ConnectionsPage() {
    const [status, setStatus] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [syncing, setSyncing] = useState(false)
    const [syncResult, setSyncResult] = useState<string | null>(null)

    const fetchStatus = async () => {
        try {
            const res = await fetch('/api/connections')
            if (res.ok) {
                const data = await res.json()
                setStatus(data)
            }
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchStatus()
    }, [])

    const handleSync = async () => {
        setSyncing(true)
        setSyncResult(null)
        try {
            const res = await fetch('/api/sync/binance', { method: 'POST' })
            const data = await res.json()
            if (res.ok) {
                setSyncResult(data.message)
                fetchStatus() // update last sync time
            } else {
                setSyncResult("Error: " + (data.error || 'Unknown error'))
            }
        } catch (e: any) {
            setSyncResult("Error: " + e.message)
        } finally {
            setSyncing(false)
        }
    }

    return (
        <div className="max-w-4xl mx-auto py-12 px-6">
            <h1 className="text-3xl font-bold text-white mb-2">Conexiones</h1>
            <p className="text-zinc-500 mb-12">Gestiona tus integraciones con exchanges y wallets externas.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Connection Form */}
                <div>
                    <h2 className="text-xs uppercase tracking-widest font-bold text-zinc-400 mb-4">Nueva Conexión</h2>
                    <BinanceForm onConnected={fetchStatus} />
                </div>

                {/* Status & Actions */}
                <div>
                    <h2 className="text-xs uppercase tracking-widest font-bold text-zinc-400 mb-4">Estado</h2>

                    {loading ? (
                        <div className="animate-pulse h-32 bg-zinc-900 rounded-xl"></div>
                    ) : status?.connected ? (
                        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                <span className="text-white font-bold">Binance Conectado</span>
                            </div>

                            <p className="text-zinc-500 text-xs mb-6">
                                Última sincronización: {status.lastSync ? new Date(status.lastSync).toLocaleString() : 'Nunca'}
                            </p>

                            <button
                                onClick={handleSync}
                                disabled={syncing}
                                className="w-full py-3 bg-zinc-800 text-white font-bold rounded-lg hover:bg-zinc-700 transition-colors flex items-center justify-center gap-2"
                            >
                                {syncing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                                {syncing ? 'Sincronizando...' : 'Sincronizar Ahora'}
                            </button>

                            {syncResult && (
                                <p className="mt-4 text-xs text-center text-zinc-400">{syncResult}</p>
                            )}
                        </div>
                    ) : (
                        <div className="bg-zinc-900/50 border border-zinc-800 border-dashed rounded-xl p-6 text-center">
                            <p className="text-zinc-500 text-sm">No hay conexiones activas.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
