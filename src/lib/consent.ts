// Consentimiento de cookies y almacenamiento local.
// Única fuente de verdad: cualquier script o SDK no esencial debe pasar por
// hasConsent() antes de cargarse. Ver content/legal/cookies.md.

export type ConsentCategory = 'analytics'

export interface ConsentRecord {
    version: string
    date: string
    categories: Record<ConsentCategory, boolean>
}

// Subir la versión cuando cambie la Política de Cookies de forma que afecte a
// las categorías: invalida el consentimiento guardado y se vuelve a preguntar.
export const CONSENT_VERSION = '1.0'
export const CONSENT_STORAGE_KEY = 'pragma_cookie_consent'
export const CONSENT_CHANGE_EVENT = 'pragma:consent-change'
export const CONSENT_OPEN_EVENT = 'pragma:consent-open'

export function readConsent(): ConsentRecord | null {
    try {
        const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY)
        if (!raw) return null
        const parsed = JSON.parse(raw) as Partial<ConsentRecord>
        if (parsed.version !== CONSENT_VERSION || !parsed.categories) return null
        return parsed as ConsentRecord
    } catch {
        return null
    }
}

export function writeConsent(categories: Record<ConsentCategory, boolean>): ConsentRecord {
    const record: ConsentRecord = { version: CONSENT_VERSION, date: new Date().toISOString(), categories }
    try {
        window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(record))
    } catch {
        // Almacenamiento bloqueado: el consentimiento vale solo para esta visita.
    }
    window.dispatchEvent(new CustomEvent<ConsentRecord>(CONSENT_CHANGE_EVENT, { detail: record }))
    return record
}

/** true solo si el usuario aceptó expresamente la categoría en la versión vigente. */
export function hasConsent(category: ConsentCategory): boolean {
    if (typeof window === 'undefined') return false
    return readConsent()?.categories[category] === true
}

/** Reabre el panel de preferencias (enlace "Preferencias de cookies" del footer). */
export function openConsentPreferences() {
    window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))
}

/** Borra las cookies de Google Analytics del dominio actual al retirar el consentimiento. */
export function clearAnalyticsCookies() {
    try {
        const host = window.location.hostname
        const domains = ['', host, `.${host.replace(/^www\./, '')}`]
        for (const pair of document.cookie.split(';')) {
            const name = pair.split('=')[0]?.trim()
            if (!name || !/^(_ga|_gid|_gat)/.test(name)) continue
            for (const d of domains) {
                document.cookie = `${name}=; max-age=0; path=/${d ? `; domain=${d}` : ''}`
            }
        }
    } catch {
        // Sin acceso a cookies: nada que limpiar.
    }
}
