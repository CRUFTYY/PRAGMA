'use client'

import { useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'

function TrackerInner() {
    const searchParams = useSearchParams()

    useEffect(() => {
        // Limpiar el código si se completó una suscripción exitosa
        if (searchParams.get('upgrade') === 'success') {
            document.cookie = "pragma_ref=; path=/; max-age=0; SameSite=Lax; Secure"
            return
        }

        const ref = searchParams.get('ref') || searchParams.get('code')
        if (ref) {
            // Guardar en una cookie válida por 24 horas para que el backend la lea al registrarse
            document.cookie = `pragma_ref=${ref.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 50)}; path=/; max-age=86400; SameSite=Lax; Secure`
        }
    }, [searchParams])

    return null
}

export default function ReferralTracker() {
    return (
        <Suspense fallback={null}>
            <TrackerInner />
        </Suspense>
    )
}
