'use client'

import { useEffect } from 'react'

export default function GlobalError({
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
        <html lang="es">
            <body style={{ margin: 0, background: '#000', color: '#fff', fontFamily: 'system-ui, sans-serif' }}>
                <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '24px' }}>
                    <div>
                        <p style={{ fontSize: '72px', fontWeight: 900, color: '#27272a', margin: '0 0 16px' }}>500</p>
                        <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 8px' }}>Error crítico</h1>
                        <p style={{ color: '#71717a', margin: '0 0 32px', maxWidth: '360px' }}>
                            Ocurrió un error inesperado en la plataforma. Podés intentarlo de nuevo.
                        </p>
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                            <button
                                onClick={reset}
                                style={{ padding: '10px 20px', borderRadius: '8px', background: '#27272a', color: '#fff', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}
                            >
                                Reintentar
                            </button>
                            {/* <a> a propósito: global-error reemplaza el root layout, así que se fuerza recarga completa */}
                            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                            <a
                                href="/"
                                style={{ padding: '10px 20px', borderRadius: '8px', background: '#fff', color: '#000', textDecoration: 'none', fontSize: '14px', fontWeight: 500 }}
                            >
                                Volver al inicio
                            </a>
                        </div>
                    </div>
                </div>
            </body>
        </html>
    )
}
