import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
    await page.addInitScript(() =>
        localStorage.setItem('pragma_cookie_consent', JSON.stringify({
            version: 2, functional: true, analytics: false, timestamp: new Date().toISOString(),
        }))
    )
})

test('el formulario exige aceptar la Política de Privacidad', async ({ page }) => {
    await page.goto('/contact')
    await expect(page.locator('#rgpd-consent')).toHaveAttribute('required', '')
    await expect(page.locator('#rgpd-consent')).toHaveAttribute('name', 'consent')
})

test('las etiquetas están asociadas a sus campos', async ({ page }) => {
    await page.goto('/contact')
    for (const id of ['contact-name', 'contact-email', 'contact-subject', 'contact-message']) {
        await expect(page.locator(`label[for="${id}"]`)).toHaveCount(1)
        await expect(page.locator(`#${id}`)).toHaveCount(1)
    }
})

test('el campo trampa anti-spam no es alcanzable con teclado', async ({ page }) => {
    await page.goto('/contact')
    await expect(page.locator('#contact-website')).toHaveAttribute('tabindex', '-1')
})
