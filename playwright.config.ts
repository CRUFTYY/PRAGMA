import { defineConfig, devices } from '@playwright/test'

const PORT = Number(process.env.E2E_PORT ?? 3100)
const BASE_URL = process.env.E2E_BASE_URL ?? `http://localhost:${PORT}`

/**
 * Pruebas end-to-end.
 * - Sin E2E_BASE_URL levanta la app compilada (`next start`) en el puerto 3100: correr `npm run build` antes.
 * - Con E2E_BASE_URL apunta a un deploy ya existente (p. ej. el preview de Vercel).
 * Las pruebas con cuenta (e2e/auth.spec.ts) solo corren si hay credenciales de un proyecto Supabase de prueba.
 */
export default defineConfig({
    testDir: './e2e',
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 1 : 0,
    reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
    use: {
        baseURL: BASE_URL,
        trace: 'retain-on-failure',
    },
    projects: [
        { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
        { name: 'mobile', use: { ...devices['Pixel 7'] } },
    ],
    webServer: process.env.E2E_BASE_URL
        ? undefined
        : {
            command: `npx next start -p ${PORT}`,
            url: BASE_URL,
            reuseExistingServer: !process.env.CI,
            timeout: 120_000,
        },
})
