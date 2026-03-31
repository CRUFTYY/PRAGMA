'use client'

import React, { useEffect } from 'react'

export default function DiagnosticError({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    useEffect(() => {
        console.error('Diagnostic module fatal error intercepted:', error)
    }, [error])

    return (
        <div className="flex flex-col items-center justify-center p-12 bg-zinc-950/50 border border-red-900/50 rounded-xl max-w-2xl mx-auto mt-20 text-center space-y-6">
            <h2 className="text-2xl font-bold text-red-500">Excepción del Sistema Interceptada</h2>
            <p className="text-zinc-400">El diagnóstico financiero ha encontrado un error crítico durante la resolución asíncrona que impide su renderizado. Tu sesión y el resto de la plataforma permanecen protegidos.</p>
            <div className="bg-black/50 p-4 rounded text-left border border-white/5 w-full overflow-x-auto">
                <code className="text-xs text-red-400">{error.message || 'Fallo indeterminado en cadena de promesas'}</code>
            </div>
            <button
                onClick={() => reset()}
                className="px-6 py-2 bg-red-900/20 text-red-400 border border-red-900/50 rounded hover:bg-red-900/40 transition-colors"
            >
                Restablecer Submódulo
            </button>
        </div>
    )
}
