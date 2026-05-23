'use client'

import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { AlertCircle, RotateCcw } from 'lucide-react'

export default function ProDashboardError({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    useEffect(() => {
        // Log the error to an error reporting service
        console.error('PRO Dashboard Error:', error)
    }, [error])

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6 max-w-md w-full"
            >
                <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center text-red-400 mx-auto mb-4">
                    <AlertCircle className="w-6 h-6" />
                </div>
                <h2 className="text-lg font-black text-white mb-2">Error al cargar el PRO Hub</h2>
                <p className="text-sm text-zinc-400 mb-6">
                    Ha ocurrido un error inesperado al procesar tus datos de suscripción o al renderizar las herramientas avanzadas.
                </p>
                <button
                    onClick={() => reset()}
                    className="flex items-center justify-center gap-2 w-full py-3 bg-red-500 hover:bg-red-600 text-white text-sm font-bold rounded-xl transition-colors"
                >
                    <RotateCcw className="w-4 h-4" />
                    Intentar nuevamente
                </button>
            </motion.div>
        </div>
    )
}
