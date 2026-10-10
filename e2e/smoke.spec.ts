import { test, expect } from '@playwright/test'
import { PUBLIC_ROUTES, DEMO_ROUTES, COOKIE_CONSENT_SCRIPT } from './routes'

test.beforeEach(async ({ page }) => {
    await page.addInitScript(COOKIE_CONSENT_SCRIPT)
})

for (const route of [...PUBLIC_ROUTES, ...DEMO_ROUTES]) {
    test(`${route} carga con un solo h1 y sin desborde horizontal`, async ({ page }) => {
        const response = await page.goto(route)
        expect(response?.status(), 'status HTTP').toBeLessThan(400)

        // Un solo título principal en el árbol de accesibilidad (excluye contenido aria-hidden)
        await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)

        // Nada debe ensanchar la página más que la pantalla (rompía el menú en celular)
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
        expect(overflow, 'px de desborde horizontal').toBeLessThanOrEqual(1)
    })
}

test('una ruta inexistente muestra la 404 en español', async ({ page }) => {
    const response = await page.goto('/esta-pagina-no-existe')
    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1, name: 'Página no encontrada' })).toBeAttached()
    await expect(page.getByRole('link', { name: 'Ir al inicio' })).toBeVisible()
})
