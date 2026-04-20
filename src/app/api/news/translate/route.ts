import { NextRequest, NextResponse } from 'next/server'
import { LRUCache } from 'lru-cache'

const translateCache = new LRUCache<string, string>({
    max: 100,
    ttl: 1000 * 60 * 60 * 24, // 24 horas
})

/**
 * Traduce texto plano usando la API gratuita de Google Translate.
 * Se usa desde el servidor para evitar problemas de CORS y poder cachear.
 */
async function translateText(text: string, from: string = 'en', to: string = 'es'): Promise<string> {
    if (!text.trim()) return text

    const url = new URL('https://translate.googleapis.com/translate_a/single')
    url.searchParams.set('client', 'gtx')
    url.searchParams.set('sl', from)
    url.searchParams.set('tl', to)
    url.searchParams.set('dt', 't')
    url.searchParams.set('q', text)

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 10000)

    try {
        const res = await fetch(url.toString(), {
            signal: controller.signal,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            },
        })
        clearTimeout(timeout)

        if (!res.ok) throw new Error(`Google Translate responded with ${res.status}`)

        const json = await res.json()

        // La respuesta de Google es un array anidado: [[["translated","original",...], ...], ...]
        if (!Array.isArray(json) || !Array.isArray(json[0])) {
            throw new Error('Unexpected response format from Google Translate')
        }

        return json[0]
            .filter((segment: any) => Array.isArray(segment) && typeof segment[0] === 'string')
            .map((segment: any) => segment[0])
            .join('')
    } catch (error) {
        clearTimeout(timeout)
        throw error
    }
}

/**
 * Traduce HTML preservando la estructura de tags.
 * Extrae solo nodos de texto, los traduce en batch, y los reinyecta.
 */
async function translateHtml(html: string, from: string = 'en', to: string = 'es'): Promise<string> {
    if (!html.trim()) return html

    // Dividir en segmentos: tags HTML vs texto
    const segments = html.split(/(<[^>]+>)/)
    const textSegments: { index: number; text: string }[] = []

    for (let i = 0; i < segments.length; i++) {
        const seg = segments[i]
        // Saltear tags, strings vacíos, solo whitespace, o entidades HTML aisladas
        if (!seg || seg.startsWith('<') || !seg.trim()) continue
        textSegments.push({ index: i, text: seg })
    }

    if (textSegments.length === 0) return html

    // Unir todos los textos con un separador único para traducirlo todo en una sola llamada
    const SEPARATOR = ' ||| '
    const mergedText = textSegments.map(s => s.text).join(SEPARATOR)

    const translatedMerged = await translateText(mergedText, from, to)
    const translatedParts = translatedMerged.split(/\s*\|\|\|\s*/)

    // Mapear traducciones de vuelta a los segmentos originales
    for (let i = 0; i < textSegments.length; i++) {
        if (translatedParts[i] !== undefined) {
            segments[textSegments[i].index] = translatedParts[i]
        }
    }

    return segments.join('')
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json()
        const { title, description, content, isHtml } = body as {
            title?: string
            description?: string
            content?: string
            isHtml?: boolean
        }

        if (!title && !description && !content) {
            return NextResponse.json({ error: 'No content to translate' }, { status: 400 })
        }

        // Generar cache key a partir del contenido
        const cacheKey = `tr:${(title || '').slice(0, 60)}:${(content || '').slice(0, 100)}`

        if (translateCache.has(cacheKey)) {
            return NextResponse.json(JSON.parse(translateCache.get(cacheKey)!))
        }

        const [translatedTitle, translatedDescription, translatedContent] = await Promise.all([
            title ? translateText(title) : Promise.resolve(''),
            description ? translateText(description) : Promise.resolve(''),
            content
                ? (isHtml ? translateHtml(content) : translateText(content))
                : Promise.resolve(''),
        ])

        const result = {
            title: translatedTitle,
            description: translatedDescription,
            content: translatedContent,
        }

        translateCache.set(cacheKey, JSON.stringify(result))

        return NextResponse.json(result, {
            headers: { 'Cache-Control': 'private, max-age=86400' },
        })
    } catch (error: any) {
        console.error('Translation API Error:', error)
        return NextResponse.json(
            { error: error.message || 'Translation failed' },
            { status: 500 }
        )
    }
}
