'use client'

import Link from 'next/link'

export default function AuthCodeError() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center">
            <h1 className="text-4xl font-bold mb-4">Error de Autenticación</h1>
            <p className="text-zinc-400 mb-8 max-w-md">
                Hubo un problema al procesar tu inicio de sesión. Esto puede deberse a un código de autorización expirado o inválido.
            </p>
            <Link
                href="/"
                className="px-8 py-3 bg-white text-black font-semibold rounded-full hover:bg-gray-200 transition-all"
            >
                Volver al inicio
            </Link>
        </div>
    )
}
