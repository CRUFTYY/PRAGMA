import { defineConfig } from '@playwright/test'

const PORT = 3111

export default defineConfig({
    testDir: './tests/e2e',
    timeout: 60_000,
    retries: 0,
    use: {
        baseURL: `http://localhost:${PORT}`,
        // Ruta opcional a un Chromium ya instalado (CHROMIUM_PATH=/opt/pw-browsers/chromium/...)
        launchOptions: process.env.CHROMIUM_PATH
            ? { executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] }
            : { args: ['--no-sandbox'] },
    },
    // Las pruebas solo usan páginas públicas que no necesitan base de datos ni sesión.
    webServer: {
        command: `npx next dev -p ${PORT}`,
        url: `http://localhost:${PORT}/cookies`,
        reuseExistingServer: true,
        timeout: 120_000,
        env: {
            NEXT_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:1',
            NEXT_PUBLIC_SUPABASE_ANON_KEY: 'test',
        },
    },
})
