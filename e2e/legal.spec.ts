import { test, expect } from '@playwright/test'
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { LEGAL_DOCS, LEGAL_EMAIL, LEGAL_TERMS_VERSION } from '../src/lib/legal/registry'
import { parseFrontmatter } from '../src/lib/legal/content'
import { COOKIE_CONSENT_SCRIPT } from './routes'

const CONTENT_DIR = path.join(process.cwd(), 'content', 'legal')
const mdSlugs = readdirSync(CONTENT_DIR).filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, ''))

test.describe('registro legal (sin navegador)', () => {
    test('cada entrada del registro tiene su .md y cada .md su entrada', () => {
        const registry = LEGAL_DOCS.map((d) => d.slug).sort()
        expect(mdSlugs.sort()).toEqual(registry)
    })

    test('cada .md tiene frontmatter válido y un único email legal', () => {
        for (const slug of mdSlugs) {
            const raw = readFileSync(path.join(CONTENT_DIR, `${slug}.md`), 'utf8')
            const { meta, body } = parseFrontmatter(raw)
            expect(meta.updated, slug).toMatch(/^\d{4}-\d{2}-\d{2}$/)
            expect(meta.version, slug).toMatch(/^\d+\.\d+$/)
            const emails = new Set(body.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) ?? [])
            for (const e of emails) expect(e, `${slug}: email distinto del legal`).toBe(LEGAL_EMAIL)
        }
    })

    test('registro jurídico: sin resúmenes, notas, tuteo, primera persona, marcadores ni texto abreviado', () => {
        const forbidden: [string, RegExp][] = [
            ['resumen o destacado', /resumen|tl;dr|en pocas palabras|lo más importante|puntos clave|preguntas frecuentes|en conclusión/i],
            ['recuadro (cita)', /^>/m],
            ['texto incompleto o marcador', /\{\{|\[\.\.\.\]|\betc\.|\bcompletar\b|\ba definir\b|\by similares\b/i],
            ['exclamación o pregunta', /[¡!¿?]/],
            ['segunda persona', /\b(tú|tu|tus|te|ti|contigo|vos|usted|ustedes|puedes|podés|tienes|tenés|quieres|querés|debes|debés)\b/i],
            ['primera persona', /\b(nosotros|nosotras|nuestro|nuestra|nuestros|nuestras|nos|hacemos|usamos|tratamos|guardamos|respondemos)\b/i],
        ]
        for (const slug of mdSlugs) {
            const { body } = parseFrontmatter(readFileSync(path.join(CONTENT_DIR, `${slug}.md`), 'utf8'))
            // Las URLs de las tablas de licencias no son texto jurídico.
            const prose = body.replace(/\]\([^)]*\)/g, ']').replace(/https?:\/\/\S+/g, '')
            for (const [label, re] of forbidden) {
                const m = prose.match(re)
                expect(m, `${slug}: ${label} → "${m?.[0]}"`).toBeNull()
            }
            expect(body.trimStart().startsWith('## 1. Objeto y Ámbito de Aplicación'), `${slug}: primera cláusula`).toBe(true)
        }
    })

    test('la versión de aceptación coincide con la de los Términos', () => {
        const { meta } = parseFrontmatter(readFileSync(path.join(CONTENT_DIR, 'terminos.md'), 'utf8'))
        expect(meta.version).toBe(LEGAL_TERMS_VERSION)
    })

    test('los enlaces internos /legal/... apuntan a documentos existentes', () => {
        const slugs = new Set(LEGAL_DOCS.map((d) => d.slug))
        for (const slug of mdSlugs) {
            const raw = readFileSync(path.join(CONTENT_DIR, `${slug}.md`), 'utf8')
            for (const m of raw.matchAll(/\]\(\/legal\/([a-z-]+)/g)) expect(slugs.has(m[1]), `${slug} → ${m[1]}`).toBe(true)
        }
    })
})

test.describe('páginas legales', () => {
    test.beforeEach(async ({ page }) => {
        await page.addInitScript(COOKIE_CONSENT_SCRIPT)
    })

    test('el índice lista todos los documentos', async ({ page }) => {
        await page.goto('/legal')
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('Documentos legales')
        for (const d of LEGAL_DOCS) await expect(page.locator('main').getByRole('link', { name: new RegExp(d.title) }).first()).toBeVisible()
    })

    test('cada documento renderiza un h1, fecha y versión', async ({ page }) => {
        for (const d of LEGAL_DOCS) {
            await page.goto(`/legal/${d.slug}`)
            await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
            await expect(page.getByText(/Última actualización: .+ · Versión \d+\.\d+/)).toBeVisible()
        }
    })

    test('las rutas antiguas redirigen', async ({ page }) => {
        await page.goto('/privacy')
        await expect(page).toHaveURL(/\/legal\/privacidad$/)
    })

    test('el footer enlaza los documentos marcados y las preferencias de cookies', async ({ page }) => {
        await page.goto('/')
        const footer = page.locator('footer')
        for (const d of LEGAL_DOCS.filter((x) => x.footer)) {
            await expect(footer.getByRole('link', { name: d.title, exact: true })).toHaveAttribute('href', `/legal/${d.slug}`)
        }
        await footer.getByRole('button', { name: 'Preferencias de cookies' }).click()
        await expect(page.getByRole('dialog', { name: 'Preferencias de cookies' })).toBeVisible()
    })

    test('el sitemap incluye todas las rutas legales', async ({ request }) => {
        const xml = await (await request.get('/sitemap.xml')).text()
        for (const d of LEGAL_DOCS) expect(xml).toContain(`/legal/${d.slug}<`)
    })
})

test.describe('consentimiento', () => {
    test('sin consentimiento no se carga Google Tag Manager', async ({ page }) => {
        const gtm: string[] = []
        page.on('request', (r) => { if (r.url().includes('googletagmanager.com')) gtm.push(r.url()) })
        await page.goto('/')
        const dialog = page.getByRole('dialog', { name: /Cookies/ })
        await expect(dialog).toBeVisible()
        await dialog.getByRole('button', { name: 'Rechazar todo' }).click()
        await page.reload()
        await page.waitForLoadState('load')
        // La home mantiene conexiones de precios abiertas: networkidle no llega nunca.
        await page.waitForTimeout(2000)
        await expect(page.getByRole('dialog', { name: /Cookies/ })).toHaveCount(0)
        expect(gtm).toHaveLength(0)
    })
})
