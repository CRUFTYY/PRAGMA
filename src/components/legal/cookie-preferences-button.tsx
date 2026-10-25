'use client'

import { openConsentPreferences } from '@/lib/consent'

/** Reabre el panel de consentimiento (lo escucha CookieBanner). */
export function CookiePreferencesButton({ className }: { className?: string }) {
    return (
        <button type="button" onClick={openConsentPreferences} className={className}>
            Preferencias de cookies
        </button>
    )
}
