'use client'

import { useState, type ReactNode } from 'react'
import Image from 'next/image'
import { RotateCw, ShieldCheck } from 'lucide-react'
import { getHealthTone } from '@/lib/dashboard-presenter'

export interface MetallicCardSegment {
    label: string
    pct: number
    color?: string
}

const CARD_EDITORIAL_TONES = ['#e4e8e5', '#d6be92', '#739e86', '#4a534e'] as const

interface PragmaMetallicCardProps {
    netWorthDisplay: ReactNode
    roiLabel: string
    roiPositive?: boolean
    usdSharePct: number
    healthScore: number
    assetCount: number
    currencyLabel: string
    classSegments: MetallicCardSegment[]
    privacyMode?: boolean
    compact?: boolean
    className?: string
}

/**
 * Tarjeta física en titanio oscuro cepillado con el isotipo oficial de PRAGMA,
 * rampa tonal curada (alabastro / champagne / salvia) y giro 180° libre de transparencias.
 */
export function PragmaMetallicCard({
    netWorthDisplay,
    roiLabel,
    roiPositive = true,
    usdSharePct,
    healthScore,
    assetCount,
    currencyLabel,
    classSegments,
    privacyMode = false,
    compact = false,
    className = '',
}: PragmaMetallicCardProps) {
    const [flipped, setFlipped] = useState(false)
    const healthTone = getHealthTone(healthScore)

    return (
        <div
            data-privacy={privacyMode ? 'true' : 'false'}
            className={`pv2-flip-scene select-none ${className}`}
        >
            <button
                type="button"
                onClick={() => setFlipped((prev) => !prev)}
                aria-pressed={flipped}
                aria-label={
                    flipped
                        ? 'Tarjeta patrimonial PRAGMA mostrando auditoría trasera, tocar para volver al frente'
                        : 'Tarjeta patrimonial PRAGMA, tocar para girar y ver auditoría'
                }
                className="w-full rounded-[22px] text-left cursor-pointer group focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pv2-champagne)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0e0d]"
            >
                <div
                    data-flipped={flipped ? 'true' : 'false'}
                    className={`pv2-flip-inner ${compact ? 'h-[246px]' : 'h-[264px]'}`}
                >
                    {/* CARA FRONTAL — Titanio obsidiana + Champagne */}
                    <div
                        aria-hidden={flipped}
                        className={`pv2-flip-face pv2-flip-front pv2-metallic-sheen rounded-[22px] border border-[var(--pv2-champagne-border)] bg-[#0b0e0d] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_26px_54px_-24px_rgba(0,0,0,0.92)] flex flex-col justify-between overflow-hidden ${
                            compact ? 'p-4 sm:p-5' : 'p-5 sm:p-6'
                        }`}
                    >
                        <Image
                            src="/preview-v2/metallic-card-texture.jpg"
                            alt=""
                            fill
                            sizes="(max-width: 768px) 100vw, 420px"
                            className="object-cover object-center opacity-75 pointer-events-none"
                        />
                        <div
                            aria-hidden="true"
                            className="absolute inset-0 pointer-events-none"
                            style={{
                                background:
                                    'linear-gradient(145deg, rgba(8,10,9,0.52) 0%, rgba(8,10,9,0.24) 48%, rgba(8,10,9,0.8) 100%)',
                            }}
                        />

                        {/* Fila superior: Logo PRAGMA + unidad */}
                        <div className="relative z-10 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                                <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-black/55 border border-white/[0.12] shrink-0">
                                    <Image
                                        src="/logo.svg"
                                        alt=""
                                        width={16}
                                        height={16}
                                        className="w-4 h-4 rounded-sm"
                                    />
                                </span>
                                <span className="pv2-mono text-[0.6875rem] font-semibold tracking-[0.18em] text-[var(--pv2-ink-strong)]">
                                    PRAGMA
                                </span>
                            </div>
                            <span className="pv2-mono text-[0.6875rem] tracking-[0.12em] uppercase px-2 py-0.5 rounded-md border border-white/[0.12] bg-black/50 text-[var(--pv2-champagne)]">
                                {currencyLabel}
                            </span>
                        </div>

                        {/* Centro: Patrimonio en relieve tipográfico + ROI sobrio */}
                        <div className="relative z-10 space-y-2.5 my-2">
                            <p className="text-xs font-medium text-[var(--pv2-muted)]">
                                Patrimonio consolidado
                            </p>
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <div
                                    className={`pv2-sensitive-lg pv2-mono font-semibold tracking-tight text-[var(--pv2-ink-strong)] ${
                                        compact ? 'text-2xl sm:text-[26px]' : 'text-3xl sm:text-[34px]'
                                    }`}
                                >
                                    {netWorthDisplay}
                                </div>
                                <span
                                    className={`inline-flex items-center gap-1.5 pv2-mono text-[11px] font-medium px-2 py-0.5 rounded-md border bg-black/50 ${
                                        roiPositive
                                            ? 'border-emerald-500/25 text-[var(--pv2-positive)]'
                                            : 'border-red-500/30 text-[var(--pv2-negative)]'
                                    }`}
                                >
                                    <span
                                        aria-hidden="true"
                                        className={`w-1.5 h-1.5 rounded-full ${
                                            roiPositive ? 'bg-[var(--pv2-positive)]' : 'bg-[var(--pv2-negative)]'
                                        }`}
                                    />
                                    <span>{roiLabel}</span>
                                </span>
                            </div>

                            <div className="h-1.5 rounded-full overflow-hidden flex gap-0.5 bg-white/[0.08]">
                                {classSegments.map((seg, idx) => (
                                    <span
                                        key={seg.label}
                                        style={{
                                            width: `${Math.max(seg.pct, 3)}%`,
                                            backgroundColor: CARD_EDITORIAL_TONES[idx % CARD_EDITORIAL_TONES.length],
                                        }}
                                        className="h-full"
                                    />
                                ))}
                            </div>
                        </div>

                        {/* Pie de tarjeta metálica */}
                        <div className="relative z-10 flex items-center justify-between gap-2 pt-2.5 border-t border-white/[0.1]">
                            <div className="flex items-center gap-3.5 text-[11px]">
                                <span>
                                    <span className="text-[var(--pv2-faint)]">USD </span>
                                    <strong className="pv2-sensitive pv2-mono font-semibold text-[var(--pv2-ink-strong)]">
                                        {usdSharePct.toLocaleString('es-AR')}%
                                    </strong>
                                </span>
                                <span>
                                    <span className="text-[var(--pv2-faint)]">Salud </span>
                                    <strong className={`pv2-mono font-semibold ${healthTone.textClass}`}>
                                        {healthScore.toLocaleString('es-AR')}
                                    </strong>
                                </span>
                            </div>
                            <span className="inline-flex items-center gap-1 text-[0.6875rem] text-[var(--pv2-muted)] group-hover:text-[var(--pv2-ink-strong)] transition-colors">
                                <span>Girar</span>
                                <RotateCw className="w-3 h-3 transition-transform duration-300 group-hover:rotate-90" aria-hidden="true" />
                            </span>
                        </div>
                    </div>

                    {/* CARA TRASERA — Banda arquitectónica opaca sin traspaso del frente */}
                    <div
                        aria-hidden={!flipped}
                        className={`pv2-flip-face pv2-flip-back rounded-[22px] border border-white/[0.15] bg-[#0a0d0c] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_26px_54px_-24px_rgba(0,0,0,0.92)] flex flex-col justify-between overflow-hidden ${
                            compact ? 'p-4 sm:p-5' : 'p-5 sm:p-6'
                        }`}
                    >
                        <Image
                            src="/preview-v2/metallic-card-texture.jpg"
                            alt=""
                            fill
                            sizes="(max-width: 768px) 100vw, 420px"
                            className="object-cover object-center opacity-50 pointer-events-none"
                        />
                        <div
                            aria-hidden="true"
                            className="absolute inset-0 pointer-events-none"
                            style={{
                                background:
                                    'linear-gradient(180deg, rgba(6,8,7,0.82) 0%, rgba(10,13,12,0.94) 100%)',
                            }}
                        />

                        {/* Banda magnética simbólica minimalista */}
                        <div
                            className={`relative z-10 -mt-1 h-8 bg-black/90 border-y border-white/[0.08] flex items-center justify-between ${
                                compact ? '-mx-4 sm:-mx-5 px-4 sm:px-5' : '-mx-5 sm:-mx-6 px-5 sm:px-6'
                            }`}
                        >
                            <span className="text-xs font-medium text-[var(--pv2-muted)] truncate">
                                Auditoría sin custodia
                            </span>
                            <ShieldCheck className="w-3.5 h-3.5 text-[var(--pv2-champagne)] shrink-0" aria-hidden="true" />
                        </div>

                        <div className={`relative z-10 grid grid-cols-2 ${compact ? 'gap-1.5 my-1.5' : 'gap-2.5 my-2'}`}>
                            <div className={`${compact ? 'p-2' : 'p-2.5'} rounded-lg bg-black/55 border border-white/[0.08] min-w-0`}>
                                <p className="text-[0.6875rem] text-[var(--pv2-faint)] truncate">Activos</p>
                                <p className={`pv2-mono ${compact ? 'text-[0.6875rem]' : 'text-xs'} font-semibold text-[var(--pv2-ink-strong)] mt-0.5 whitespace-nowrap`}>
                                    {assetCount} pos.
                                </p>
                            </div>
                            <div className={`${compact ? 'p-2' : 'p-2.5'} rounded-lg bg-black/55 border border-white/[0.08] min-w-0`}>
                                <p className="text-[0.6875rem] text-[var(--pv2-faint)] truncate">En USD</p>
                                <p className={`pv2-sensitive pv2-mono ${compact ? 'text-[0.6875rem]' : 'text-xs'} font-semibold text-[var(--pv2-ink-strong)] mt-0.5 whitespace-nowrap`}>
                                    {usdSharePct.toLocaleString('es-AR')}%
                                </p>
                            </div>
                            <div className={`${compact ? 'p-2' : 'p-2.5'} rounded-lg bg-black/55 border border-white/[0.08] min-w-0`}>
                                <p className="text-[0.6875rem] text-[var(--pv2-faint)] truncate">Salud patrimonial</p>
                                <p className={`pv2-mono ${compact ? 'text-[0.6875rem]' : 'text-xs'} font-semibold ${healthTone.textClass} mt-0.5 whitespace-nowrap`}>
                                    {healthScore.toLocaleString('es-AR')} / 100
                                </p>
                            </div>
                            <div className={`${compact ? 'p-2' : 'p-2.5'} rounded-lg bg-black/55 border border-white/[0.08] min-w-0`}>
                                <p className="text-[0.6875rem] text-[var(--pv2-faint)] truncate">Custodia</p>
                                <p className={`pv2-mono ${compact ? 'text-[0.6875rem]' : 'text-xs'} font-semibold text-[var(--pv2-ink-strong)] mt-0.5 whitespace-nowrap`}>
                                    Sin claves
                                </p>
                            </div>
                        </div>

                        <div className="relative z-10 flex items-center justify-between gap-2 pt-2 border-t border-white/[0.08]">
                            <span className="pv2-mono text-[0.6875rem] text-[var(--pv2-faint)] whitespace-nowrap">
                                DECIMAL.JS
                            </span>
                            <span className="inline-flex items-center gap-1 text-[0.6875rem] text-[var(--pv2-champagne)] whitespace-nowrap">
                                <RotateCw className="w-3 h-3 shrink-0" aria-hidden="true" />
                                <span>Frente</span>
                            </span>
                        </div>
                    </div>
                </div>
            </button>
        </div>
    )
}
