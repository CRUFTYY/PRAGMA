import { test, expect } from '@playwright/test'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { COOKIE_CONSENT_SCRIPT } from './routes'

/**
 * Reglas de rendimiento sin aceleración por hardware (.claude/rules/performance.md).
 * Si una de estas pruebas falla, algo volvió a depender de la GPU.
 */

const SRC = path.join(process.cwd(), 'src')
const tsxFiles = (dir: string): string[] =>
    readdirSync(dir).flatMap((f) => {
        const p = path.join(dir, f)
        return statSync(p).isDirectory() ? tsxFiles(p) : p.endsWith('.tsx') ? [p] : []
    })

test.describe('reglas estáticas de animación', () => {
    test('ningún elemento de una lista usa layout/layoutId', () => {
        const offenders: string[] = []
        for (const file of tsxFiles(SRC)) {
            const lines = readFileSync(file, 'utf8').split('\n')
            lines.forEach((line, i) => {
                if (!/^\s*(layout|layoutId)(=|\s*$)/.test(line)) return
                // Reorder.Item necesita layout para reordenar por arrastre: excepción documentada.
                const before = lines.slice(Math.max(0, i - 12), i).join('\n')
                if (/Reorder\.Item/.test(before)) return
                if (/\.map\(/.test(before)) offenders.push(`${path.relative(process.cwd(), file)}:${i + 1}`)
            })
        }
        expect(offenders, 'layout en ítems de lista (mide el DOM en cada cambio)').toEqual([])
    })

    test('ninguna animación de Motion anima filter, width, height de páginas ni box-shadow', () => {
        const offenders: string[] = []
        for (const file of tsxFiles(SRC)) {
            const src = readFileSync(file, 'utf8')
            for (const m of src.matchAll(/(initial|animate|exit|whileInView|whileHover|whileTap)=\{\{([^}]*)\}\}/g)) {
                if (/\b(filter|boxShadow|width|top|left|margin\w*|padding\w*|borderRadius)\s*:/.test(m[2])) {
                    const line = src.slice(0, m.index).split('\n').length
                    offenders.push(`${path.relative(process.cwd(), file)}:${line} → ${m[0].slice(0, 70)}`)
                }
            }
        }
        expect(offenders).toEqual([])
    })
})

const LITE_ROUTES = ['/', '/pricing', '/valuacion', '/dashmock', '/dashmock/positions', '/legal/terminos']

test.describe('modo ligero (sin GPU)', () => {
    test.beforeEach(async ({ page }) => {
        await page.addInitScript(COOKIE_CONSENT_SCRIPT)
        await page.addInitScript(`try { localStorage.setItem('pragma-perf', 'lite') } catch {}`)
    })

    for (const route of LITE_ROUTES) {
        test(`${route}: sin backdrop-filter, sin blur grande ni bucles grandes`, async ({ page }) => {
            await page.goto(route)
            await page.waitForLoadState('load')
            await page.waitForTimeout(1500)
            const report = await page.evaluate(() => {
                const vw = innerWidth * innerHeight
                const out: string[] = []
                const name = (el: Element) => `${el.tagName.toLowerCase()}.${String((el as HTMLElement).className?.toString?.() ?? '').slice(0, 60)}`
                for (const el of document.querySelectorAll('body *')) {
                    const cs = getComputedStyle(el)
                    if (cs.display === 'none' || cs.visibility === 'hidden') continue
                    if (cs.backdropFilter && cs.backdropFilter !== 'none') out.push(`backdrop-filter ${name(el)}`)
                    const r = el.getBoundingClientRect()
                    if (/blur\(/.test(cs.filter) && r.width * r.height > 40000) out.push(`blur ${name(el)}`)
                }
                for (const a of document.getAnimations()) {
                    const t = (a.effect as KeyframeEffect | null)?.target
                    if (!t || a.playState !== 'running') continue
                    const timing = a.effect?.getComputedTiming()
                    if (timing?.iterations !== Infinity) continue
                    const r = t.getBoundingClientRect()
                    if (r.width * r.height > vw * 0.1) out.push(`bucle ${name(t)} ${Math.round(r.width)}x${Math.round(r.height)}`)
                }
                return { perf: document.documentElement.dataset.perf, out }
            })
            expect(report.perf).toBe('lite')
            expect(report.out).toEqual([])
        })
    }
})

test.describe('detección y ajuste manual', () => {
    test('marca data-perf antes del primer pintado y respeta la preferencia', async ({ page }) => {
        await page.addInitScript(COOKIE_CONSENT_SCRIPT)
        await page.goto('/legal')
        const auto = await page.evaluate(() => document.documentElement.dataset.perf)
        expect(['lite', 'full']).toContain(auto)

        await page.evaluate(() => localStorage.setItem('pragma-perf', 'full'))
        await page.reload()
        expect(await page.evaluate(() => document.documentElement.dataset.perf)).toBe('full')
    })

    test('Configuración → Efectos cambia el modo al instante', async ({ page }) => {
        await page.addInitScript(COOKIE_CONSENT_SCRIPT)
        await page.goto('/dashmock/settings')
        const group = page.getByRole('radiogroup', { name: 'Efectos visuales' })
        await group.getByRole('radio', { name: 'Reducidos' }).click()
        await expect(page.locator('html')).toHaveAttribute('data-perf', 'lite')
        await group.getByRole('radio', { name: 'Completos' }).click()
        await expect(page.locator('html')).toHaveAttribute('data-perf', 'full')
        expect(await page.evaluate(() => localStorage.getItem('pragma-perf'))).toBe('full')
    })
})

test.describe('LCP visible desde el primer pintado', () => {
    for (const route of ['/', '/valuacion', '/bitacora', '/manifiesto', '/simulador', '/legal/terminos']) {
        test(`${route}: el h1 no arranca transparente`, async ({ page }) => {
            await page.addInitScript(COOKIE_CONSENT_SCRIPT)
            // HTML del servidor, sin JS: así llega el primer pintado.
            await page.route('**/_next/static/chunks/**', (r) => r.abort())
            await page.goto(route, { waitUntil: 'domcontentloaded' })
            const opacities = await page.evaluate(() => {
                const out: string[] = []
                let n: Element | null = document.querySelector('h1')
                while (n) { out.push(getComputedStyle(n).opacity); n = n.parentElement }
                return out
            })
            expect(opacities.length).toBeGreaterThan(0)
            expect(opacities.every((o) => o === '1'), opacities.join(',')).toBe(true)
        })
    }
})
