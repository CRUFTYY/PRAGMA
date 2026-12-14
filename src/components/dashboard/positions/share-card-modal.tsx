'use client'

import React, { useRef, useState, useCallback, useEffect } from 'react'
import { m, AnimatePresence } from 'framer-motion'
import { transitions } from '@/lib/motion'
import { X, Loader2, Check, Download, Copy } from 'lucide-react'
import { SerializedAssetPosition } from '@/lib/finance'
import {
    ShareCard,
    CardVariant,
    CardTheme,
    SHARE_CARD_THEMES,
    computePositionShareMetrics,
} from './share-card'
import { cleanSymbol } from '@/lib/utils'
import { useDialogA11y } from '@/hooks/use-dialog-a11y'

const CARD_W = 520
const CARD_H = 340
const THEME_STORAGE_KEY = 'pragma_share_card_theme'

const VARIANT_OPTIONS: Array<{ id: CardVariant; label: string; hint: string }> = [
    {
        id: 'discreto',
        label: 'Sin montos',
        hint: 'Oculta montos y capital: muestra solo ROI, precio de entrada y apalancamiento.',
    },
    {
        id: 'roi',
        label: 'Solo ROI',
        hint: 'Modo minimalista: oculta incluso el precio de entrada.',
    },
    {
        id: 'ganancia',
        label: 'Con ganancia',
        hint: 'Incluye resultado nominal en dólares, precios y apalancamiento.',
    },
]

let fontEmbedCssPromise: Promise<string> | null = null

async function blobToDataUrl(blob: Blob): Promise<string> {
    return new Promise<string>((resolve) => {
        const reader = new FileReader()
        reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '')
        reader.onerror = () => resolve('')
        reader.readAsDataURL(blob)
    })
}

async function getSameOriginFontEmbedCSS(): Promise<string> {
    if (typeof window === 'undefined') return ''
    if (fontEmbedCssPromise) return fontEmbedCssPromise

    fontEmbedCssPromise = (async () => {
        try {
            if (document.fonts?.ready) await document.fonts.ready

            const fontRules: string[] = []
            const urlMap = new Map<string, string>()

            for (const sheet of Array.from(document.styleSheets)) {
                let rules: CSSRuleList
                try {
                    rules = sheet.cssRules
                } catch {
                    continue
                }
                for (const rule of Array.from(rules)) {
                    if (rule.type !== CSSRule.FONT_FACE_RULE) continue
                    const cssText = rule.cssText
                    if (!cssText.includes('/_next/static/media/') && !cssText.includes(window.location.origin)) {
                        continue
                    }
                    fontRules.push(cssText)
                    const matches = cssText.matchAll(/url\(["']?([^"')]+)["']?\)/g)
                    for (const match of matches) {
                        const rawUrl = match[1]
                        if (rawUrl && !rawUrl.startsWith('data:') && !urlMap.has(rawUrl)) {
                            const absUrl = rawUrl.startsWith('http')
                                ? rawUrl
                                : new URL(rawUrl, window.location.origin).toString()
                            if (absUrl.startsWith(window.location.origin)) {
                                urlMap.set(rawUrl, absUrl)
                            }
                        }
                    }
                }
            }

            if (fontRules.length === 0 || urlMap.size === 0) return ''

            const dataUrls = new Map<string, string>()
            await Promise.all(
                Array.from(urlMap.entries()).map(async ([rawUrl, absUrl]) => {
                    try {
                        const res = await fetch(absUrl)
                        if (!res.ok) return
                        const dataUrl = await blobToDataUrl(await res.blob())
                        if (dataUrl) dataUrls.set(rawUrl, dataUrl)
                    } catch {
                        // Skip individual unreachable font asset
                    }
                }),
            )

            return fontRules
                .map((ruleText) =>
                    ruleText.replace(/url\(["']?([^"')]+)["']?\)/g, (full, u: string) => {
                        const inlined = dataUrls.get(u)
                        return inlined ? `url("${inlined}")` : full
                    }),
                )
                .join('\n')
        } catch {
            return ''
        }
    })()

    return fontEmbedCssPromise
}

function dataUrlToBlob(dataUrl: string): Blob {
    const [header, base64] = dataUrl.split(',')
    const mimeMatch = header.match(/:(.*?);/)
    const mime = mimeMatch ? mimeMatch[1] : 'image/png'
    const binary = atob(base64)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i)
    }
    return new Blob([bytes], { type: mime })
}

interface Props {
    isOpen: boolean
    onClose: () => void
    position: SerializedAssetPosition
    isHistorical: boolean
    userName: string
}

