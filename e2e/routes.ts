/** Páginas públicas que tienen que funcionar sin sesión ni datos de usuario. */
export const PUBLIC_ROUTES = [
    '/',
    '/pricing',
    '/valuacion',
    '/bitacora',
    '/simulador',
    '/manifiesto',
    '/blog',
    '/comparativas',
    '/herramientas',
    '/herramientas/calculadora-arbitraje-cedears',
    '/herramientas/calculadora-rebalanceo-portafolio',
    '/herramientas/calculadora-riesgo-portafolio',
    '/herramientas/calculadora-tipo-cambio-implicito',
    '/faq',
    '/contact',
    '/legal/privacidad',
    '/legal/terminos',
    '/legal/aviso',
    '/legal/cookies',
    '/auth',
]

/** Dashboard de demostración: todas las secciones del menú lateral. */
export const DEMO_ROUTES = [
    '/dashmock',
    '/dashmock/positions',
    '/dashmock/transactions',
    '/dashmock/analytics',
    '/dashmock/exposure',
    '/dashmock/heatmap',
    '/dashmock/bonds',
    '/dashmock/analysis',
    '/dashmock/diagnostic',
    '/dashmock/audit',
    '/dashmock/trading',
    '/dashmock/settings',
]

/** Marca el consentimiento de cookies para que el aviso no tape contenido en las pruebas. */
export const COOKIE_CONSENT_SCRIPT = `try { localStorage.setItem('pragma_cookie_consent', JSON.stringify({ version: '1.0', date: new Date().toISOString(), categories: { analytics: false } })) } catch {}`

/**
 * Espera a que termine la transición de entrada de src/app/template.tsx
 * (fundido de opacidad): medir contraste a mitad del fundido da falsos positivos.
 */
export async function waitForPageSettled(page: import('@playwright/test').Page) {
    await page.waitForFunction(() => {
        let n: Element | null = document.querySelector('h1')
        if (!n) return true
        while (n) {
            if (getComputedStyle(n).opacity !== '1') return false
            n = n.parentElement
        }
        return true
    })
}
