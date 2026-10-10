'use client'

import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { X, ExternalLink, BookOpen, Loader2, ArrowLeft, Globe, Languages } from 'lucide-react'
import { formatDistanceToNow, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { cn } from '@/lib/utils'
import type { ArticleData } from '@/app/api/news/article/route'

export interface NewsItemPreview {
    uuid: string
    title: string
    link: string
    publisher: string
    providerPublishTime: number
    thumbnail?: string
}

interface ArticleReaderProps {
    item: NewsItemPreview | null
    onClose: () => void
}

type FontSize = 'sm' | 'base' | 'lg'
const FONT_SIZES: FontSize[] = ['sm', 'base', 'lg']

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
            img.setAttribute('decoding', 'async')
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

// ── Preview enriquecido cuando no hay contenido completo ─────────────────────
function RichPreview({ data, item }: { data: ArticleData; item: NewsItemPreview }) {
    const heroImage = data.image || item.thumbnail
    const title = data.title || item.title
    const description = data.description
    const publishedDate = formatDate(data.date, item.providerPublishTime)

    return (
        <div className="max-w-[680px] mx-auto px-5 sm:px-8 py-10 pb-20">
            {/* Meta */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-7">
                <span className="text-micro font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase tracking-widest">
                    {item.publisher}
                </span>
                <span className="text-xs text-zinc-500 capitalize">{publishedDate}</span>
                {data.author && (
                    <>
                        <span className="text-zinc-500">·</span>
                        <span className="text-xs text-zinc-500">{data.author}</span>
                    </>
                )}
            </div>

            {/* Título */}
            <h1 className="text-[1.75rem] font-bold text-white leading-[1.2] tracking-tight mb-5">
                {title}
            </h1>

            {/* Imagen hero */}
            {heroImage && (
                <figure className="w-full rounded-2xl overflow-hidden bg-zinc-900 border border-white/5 mb-7">
                    <img src={heroImage} alt={title} className="w-full aspect-video object-cover" loading="eager" />
                </figure>
            )}

            {/* Descripción / lead */}
            {description ? (
                <p className="text-base text-zinc-300 leading-relaxed mb-8 border-l-2 border-emerald-500/30 pl-5">
                    {description}
                </p>
            ) : null}

            {/* Separador + CTA */}
            <div className="w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent mb-8" />

            <div className="flex flex-col items-center gap-4 py-4 text-center">
                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-zinc-900 border border-white/10">
                    <Globe className="w-5 h-5 text-zinc-500" />
                </div>
                <div>
                    <p className="text-sm font-medium text-zinc-400 mb-1">Contenido en {data.source || item.publisher}</p>
                    <p className="text-xs text-zinc-500 max-w-xs">
                        Este sitio no permite lectura externa. El resumen de arriba es lo que publicaron.
                    </p>
                </div>
                <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 rounded-full text-sm font-semibold hover:bg-emerald-500/20 transition-colors"
                >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Leer artículo completo
                </a>
            </div>
        </div>
    )
}

// ── Artículo completo ─────────────────────────────────────────────────────────
function FullArticle({
    data, item, fontSize, onScroll, scrollRef,
}: {
    data: ArticleData
    item: NewsItemPreview
    fontSize: FontSize
    onScroll: () => void
    scrollRef: React.RefObject<HTMLDivElement | null>
}) {
    const sanitizedHtml = sanitizeAndFixHtml(data.content, item.link)
    const readingTime = estimateReadingTime(sanitizedHtml)
    const heroImage = data.image || item.thumbnail
    const publishedDate = formatDate(data.date, item.providerPublishTime)
    const bodyFont = { sm: 'text-sm', base: 'text-[15px]', lg: 'text-base md:text-lg' }[fontSize]

    return (
        <article className="max-w-[680px] mx-auto px-5 sm:px-8 py-10 pb-20">
            {/* Meta */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-7">
                <span className="text-micro font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase tracking-widest">
                    {item.publisher}
                </span>
                <span className="text-xs text-zinc-500 capitalize">{publishedDate}</span>
                {data.author && (
                    <>
                        <span className="text-zinc-500">·</span>
                        <span className="text-xs text-zinc-500">{data.author}</span>
                    </>
                )}
                <span className="text-zinc-500">·</span>
                <span className="flex items-center gap-1 text-xs text-zinc-500">
                    <BookOpen className="w-3 h-3" />
                    {readingTime} min
                </span>
            </div>

            {/* Título */}
            <h1 className={cn(
                "font-bold text-white leading-[1.2] tracking-tight mb-4",
                fontSize === 'sm' ? 'text-2xl' : fontSize === 'base' ? 'text-[1.75rem]' : 'text-3xl md:text-4xl'
            )}>
                {data.title || item.title}
            </h1>

            {/* Bajada */}
            {data.description && (
                <p className={cn("text-zinc-400 leading-relaxed mb-7 font-medium border-l-2 border-emerald-500/30 pl-4",
                    fontSize === 'sm' ? 'text-sm' : 'text-base'
                )}>
                    {data.description}
                </p>
            )}

            {/* Hero */}
            {heroImage && (
                <figure className="w-full rounded-2xl overflow-hidden bg-zinc-900 border border-white/5 mb-8">
                    <img src={heroImage} alt={data.title || item.title} className="w-full aspect-video object-cover" loading="eager" />
                </figure>
            )}

            <div className="w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent mb-8" />

            {/* Cuerpo */}
            <div
                className={cn(
                    bodyFont,
                    "text-zinc-300 leading-[1.85]",
                    "[&_p]:mb-5 [&_p:empty]:hidden",
                    "[&_h2]:text-xl [&_h2]:md:text-2xl [&_h2]:font-bold [&_h2]:text-white [&_h2]:mt-10 [&_h2]:mb-4 [&_h2]:tracking-tight",
                    "[&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-zinc-100 [&_h3]:mt-7 [&_h3]:mb-3",
                    "[&_h4]:font-semibold [&_h4]:text-zinc-200 [&_h4]:mt-5 [&_h4]:mb-2",
                    "[&_blockquote]:border-l-2 [&_blockquote]:border-emerald-500/40 [&_blockquote]:pl-5 [&_blockquote]:italic [&_blockquote]:text-zinc-400 [&_blockquote]:my-7",
                    "[&_a]:text-emerald-400 [&_a]:underline [&_a]:underline-offset-3 [&_a]:decoration-emerald-500/30 [&_a:hover]:text-emerald-300 [&_a]:transition-colors",
                    "[&_img]:rounded-xl [&_img]:my-7 [&_img]:w-full [&_img]:border [&_img]:border-white/5",
                    "[&_figure]:my-7",
                    "[&_figcaption]:text-xs [&_figcaption]:text-zinc-500 [&_figcaption]:text-center [&_figcaption]:mt-2.5 [&_figcaption]:italic",
                    "[&_ul]:list-disc [&_ul]:ml-6 [&_ul]:mb-5 [&_ul]:space-y-1.5",
                    "[&_ol]:list-decimal [&_ol]:ml-6 [&_ol]:mb-5 [&_ol]:space-y-1.5",
                    "[&_li]:text-zinc-300 [&_li]:leading-relaxed",
                    "[&_strong]:text-zinc-100 [&_strong]:font-semibold",
                    "[&_hr]:border-none [&_hr]:h-px [&_hr]:bg-gradient-to-r [&_hr]:from-transparent [&_hr]:via-white/10 [&_hr]:to-transparent [&_hr]:my-8",
                    "[&_table]:w-full [&_table]:text-sm [&_table]:my-6 [&_table]:border-collapse",
                    "[&_th]:text-left [&_th]:py-2.5 [&_th]:px-3 [&_th]:border-b [&_th]:border-zinc-700/60 [&_th]:text-zinc-300 [&_th]:font-semibold [&_th]:text-xs [&_th]:uppercase [&_th]:tracking-wider",
                    "[&_td]:py-2.5 [&_td]:px-3 [&_td]:border-b [&_td]:border-zinc-800/60 [&_td]:text-zinc-400",
                    "[&_tr:last-child_td]:border-0",
                    "[&_pre]:bg-zinc-900 [&_pre]:rounded-lg [&_pre]:p-4 [&_pre]:my-5 [&_pre]:overflow-x-auto [&_pre]:text-xs",
                    "[&_code]:text-emerald-300 [&_code]:bg-zinc-900/60 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-sm",
                )}
                dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
            />

            {/* Footer */}
            <div className="mt-14 pt-6 border-t border-white/[0.06] flex items-center justify-between gap-4">
                <span className="text-xs text-zinc-500">Fuente: <span className="text-zinc-500">{item.publisher}</span></span>
                <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-emerald-400 transition-colors"
                >
                    <ExternalLink className="w-3 h-3" />
                    Artículo original
                </a>
            </div>
        </article>
    )
}

// ── Componente principal ──────────────────────────────────────────────────────
export function ArticleReader({ item, onClose }: ArticleReaderProps) {
    const [data, setData] = useState<ArticleData | null>(null)
    const [loading, setLoading] = useState(false)
    const [fontSize, setFontSize] = useState<FontSize>('base')
    const [progress, setProgress] = useState(0)
    const [translatedData, setTranslatedData] = useState<{ title: string; description: string; content: string } | null>(null)
    const [isTranslated, setIsTranslated] = useState(false)
    const [translating, setTranslating] = useState(false)
    const scrollRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!item) return
        setData(null)
        setProgress(0)
        setLoading(true)
        setIsTranslated(false)
        setTranslatedData(null)

        const controller = new AbortController()

        fetch(`/api/news/article?url=${encodeURIComponent(item.link)}`, { signal: controller.signal })
            .then(r => r.json())
            .then(d => setData(d))
            .catch(e => { if (e.name !== 'AbortError') setData(null) })
            .finally(() => setLoading(false))

        return () => controller.abort()
    }, [item?.link])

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
                    title: data.title || item?.title || '',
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
            // Fallo silencioso — el botón queda en estado original
        } finally {
            setTranslating(false)
        }
    }, [data, item, isTranslated, translatedData])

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

    return (
        <Dialog.Root open={!!item} onOpenChange={open => !open && onClose()}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md animate-in fade-in duration-200" />

                <Dialog.Content
                    className="fixed inset-0 z-50 flex flex-col bg-surface outline-none animate-in fade-in slide-in-from-bottom-6 duration-300 ease-out"
                    aria-describedby={undefined}
                >
                    {/* Barra de progreso */}
                    <div className="absolute top-0 left-0 right-0 h-[2px] bg-zinc-900 z-20 pointer-events-none">
                        <div
                            className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-[width] duration-150 ease-out"
                            style={{ width: `${progress}%` }}
                        />
                    </div>

                    {/* Header */}
                    <header className="shrink-0 flex items-center gap-3 px-4 md:px-6 h-12 border-b border-white/[0.06] bg-surface/95 backdrop-blur-sm mt-[2px]">
                        <Dialog.Close asChild>
                            <button
                                className="flex items-center gap-1.5 text-zinc-500 hover:text-white transition-colors text-xs font-medium shrink-0 group"
                                aria-label="Cerrar lector"
                            >
                                <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
                                <span className="hidden sm:inline">Volver</span>
                            </button>
                        </Dialog.Close>

                        <div className="w-px h-4 bg-white/10 shrink-0" />

                        <div className="flex-1 min-w-0 flex items-center gap-2">
                            <span className="text-micro font-bold text-emerald-500/80 uppercase tracking-widest shrink-0">
                                {item?.publisher}
                            </span>
                            <span className="hidden sm:block text-zinc-500">·</span>
                            <Dialog.Title className="hidden sm:block text-xs text-zinc-500 truncate">
                                {data?.title || item?.title}
                            </Dialog.Title>
                        </div>

                        <div className="flex items-center gap-0.5 shrink-0">
                            <button
                                onClick={decreaseFont}
                                disabled={fontSize === 'sm'}
                                className="touch-target p-1.5 rounded-md text-zinc-500 hover:text-white transition-colors disabled:opacity-25 disabled:cursor-not-allowed"
                                aria-label="Reducir fuente"
                            >
                                <span className="text-xs font-bold select-none">A<sup className="text-micro">-</sup></span>
                            </button>
                            <button
                                onClick={increaseFont}
                                disabled={fontSize === 'lg'}
                                className="touch-target p-1.5 rounded-md text-zinc-500 hover:text-white transition-colors disabled:opacity-25 disabled:cursor-not-allowed"
                                aria-label="Aumentar fuente"
                            >
                                <span className="text-sm font-bold select-none">A<sup className="text-micro">+</sup></span>
                            </button>

                            <div className="w-px h-4 bg-white/10 mx-1" />

                            {/* Traducir al español */}
                            <button
                                onClick={handleTranslate}
                                disabled={translating || !data}
                                className={cn(
                                    "flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition duration-200",
                                    isTranslated
                                        ? "text-blue-400 bg-blue-500/10 hover:bg-blue-500/20"
                                        : "text-zinc-500 hover:text-white hover:bg-white/5",
                                    (translating || !data) && "opacity-40 cursor-not-allowed"
                                )}
                                aria-label={isTranslated ? "Ver en inglés" : "Traducir al español"}
                                title={isTranslated ? "Ver en inglés" : "Traducir al español"}
                            >
                                {translating
                                    ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    : <Languages className="w-3.5 h-3.5" />
                                }
                                <span className="hidden sm:inline">
                                    {isTranslated ? 'Original' : 'Traducir'}
                                </span>
                            </button>

                            <div className="w-px h-4 bg-white/10 mx-1" />

                            <a
                                href={item?.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 rounded-md text-zinc-500 hover:text-emerald-400 transition-colors"
                                aria-label="Abrir en origen"
                                title="Abrir artículo original"
                            >
                                <ExternalLink className="w-3.5 h-3.5" />
                            </a>

                            <button
                                onClick={onClose}
                                className="touch-target p-1.5 rounded-md text-zinc-500 hover:text-white transition-colors ml-1"
                                aria-label="Cerrar lector"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </header>

                    {/* Contenido */}
                    <div
                        ref={scrollRef}
                        onScroll={handleScroll}
                        className="flex-1 overflow-y-auto overscroll-contain"
                    >
                        {loading && (
                            <div className="flex flex-col items-center justify-center gap-3 min-h-[60vh] text-zinc-500">
                                <Loader2 className="w-5 h-5 animate-spin text-emerald-500/50" />
                                <p className="text-sm">Cargando artículo…</p>
                            </div>
                        )}

                        {!loading && item && effectiveData && effectiveData.hasFullContent && (
                            <FullArticle
                                data={effectiveData}
                                item={item}
                                fontSize={fontSize}
                                onScroll={handleScroll}
                                scrollRef={scrollRef}
                            />
                        )}

                        {!loading && item && effectiveData && !effectiveData.hasFullContent && (
                            <RichPreview data={effectiveData} item={item} />
                        )}

                        {/* Fallo total: ni meta tags se pudieron extraer */}
                        {!loading && item && !data && (
                            <div className="flex flex-col items-center justify-center gap-4 min-h-[60vh] text-center px-6">
                                <p className="text-sm text-zinc-500">No se pudo acceder al artículo.</p>
                                <a
                                    href={item.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 rounded-full text-sm font-semibold hover:bg-emerald-500/20 transition-colors"
                                >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                    Abrir en {item.publisher}
                                </a>
                            </div>
                        )}
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    )
}
