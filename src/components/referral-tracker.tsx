'use client'

import { useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'

function TrackerInner() {
    const searchParams = useSearchParams()

    useEffect(() => {
        // Limpiar el código si se completó una suscripción exitosa
        if (searchParams.get('upgrade') === 'success') {
            localStorage.removeItem('pragma_referral_code')
            return
        }

        const ref = searchParams.get('ref') || searchParams.get('code')
        if (ref) {
            // Save it in localStorage
            localStorage.setItem('pragma_referral_code', ref.toUpperCase())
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
