import { Fragment, type ReactNode } from 'react'
import Link from 'next/link'

// Renderizador Markdown mínimo para content/legal/*.md (el proyecto no tiene
// uno). Soporta: encabezados (#/## → h2, ### → h3, #### → h4; el h1 es el
// título de la página), párrafos, listas, tablas, citas, ---, **negrita**,
// *cursiva*, `código` y [enlaces](url). No interpreta HTML crudo.

export interface Heading {
    id: string
    text: string
}

export function slugifyHeading(text: string): string {
    return text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')
}

/** "Texto {#ancla}" → { text, id } ; sin ancla explícita se deriva del texto. */
function headingParts(raw: string): { text: string; id: string } {
    const m = raw.match(/^(.*?)\s*\{#([a-z0-9-]+)\}\s*$/)
    const text = (m ? m[1] : raw).trim()
    return { text, id: m ? m[2] : slugifyHeading(stripInline(text)) }
}

const stripInline = (s: string) => s.replace(/\*\*|__|\*|`/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')

/** Secciones de nivel 2, para el índice de contenidos. */
export function extractHeadings(md: string): Heading[] {
    return md
        .split(/\r?\n/)
        .filter((l) => /^#{1,2}\s/.test(l))
        .map((l) => {
            const { text, id } = headingParts(l.replace(/^#{1,2}\s+/, ''))
            return { id, text: stripInline(text) }
        })
}

function renderInline(text: string, keyBase: string): ReactNode[] {
    const out: ReactNode[] = []
    const re = /(\*\*([^*]+)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)|\*([^*]+)\*)/g
    let last = 0
    let m: RegExpExecArray | null
    let i = 0
    while ((m = re.exec(text))) {
        if (m.index > last) out.push(text.slice(last, m.index))
        const key = `${keyBase}-${i++}`
        if (m[2] !== undefined) out.push(<strong key={key}>{renderInline(m[2], key)}</strong>)
        else if (m[3] !== undefined) out.push(<code key={key}>{m[3]}</code>)
        else if (m[4] !== undefined) {
            const href = m[5]
            if (/^https?:\/\//.test(href)) {
                out.push(<a key={key} href={href} target="_blank" rel="noopener noreferrer">{renderInline(m[4], key)}</a>)
            } else if (href.startsWith('mailto:') || href.startsWith('#')) {
                out.push(<a key={key} href={href}>{renderInline(m[4], key)}</a>)
            } else {
                out.push(<Link key={key} href={href}>{renderInline(m[4], key)}</Link>)
            }
        } else if (m[6] !== undefined) out.push(<em key={key}>{renderInline(m[6], key)}</em>)
        last = re.lastIndex
    }
    if (last < text.length) out.push(text.slice(last))
    return out
}

const splitRow = (row: string) => row.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())

function renderBlocks(lines: string[], keyBase: string): ReactNode[] {
    const blocks: ReactNode[] = []
    let i = 0
    let n = 0
    // Última letra de inciso vista, para distinguir "(i)" letra de "(i)" romano.
    let lastLetter = ''
    const key = () => `${keyBase}-${n++}`

    while (i < lines.length) {
        const line = lines[i]
        if (!line.trim()) { i++; continue }

        if (/^-{3,}\s*$/.test(line)) { blocks.push(<hr key={key()} />); i++; continue }

        const h = line.match(/^(#{1,4})\s+(.*)$/)
        if (h) {
            const level = Math.max(2, h[1].length)
            const { text, id } = headingParts(h[2])
            const k = key()
            if (level === 2) {
                blocks.push(<h2 key={k} id={id}>{renderInline(text, k)}</h2>)
            } else if (level === 3) {
                blocks.push(<h3 key={k} id={id}>{renderInline(text, k)}</h3>)
            } else {
                blocks.push(<h4 key={k}>{renderInline(text, k)}</h4>)
            }
            i++
            continue
        }

        if (line.startsWith('>')) {
            const quote: string[] = []
            while (i < lines.length && lines[i].startsWith('>')) quote.push(lines[i++].replace(/^>\s?/, ''))
            const k = key()
            blocks.push(<blockquote key={k}>{renderBlocks(quote, k)}</blockquote>)
            continue
        }

        if (line.trim().startsWith('|') && lines[i + 1] && /^\s*\|?[\s:|-]+\|?\s*$/.test(lines[i + 1])) {
            const head = splitRow(line)
            i += 2
            const rows: string[][] = []
            while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(splitRow(lines[i++]))
            const k = key()
            blocks.push(
                <div key={k} className="legal-table" role="region" aria-label="Tabla" tabIndex={0}>
                    <table>
                        <thead><tr>{head.map((c, j) => <th key={j} scope="col">{renderInline(c, `${k}-h${j}`)}</th>)}</tr></thead>
                        <tbody>
                            {rows.map((r, ri) => (
                                <tr key={ri}>{r.map((c, j) => <td key={j}>{renderInline(c, `${k}-${ri}-${j}`)}</td>)}</tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )
            continue
        }

        const isUl = /^\s*[-*]\s+/.test(line)
        const isOl = /^\s*\d+\.\s+/.test(line)
        if (isUl || isOl) {
            const itemRe = isUl ? /^\s*[-*]\s+/ : /^\s*\d+\.\s+/
            const items: string[] = []
            while (i < lines.length && itemRe.test(lines[i])) {
                let item = lines[i++].replace(itemRe, '')
                // Continuación de un ítem en la línea siguiente (sangrada).
                while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !itemRe.test(lines[i])) item += ' ' + lines[i++].trim()
                items.push(item)
            }
            const k = key()
            const children = items.map((it, j) => <li key={j}>{renderInline(it, `${k}-${j}`)}</li>)
            blocks.push(isUl ? <ul key={k}>{children}</ul> : <ol key={k}>{children}</ol>)
            continue
        }

        const para: string[] = []
        while (
            i < lines.length && lines[i].trim() &&
            !/^(#{1,4}\s|>|-{3,}\s*$|\s*[-*]\s+|\s*\d+\.\s+|\s*\|)/.test(lines[i])
        ) para.push(lines[i++].trim())
        if (para.length === 0) { i++; continue }
        const k = key()
        const text = para.join(' ')
        const level = incisoLevel(text, lastLetter)
        if (level === 'inciso') lastLetter = text.replace(/^\*\*/, '').charAt(1)
        else if (level === null) lastLetter = ''
        blocks.push(
            <p key={k} className={level === 'inciso' ? 'legal-inciso' : level === 'subinciso' ? 'legal-subinciso' : undefined}>
                {renderInline(text, k)}
            </p>
        )
    }
    return blocks
}

const ROMAN = new Set(['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'])

/**
 * Párrafos que empiezan con "(a)" son incisos y con "(i)" sub-incisos.
 * "(i)", "(v)" y "(x)" son letras si siguen a la letra anterior del abecedario.
 */
function incisoLevel(text: string, lastLetter: string): 'inciso' | 'subinciso' | null {
    // Admite el inciso en negrita: "**(a) TEXTO**".
    const m = text.match(/^(?:\*\*)?\(([a-z]+)\)\s/)
    if (!m) return null
    const tag = m[1]
    const followsLetter = tag.length === 1 && lastLetter !== '' && tag.charCodeAt(0) === lastLetter.charCodeAt(0) + 1
    if (ROMAN.has(tag) && !followsLetter) return 'subinciso'
    // Una letra, o letra duplicada tras la "z": (aa), (bb)…
    return tag.length === 1 || /^([a-z])\1$/.test(tag) ? 'inciso' : null
}

export function Markdown({ source }: { source: string }) {
    return <Fragment>{renderBlocks(source.split(/\r?\n/), 'md')}</Fragment>
}
