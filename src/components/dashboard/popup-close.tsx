'use client'

import { useEffect } from 'react'

// Detecta si el dashboard fue abierto como popup de autenticación.
// Si es así, notifica a la ventana principal y se cierra.
export function PopupClose() {
    useEffect(() => {
        if (window.opener) {
            window.opener.postMessage({ type: 'PRAGMA_AUTH_COMPLETE' }, window.location.origin)
            window.close()
        }
    }, [])

    return null
}
