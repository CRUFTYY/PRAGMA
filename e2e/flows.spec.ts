import { test, expect } from '@playwright/test'
import { COOKIE_CONSENT_SCRIPT } from './routes'

test.beforeEach(async ({ page }) => {
    await page.addInitScript(COOKIE_CONSENT_SCRIPT)
})

test.describe('menú de celular', () => {
    test.skip(({ isMobile }) => !isMobile, 'solo en celular')

    test('abre, muestra Entrar y Comenzar, y cierra con Escape', async ({ page }) => {
        await page.goto('/legal/privacidad')
        const toggle = page.getByRole('button', { name: 'Abrir menú' })
        await expect(toggle).toBeInViewport()
        await toggle.click()
        await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible()
        await expect(page.getByRole('button', { name: 'Comenzar' })).toBeVisible()
        await page.keyboard.press('Escape')
        await expect(page.getByRole('button', { name: 'Abrir menú' })).toHaveAttribute('aria-expanded', 'false')
    })
})

test('la portada ofrece probar la demo sin registrarse', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Ver demo' }).click()
    await expect(page).toHaveURL(/\/dashmock$/)
    await expect(page.getByText('demo con datos de ejemplo')).toBeVisible()
})

test('el simulador recalcula el precio objetivo al mover el control', async ({ page }) => {
    await page.goto('/dashmock')
    await page.getByRole('button', { name: 'Simular Escenarios' }).click()
    const slider = page.getByRole('slider', { name: 'Variación de precio de BTC' })
    const target = page.getByRole('spinbutton', { name: 'Precio objetivo de BTC' })
    const before = await target.inputValue()
    await slider.focus()
    await page.keyboard.press('PageUp')
    await expect(target).not.toHaveValue(before)
})

test('Configuración en la demo abre su página', async ({ page, isMobile }) => {
    await page.goto('/dashmock')
    if (isMobile) await page.getByRole('button', { name: 'Abrir menú' }).click()
    await page.getByRole('link', { name: 'Configuración' }).click()
    await expect(page).toHaveURL(/\/dashmock\/settings$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Configuración de tu cuenta')
})

test('el backtesting de la demo muestra el gráfico o un error claro, nunca un panel vacío', async ({ page }) => {
    await page.goto('/dashmock')
    const chart = page.getByRole('heading', { name: 'Backtesting (1 AÑO)' })
    const error = page.getByText('No pudimos cargar el historial de precios.')
    await expect(chart.or(error)).toBeVisible({ timeout: 30_000 })
    await expect(page.getByText('Sin datos', { exact: true })).toHaveCount(0)
})
