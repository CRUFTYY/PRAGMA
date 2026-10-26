// Mide la fluidez de la app con la aceleración por hardware desactivada.
// Lanza Chromium con --disable-gpu (rasterizado y composición por CPU, WebGL
// por SwiftShader), aplica CPU throttling 4x y recorre los flujos principales.
//
// Uso: npm run build && npx next start -p 3100   (en otra terminal)
//      node scripts/perf-measure.mjs [salida.json] [--perf=lite|full] [--gpu]
//
// --perf fuerza el modo de efectos (por defecto: detección automática).
// --gpu  mide con aceleración (para comprobar que no hay regresiones).
import { chromium } from '@playwright/test'
import { writeFileSync } from 'node:fs'

const BASE = process.env.PERF_BASE_URL ?? 'http://localhost:3100'
const args = process.argv.slice(2)
const out = args.find((a) => !a.startsWith('--'))
const forced = args.find((a) => a.startsWith('--perf='))?.split('=')[1]
const withGpu = args.includes('--gpu')

const PAINT = new Set(['Paint', 'PrePaint', 'PaintImage', 'RasterTask', 'Decode Image', 'ImageDecodeTask'])
const COMPOSITE = new Set(['Layerize', 'UpdateLayerTree', 'CompositeLayers', 'Commit', 'UpdateLayer'])

// Recolector que vive en la página: frames, tareas largas, LCP, CLS, eventos.
const COLLECTOR = `(() => {
  const s = { frames: [], rec: false, long: [], lcp: 0, cls: 0, events: [] }
  window.__perf = s
  const tick = (t) => { if (s.rec) s.frames.push(t); requestAnimationFrame(tick) }
  requestAnimationFrame(tick)
  try { new PerformanceObserver((l) => l.getEntries().forEach((e) => s.long.push({ t: e.startTime, d: e.duration }))).observe({ type: 'longtask', buffered: true }) } catch {}
  try { new PerformanceObserver((l) => l.getEntries().forEach((e) => { s.lcp = e.startTime })).observe({ type: 'largest-contentful-paint', buffered: true }) } catch {}
  try { new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) s.cls += e.value })).observe({ type: 'layout-shift', buffered: true }) } catch {}
  try { new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (e.interactionId) s.events.push(e.duration) })).observe({ type: 'event', durationThreshold: 16, buffered: true }) } catch {}
})()`

const CONSENT = `try { localStorage.setItem('pragma_cookie_consent', JSON.stringify({ version: '1.0', date: new Date().toISOString(), categories: { analytics: false } })) } catch {}`

const browser = await chromium.launch({
    channel: 'chromium',
    args: withGpu ? [] : ['--disable-gpu', '--disable-gpu-compositing', '--enable-unsafe-swiftshader'],
})

async function gpuStatus() {
    const page = await browser.newPage()
    await page.goto('chrome://gpu')
    await page.waitForTimeout(1500)
    const text = await page.evaluate(() => {
        const root = document.querySelector('info-view')?.shadowRoot ?? document
        return root.textContent ?? ''
    })
    await page.close()
    const pick = (k) => text.match(new RegExp(k + '\\s*:\\s*([^\\n:]+?)(?=[A-Z][a-z]+[ A-Za-z]*:|$)'))?.[1]?.trim()
    return { rasterization: pick('Rasterization'), compositing: pick('Compositing'), webgl: pick('WebGL') }
}

async function session(width = 1366, height = 768) {
    const context = await browser.newContext({ viewport: { width, height } })
    await context.addInitScript(CONSENT)
    if (forced) await context.addInitScript(`try { localStorage.setItem('pragma-perf', '${forced}') } catch {}`)
    await context.addInitScript(COLLECTOR)
    const page = await context.newPage()
    const cdp = await context.newCDPSession(page)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    return { context, page }
}

