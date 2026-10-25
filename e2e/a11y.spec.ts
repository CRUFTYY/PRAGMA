import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { COOKIE_CONSENT_SCRIPT, waitForPageSettled } from './routes'

const PAGES = [
    '/',
    '/pricing',
    '/legal/privacidad',
    '/herramientas/calculadora-riesgo-portafolio',
    '/dashmock',
    '/dashmock/heatmap',
    '/dashmock/exposure',
]

test.beforeEach(async ({ page }) => {
    await page.addInitScript(COOKIE_CONSENT_SCRIPT)
})

for (const route of PAGES) {
    test(`${route} sin violaciones de accesibilidad graves`, async ({ page }) => {
        await page.goto(route)
        await page.waitForLoadState('networkidle')
        await waitForPageSettled(page)

        const results = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
            .analyze()

        const serious = results.violations
            .filter(v => v.impact === 'serious' || v.impact === 'critical')
            .map(v => `${v.id} (${v.impact}): ${v.nodes.length} nodo(s) — ${v.nodes[0]?.target.join(' ')}`)

        expect(serious, serious.join('\n')).toEqual([])
    })
}
