import { test, expect } from '@playwright/test'
import { COOKIE_CONSENT_SCRIPT } from './routes'

test.beforeEach(async ({ page }) => {
    await page.addInitScript(COOKIE_CONSENT_SCRIPT)
})

test.describe('menú de celular', () => {
    test.skip(({ isMobile }) => !isMobile, 'solo en celular')

    test('abre, muestra acciones principales, y cierra con Escape', async ({ page }) => {
        await page.goto('/legal/privacidad')
        const toggle = page.getByRole('button', { name: 'Abrir menú de navegación' })
        await expect(toggle).toBeInViewport()
        await toggle.click()
        const drawer = page.locator('#pv2-push-drawer')
        await expect(drawer).toBeVisible()
        await expect(drawer.getByRole('link', { name: 'Crear cuenta gratis' })).toBeVisible()
        await expect(drawer.getByRole('link', { name: 'Explorar demo' })).toBeVisible()
        await page.keyboard.press('Escape')
        await expect(page.getByRole('button', { name: 'Abrir menú de navegación' })).toHaveAttribute('aria-expanded', 'false')
    })
})

test('la portada ofrece probar la demo sin registrarse', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Explorar demo en vivo' }).click()
    await expect(page).toHaveURL(/\/dashmock$/)
    await expect(page.getByRole('heading', { name: 'Resumen patrimonial' })).toBeVisible()
})

test('el simulador recalcula el patrimonio al mover el control', async ({ page }) => {
    await page.goto('/dashmock/analytics')
    const resultBlock = page.getByText('Patrimonio simulado').locator('..')
    const before = (await resultBlock.innerText()).trim()
    const slider = page.getByRole('slider', { name: 'Acciones y CEDEARs' })
    await slider.focus()
    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('ArrowLeft')
    await expect(resultBlock).not.toHaveText(before)
})

test('Configuración en la demo abre su página', async ({ page }) => {
    await page.goto('/dashmock')
    await page.getByRole('link', { name: 'Configuración' }).click()
    await expect(page).toHaveURL(/\/dashmock\/settings$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Configuración de tu cuenta')
})

test('el backtesting de la demo muestra el gráfico o un error claro, nunca un panel vacío', async ({ page }) => {
    await page.goto('/dashmock/analytics')
    const chart = page.getByRole('img', { name: /Backtesting comparado a 1 año/ })
    await expect(chart).toBeVisible({ timeout: 30_000 })
    await expect(chart.locator('svg')).toBeVisible()
    await expect(page.getByText('Sin datos', { exact: true })).toHaveCount(0)
})
