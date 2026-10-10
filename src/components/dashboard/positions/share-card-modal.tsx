'use client'

import React, { useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Loader2, CheckCircle2 } from 'lucide-react'
import { SerializedAssetPosition } from '@/lib/finance'
import { ShareCard, CardVariant } from './share-card'
import { cleanSymbol } from '@/lib/utils'
import { useDialogA11y } from '@/hooks/use-dialog-a11y'

// ── dataURL → Blob without fetch() (CSP-safe, pure memory operation) ──────────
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
    const [variant, setVariant]   = useState<CardVariant>('roi')
    const [showLogo, setShowLogo] = useState(true)
    const [dlState, setDlState]   = useState<'idle' | 'loading' | 'done'>('idle')
    const [cpState, setCpState]   = useState<'idle' | 'loading' | 'done' | 'error'>('idle')

    // ── This ref points to the HIDDEN full-size card (no transform). ──────────
    // html-to-image must NEVER capture a scaled element — it produces wrong output.
    const captureRef = useRef<HTMLDivElement>(null)

    // ── Capture PNG from the off-screen full-size card ────────────────────────
    const capture = useCallback(async (): Promise<Blob | null> => {
        const el = captureRef.current
        if (!el) return null

        const { toPng } = await import('html-to-image')

        // Allow logo dataURLs and QR to finish rendering
        await new Promise(r => setTimeout(r, 150))

        const dataUrl = await toPng(el, {
            pixelRatio: 2,
            cacheBust: true,
            skipAutoScale: true,
            backgroundColor: '#08080A',
            width: 520,
            height: 340,
            // Skip font embedding — avoids the "font is undefined" crash on @font-face rules
            fontEmbedCSS: '',
        })

        // Convert dataURL → Blob WITHOUT fetch().
        // Using fetch('data:...') is blocked by CSP connect-src.
        // atob() operates purely in memory — no network request, no CSP restriction.
        return dataUrlToBlob(dataUrl)
    }, [])

    // ── Download ──────────────────────────────────────────────────────────────
    const handleDownload = useCallback(async () => {
        if (dlState === 'loading') return
        setDlState('loading')
        try {
            const blob = await capture()
            if (!blob) throw new Error('capture returned null')
            const sym  = cleanSymbol(position.symbol)
            const name = `pragma_${sym}_${variant}_${Date.now()}.png`
            const url  = URL.createObjectURL(blob)
            const a    = Object.assign(document.createElement('a'), { href: url, download: name })
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            URL.revokeObjectURL(url)
            setDlState('done')
            setTimeout(() => setDlState('idle'), 2000)
        } catch (err) {
            console.error('[ShareCard] download error:', err)
            setDlState('idle')
        }
    }, [capture, dlState, position.symbol, variant])

    // ── Copy to clipboard ─────────────────────────────────────────────────────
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
                // Browser doesn't support clipboard write → fallback to download
                const url = URL.createObjectURL(blob)
                const a   = Object.assign(document.createElement('a'), { href: url, download: 'pragma_share.png' })
                document.body.appendChild(a)
                a.click()
                document.body.removeChild(a)
                URL.revokeObjectURL(url)
                setCpState('done')
            }
            setTimeout(() => setCpState('idle'), 2000)
        } catch (err) {
            console.error('[ShareCard] copy error:', err)
            setCpState('error')
            setTimeout(() => setCpState('idle'), 2000)
        }
    }, [capture, cpState])

    // ── Social share: download image + open platform URL ─────────────────────
    const handleSocial = useCallback(async (platform: 'whatsapp' | 'telegram' | 'twitter') => {
        try {
            const blob = await capture()
            if (blob) {
                const sym = cleanSymbol(position.symbol)
                const url = URL.createObjectURL(blob)
                const a   = Object.assign(document.createElement('a'), { href: url, download: `pragma_${sym}.png` })
                document.body.appendChild(a)
                a.click()
                document.body.removeChild(a)
                URL.revokeObjectURL(url)
            }
        } catch {}

        const pnlPct = position.unrealizedPLPercent || 0
        const pnl    = isHistorical ? (position.realizedPL || 0) : (position.unrealizedPL || 0)
        const sym    = cleanSymbol(position.symbol)
        const isPos  = pnl >= 0
        const text   = `${isPos ? '📈' : '📉'} ${sym}: ${isPos ? '+' : ''}${pnlPct.toFixed(2)}% ROI · Gobernando mi capital con PRAGMA.investments`
        const ref    = 'https://pragma.investments/pricing?ref=PRAGMAUP10'

        const urls: Record<typeof platform, string> = {
            whatsapp: `https://wa.me/?text=${encodeURIComponent(`${text}\n${ref}`)}`,
            telegram: `https://t.me/share/url?url=${encodeURIComponent(ref)}&text=${encodeURIComponent(text)}`,
            twitter:  `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(ref)}`,
        }
        window.open(urls[platform], '_blank', 'noopener,noreferrer')
    }, [capture, position, isHistorical])

    const variants: CardVariant[] = ['roi', 'ganancia']
    const sharedCardProps = { position, isHistorical, variant, userName, showLogo }

    const dialogRef = useDialogA11y<HTMLDivElement>(isOpen, onClose)

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* ── Backdrop ──────────────────────────────────────────── */}
                    <motion.div
                        key="sc-backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        onClick={onClose}
                        className="fixed inset-0 z-50 bg-black/90 backdrop-blur-2xl"
                        aria-hidden="true"
                    />

                    {/* ── HIDDEN capture target — full size, off-screen ─────────
                        MUST NOT be inside any CSS transform. html-to-image
                        reads the element's native dimensions at 1:1 scale.    ── */}
                    <div
                        aria-hidden="true"
                        style={{
                            position: 'fixed',
                            left: '-9999px',
                            top: 0,
                            zIndex: -1,
                            pointerEvents: 'none',
                        }}
                    >
                        <ShareCard ref={captureRef} {...sharedCardProps} noBorderRadius />
                    </div>

                    {/* ── Modal ─────────────────────────────────────────────── */}
                    <motion.div
                        key="sc-modal"
                        initial={{ opacity: 0, scale: 0.90, y: 24 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.90, y: 24 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4"
                        onClick={onClose}
                        ref={dialogRef}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Compartir posición"
                    >
                        <div
                            onClick={e => e.stopPropagation()}
                            className="relative w-full max-w-[460px] bg-[#111113] rounded-[28px] shadow-[0_48px_120px_rgba(0,0,0,0.95)] overflow-hidden"
                        >
                            {/* Close */}
                            <button
                                id="share-modal-close"
                                onClick={onClose}
                                aria-label="Cerrar"
                                className="touch-target absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-zinc-400 hover:text-white transition duration-200"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>

                            {/* ── Card preview (VISUAL ONLY — no ref) ──────── */}
                            {/* Architecture: outer div clips at VISUAL size (520×0.84 × 340×0.84).
                                Inner div holds ORIGINAL dimensions + transform. This prevents
                                the card from being clipped by the scale wrapper height. */}
                            <div className="pt-6 pb-3 flex justify-center">
                                <div style={{ width: 437, height: 286, overflow: 'hidden', flexShrink: 0, borderRadius: 14 }}>
                                    <div style={{ width: 520, height: 340, transform: 'scale(0.84)', transformOrigin: 'top left' }}>
                                        <ShareCard {...sharedCardProps} />
                                    </div>
                                </div>
                            </div>

                            {/* ── Dot indicators ────────────────────────────── */}
                            <div className="flex justify-center gap-1.5 pb-4">
                                {variants.map(v => (
                                    <button
                                        key={v}
                                        onClick={() => setVariant(v)}
                                        aria-label={v === 'roi' ? 'Modo ROI' : 'Modo Ganancia'}
                                        className={`rounded-full transition duration-300 ${
                                            v === variant
                                                ? 'w-5 h-[6px] bg-white'
                                                : 'w-[6px] h-[6px] bg-white/20 hover:bg-white/35'
                                        }`}
                                    />
                                ))}
                            </div>

                            {/* ── Variant tabs ──────────────────────────────── */}
                            <div className="flex gap-3 px-6 pb-4">
                                {(['roi', 'ganancia'] as const).map(v => (
                                    <button
                                        key={v}
                                        id={`share-tab-${v}`}
                                        onClick={() => setVariant(v)}
                                        className={`flex-1 py-3 rounded-2xl text-[13px] font-bold transition duration-200 ${
                                            variant === v
                                                ? 'bg-white text-black shadow-[0_2px_12px_rgba(255,255,255,0.08)]'
                                                : 'bg-white/[0.05] text-zinc-400 hover:text-white hover:bg-white/[0.09]'
                                        }`}
                                    >
                                        {v === 'roi' ? 'ROI' : 'Ganancia'}
                                    </button>
                                ))}
                            </div>

                            {/* ── Show logo toggle ──────────────────────────── */}
                            <div className="flex items-center justify-center gap-2.5 pb-4">
                                <button
                                    id="share-toggle-logo"
                                    role="switch"
                                    aria-checked={showLogo}
                                    onClick={() => setShowLogo(v => !v)}
                                    className={`relative inline-flex h-5 w-9 items-center rounded-full border transition duration-300 ${
                                        showLogo
                                            ? 'bg-emerald-500/20 border-emerald-500/30'
                                            : 'bg-white/[0.05] border-white/[0.08]'
                                    }`}
                                >
                                    <span className={`inline-block h-3.5 w-3.5 rounded-full transition duration-300 ${
                                        showLogo ? 'translate-x-[18px] bg-emerald-400' : 'translate-x-[2px] bg-zinc-500'
                                    }`} />
                                </button>
                                <span className="text-micro font-semibold text-zinc-500 uppercase tracking-widest">
                                    Logo del activo / empresa
                                </span>
                            </div>

                            {/* ── Social action icons ───────────────────────── */}
                            <div className="flex justify-center gap-5 px-6 pb-4">
                                <ActionBtn
                                    id="share-action-download"
                                    label="Guardar"
                                    state={dlState}
                                    onClick={handleDownload}
                                    icon={<DownloadSVG />}
                                />
                                <ActionBtn
                                    id="share-action-copy"
                                    label="Copiar"
                                    state={cpState}
                                    onClick={handleCopy}
                                    icon={<CopySVG />}
                                />
                                <ActionBtn
                                    id="share-action-whatsapp"
                                    label="WhatsApp"
                                    onClick={() => handleSocial('whatsapp')}
                                    icon={<WhatsAppSVG />}
                                />
                                <ActionBtn
                                    id="share-action-telegram"
                                    label="Telegram"
                                    onClick={() => handleSocial('telegram')}
                                    icon={<TelegramSVG />}
                                />
                                <ActionBtn
                                    id="share-action-twitter"
                                    label="Twitter"
                                    onClick={() => handleSocial('twitter')}
                                    icon={<XSVG />}
                                />
                            </div>

                            {/* ── Footer ───────────────────────────────────── */}
                            <div className="pb-7 text-center">
                                <p className="text-micro text-zinc-500 font-medium tracking-wide">
                                    Guardá la imagen y compartila en tus redes sociales
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    )
}

