'use client'

import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ExternalLink, BookOpen, Loader2, Globe, Link2, Check, Languages } from 'lucide-react'
import { formatDistanceToNow, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { cn } from '@/lib/utils'
import type { ArticleData } from '@/app/api/news/article/route'

interface Props {
    uuid: string
    articleUrl: string
    publisher: string
    title: string
    timestamp: number
    thumbnail?: string
}

type FontSize = 'sm' | 'base' | 'lg' | 'xl'
type FontFamily = 'sans' | 'serif' | 'mono'
const FONT_SIZES: FontSize[] = ['sm', 'base', 'lg', 'xl']

function estimateReadingTime(html: string): number {
    const words = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean).length
    return Math.max(1, Math.round(words / 220))
}

function sanitizeAndFixHtml(html: string, sourceUrl: string): string {
    try {
        const base = new URL(sourceUrl)
        const doc = new DOMParser().parseFromString(html, 'text/html')

        doc.querySelectorAll([
            'script', 'style', 'button', 'form', 'input', 'select', 'textarea',
            '[class*="ad-"]', '[class*="-ad"]', '[class*="advertisement"]',
            '[class*="social"]', '[class*="share-"]', '[class*="-share"]',
            '[class*="newsletter"]', '[class*="subscribe"]',
            '[class*="related"]', '[class*="recommend"]',
            '[class*="comment"]', '[class*="sidebar"]',
            '[class*="paywall"]', '[class*="modal"]',
        ].join(', ')).forEach(el => el.remove())

        doc.querySelectorAll('img').forEach(img => {
            const src = img.getAttribute('src') || ''
            if (!src || src.startsWith('data:') || src.includes('pixel') || src.includes('beacon')) {
                img.remove(); return
            }
            if (!src.startsWith('http')) {
                try { img.setAttribute('src', new URL(src, base).href) }
                catch { img.remove(); return }
            }
            img.setAttribute('loading', 'lazy')
            img.removeAttribute('width')
            img.removeAttribute('height')
            img.removeAttribute('style')
        })

        doc.querySelectorAll('a').forEach(a => {
            const href = a.getAttribute('href') || ''
            if (!href || href.startsWith('javascript:') || href.startsWith('data:')) {
                const span = doc.createElement('span')
                span.innerHTML = a.innerHTML
                a.replaceWith(span)
                return
            }
            a.setAttribute('target', '_blank')
            a.setAttribute('rel', 'noopener noreferrer')
            if (!href.startsWith('http') && !href.startsWith('#') && !href.startsWith('mailto:')) {
                try { a.setAttribute('href', new URL(href, base).href) } catch {}
            }
        })

        return doc.body.innerHTML
    } catch {
        return html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/on\w+="[^"]*"/gi, '')
    }
}

function formatDate(dateStr: string, fallbackTs: number): string {
    if (dateStr) {
        try { return formatDistanceToNow(parseISO(dateStr), { addSuffix: true, locale: es }) } catch {}
        try { return formatDistanceToNow(new Date(dateStr), { addSuffix: true, locale: es }) } catch {}
    }
    return formatDistanceToNow(new Date(fallbackTs * 1000), { addSuffix: true, locale: es })
}

function useCopyLink(uuid: string, articleUrl: string, publisher: string, title: string, timestamp: number, thumbnail?: string) {
    const [copied, setCopied] = useState(false)

    const copy = useCallback(() => {
        const params = new URLSearchParams({
            src: articleUrl,
            pub: publisher,
            ts: String(timestamp),
            t: title,
            ...(thumbnail ? { thumb: thumbnail } : {}),
        })
        const url = `${window.location.origin}/dashboard/news/${uuid}?${params.toString()}`
        navigator.clipboard.writeText(url).then(() => {
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        })
    }, [uuid, articleUrl, publisher, title, timestamp, thumbnail])

    return { copied, copy }
}

