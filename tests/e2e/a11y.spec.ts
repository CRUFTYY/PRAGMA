import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const pages = ['/cookies', '/refunds', '/privacy', '/terms', '/legal-notice', '/contact', '/faq', '/auth', '/manifiesto', '/herramientas']

for (const path of pages) {
    test(`sin violaciones WCAG A/AA en ${path}`, async ({ page }) => {
        await page.addInitScript(() =>
            localStorage.setItem('pragma_cookie_consent', JSON.stringify({
                version: 2, functional: true, analytics: false, timestamp: new Date().toISOString(),
            }))
        )
        await page.goto(path)
        await page.waitForTimeout(2500)
        const results = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
            .analyze()
        expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([])
    })
}

test('el banner de cookies visible cumple WCAG A/AA', async ({ page }) => {
    await page.goto('/cookies')
    await expect(page.getByRole('dialog')).toBeVisible()
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
    expect(results.violations.map((v) => v.id)).toEqual([])
})