// Graba una traza y devuelve frames + ms de pintado/composición del tramo.
async function record(page, fn) {
    await page.evaluate(() => { window.__perf.frames = []; window.__perf.long = []; window.__perf.events = []; window.__perf.rec = true })
    await browser.startTracing(page, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline'] })
    const t0 = Date.now()
    await fn()
    const wall = Date.now() - t0
    const trace = JSON.parse((await browser.stopTracing()).toString())
    const s = await page.evaluate(() => { window.__perf.rec = false; return { frames: window.__perf.frames, long: window.__perf.long, events: window.__perf.events } })
    let paint = 0, composite = 0
    for (const e of trace.traceEvents ?? []) {
        if (e.ph !== 'X' || !e.dur) continue
        if (PAINT.has(e.name)) paint += e.dur / 1000
        else if (COMPOSITE.has(e.name)) composite += e.dur / 1000
    }
    const d = s.frames.slice(1).map((t, i) => t - s.frames[i])
    const total = s.frames.length > 1 ? s.frames.at(-1) - s.frames[0] : wall
    // fps mínimo: peor ventana de 500 ms
    let minFps = Infinity
    for (let i = 0; i < s.frames.length; i++) {
        let j = i
        while (j < s.frames.length && s.frames[j] - s.frames[i] < 500) j++
        if (s.frames[i] + 500 <= s.frames.at(-1)) minFps = Math.min(minFps, ((j - i) * 1000) / 500)
    }
    const nFrames = Math.max(d.length, 1)
    return {
        fpsAvg: +((d.length * 1000) / Math.max(total, 1)).toFixed(1),
        fpsMin: Number.isFinite(minFps) ? +minFps.toFixed(1) : null,
        dropped: d.reduce((a, x) => a + Math.max(0, Math.round(x / 16.67) - 1), 0),
        longTasks: s.long.length,
        longMax: Math.round(Math.max(0, ...s.long.map((x) => x.d))),
        paintPerFrame: +(paint / nFrames).toFixed(2),
        compositePerFrame: +(composite / nFrames).toFixed(2),
        inp: s.events.length ? Math.round(Math.max(...s.events)) : null,
    }
}

async function scrollAll(page) {
    const h = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
    const steps = Math.min(60, Math.ceil(h / 120))
    for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, 120); await page.waitForTimeout(16) }
    await page.waitForTimeout(300)
    for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, -120); await page.waitForTimeout(16) }
    await page.waitForTimeout(300)
}

const results = { date: new Date().toISOString(), forced: forced ?? 'auto', gpu: withGpu, journeys: {} }
results.gpuStatus = await gpuStatus()

// (a) carga inicial
for (const route of ['/', '/pricing', '/dashmock', '/legal/terminos']) {
    const { context, page } = await session()
    const res = []
    page.on('response', (r) => { if (r.request().resourceType() === 'script') res.push(r) })
    await page.goto(BASE + route, { waitUntil: 'load' })
    await page.waitForTimeout(4000)
    const m = await page.evaluate(() => {
        const p = window.__perf
        const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0
        const tbt = p.long.filter((x) => x.t >= fcp).reduce((a, x) => a + Math.max(0, x.d - 50), 0)
        const js = performance.getEntriesByType('resource').filter((r) => r.initiatorType === 'script').reduce((a, r) => a + (r.encodedBodySize || 0), 0)
        return {
            lcp: Math.round(p.lcp), cls: +p.cls.toFixed(3), tbt: Math.round(tbt), longTasks: p.long.length,
            jsKB: Math.round(js / 1024), domNodes: document.getElementsByTagName('*').length,
            lite: document.documentElement.classList.contains('perf-lite') || document.documentElement.dataset.perf === 'lite',
        }
    })
    results.journeys[`a-carga ${route}`] = m
    await context.close()
}

