'use client';

import React, { useState } from 'react';
import { Check, Copy, Palette, Type, Grid3x3, Layers, ClipboardList } from 'lucide-react';

// ─── Copy All ─────────────────────────────────────────────────────────────────

function buildFullTokens(): string {
    return `/* ════════════════════════════════════════
   PRAGMA.investments — Design System Tokens
   ════════════════════════════════════════ */

/* ── COLORES PRIMARIOS ─────────────────── */
--color-pragma-green:    #16C172;   /* rgb(22, 193, 114)   — Acentos editoriales, badges */
--color-app-bg:          #080A09;   /* rgb(8, 10, 9)       — Fondo Obsidian Editorial */
--color-surface:         #101312;   /* rgb(16, 19, 18)     — Superficie tarjetas y paneles */

/* ── UI / ESCALA ZINC ──────────────────── */
--color-zinc-900:        #18181B;   /* rgb(24, 24, 27)      — Cards, inputs */
--color-zinc-800:        #27272A;   /* rgb(39, 39, 42)      — Bordes de cards */
--color-zinc-700:        #3F3F46;   /* rgb(63, 63, 70)      — Bordes hover */
--color-zinc-500:        #85858F;   /* oklch(62% .016 286)  — Texto secundario (AA ≥4.5:1) */
--color-zinc-400:        #A1A1AA;   /* rgb(161, 161, 170)   — Iconos inactivos */
--color-white:           #FFFFFF;   /* rgb(255, 255, 255)   — Texto principal */

/* ── SEMÁNTICOS / ESTADO ───────────────── */
--color-positive:        #34D399;   /* Ganancia, éxito */
--color-negative:        #F87171;   /* Pérdida, error */
--color-warning:         #F59E0B;   /* Alertas de precio */
--color-info-400:        #38BDF8;   /* info-* (sky): notas, ayudas, datos ARS */
--color-sim-500:         #3B82F6;   /* sim-* (blue): modo simulación */
--color-premium:         #FBBF24;   /* Premium, badges PRO */

/* ── DEGRADADOS ────────────────────────── */
--gradient-subtle:   linear-gradient(to right, #050505, rgba(52,211,153,0.2));
--gradient-accent:   linear-gradient(to right, #34D399, #3B82F6);

/* ── TIPOGRAFÍA ────────────────────────── */
--font-editorial:    'Lora', Georgia, serif;
--font-sans:         'Inter', system-ui, sans-serif;
--font-mono:         'IBM Plex Mono', ui-monospace, monospace;
--text-min:          11px;  /* piso de legibilidad */
--text-display:      font-size: 72px; font-weight: 900; letter-spacing: -0.05em;
--text-h1:           font-size: 48px; font-weight: 700; letter-spacing: -0.03em;
--text-h2:           font-size: 36px; font-weight: 700; letter-spacing: -0.02em;
--text-h3:           font-size: 24px; font-weight: 700;
--text-body:         font-size: 16px; font-weight: 400; line-height: 1.6;
--text-small:        font-size: 14px; font-weight: 500;
--text-caption:      font-size: 12px; font-family: monospace; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase;

/* ── ESPACIADO ─────────────────────────── */
--space-xs:    4px;
--space-sm:    8px;
--space-md:    16px;
--space-lg:    24px;
--space-xl:    32px;
--space-2xl:   48px;

/* ── BORDER RADIUS ─────────────────────── */
--radius-sm:   8px;    /* Inputs, tags, badges */
--radius-md:   12px;   /* Botones, cards compactas */
--radius-lg:   16px;   /* Cards principales */
--radius-xl:   24px;   /* Paneles, modales */
--radius-2xl:  40px;   /* Hero cards, showcases */
--radius-full: 9999px; /* Avatares, pills */

/* ── EFECTOS ───────────────────────────── */
--blur-xl:         backdrop-filter: blur(24px);    /* Header, sidebar */
--blur-3xl:        backdrop-filter: blur(64px);    /* Modales, overlays */
--glow-card:       box-shadow: 0 0 40px rgba(34,197,94,0.08);
--border-subtle:   border: 1px solid rgba(255,255,255,0.05);
--border-medium:   border: 1px solid rgba(255,255,255,0.10);
--overlay-dark:    background: rgba(0,0,0,0.4); backdrop-filter: blur(24px);
--gradient-glow:   background: radial-gradient(circle, rgba(34,197,94,0.05), transparent 70%);
`;
}