export function ArticlePageClient({ uuid, articleUrl, publisher, title, timestamp, thumbnail }: Props) {
    const router = useRouter()
    const [data, setData] = useState<ArticleData | null>(null)
    const [loading, setLoading] = useState(true)
    const [fontSize, setFontSize] = useState<FontSize>('base')
    const [fontFamily, setFontFamily] = useState<FontFamily>(() => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('pragma_reader_font')
            if (saved === 'serif' || saved === 'sans' || saved === 'mono') return saved
        }
        return 'serif'
    })
    const [progress, setProgress] = useState(0)
    const [translatedData, setTranslatedData] = useState<{ title: string; description: string; content: string } | null>(null)
    const [isTranslated, setIsTranslated] = useState(false)
    const [translating, setTranslating] = useState(false)
    const scrollRef = useRef<HTMLDivElement>(null)
    const { copied, copy } = useCopyLink(uuid, articleUrl, publisher, title, timestamp, thumbnail)

    useEffect(() => {
        fetch(`/api/news/article?url=${encodeURIComponent(articleUrl)}`)
            .then(r => r.json())
            .then(d => setData(d))
            .catch(() => setData(null))
            .finally(() => setLoading(false))
    }, [articleUrl])

    const handleFontFamily = (next: FontFamily) => {
        setFontFamily(next)
        if (typeof window !== 'undefined') {
            localStorage.setItem('pragma_reader_font', next)
        }
    }

    const handleScroll = useCallback(() => {
        const el = scrollRef.current
        if (!el) return
        const scrollable = el.scrollHeight - el.clientHeight
        if (scrollable <= 0) return
        setProgress(Math.min(100, Math.round((el.scrollTop / scrollable) * 100)))
    }, [])

    const decreaseFont = () => setFontSize(f => FONT_SIZES[Math.max(0, FONT_SIZES.indexOf(f) - 1)])
    const increaseFont = () => setFontSize(f => FONT_SIZES[Math.min(FONT_SIZES.length - 1, FONT_SIZES.indexOf(f) + 1)])

    const handleTranslate = useCallback(async () => {
        if (isTranslated) { setIsTranslated(false); return }
        if (translatedData) { setIsTranslated(true); return }
        if (!data) return
        setTranslating(true)
        try {
            const res = await fetch('/api/news/translate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: data.title || title,
                    description: data.description || '',
                    content: data.hasFullContent ? data.content : '',
                    isHtml: true,
                }),
            })
            if (!res.ok) throw new Error(`Error ${res.status}`)
            const result = await res.json()
            if (result.error) throw new Error(result.error)
            setTranslatedData(result)
            setIsTranslated(true)
        } catch {
            // Fallo silencioso
        } finally {
            setTranslating(false)
        }
    }, [data, title, isTranslated, translatedData])

    const effectiveData = useMemo(() => {
        if (!data) return null
        if (!isTranslated || !translatedData) return data
        return {
            ...data,
            title: translatedData.title || data.title,
            description: translatedData.description || data.description,
            content: translatedData.content || data.content,
        }
    }, [data, isTranslated, translatedData])

    const heroImage = effectiveData?.image || thumbnail
    const articleTitle = effectiveData?.title || title
    const publishedDate = formatDate(effectiveData?.date || '', timestamp)
    const sanitizedHtml = effectiveData?.content && effectiveData.hasFullContent
        ? sanitizeAndFixHtml(effectiveData.content, articleUrl)
        : ''
    const readingTime = sanitizedHtml ? estimateReadingTime(sanitizedHtml) : null

    const bodySizeClass = {
        sm: 'text-sm',
        base: 'text-[15px]',
        lg: 'text-base md:text-lg',
        xl: 'text-lg md:text-xl',
    }[fontSize]

    const fontFamilyClass = {
        serif: 'font-[family-name:var(--pv2-font-serif)]',
        sans: 'font-sans',
        mono: 'pv2-mono',
    }[fontFamily]

    return (
        <div className="flex flex-col -mx-4 sm:-mx-6 lg:-mx-8 -my-5 sm:-my-7 h-[calc(100vh-3.5rem)] bg-[var(--pv2-bg)] overflow-hidden relative">
            {/* Barra de progreso de lectura */}
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-black/60 z-20 pointer-events-none">
                <div
                    className="h-full bg-[var(--pv2-accent)] transition-[width] duration-150 ease-out"
                    style={{ width: `${progress}%` }}
                />
            </div>

            {/* Header de lectura Obsidian */}
            <header className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 md:px-6 min-h-12 py-1.5 border-b border-[var(--pv2-line)] bg-[#0b0e0d]/95 backdrop-blur-md">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="inline-flex items-center gap-1.5 text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] transition-colors text-xs font-medium shrink-0 group cursor-pointer"
                        aria-label="Volver a Noticias"
                    >
                        <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
                        <span className="hidden sm:inline">Volver</span>
                    </button>

                    <div className="w-px h-4 bg-[var(--pv2-line)] shrink-0" />

                    <div className="flex-1 min-w-0 flex items-center gap-2">
                        <span className="pv2-mono text-[11px] font-semibold text-[var(--pv2-accent)] uppercase tracking-wider shrink-0">
                            {publisher}
                        </span>
                        <span className="hidden sm:block text-[var(--pv2-faint)]">·</span>
                        <p className="hidden sm:block text-xs text-[var(--pv2-muted)] truncate">
                            {articleTitle}
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {/* Selector de tipografía (Serif · Sans · Mono) */}
                    <div
                        role="group"
                        aria-label="Tipografía de lectura"
                        className="inline-flex items-center rounded-lg bg-black/50 p-0.5 border border-[var(--pv2-line)]"
                    >
                        {([
                            { id: 'serif', label: 'Serif' },
                            { id: 'sans', label: 'Sans' },
                            { id: 'mono', label: 'Mono' },
                        ] as const).map((opt) => (
                            <button
                                key={opt.id}
                                type="button"
                                onClick={() => handleFontFamily(opt.id)}
                                aria-pressed={fontFamily === opt.id}
                                className={cn(
                                    'px-2 py-1 rounded-md text-[11px] transition-colors cursor-pointer',
                                    fontFamily === opt.id
                                        ? 'bg-[#f8faf8] text-[#080a09] font-semibold'
                                        : 'text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]',
                                )}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>

                    {/* Tamaño de fuente A- / A+ */}
                    <div className="inline-flex items-center rounded-lg bg-black/50 p-0.5 border border-[var(--pv2-line)]">
                        <button
                            type="button"
                            onClick={decreaseFont}
                            disabled={fontSize === 'sm'}
                            className="px-2 py-1 rounded-md text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] transition-colors disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer"
                            aria-label="Reducir tamaño de letra"
                            title="Reducir letra"
                        >
                            <span className="text-xs font-semibold select-none">A-</span>
                        </button>
                        <button
                            type="button"
                            onClick={increaseFont}
                            disabled={fontSize === 'xl'}
                            className="px-2 py-1 rounded-md text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] transition-colors disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer"
                            aria-label="Aumentar tamaño de letra"
                            title="Agrandar letra"
                        >
                            <span className="text-xs font-semibold select-none">A+</span>
                        </button>
                    </div>

                    {/* Copiar link */}
                    <button
                        type="button"
                        onClick={copy}
                        className={cn(
                            'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer',
                            copied
                                ? 'bg-[var(--pv2-accent-soft)] border-[var(--pv2-accent-border)] text-[var(--pv2-accent)]'
                                : 'bg-white/[0.03] border-[var(--pv2-line)] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]',
                        )}
                        aria-label="Copiar link para compartir"
                        title="Copiar link"
                    >
                        {copied ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                        <span className="hidden md:inline">{copied ? 'Copiado' : 'Compartir'}</span>
                    </button>

                    {/* Traducir al español */}
                    <button
                        type="button"
                        onClick={handleTranslate}
                        disabled={translating || !data}
                        aria-pressed={isTranslated}
                        className={cn(
                            'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer',
                            isTranslated
                                ? 'bg-[#f8faf8] text-[#080a09] border-[#f8faf8] font-semibold'
                                : 'bg-[var(--pv2-accent-soft)] border-[var(--pv2-accent-border)] text-[var(--pv2-accent)] hover:opacity-90',
                            (translating || !data) && 'opacity-40 cursor-not-allowed',
                        )}
                        aria-label={isTranslated ? 'Ver en idioma original' : 'Traducir al español'}
                        title={isTranslated ? 'Ver original' : 'Traducir al español'}
                    >
                        {translating
                            ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            : <Languages className="w-3.5 h-3.5" />
                        }
                        <span className="hidden sm:inline">
                            {isTranslated ? 'Ver original' : 'Traducir ES'}
                        </span>
                    </button>

                    {/* Abrir original */}
                    <a
                        href={articleUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[var(--pv2-line)] bg-white/[0.03] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] transition-colors"
                        aria-label="Abrir artículo original"
                        title="Abrir en origen"
                    >
                        <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                </div>
            </header>

            {/* Contenido scrolleable */}
            <div
                ref={scrollRef}
                onScroll={handleScroll}
                className="flex-1 overflow-y-auto overscroll-contain"
            >
                {loading && (
                    <div className="flex flex-col items-center justify-center gap-3 min-h-[60vh] text-[var(--pv2-muted)]">
                        <Loader2 className="w-5 h-5 animate-spin text-[var(--pv2-accent)]" />
                        <p className="text-sm">Extrayendo nota para lectura editorial…</p>
                    </div>
                )}

                {!loading && data?.hasFullContent && (
                    <article className="max-w-[700px] mx-auto px-5 sm:px-8 py-10 pb-24">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-6">
                            <span className="pv2-mono text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--pv2-accent-soft)] text-[var(--pv2-accent)] border border-[var(--pv2-accent-border)] uppercase tracking-wider">
                                {publisher}
                            </span>
                            <span className="text-xs text-[var(--pv2-muted)] capitalize">{publishedDate}</span>
                            {data.author && (
                                <>
                                    <span className="text-[var(--pv2-faint)]">·</span>
                                    <span className="text-xs text-[var(--pv2-muted)]">{data.author}</span>
                                </>
                            )}
                            {readingTime && (
                                <>
                                    <span className="text-[var(--pv2-faint)]">·</span>
                                    <span className="inline-flex items-center gap-1 pv2-mono text-xs text-[var(--pv2-muted)]">
                                        <BookOpen className="w-3 h-3" />
                                        {readingTime} min
                                    </span>
                                </>
                            )}
                        </div>

                        <h1 className={cn(
                            'pv2-heading text-[var(--pv2-ink-strong)] leading-[1.2] tracking-tight mb-5',
                            fontFamilyClass,
                            fontSize === 'sm' ? 'text-2xl' : fontSize === 'base' ? 'text-[1.85rem]' : fontSize === 'lg' ? 'text-3xl md:text-4xl' : 'text-4xl',
                        )}>
                            {articleTitle}
                        </h1>

                        {effectiveData?.description && (
                            <p className={cn(
                                'text-[var(--pv2-muted)] leading-relaxed mb-7 border-l-2 border-[var(--pv2-accent)] pl-4',
                                fontFamilyClass,
                                fontSize === 'sm' ? 'text-sm' : 'text-base',
                            )}>
                                {effectiveData.description}
                            </p>
                        )}

                        {heroImage && (
                            <figure className="w-full rounded-2xl overflow-hidden bg-[#101312] border border-[var(--pv2-line)] mb-8">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={heroImage} alt={articleTitle} className="w-full aspect-video object-cover" loading="eager" />
                            </figure>
                        )}

                        <div className="w-full h-px bg-[var(--pv2-line)] mb-8" />

                        <div
                            className={cn(
                                bodySizeClass,
                                fontFamilyClass,
                                'text-[var(--pv2-ink)] leading-[1.85]',
                                '[&_p]:mb-5 [&_p:empty]:hidden',
                                '[&_h2]:text-xl [&_h2]:md:text-2xl [&_h2]:font-semibold [&_h2]:text-[var(--pv2-ink-strong)] [&_h2]:mt-10 [&_h2]:mb-4',
                                '[&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-[var(--pv2-ink-strong)] [&_h3]:mt-7 [&_h3]:mb-3',
                                '[&_h4]:font-semibold [&_h4]:text-[var(--pv2-ink-strong)] [&_h4]:mt-5 [&_h4]:mb-2',
                                '[&_blockquote]:border-l-2 [&_blockquote]:border-[var(--pv2-champagne)] [&_blockquote]:pl-5 [&_blockquote]:italic [&_blockquote]:text-[var(--pv2-muted)] [&_blockquote]:my-7',
                                '[&_a]:text-[var(--pv2-accent)] [&_a]:underline [&_a]:underline-offset-3',
                                '[&_img]:rounded-xl [&_img]:my-7 [&_img]:w-full [&_img]:border [&_img]:border-[var(--pv2-line)]',
                                '[&_figcaption]:text-xs [&_figcaption]:text-[var(--pv2-faint)] [&_figcaption]:text-center [&_figcaption]:mt-2.5 [&_figcaption]:italic',
                                '[&_ul]:list-disc [&_ul]:ml-6 [&_ul]:mb-5 [&_ul]:space-y-1.5',
                                '[&_ol]:list-decimal [&_ol]:ml-6 [&_ol]:mb-5 [&_ol]:space-y-1.5',
                                '[&_strong]:text-[var(--pv2-ink-strong)] [&_strong]:font-semibold',
                                '[&_table]:w-full [&_table]:text-sm [&_table]:my-6 [&_table]:border-collapse',
                                '[&_th]:text-left [&_th]:py-2.5 [&_th]:px-3 [&_th]:border-b [&_th]:border-[var(--pv2-line-strong)] [&_th]:text-[var(--pv2-ink-strong)] [&_th]:text-xs [&_th]:uppercase',
                                '[&_td]:py-2.5 [&_td]:px-3 [&_td]:border-b [&_td]:border-[var(--pv2-line)] [&_td]:text-[var(--pv2-muted)]',
                            )}
                            dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
                        />

                        <div className="mt-14 pt-6 border-t border-[var(--pv2-line)] flex items-center justify-between gap-4">
                            <span className="text-xs text-[var(--pv2-muted)]">Fuente: {publisher}</span>
                            <a
                                href={articleUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs text-[var(--pv2-accent)] hover:underline"
                            >
                                <ExternalLink className="w-3 h-3" />
                                Artículo original
                            </a>
                        </div>
                    </article>
                )}

                {!loading && data && !data.hasFullContent && (
                    <div className="max-w-[700px] mx-auto px-5 sm:px-8 py-10 pb-24 space-y-6">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span className="pv2-mono text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--pv2-accent-soft)] text-[var(--pv2-accent)] border border-[var(--pv2-accent-border)] uppercase tracking-wider">
                                {publisher}
                            </span>
                            <span className="text-xs text-[var(--pv2-muted)] capitalize">{publishedDate}</span>
                        </div>

                        <h1 className={cn(
                            'pv2-heading text-[var(--pv2-ink-strong)] leading-[1.2] tracking-tight',
                            fontFamilyClass,
                            fontSize === 'sm' ? 'text-2xl' : 'text-[1.85rem]',
                        )}>
                            {articleTitle}
                        </h1>

                        {heroImage && (
                            <figure className="w-full rounded-2xl overflow-hidden bg-[#101312] border border-[var(--pv2-line)]">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={heroImage} alt={articleTitle} className="w-full aspect-video object-cover" loading="eager" />
                            </figure>
                        )}

                        {effectiveData?.description && (
                            <p className={cn('text-base text-[var(--pv2-ink)] leading-relaxed border-l-2 border-[var(--pv2-accent)] pl-5', fontFamilyClass)}>
                                {effectiveData.description}
                            </p>
                        )}

                        <div className="pv2-dash-panel p-6 flex flex-col items-center gap-3 text-center">
                            <div className="flex items-center justify-center w-11 h-11 rounded-full bg-white/[0.04] border border-[var(--pv2-line)]">
                                <Globe className="w-5 h-5 text-[var(--pv2-muted)]" />
                            </div>
                            <p className="text-sm font-medium text-[var(--pv2-ink-strong)]">
                                Contenido alojado exclusivamente en {data.source || publisher}
                            </p>
                            <p className="text-xs text-[var(--pv2-muted)] max-w-sm">
                                Este medio restringe la lectura integrada completa. Podés traducir el copete arriba o abrir la nota original.
                            </p>
                            <a
                                href={articleUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#f8faf8] hover:bg-white text-[#080a09] text-xs font-semibold transition-colors mt-1"
                            >
                                <ExternalLink className="w-3.5 h-3.5" />
                                Leer artículo completo
                            </a>
                        </div>
                    </div>
                )}

                {!loading && !data && (
                    <div className="flex flex-col items-center justify-center gap-4 min-h-[60vh] text-center px-6">
                        <p className="text-sm text-[var(--pv2-muted)]">No se pudo acceder al cuerpo de la nota.</p>
                        <a
                            href={articleUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#f8faf8] text-[#080a09] text-xs font-semibold"
                        >
                            <ExternalLink className="w-3.5 h-3.5" />
                            Abrir en {publisher}
                        </a>
                    </div>
                )}
            </div>
        </div>
    )
}
