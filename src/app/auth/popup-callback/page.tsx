'use client'

import { useEffect } from 'react'

export default function PopupCallbackPage() {
    useEffect(() => {
        if (window.opener) {
            window.opener.postMessage({ type: 'PRAGMA_AUTH_COMPLETE' }, window.location.origin)
            window.close()
        } else {
            // Abierto directamente (no como popup) — redirigir normalmente
            window.location.href = '/dashboard'
        }
    }, [])

    return null
}
