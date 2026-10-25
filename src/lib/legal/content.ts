import { readFile } from 'node:fs/promises'
import path from 'node:path'

export const LEGAL_CONTENT_DIR = path.join(process.cwd(), 'content', 'legal')

export interface LegalFrontmatter {
    title: string
    updated: string
    version: string
}

export interface LegalContent {
    meta: LegalFrontmatter
    body: string
}

/** Frontmatter YAML plano (clave: valor), suficiente para title/updated/version. */
export function parseFrontmatter(raw: string): LegalContent {
    const match = raw.replace(/^﻿/, '').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
    if (!match) throw new Error('Documento legal sin frontmatter')
    const fields: Record<string, string> = {}
    for (const line of match[1].split(/\r?\n/)) {
        const i = line.indexOf(':')
        if (i > 0) fields[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^['"]|['"]$/g, '')
    }
    for (const key of ['title', 'updated', 'version'] as const) {
        if (!fields[key]) throw new Error(`Frontmatter legal sin "${key}"`)
    }
    return {
        meta: { title: fields.title, updated: fields.updated, version: fields.version },
        body: match[2],
    }
}

export async function loadLegalContent(slug: string): Promise<LegalContent> {
    const raw = await readFile(path.join(LEGAL_CONTENT_DIR, `${slug}.md`), 'utf8')
    return parseFrontmatter(raw)
}

/** "2026-10-25" → "25 de octubre de 2026" */
export function formatLegalDate(iso: string): string {
    const d = new Date(`${iso}T12:00:00Z`)
    if (Number.isNaN(d.getTime())) return iso
    return d.toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
}