function CopyAllButton() {
    const [copied, setCopied] = useState(false);
    const copy = () => {
        navigator.clipboard.writeText(buildFullTokens());
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
    };
    return (
        <button
            onClick={copy}
            className={`flex items-center gap-2.5 px-5 py-3 rounded-xl font-semibold text-sm transition border ${
                copied
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                    : 'bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10 hover:border-white/20 hover:text-white'
            }`}
        >
            {copied ? <Check className="w-4 h-4" /> : <ClipboardList className="w-4 h-4" />}
            {copied ? 'Todos los tokens copiados' : 'Copiar todos los tokens'}
        </button>
    );
}

// ─── Copy Button ──────────────────────────────────────────────────────────────

function CopyButton({ value, label }: { value: string; label?: string }) {
    const [copied, setCopied] = useState(false);
    const copy = () => {
        navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
    };
    return (
        <button
            onClick={copy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-zinc-400 hover:text-white transition group"
        >
            {copied
                ? <Check className="w-3 h-3 text-emerald-400" />
                : <Copy className="w-3 h-3 group-hover:text-zinc-200" />}
            <span className={copied ? 'text-emerald-400' : ''}>{copied ? 'Copiado' : (label ?? value)}</span>
        </button>
    );
}

// ─── Section Header ───────────────────────────────────────────────────────────

function SectionHeader({ icon: Icon, title, description }: {
    icon: React.ElementType;
    title: string;
    description?: string;
}) {
    return (
        <div className="flex items-start gap-4 mb-8">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 mt-0.5">
                <Icon className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
                <h2 className="text-2xl font-bold text-white">{title}</h2>
                {description && <p className="text-sm text-zinc-500 mt-1">{description}</p>}
            </div>
        </div>
    );
}

// ─── Color Card ───────────────────────────────────────────────────────────────

function ColorCard({ name, hex, rgb, usage }: {
    name: string;
    hex: string;
    rgb: string;
    usage: string;
}) {
    return (
        <div className="rounded-2xl border border-white/5 bg-zinc-900/40 overflow-hidden">
            <div className="h-24 w-full" style={{ backgroundColor: hex }} />
            <div className="p-4 space-y-3">
                <div>
                    <p className="text-sm font-bold text-white">{name}</p>
                    <p className="text-xs text-zinc-500 mt-0.5">{usage}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <CopyButton value={hex} />
                    <CopyButton value={`rgb(${rgb})`} label={`RGB`} />
                </div>
            </div>
        </div>
    );
}

// ─── Token Row ────────────────────────────────────────────────────────────────

function TokenRow({ label, value, preview }: {
    label: string;
    value: string;
    preview?: React.ReactNode;
}) {
    return (
        <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
            <div className="flex items-center gap-4">
                {preview && <div className="w-10 flex-shrink-0">{preview}</div>}
                <span className="text-sm text-zinc-300">{label}</span>
            </div>
            <CopyButton value={value} />
        </div>
    );
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const COLORS_PRIMARY = [
    { name: 'Pragma Green', hex: '#16C172', rgb: '22, 193, 114', usage: 'Acento principal, insignias PRO, retornos positivos' },
    { name: 'Obsidian Base', hex: '#080A09', rgb: '8, 10, 9', usage: 'Fondo base de la app (Obsidian Editorial)' },
    { name: 'Surface Dark', hex: '#101312', rgb: '16, 19, 18', usage: 'Sidebar, etapas, tarjetas y paneles' },
];

const COLORS_UI = [
    { name: 'Zinc 900', hex: '#18181B', rgb: '24, 24, 27', usage: 'Cards, fondos de input, contenedores' },
    { name: 'Zinc 800', hex: '#27272A', rgb: '39, 39, 42', usage: 'Bordes de cards, divisores' },
    { name: 'Zinc 700', hex: '#3F3F46', rgb: '63, 63, 70', usage: 'Bordes hover, separadores visibles' },
    { name: 'Zinc 500', hex: '#71717A', rgb: '113, 113, 122', usage: 'Texto secundario, placeholders, labels' },
    { name: 'Zinc 400', hex: '#A1A1AA', rgb: '161, 161, 170', usage: 'Texto de apoyo, iconos inactivos' },
    { name: 'Pure White', hex: '#FFFFFF', rgb: '255, 255, 255', usage: 'Texto principal en fondos oscuros' },
];

const COLORS_SEMANTIC = [
    { name: 'Positive / Ganancia', hex: '#22C55E', rgb: '34, 197, 94', usage: 'P&L positivo, rendimientos, éxito' },
    { name: 'Negative / Pérdida', hex: '#EF4444', rgb: '239, 68, 68', usage: 'P&L negativo, alertas críticas, error' },
    { name: 'Warning', hex: '#F59E0B', rgb: '245, 158, 11', usage: 'Alertas de precio, advertencias' },
    { name: 'Info / Indigo', hex: '#6366F1', rgb: '99, 102, 241', usage: 'Datos ARS, métricas de ingresos' },
    { name: 'Blue', hex: '#3B82F6', rgb: '59, 130, 246', usage: 'Datos USD, links, acciones secundarias' },
    { name: 'Amber', hex: '#F59E0B', rgb: '245, 158, 11', usage: 'Usuarios Premium, ratios, badges especiales' },
];

const TYPOGRAPHY_SCALE = [
    { label: 'Display / 72px / Black', value: 'font-size: 72px; font-weight: 900; letter-spacing: -0.05em;', preview: <span className="text-2xl font-black text-white leading-none">Aa</span> },
    { label: 'H1 / 48px / Bold', value: 'font-size: 48px; font-weight: 700; letter-spacing: -0.03em;', preview: <span className="text-xl font-bold text-white leading-none">Aa</span> },
    { label: 'H2 / 36px / Bold', value: 'font-size: 36px; font-weight: 700; letter-spacing: -0.02em;', preview: <span className="text-lg font-bold text-white leading-none">Aa</span> },
    { label: 'H3 / 24px / Bold', value: 'font-size: 24px; font-weight: 700;', preview: <span className="text-base font-bold text-white leading-none">Aa</span> },
    { label: 'Body / 16px / Regular', value: 'font-size: 16px; font-weight: 400; line-height: 1.6;', preview: <span className="text-sm text-white leading-none">Aa</span> },
    { label: 'Small / 14px / Medium', value: 'font-size: 14px; font-weight: 500;', preview: <span className="text-xs font-medium text-white leading-none">Aa</span> },
    { label: 'Caption / 12px / Mono', value: 'font-size: 12px; font-family: monospace; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase;', preview: <span className="text-micro font-mono font-bold text-white leading-none">Aa</span> },
];

const SPACING = [
    { label: 'XS — 4px', value: '4px', preview: <div className="w-full h-1 bg-emerald-400/60 rounded-full" /> },
    { label: 'SM — 8px', value: '8px', preview: <div className="w-full h-2 bg-emerald-400/60 rounded-full" /> },
    { label: 'MD — 16px', value: '16px', preview: <div className="w-full h-4 bg-emerald-400/60 rounded-full" /> },
    { label: 'LG — 24px', value: '24px', preview: <div className="w-full h-5 bg-emerald-400/40 rounded-full" /> },
    { label: 'XL — 32px', value: '32px', preview: <div className="w-full h-5 bg-emerald-400/30 rounded-full" /> },
    { label: '2XL — 48px', value: '48px', preview: <div className="w-full h-5 bg-emerald-400/20 rounded-full" /> },
];

const RADII = [
    { label: 'SM — Inputs, tags, badges', value: 'border-radius: 8px;', preview: <div className="w-8 h-8 bg-zinc-700 border border-white/20" style={{ borderRadius: 8 }} /> },
    { label: 'MD — Botones, cards compactas', value: 'border-radius: 12px;', preview: <div className="w-8 h-8 bg-zinc-700 border border-white/20" style={{ borderRadius: 12 }} /> },
    { label: 'LG — Cards principales', value: 'border-radius: 16px;', preview: <div className="w-8 h-8 bg-zinc-700 border border-white/20" style={{ borderRadius: 16 }} /> },
    { label: 'XL — Paneles, modales', value: 'border-radius: 24px;', preview: <div className="w-8 h-8 bg-zinc-700 border border-white/20" style={{ borderRadius: 24 }} /> },
    { label: '2XL — Hero cards, showcases', value: 'border-radius: 40px;', preview: <div className="w-8 h-8 bg-zinc-700 border border-white/20" style={{ borderRadius: 40 }} /> },
    { label: 'Full — Avatares, pills', value: 'border-radius: 9999px;', preview: <div className="w-8 h-8 bg-zinc-700 border border-white/20 rounded-full" /> },
];

const EFFECTS = [
    { label: 'Backdrop Blur XL — Header, sidebar', value: 'backdrop-filter: blur(24px);' },
    { label: 'Backdrop Blur 3XL — Modales, overlays', value: 'backdrop-filter: blur(64px);' },
    { label: 'Card Glow — Emerald accent hover', value: 'box-shadow: 0 0 40px rgba(34,197,94,0.08);' },
    { label: 'Border Subtle', value: 'border: 1px solid rgba(255,255,255,0.05);' },
    { label: 'Border Medium', value: 'border: 1px solid rgba(255,255,255,0.1);' },
    { label: 'Overlay Dark', value: 'background: rgba(0,0,0,0.4); backdrop-filter: blur(24px);' },
    { label: 'Gradient Glow BG', value: 'background: radial-gradient(circle, rgba(34,197,94,0.05), transparent 70%);' },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function BrandPage() {
    return (
        <div className="max-w-5xl space-y-20 pb-20">

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black tracking-tight text-white">Design System</h1>
                    <p className="text-zinc-500 mt-2 text-sm">Valores de diseño reales de PRAGMA.investments. Todo es copiable.</p>
                    <div className="h-0.5 w-16 bg-emerald-500 rounded-full mt-4" />
                </div>
                <CopyAllButton />
            </div>

            {/* Logo */}
            <section id="logo">
                <SectionHeader icon={Layers} title="Logo & Wordmark" description="Isotipo oficial. Fondo siempre obsidiana (#080A09 o #101312)." />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="rounded-2xl border border-white/5 bg-app p-10 flex flex-col items-center justify-center gap-6">
                        <img src="/logo.svg" alt="PRAGMA.investments" className="w-20 h-20" />
                        <span className="text-micro font-mono text-zinc-500 uppercase tracking-widest">Dark Background</span>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white p-10 flex flex-col items-center justify-center gap-6">
                        <img src="/logo.svg" alt="PRAGMA.investments" className="w-20 h-20 invert" />
                        <span className="text-micro font-mono text-zinc-400 uppercase tracking-widest">Light Background</span>
                    </div>
                </div>
                <div className="mt-6 p-5 rounded-2xl border border-white/5 bg-zinc-900/40 space-y-3">
                    <p className="text-xs text-zinc-500 uppercase tracking-widest font-bold">Wordmark</p>
                    <div className="flex flex-wrap gap-2">
                        <CopyButton value="PRAGMA.investments" label="PRAGMA.investments" />
                        <CopyButton value="PRAGMA" label="Solo PRAGMA" />
                        <CopyButton value="/logo.svg" label="Ruta SVG" />
                    </div>
                </div>
            </section>

            {/* Colors — Primary */}
            <section id="colors">
                <SectionHeader icon={Palette} title="Colores" description="Paletas usadas en producción. HEX y RGB copiables por color." />

                <div className="space-y-10">
                    <div>
                        <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">Primarios</p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {COLORS_PRIMARY.map(c => <ColorCard key={c.hex} {...c} />)}
                        </div>
                    </div>

                    <div>
                        <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">UI / Escala de Zinc</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {COLORS_UI.map(c => <ColorCard key={c.hex} {...c} />)}
                        </div>
                    </div>

                    <div>
                        <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">Semánticos / Estado</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {COLORS_SEMANTIC.map((c, i) => <ColorCard key={i} {...c} />)}
                        </div>
                    </div>

                    <div>
                        <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">Degradados</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="rounded-2xl border border-white/5 overflow-hidden">
                                <div className="h-20 bg-gradient-to-r from-[#050505] to-emerald-400/20" />
                                <div className="p-4 flex items-center justify-between">
                                    <span className="text-xs text-zinc-500">Black → Pragma /20</span>
                                    <CopyButton value="linear-gradient(to right, #050505, rgba(34,197,94,0.2))" label="CSS" />
                                </div>
                            </div>
                            <div className="rounded-2xl border border-white/5 overflow-hidden">
                                <div className="h-20 bg-gradient-to-r from-emerald-400 to-[#3b82f6]" />
                                <div className="p-4 flex items-center justify-between">
                                    <span className="text-xs text-zinc-500">Pragma Green → Blue</span>
                                    <CopyButton value="linear-gradient(to right, #22C55E, #3B82F6)" label="CSS" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Typography */}
            <section id="typography">
                <SectionHeader icon={Type} title="Tipografía" description="Editorial serif (Lora), UI (Inter) y datos tabulares (IBM Plex Mono)." />

                <div className="rounded-2xl border border-white/5 bg-zinc-900/40 p-6 mb-6">
                    <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Familias Obsidian Editorial</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <CopyButton value="Lora" label="Lora (Editorial)" />
                        <CopyButton value="Inter" label="Inter (UI Sans)" />
                        <CopyButton value="IBM Plex Mono" label="IBM Plex Mono (Data)" />
                        <CopyButton value="font-family: var(--font-pv2-editorial), Georgia, serif;" label="CSS Editorial" />
                        <CopyButton value="font-family: var(--font-pv2-sans), system-ui, sans-serif;" label="CSS Sans" />
                    </div>
                </div>

                <div className="rounded-2xl border border-white/5 bg-zinc-900/40 divide-y divide-white/5">
                    {TYPOGRAPHY_SCALE.map((t, i) => (
                        <div key={i} className="flex items-center justify-between px-5 py-4">
                            <div className="flex items-center gap-5">
                                <div className="w-10">{t.preview}</div>
                                <span className="text-sm text-zinc-400">{t.label}</span>
                            </div>
                            <CopyButton value={t.value} label="CSS" />
                        </div>
                    ))}
                </div>
            </section>

            {/* Spacing */}
            <section id="spacing">
                <SectionHeader icon={Grid3x3} title="Espaciado" description="Escala base de 4px. Copia el valor en px." />
                <div className="rounded-2xl border border-white/5 bg-zinc-900/40 divide-y divide-white/5 px-5">
                    {SPACING.map((s, i) => (
                        <TokenRow key={i} label={s.label} value={s.value} preview={s.preview} />
                    ))}
                </div>
            </section>

            {/* Border Radius */}
            <section id="radius">
                <SectionHeader icon={Grid3x3} title="Border Radius" description="Escala de redondeo usada en todos los componentes." />
                <div className="rounded-2xl border border-white/5 bg-zinc-900/40 divide-y divide-white/5 px-5">
                    {RADII.map((r, i) => (
                        <TokenRow key={i} label={r.label} value={r.value} preview={r.preview} />
                    ))}
                </div>
            </section>

            {/* Effects */}
            <section id="effects">
                <SectionHeader icon={Layers} title="Efectos & Tokens" description="Blur, sombras, bordes y overlays usados en la UI." />
                <div className="rounded-2xl border border-white/5 bg-zinc-900/40 divide-y divide-white/5 px-5">
                    {EFFECTS.map((e, i) => (
                        <div key={i} className="flex items-center justify-between py-3">
                            <span className="text-sm text-zinc-300">{e.label}</span>
                            <CopyButton value={e.value} label="CSS" />
                        </div>
                    ))}
                </div>
            </section>

        </div>
    );
}
