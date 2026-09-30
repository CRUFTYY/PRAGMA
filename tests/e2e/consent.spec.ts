import { test, expect, type Page } from '@playwright/test'

/** Registra los hosts externos que solicita la página. */
function trackExternalHosts(page: Page) {
    const hosts = new Set<string>()
    page.on('request', (req) => {
        const host = new URL(req.url()).host
        if (!host.startsWith('localhost')) hosts.add(host)
    })
    return hosts
}

test.describe('Consentimiento de cookies', () => {
    test('sin decidir no se carga Google Tag Manager', async ({ page }) => {
        const hosts = trackExternalHosts(page)
        await page.goto('/cookies')
        await expect(page.getByRole('dialog', { name: 'Cookies y privacidad' })).toBeVisible()
        await page.waitForTimeout(2000)
        expect([...hosts].filter((h) => /google|vercel-scripts/.test(h))).toEqual([])
    })

    test('rechazar no carga analítica y se recuerda la decisión', async ({ page }) => {
        const hosts = trackExternalHosts(page)
        await page.goto('/cookies')
        await page.getByRole('button', { name: 'Rechazar opcionales' }).first().click()
        await page.reload()
        await page.waitForTimeout(2000)
        await expect(page.getByRole('dialog')).toHaveCount(0)
        expect([...hosts].filter((h) => /google|vercel-scripts/.test(h))).toEqual([])
        const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('pragma_cookie_consent') || '{}'))
        expect(stored.analytics).toBe(false)
    })

    test('aceptar carga Google Tag Manager', async ({ page }) => {
        const hosts = trackExternalHosts(page)
        await page.goto('/cookies')
        await page.getByRole('button', { name: 'Aceptar todas' }).click()
        await page.waitForTimeout(3000)
        expect(hosts.has('www.googletagmanager.com')).toBe(true)
    })

    test('se puede decidir solo con teclado y Escape equivale a rechazar', async ({ page }) => {
        await page.goto('/cookies')
        await expect(page.getByRole('dialog')).toBeVisible()
        await page.keyboard.press('Escape')
        await expect(page.getByRole('dialog')).toHaveCount(0)
        const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('pragma_cookie_consent') || '{}'))
        expect(stored.analytics).toBe(false)
    })

    test('las preferencias se pueden reabrir desde el pie de página', async ({ page }) => {
        await page.goto('/cookies')
        await page.getByRole('button', { name: 'Rechazar opcionales' }).first().click()
        await page.getByRole('button', { name: 'Preferencias de cookies' }).click()
        await expect(page.getByRole('dialog', { name: 'Cookies y privacidad' })).toBeVisible()
        await expect(page.getByLabel(/Analítica/)).not.toBeChecked()
    })
})
