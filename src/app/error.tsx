'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    useEffect(() => {
        console.error(error)
    }, [error])

    return (
        <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-black text-white">
            <div className="text-center px-6">
                <p className="text-7xl font-extrabold text-zinc-500 mb-4">500</p>
                <h1 className="text-2xl font-bold mb-2">Algo salió mal</h1>
                <p className="text-zinc-400 mb-8 max-w-sm mx-auto">
                    Ocurrió un error inesperado. Podés intentarlo de nuevo o volver al inicio.
                </p>
                <div className="flex gap-3 justify-center">
                    <button
                        onClick={reset}
                        className="px-5 py-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sm font-medium transition-colors"
                    >
                        Reintentar
                    </button>
                    <Link
                        href="/"
                        className="px-5 py-2.5 rounded-lg bg-white text-black hover:bg-zinc-200 text-sm font-medium transition-colors"
                    >
                        Volver al inicio
                    </Link>
                </div>
            </div>
        </div>
    )
}
