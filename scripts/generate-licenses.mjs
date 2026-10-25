// Genera content/legal/licencias.md a partir de las dependencias de producción
// declaradas en package.json. Uso: node scripts/generate-licenses.mjs
// Volver a correrlo cada vez que se agregue o quite una dependencia.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'))
const today = new Date().toISOString().slice(0, 10)

const repoUrl = (p) => {
    const r = typeof p.repository === 'string' ? p.repository : p.repository?.url
    if (r) {
        const clean = r.replace(/^git\+/, '').replace(/\.git$/, '').replace(/^git:\/\//, 'https://').replace(/^github:/, 'https://github.com/')
        if (/^https?:\/\//.test(clean)) return clean
        if (/^[\w-]+\/[\w.-]+$/.test(clean)) return `https://github.com/${clean}`
    }
    return p.homepage || `https://www.npmjs.com/package/${p.name}`
}
const author = (p) => {
    const a = p.author
    const name = typeof a === 'string' ? a.replace(/\s*[<(].*$/, '') : a?.name
    return (name || '—').replace(/\|/g, '/').trim()
}
// Primera línea del archivo LICENSE: "MIT License", "Apache License", etc.
const licenseFromFile = (dir) => {
    for (const f of ['LICENSE', 'LICENSE.md', 'LICENSE.txt', 'license']) {
        const fp = path.join(dir, f)
        if (!existsSync(fp)) continue
        const first = readFileSync(fp, 'utf8').split(String.fromCharCode(10)).map((l) => l.trim()).find(Boolean) ?? ''
        if (/^MIT/i.test(first)) return 'MIT'
        if (/^Apache License/i.test(first)) return 'Apache-2.0'
        if (/^ISC/i.test(first)) return 'ISC'
        if (/BSD/i.test(first)) return 'BSD'
    }
    return null
}
const license = (p, dir) => {
    if (typeof p.license === 'string' && /^SEE LICENSE/i.test(p.license)) {
        const fromFile = licenseFromFile(dir)
        const url = p.license.match(/https?:\/\/\S+/)?.[0]?.replace(/[.,]$/, '')
        return fromFile ?? (url ? `Licencia propia ([texto](${url}))` : 'Licencia propia')
    }
    if (typeof p.license === 'string') return p.license
    if (p.license?.type) return p.license.type
    if (Array.isArray(p.licenses)) return p.licenses.map((l) => l.type || l).join(' OR ')
    return licenseFromFile(dir) ?? 'Ver repositorio'
}

const rows = []
for (const name of Object.keys(pkg.dependencies).sort()) {
    const file = path.join(root, 'node_modules', name, 'package.json')
    if (!existsSync(file)) continue
    const p = JSON.parse(readFileSync(file, 'utf8'))
    rows.push(`| [${name}](${repoUrl(p)}) | ${p.version} | ${author(p)} | ${license(p, path.dirname(file))} |`)
}

const md = `---
title: Licencias de terceros
updated: ${today}
version: 1.0
---

> **Resumen en lenguaje claro**
>
> - El código, el diseño y los textos de PRAGMA.investments son de su titular: todos los derechos reservados.
> - Para funcionar usamos software libre de terceros. Acá listamos cada componente, su autor y su licencia.
> - Este listado se genera automáticamente desde las dependencias del proyecto.

## 1. Licencia propia

El software, el diseño, los textos y la marca de PRAGMA.investments (en adelante, "la Plataforma") son propiedad de CRUFTY. Todos los derechos reservados. Ninguna parte puede copiarse, modificarse ni distribuirse sin autorización previa y por escrito, salvo lo permitido por la ley o por los [Términos y Condiciones](/legal/terminos).

---

## 2. Tipografías

| Componente | Autor | Licencia |
| --- | --- | --- |
| [Hanken Grotesk](https://fonts.google.com/specimen/Hanken+Grotesk) | Hanken Design Co. | SIL Open Font License 1.1 |
| [IBM Plex Mono](https://github.com/IBM/plex) | IBM Corp. | SIL Open Font License 1.1 |

Las tipografías se sirven desde nuestros propios servidores (Next.js las descarga durante el build): el navegador no se conecta a Google Fonts para mostrarlas.

---

## 3. Dependencias de software

La tabla incluye las dependencias directas de producción. Cada una puede incluir, a su vez, otras dependencias con licencias compatibles; el texto completo de cada licencia está en el repositorio enlazado.

| Componente | Versión | Autor | Licencia |
| --- | --- | --- | --- |
${rows.join('\n')}

---

## 4. Datos e imágenes de terceros

Las cotizaciones, noticias y logotipos de activos provienen de servicios de terceros (entre ellos Yahoo Finance, Finnhub, CoinGecko, DolarApi y ArgentinaDatos). Son propiedad de sus respectivos titulares y se muestran solo con fines informativos. Las marcas y logotipos de empresas y activos pertenecen a sus dueños y su uso no implica relación ni patrocinio.

---

## 5. Contacto

Si sos autor de alguno de estos componentes y encontrás un error en la atribución, escribinos a [help.pragma@gmail.com](mailto:help.pragma@gmail.com).
`

writeFileSync(path.join(root, 'content', 'legal', 'licencias.md'), md)
console.log(`licencias.md: ${rows.length} dependencias`)
