// Genera content/legal/licencias.md a partir de las dependencias de producción
// declaradas en package.json. Uso: node scripts/generate-licenses.mjs
// Volver a correrlo cada vez que se agregue o quite una dependencia.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'))
// Fecha local de Argentina en formato AAAA-MM-DD (sv-SE usa ese formato).
const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' })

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
        return fromFile ?? (url ? `Licencia propia del autor ([texto](${url}))` : 'Licencia propia del autor')
    }
    if (typeof p.license === 'string') return p.license
    if (p.license?.type) return p.license.type
    if (Array.isArray(p.licenses)) return p.licenses.map((l) => l.type || l).join(' OR ')
    return licenseFromFile(dir) ?? 'Indicada en el repositorio del componente'
}

const rows = []
for (const name of Object.keys(pkg.dependencies).sort()) {
    const file = path.join(root, 'node_modules', name, 'package.json')
    if (!existsSync(file)) continue
    const p = JSON.parse(readFileSync(file, 'utf8'))
    rows.push(`| [${name}](${repoUrl(p)}) | ${p.version} | ${author(p)} | ${license(p, path.dirname(file))} |`)
}

const NL = String.fromCharCode(10)

const md = `---
title: Licencias de Terceros
updated: ${today}
version: 1.0
---

## 1. Objeto y Ámbito de Aplicación

**1.1** El presente documento declara el régimen de titularidad del software propio de la Plataforma e individualiza los componentes de software y las tipografías de Terceros incorporados a ella, con indicación de su autor y de la licencia bajo la cual se utilizan, en cumplimiento de las condiciones de atribución de dichas licencias.

**1.2** El presente documento rige desde la fecha de su última actualización consignada al pie del presente documento y se actualiza cada vez que se incorpora o suprime un componente de Terceros.

**1.3** Los términos con mayúscula inicial no definidos en el presente documento tendrán el significado que se les atribuye en los [Términos y Condiciones](/legal/terminos). El régimen de propiedad intelectual sobre la Plataforma y el Contenido se rige por la cláusula 3 del [Aviso Legal](/legal/aviso).

---

## 2. Software Propio

**2.1** El software, el diseño, los textos y los signos distintivos de la Plataforma son de titularidad del Titular, con todos los derechos reservados, conforme a la cláusula 3 del Aviso Legal. Su utilización por el Usuario se limita a la licencia de uso prevista en la cláusula 6 de los Términos y Condiciones.

---

## 3. Tipografías de Terceros

**3.1** La Plataforma utiliza las siguientes tipografías, que se sirven desde los servidores de la Plataforma sin conexión del navegador del Usuario con servidores de Terceros:

| Componente | Autor | Licencia |
| --- | --- | --- |
| [Hanken Grotesk](https://fonts.google.com/specimen/Hanken+Grotesk) | Hanken Design Co. | SIL Open Font License 1.1 |
| [IBM Plex Mono](https://github.com/IBM/plex) | IBM Corp. | SIL Open Font License 1.1 |

---

## 4. Componentes de Software de Terceros

**4.1** La Plataforma incorpora los siguientes componentes de software de Terceros como dependencias directas de producción. Cada componente puede incorporar, a su vez, dependencias propias bajo licencias compatibles, cuyo texto íntegro consta en el repositorio enlazado de cada componente.

| Componente | Versión | Autor | Licencia |
| --- | --- | --- | --- |
${rows.join(NL)}

**4.2** Los textos íntegros de las licencias enumeradas en la cláusula 4.1, incluidas las notas de derechos de autor que exigen, se encuentran disponibles en los repositorios enlazados.

---

## 5. Datos y Signos de Terceros

**5.1** Los Datos de Mercado, los artículos periodísticos y los logotipos de emisores y activos exhibidos en la Plataforma constituyen Contenido de Terceros y pertenecen a sus respectivos titulares, conforme a las cláusulas 3.3 y 4.1 del Aviso Legal.

---

## 6. Comunicación de Errores de Atribución

**6.1** El autor de un componente que advierta un error u omisión en su atribución podrá comunicarlo a [help.pragma@gmail.com](mailto:help.pragma@gmail.com). El Titular deberá corregir la atribución dentro de los diez (10) días hábiles contados desde la recepción de la comunicación.
`

writeFileSync(path.join(root, 'content', 'legal', 'licencias.md'), md)
console.log(`licencias.md: ${rows.length} dependencias`)
