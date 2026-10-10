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
    '/privacy',
    '/terms',
    '/legal-notice',
    '/cookies',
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
export const COOKIE_CONSENT_SCRIPT = `try { localStorage.setItem('pragma_cookie_consent', JSON.stringify({ functional: true, analytics: false, timestamp: new Date().toISOString() })) } catch {}`
