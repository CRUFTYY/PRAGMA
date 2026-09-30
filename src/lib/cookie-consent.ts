export const CONSENT_KEY = 'pragma_cookie_consent'
export const CONSENT_VERSION = 2
export const CONSENT_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 365
export const CONSENT_CHANGE_EVENT = 'pragma:consent-change'
export const CONSENT_OPEN_EVENT = 'pragma:open-cookie-preferences'

export type ConsentRecord = {
    version: number
    functional: true
    analytics: boolean
    timestamp: string
}

/** Devuelve el consentimiento vigente o null si no existe, es de otra versión o venció. */
export function readConsent(): ConsentRecord | null {
    try {
        const raw = localStorage.getItem(CONSENT_KEY)
        if (!raw) return null
        const parsed = JSON.parse(raw) as Partial<ConsentRecord>
        if (parsed.version !== CONSENT_VERSION || typeof parsed.analytics !== 'boolean' || !parsed.timestamp) return null
        if (Date.now() - new Date(parsed.timestamp).getTime() > CONSENT_MAX_AGE_MS) return null
        return { version: CONSENT_VERSION, functional: true, analytics: parsed.analytics, timestamp: parsed.timestamp }
    } catch {
        return null
    }
}

export function writeConsent(analytics: boolean): ConsentRecord {
    const record: ConsentRecord = {
        version: CONSENT_VERSION,
        functional: true,
        analytics,
        timestamp: new Date().toISOString(),
    }
    try {
        localStorage.setItem(CONSENT_KEY, JSON.stringify(record))
    } catch {
        // almacenamiento bloqueado: el consentimiento vale solo para esta sesión
    }
    window.dispatchEvent(new CustomEvent(CONSENT_CHANGE_EVENT, { detail: record }))
    return record
}

/** Borra cookies de Google Analytics (_ga, _gid, _gat*) al revocar el consentimiento. */
export function clearAnalyticsCookies() {
    const host = window.location.hostname
    const domains = [host, `.${host}`, `.${host.split('.').slice(-2).join('.')}`]
    document.cookie.split(';').forEach((c) => {
        const name = c.split('=')[0].trim()
        if (/^(_ga|_gid|_gat|_gcl)/.test(name)) {
            domains.forEach((d) => {
                document.cookie = `${name}=; path=/; domain=${d}; max-age=0`
            })
            document.cookie = `${name}=; path=/; max-age=0`
        }
    })
}