export function ShareCardModal({ isOpen, onClose, position, isHistorical, userName }: Props) {
    const [variant, setVariant] = useState<CardVariant>('discreto')
    const [theme, setTheme] = useState<CardTheme>('cordillera')
    const [showLogo, setShowLogo] = useState(true)
    const [dlState, setDlState] = useState<'idle' | 'loading' | 'done'>('idle')
    const [cpState, setCpState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
    const [previewWidth, setPreviewWidth] = useState(460)

    const captureRef = useRef<HTMLDivElement>(null)
    const previewContainerRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        try {
            const saved = localStorage.getItem(THEME_STORAGE_KEY)
            if (saved === 'cordillera' || saved === 'cristal' || saved === 'relieve') {
                setTheme(saved)
            }
        } catch {
            // Storage unavailable
        }
    }, [])

    const handleSelectTheme = useCallback((next: CardTheme) => {
        setTheme(next)
        try {
            localStorage.setItem(THEME_STORAGE_KEY, next)
        } catch {
            // Ignore storage errors
        }
    }, [])

    useEffect(() => {
        if (!isOpen) return
        const node = previewContainerRef.current
        if (!node) return

        const updateWidth = () => {
            const w = node.clientWidth
            if (w > 0) setPreviewWidth(Math.min(w, CARD_W))
        }
        updateWidth()

        if (typeof ResizeObserver === 'undefined') return
        const obs = new ResizeObserver(updateWidth)
        obs.observe(node)
        return () => obs.disconnect()
    }, [isOpen])

    const capture = useCallback(async (): Promise<Blob | null> => {
        const el = captureRef.current
        if (!el) return null

        const [{ toPng }, fontEmbedCSS] = await Promise.all([
            import('html-to-image'),
            getSameOriginFontEmbedCSS(),
        ])
        await new Promise((r) => setTimeout(r, 150))

        const dataUrl = await toPng(el, {
            pixelRatio: 2,
            cacheBust: true,
            skipAutoScale: true,
            backgroundColor: '#080a09',
            width: CARD_W,
            height: CARD_H,
            fontEmbedCSS,
        })
        return dataUrlToBlob(dataUrl)
    }, [])

    const handleDownload = useCallback(async () => {
        if (dlState === 'loading') return
        setDlState('loading')
        try {
            const blob = await capture()
            if (!blob) throw new Error('capture returned null')
            const sym = cleanSymbol(position.symbol)
            const name = `pragma_${sym}_${theme}_${variant}_${Date.now()}.png`
            const url = URL.createObjectURL(blob)
            const a = Object.assign(document.createElement('a'), { href: url, download: name })
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            URL.revokeObjectURL(url)
            setDlState('done')
            setTimeout(() => setDlState('idle'), 2000)
        } catch {
            setDlState('idle')
        }
    }, [capture, dlState, position.symbol, theme, variant])

    const handleCopy = useCallback(async () => {
        if (cpState === 'loading') return
        setCpState('loading')
        try {
            const blob = await capture()
            if (!blob) throw new Error('capture returned null')

            if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
                await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
                setCpState('done')
            } else {
                const url = URL.createObjectURL(blob)
                const a = Object.assign(document.createElement('a'), { href: url, download: 'pragma_share.png' })
                document.body.appendChild(a)
                a.click()
                document.body.removeChild(a)
                URL.revokeObjectURL(url)
                setCpState('done')
            }
            setTimeout(() => setCpState('idle'), 2000)
        } catch {
            setCpState('error')
            setTimeout(() => setCpState('idle'), 2000)
        }
    }, [capture, cpState])

    const handleSocial = useCallback(
        async (platform: 'whatsapp' | 'telegram' | 'twitter') => {
            try {
                const blob = await capture()
                if (blob) {
                    const sym = cleanSymbol(position.symbol)
                    const url = URL.createObjectURL(blob)
                    const a = Object.assign(document.createElement('a'), {
                        href: url,
                        download: `pragma_${sym}_${theme}.png`,
                    })
                    document.body.appendChild(a)
                    a.click()
                    document.body.removeChild(a)
                    URL.revokeObjectURL(url)
                }
            } catch {
                // Continue opening share URL
            }

            const { pnlPct, isPos } = computePositionShareMetrics(position, isHistorical)
            const sym = cleanSymbol(position.symbol)
            const text = `${sym}: ${isPos ? '+' : ''}${pnlPct.toFixed(2).replace('.', ',')}% ROI · Gobernando mi capital con PRAGMA.investments`
            const refUrl = 'https://pragma.investments/pricing?ref=PRAGMAUP10'

            const urls: Record<typeof platform, string> = {
                whatsapp: `https://wa.me/?text=${encodeURIComponent(`${text}\n${refUrl}`)}`,
                telegram: `https://t.me/share/url?url=${encodeURIComponent(refUrl)}&text=${encodeURIComponent(text)}`,
                twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(refUrl)}`,
            }
            window.open(urls[platform], '_blank', 'noopener,noreferrer')
        },
        [capture, position, isHistorical, theme],
    )

    const sharedCardProps = { position, isHistorical, variant, theme, userName, showLogo }
    const dialogRef = useDialogA11y<HTMLDivElement>(isOpen, onClose)
    const activeMeta = VARIANT_OPTIONS.find((opt) => opt.id === variant) ?? VARIANT_OPTIONS[0]
    const previewScale = Math.min(1, previewWidth / CARD_W)
    const scaledHeight = Math.round(CARD_H * previewScale)

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <m.div
                        key="sc-backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.16 }}
                        onClick={onClose}
                        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md"
                        aria-hidden="true"
                    />

                    {/* Off-screen 1:1 capture target */}
                    <div
                        aria-hidden="true"
                        style={{ position: 'fixed', left: '-9999px', top: 0, zIndex: -1, pointerEvents: 'none' }}
                    >
                        <ShareCard ref={captureRef} {...sharedCardProps} noBorderRadius />
                    </div>

                    <m.div
                        key="sc-modal"
                        initial={{ opacity: 0, scale: 0.95, y: 12 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 12 }}
                        transition={transitions.base}
                        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
                        onClick={onClose}
                        ref={dialogRef}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Compartir posición"
                    >
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="relative w-full max-w-[540px] max-h-[92vh] overflow-y-auto bg-[#0d100f] border border-[var(--pv2-line-strong)] rounded-2xl shadow-[0_32px_96px_rgba(0,0,0,0.88)] p-4 sm:p-6 space-y-4"
                        >
                            {/* Header */}
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <h2 className="text-base font-semibold text-[var(--pv2-ink-strong)]">
                                        Compartir posición
                                    </h2>
                                    <p className="text-xs text-[var(--pv2-muted)] mt-0.5">{activeMeta.hint}</p>
                                </div>
                                <button
                                    id="share-modal-close"
                                    type="button"
                                    onClick={onClose}
                                    aria-label="Cerrar"
                                    className="w-9 h-9 rounded-xl border border-[var(--pv2-line)] bg-white/[0.03] hover:bg-white/[0.08] flex items-center justify-center text-[var(--pv2-muted)] hover:text-white transition-colors cursor-pointer shrink-0"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Preview escalado adaptable */}
                            <div ref={previewContainerRef} className="w-full flex justify-center">
                                <div
                                    className="overflow-hidden rounded-[16px] shadow-[0_18px_48px_rgba(0,0,0,0.65)]"
                                    style={{ width: Math.round(CARD_W * previewScale), height: scaledHeight }}
                                >
                                    <div
                                        style={{
                                            width: CARD_W,
                                            height: CARD_H,
                                            transform: `scale(${previewScale})`,
                                            transformOrigin: 'top left',
                                        }}
                                    >
                                        <ShareCard {...sharedCardProps} />
                                    </div>
                                </div>
                            </div>

                            {/* Selector de edición artística */}
                            <div className="space-y-1.5">
                                <span className="block text-[11px] font-medium text-[var(--pv2-faint)]">
                                    Edición visual
                                </span>
                                <div className="grid grid-cols-3 gap-2">
                                    {SHARE_CARD_THEMES.map((item) => {
                                        const active = theme === item.id
                                        return (
                                            <button
                                                key={item.id}
                                                id={`share-theme-${item.id}`}
                                                type="button"
                                                aria-pressed={active}
                                                onClick={() => handleSelectTheme(item.id)}
                                                className={`group flex items-center gap-2.5 p-2 rounded-xl border text-left transition-colors cursor-pointer ${
                                                    active
                                                        ? 'border-[var(--pv2-champagne-border)] bg-[var(--pv2-champagne-soft)]'
                                                        : 'border-[var(--pv2-line)] bg-black/40 hover:border-white/20'
                                                }`}
                                            >
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img
                                                    src={item.previewSrc}
                                                    alt=""
                                                    width={34}
                                                    height={22}
                                                    className="w-[34px] h-[22px] rounded object-cover shrink-0 border border-white/15"
                                                />
                                                <div className="min-w-0">
                                                    <div
                                                        className={`text-xs font-semibold truncate ${
                                                            active
                                                                ? 'text-[var(--pv2-ink-strong)]'
                                                                : 'text-[var(--pv2-ink)]'
                                                        }`}
                                                    >
                                                        {item.label}
                                                    </div>
                                                    <div className="text-[10px] text-[var(--pv2-faint)] truncate hidden sm:block">
                                                        {item.subtitle}
                                                    </div>
                                                </div>
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>

                            {/* Controles: Privacidad + Logo */}
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="inline-flex flex-wrap rounded-xl bg-black/50 p-1 border border-[var(--pv2-line)] gap-0.5">
                                    {VARIANT_OPTIONS.map((opt) => (
                                        <button
                                            key={opt.id}
                                            id={`share-tab-${opt.id}`}
                                            type="button"
                                            onClick={() => setVariant(opt.id)}
                                            className={`px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                                                variant === opt.id
                                                    ? 'bg-[#f8faf8] text-[#080a09] font-semibold'
                                                    : 'text-[var(--pv2-muted)] hover:text-white font-medium'
                                            }`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>

                                <label className="inline-flex items-center gap-2 text-xs text-[var(--pv2-muted)] cursor-pointer select-none">
                                    <button
                                        id="share-toggle-logo"
                                        type="button"
                                        role="switch"
                                        aria-checked={showLogo}
                                        onClick={() => setShowLogo((v) => !v)}
                                        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer ${
                                            showLogo ? 'bg-[var(--pv2-accent)]' : 'bg-white/[0.16]'
                                        }`}
                                    >
                                        <span
                                            className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                                                showLogo ? 'translate-x-4' : 'translate-x-0.5'
                                            }`}
                                        />
                                    </button>
                                    <span>Mostrar logo</span>
                                </label>
                            </div>

                            {/* Acciones principales */}
                            <div className="grid grid-cols-2 gap-2.5">
                                <button
                                    id="share-action-download"
                                    type="button"
                                    onClick={handleDownload}
                                    disabled={dlState === 'loading'}
                                    className="min-h-[42px] px-4 rounded-xl bg-[#f8faf8] hover:bg-white text-[#080a09] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                                >
                                    {dlState === 'loading' ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : dlState === 'done' ? (
                                        <Check className="w-4 h-4" />
                                    ) : (
                                        <Download className="w-4 h-4" />
                                    )}
                                    <span>{dlState === 'done' ? 'Imagen guardada' : 'Descargar PNG'}</span>
                                </button>

                                <button
                                    id="share-action-copy"
                                    type="button"
                                    onClick={handleCopy}
                                    disabled={cpState === 'loading'}
                                    className="min-h-[42px] px-4 rounded-xl border border-[var(--pv2-line-strong)] bg-white/[0.04] hover:bg-white/[0.08] text-xs font-semibold text-[var(--pv2-ink-strong)] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                                >
                                    {cpState === 'loading' ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : cpState === 'done' ? (
                                        <Check className="w-4 h-4 text-[var(--pv2-positive)]" />
                                    ) : (
                                        <Copy className="w-4 h-4" />
                                    )}
                                    <span>
                                        {cpState === 'done'
                                            ? 'Copiada'
                                            : cpState === 'error'
                                              ? 'Error al copiar'
                                              : 'Copiar imagen'}
                                    </span>
                                </button>
                            </div>

                            {/* Redes */}
                            <div className="pt-3 border-t border-[var(--pv2-line)] flex items-center justify-between gap-2 text-xs">
                                <span className="text-[var(--pv2-faint)]">Compartir en:</span>
                                <div className="flex items-center gap-1.5">
                                    {(
                                        [
                                            { id: 'whatsapp', label: 'WhatsApp' },
                                            { id: 'telegram', label: 'Telegram' },
                                            { id: 'twitter', label: 'X / Twitter' },
                                        ] as const
                                    ).map((net) => (
                                        <button
                                            key={net.id}
                                            id={`share-action-${net.id}`}
                                            type="button"
                                            onClick={() => handleSocial(net.id)}
                                            className="px-3 py-1.5 rounded-lg border border-[var(--pv2-line)] bg-white/[0.02] hover:bg-white/[0.07] text-xs text-[var(--pv2-ink)] hover:text-white transition-colors cursor-pointer"
                                        >
                                            {net.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </m.div>
                </>
            )}
        </AnimatePresence>
    )
}