// (b) scroll rápido + (f) animaciones de entrada
for (const route of ['/', '/pricing', '/dashmock', '/dashmock/positions', '/legal/privacidad', '/blog']) {
    const { context, page } = await session()
    await page.goto(BASE + route, { waitUntil: 'load' })
    if (route === '/' || route === '/pricing') {
        // (f) los primeros 3 s: hero, contadores, reveals
        results.journeys[`f-animación ${route}`] = await record(page, () => page.waitForTimeout(3000))
    } else await page.waitForTimeout(2500)
    results.journeys[`b-scroll ${route}`] = await record(page, () => scrollAll(page))
    await context.close()
}

// (c) menús, modales y acordeones
{
    const { context, page } = await session()
    await page.goto(BASE + '/faq', { waitUntil: 'load' })
    await page.waitForTimeout(2500)
    const triggers = page.locator('main button[aria-expanded]')
    const n = Math.min(await triggers.count(), 6)
    results.journeys['c-acordeón /faq'] = await record(page, async () => {
        for (let i = 0; i < n; i++) { await triggers.nth(i).click(); await page.waitForTimeout(450) }
    })
    results.journeys['c-modal cookies'] = await record(page, async () => {
        for (let i = 0; i < 3; i++) {
            await page.locator('footer').getByRole('button', { name: 'Preferencias de cookies' }).click()
            await page.waitForTimeout(500)
            await page.keyboard.press('Escape')
            await page.waitForTimeout(500)
        }
    })
    await context.close()
}
{
    const { context, page } = await session()
    await page.goto(BASE + '/dashmock', { waitUntil: 'load' })
    await page.waitForTimeout(2500)
    const menu = page.locator('[aria-haspopup="true"], [aria-haspopup="menu"], [aria-haspopup="dialog"]').first()
    results.journeys['c-menú dashboard'] = await record(page, async () => {
        for (let i = 0; i < 3; i++) {
            if (await menu.isVisible().catch(() => false)) { await menu.click(); await page.waitForTimeout(450); await page.keyboard.press('Escape'); await page.waitForTimeout(450) }
        }
    })
    // (e) navegación entre páginas del dashboard
    const targets = ['/dashmock/positions', '/dashmock/analytics', '/dashmock/exposure', '/dashmock']
    const navTimes = []
    const nav = await record(page, async () => {
        for (const href of targets) {
            const t0 = Date.now()
            await page.locator(`nav a[href="${href}"]`).first().click()
            await page.waitForURL('**' + href)
            await page.waitForFunction(() => {
                const h = document.querySelector('main h1, main h2')
                if (!h) return false
                let n = h
                while (n) { if (getComputedStyle(n).opacity !== '1') return false; n = n.parentElement }
                return true
            })
            navTimes.push(Date.now() - t0)
            await page.waitForTimeout(400)
        }
    })
    results.journeys['e-navegación /dashmock'] = { ...nav, navMsAvg: Math.round(navTimes.reduce((a, b) => a + b, 0) / navTimes.length), navMsMax: Math.max(...navTimes) }
    await context.close()
}

// (d) escribir en un filtro / buscador
{
    const { context, page } = await session()
    await page.goto(BASE + '/blog', { waitUntil: 'load' })
    await page.waitForTimeout(2500)
    const input = page.locator('main input[type="search"], main input[type="text"]').first()
    if (await input.count()) {
        results.journeys['d-escritura /blog'] = await record(page, async () => {
            await input.click()
            await page.keyboard.type('cedears dolar riesgo', { delay: 60 })
            await page.waitForTimeout(400)
        })
    }
    await page.goto(BASE + '/herramientas/calculadora-rebalanceo-portafolio', { waitUntil: 'load' })
    await page.waitForTimeout(2500)
    const num = page.locator('main input').first()
    if (await num.count()) {
        results.journeys['d-escritura calculadora'] = await record(page, async () => {
            await num.click()
            await num.fill('')
            await page.keyboard.type('125000', { delay: 60 })
            await page.waitForTimeout(400)
        })
    }
    await context.close()
}

await browser.close()
const json = JSON.stringify(results, null, 2)
if (out) writeFileSync(out, json)
console.log(json)