// ─── Action button ─────────────────────────────────────────────────────────────
function ActionBtn({
    id, label, onClick, icon, state,
}: {
    id?: string
    label: string
    onClick: () => void
    icon: React.ReactNode
    state?: 'idle' | 'loading' | 'done' | 'error'
}) {
    return (
        <div className="flex flex-col items-center gap-1.5">
            <button
                id={id}
                onClick={onClick}
                aria-label={label}
                className="w-12 h-12 rounded-full bg-white/[0.07] hover:bg-white/[0.13] border border-white/[0.08] flex items-center justify-center transition duration-200 hover:scale-105 active:scale-95"
            >
                {state === 'loading'
                    ? <Loader2 className="w-5 h-5 text-white animate-spin" />
                    : state === 'done'
                    ? <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    : icon
                }
            </button>
            <span className="text-micro text-zinc-500 font-semibold uppercase tracking-widest">{label}</span>
        </div>
    )
}

// ─── SVG icons ─────────────────────────────────────────────────────────────────
function DownloadSVG() {
    return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
    )
}
function CopySVG() {
    return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2"/>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
        </svg>
    )
}
function WhatsAppSVG() {
    return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="#25D366">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>
        </svg>
    )
}
function TelegramSVG() {
    return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="#229ED9">
            <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
        </svg>
    )
}
function XSVG() {
    return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.748l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
        </svg>
    )
}
