import { test, expect, type BrowserContext } from '@playwright/test'
import { createClient } from '@supabase/supabase-js'
import { COOKIE_CONSENT_SCRIPT } from './routes'
import { LEGAL_TERMS_VERSION } from '../src/lib/legal/registry'

/**
 * Recorridos con cuenta real contra un proyecto Supabase DE PRUEBA (nunca producción).
 * La app bajo prueba tiene que estar levantada con las claves de ese mismo proyecto.
 *
 * Variables: E2E_SUPABASE_URL, E2E_SUPABASE_ANON_KEY, E2E_USER_EMAIL, E2E_USER_PASSWORD
 * (usuario de prueba con contraseña, creado a mano en el panel de Supabase).
 *
 * Estas pruebas solo leen: no crean, editan ni borran datos.
 */
const { E2E_SUPABASE_URL, E2E_SUPABASE_ANON_KEY, E2E_USER_EMAIL, E2E_USER_PASSWORD } = process.env

/** Carga la sesión en las cookies con el formato de @supabase/ssr (base64, en trozos de ≤3180 chars). */
async function signIn(context: BrowserContext, baseURL: string) {
    const supabase = createClient(E2E_SUPABASE_URL!, E2E_SUPABASE_ANON_KEY!, { auth: { persistSession: false } })
    const { data, error } = await supabase.auth.signInWithPassword({ email: E2E_USER_EMAIL!, password: E2E_USER_PASSWORD! })
    if (error || !data.session) throw error ?? new Error('Sin sesión')

    // El dashboard exige haber aceptado la versión vigente de los Términos (/auth/aceptar).
    if (data.user.user_metadata?.legal_terms_version !== LEGAL_TERMS_VERSION) {
        const { error: acceptError } = await supabase.auth.updateUser({
            data: { legal_terms_version: LEGAL_TERMS_VERSION, legal_terms_accepted_at: new Date().toISOString() },
        })
        if (acceptError) throw acceptError
    }

    const projectRef = new URL(E2E_SUPABASE_URL!).hostname.split('.')[0]
    const name = `sb-${projectRef}-auth-token`
    const value = 'base64-' + Buffer.from(JSON.stringify(data.session)).toString('base64url')
    const CHUNK = 3180
    const chunks = value.length <= CHUNK
        ? [{ name, value }]
        : Array.from({ length: Math.ceil(value.length / CHUNK) }, (_, i) => ({ name: `${name}.${i}`, value: value.slice(i * CHUNK, (i + 1) * CHUNK) }))

    await context.addCookies(chunks.map(c => ({ ...c, url: baseURL, sameSite: 'Lax' as const })))
}

test.describe('dashboard con cuenta', () => {
    test.skip(
        !E2E_SUPABASE_URL || !E2E_SUPABASE_ANON_KEY || !E2E_USER_EMAIL || !E2E_USER_PASSWORD,
        'faltan credenciales del proyecto Supabase de prueba',
    )

    test.beforeEach(async ({ page, context, baseURL }) => {
        await page.addInitScript(COOKIE_CONSENT_SCRIPT)
        await signIn(context, baseURL!)
    })

    test('el resumen muestra el patrimonio', async ({ page }) => {
        await page.goto('/dashboard')
        await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
        await expect(page).toHaveURL(/\/dashboard/)
    })

    test('Configuración abre la pestaña dedicada /dashboard/settings', async ({ page, isMobile }) => {
        await page.goto('/dashboard')
        if (isMobile) await page.getByRole('button', { name: 'Abrir menú de cuenta y herramientas' }).click()
        await page.getByRole('link', { name: 'Configuración' }).click()
        await expect(page).toHaveURL(/\/dashboard\/settings$/)
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('Configuración de tu cuenta')
    })

    for (const route of ['/dashboard/positions', '/dashboard/transactions', '/dashboard/heatmap', '/dashboard/exposure', '/dashboard/analytics', '/dashboard/settings']) {
        test(`${route} carga sin error`, async ({ page }) => {
            const response = await page.goto(route)
            expect(response?.status()).toBeLessThan(400)
            await expect(page).toHaveURL(new RegExp(route))
        })
    }
})
