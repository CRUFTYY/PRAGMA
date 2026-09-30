import { test, expect } from '@playwright/test'

const pages: Array<[string, RegExp]> = [
    ['/privacy', /Política de Privacidad/],
    ['/terms', /Términos y Condiciones/],
    ['/cookies', /Política de Cookies/],
    ['/refunds', /Reembolsos y Cancelación/],
    ['/legal-notice', /Aviso Legal/],
]

test.beforeEach(async ({ page }) => {
    await page.addInitScript(() =>
        localStorage.setItem('pragma_cookie_consent', JSON.stringify({
            version: 2, functional: true, analytics: false, timestamp: new Date().toISOString(),
        }))
    )
})

for (const [path, title] of pages) {
    test(`${path} existe y muestra versión`, async ({ page }) => {
        await page.goto(path)
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
        await expect(page.getByText(/Versión \d+\.\d+\.\d+/)).toBeVisible()
    })
}

test('el pie de página enlaza los documentos legales', async ({ page }) => {
    await page.goto('/privacy')
    for (const name of ['Privacidad', 'Términos', 'Aviso Legal', 'Cookies', 'Reembolsos']) {
        await expect(page.getByRole('contentinfo').getByRole('link', { name })).toBeVisible()
    }
})

test('la política de reembolsos declara la regla y las excepciones legales', async ({ page }) => {
    await page.goto('/refunds')
    await expect(page.getByText('los pagos ya realizados no se reembolsan')).toBeVisible()
    await expect(page.getByText(/derechos que la ley te reconoce/)).toBeVisible()
})
