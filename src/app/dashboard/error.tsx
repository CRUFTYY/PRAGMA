'use client'

import { useEffect } from 'react'
import { AlertTriangle, RotateCcw } from 'lucide-react'

export default function DashboardError({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    useEffect(() => {
        console.error('Dashboard error:', error)
    }, [error])

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] p-12 text-center space-y-6">
            <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                <AlertTriangle className="w-7 h-7 text-red-400" />
            </div>

            <div className="space-y-2 max-w-md">
                <h2 className="text-xl font-bold text-white">Algo salió mal</h2>
                <p className="text-sm text-zinc-400 leading-relaxed">
                    Ocurrió un error inesperado al cargar esta sección. Tu sesión y datos están protegidos.
                </p>
                {error.message && (
                    <p className="text-xs font-mono text-red-400/70 bg-red-500/5 border border-red-500/10 rounded-lg px-3 py-2 mt-3 text-left break-all">
                        {error.message}
                    </p>
                )}
            </div>

            <button
                onClick={reset}
                className="flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm font-semibold text-zinc-300 hover:text-white transition-all"
            >
                <RotateCcw className="w-4 h-4" />
                Reintentar
            </button>
        </div>
    )
}
