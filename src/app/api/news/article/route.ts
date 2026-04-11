import { NextRequest, NextResponse } from 'next/server'
import { LRUCache } from 'lru-cache'
import { extract } from '@extractus/article-extractor'

export interface ArticleData {
    title: string
    author: string
    date: string
    image: string
    description: string
    content: string      // HTML limpio del cuerpo — puede estar vacío
    url: string
    source: string       // dominio de origen
    hasFullContent: boolean
}

const articleCache = new LRUCache<string, ArticleData>({
    max: 50,
    ttl: 1000 * 60 * 60, // 1 hora
})

function extractMeta(html: string, ...patterns: RegExp[]): string {
    for (const p of patterns) {
        const m = html.match(p)
        if (m?.[1]) return m[1]
            .replace(/&amp;/g, '&')
            .replace(/&#039;/g, "'")
            .replace(/&quot;/g, '"')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .trim()
    }
    return ''
}

async function fetchMetaOnly(url: string): Promise<Partial<ArticleData>> {
    try {
        const controller = new AbortController()
        const timeout = setTimeout(() => controller.abort(), 6000)

        const res = await fetch(url, {
            signal: controller.signal,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml',
                'Accept-Language': 'es-AR,es;q=0.9,en-US;q=0.8',
            },
            redirect: 'follow',
        })
        clearTimeout(timeout)

        if (!res.ok) return {}

        // Leer solo primeros 80KB — suficiente para meta tags en el <head>
        const reader = res.body?.getReader()
        if (!reader) return {}

        let html = ''
        let bytes = 0
        const decoder = new TextDecoder()

        while (true) {
            const { done, value } = await reader.read()
            if (done) break
            bytes += value.byteLength
            html += decoder.decode(value, { stream: true })
            if (bytes >= 80 * 1024) { reader.cancel(); break }
        }

        return {
            title: extractMeta(html,
                /property="og:title"[^>]+content="([^"]+)"/i,
                /content="([^"]+)"[^>]+property="og:title"/i,
                /<title[^>]*>([\s\S]*?)<\/title>/i,
            ),
            description: extractMeta(html,
                /property="og:description"[^>]+content="([^"]+)"/i,
                /content="([^"]+)"[^>]+property="og:description"/i,
                /name="description"[^>]+content="([^"]+)"/i,
            ),
            image: extractMeta(html,
                /property="og:image"[^>]+content="([^"]+)"/i,
                /content="([^"]+)"[^>]+property="og:image"/i,
                /name="twitter:image"[^>]+content="([^"]+)"/i,
            ),
            author: extractMeta(html,
                /name="author"[^>]+content="([^"]+)"/i,
                /property="article:author"[^>]+content="([^"]+)"/i,
            ),
            date: extractMeta(html,
                /property="article:published_time"[^>]+content="([^"]+)"/i,
                /name="date"[^>]+content="([^"]+)"/i,
                /itemprop="datePublished"[^>]+content="([^"]+)"/i,
            ),
        }
    } catch {
        return {}
    }
}

export async function GET(req: NextRequest) {
    const url = req.nextUrl.searchParams.get('url')

    if (!url || !/^https?:\/\//i.test(url)) {
        return NextResponse.json({ error: 'URL inválida' }, { status: 400 })
    }

    if (articleCache.has(url)) {
        return NextResponse.json(articleCache.get(url)!)
    }

    let source = ''
    try { source = new URL(url).hostname.replace(/^www\./, '') } catch {}

    // ── Intento 1: extracción completa con @extractus/article-extractor ──
    try {
        const extracted = await extract(url, {}, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
                'Accept-Language': 'es-AR,es;q=0.9,en-US;q=0.8',
            },
        })

        if (extracted) {
            const wordCount = (extracted.content || '')
                .replace(/<[^>]+>/g, ' ')
                .replace(/\s+/g, ' ')
                .trim()
                .split(' ')
                .filter(Boolean).length

            const hasFullContent = wordCount > 80

            const data: ArticleData = {
                title:          extracted.title       || '',
                author:         extracted.author      || '',
                date:           extracted.published   || '',
                image:          extracted.image       || '',
                description:    extracted.description || '',
                content:        hasFullContent ? (extracted.content || '') : '',
                url,
                source,
                hasFullContent,
            }

            articleCache.set(url, data)
            return NextResponse.json(data, {
                headers: { 'Cache-Control': 'private, max-age=3600' },
            })
        }
    } catch {
        // Silencioso — caemos al fallback
    }

    // ── Fallback: solo meta tags OG ──
    const meta = await fetchMetaOnly(url)

    const data: ArticleData = {
        title:          meta.title       || '',
        author:         meta.author      || '',
        date:           meta.date        || '',
        image:          meta.image       || '',
        description:    meta.description || '',
        content:        '',
        url,
        source,
        hasFullContent: false,
    }

    articleCache.set(url, data)
    return NextResponse.json(data, {
        headers: { 'Cache-Control': 'private, max-age=3600' },
    })
}
