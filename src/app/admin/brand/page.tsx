'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Check, Copy } from 'lucide-react'

const FULL_CSS_TOKENS = `/* ═══════════════════════════════════════════════════════════════════
   PRAGMA.investments — Sistema de Diseño "Obsidian Editorial" (--pv2-*)
   Fuente de verdad: src/app/preview-v2/preview-v2.css
   ═══════════════════════════════════════════════════════════════════ */

/* ── SUPERFICIES OBSIDIANA ────────────────────────────────────────── */
--pv2-bg:              #080a09;   /* Lienzo base arquitectónico */
--pv2-bg-sunken:       #050706;   /* Fondos hundidos / pozos de control */
--pv2-bg-panel:        #101312;   /* Superficie estándar de panel (.pv2-dash-panel) */
--pv2-bg-raised:       #161a18;   /* Tooltips, popovers, dropdowns */
--pv2-bg-hover:        #1d2220;   /* Estado hover en controles y filas */

/* ── TINTA CALIBRADA (WCAG AA/AAA) ────────────────────────────────── */
--pv2-ink-strong:      #f8faf8;   /* Títulos, montos principales, énfasis */
--pv2-ink:             #e4e8e5;   /* Texto principal de lectura y tablas */
--pv2-muted:           #9aa39d;   /* Subtítulos, descripciones, ejes de gráfico */
--pv2-faint:           #919c96;   /* Metadatos secundarios (>= 6.1:1 sobre #161a18) */

/* ── LÍNEAS ESTRUCTURALES 1PX ─────────────────────────────────────── */
--pv2-line:            rgba(255, 255, 255, 0.08);
--pv2-line-soft:       rgba(255, 255, 255, 0.05);
--pv2-line-strong:     rgba(255, 255, 255, 0.16);

/* ── IDENTIDAD Y ACENTO EDITORIAL ─────────────────────────────────── */
--pv2-accent:          #22c55e;   /* Verde PRAGMA calibrado (interacción activa) */
--pv2-champagne:       #d6be92;   /* Acento relojero para bonos, etiquetas y jerarquía */
--pv2-champagne-soft:  rgba(214, 190, 146, 0.13);

/* ── POLARIDAD SEMÁNTICA (DATOS Y SALUD) ──────────────────────────── */
--pv2-positive:        #4ade80;   /* Ganancia >= 0 / Salud sólida (>= 70) */
--pv2-positive-soft:   rgba(34, 197, 94, 0.14);
--pv2-warning:         #fbbf24;   /* Atención / Salud media (45–69) / Simulador */
--pv2-warning-soft:    rgba(251, 191, 36, 0.14);
--pv2-negative:        #f87171;   /* Pérdida < 0 / Salud crítica (< 45) / Riesgo */
--pv2-negative-soft:   rgba(248, 113, 113, 0.14);

/* ── TIPOGRAFÍA TRI-VOZ (FUENTES VARIABLES GOOGLE) ────────────────── */
--pv2-font-editorial:  var(--font-pv2-editorial), Georgia, serif;   /* Lora */
--pv2-font-sans:       var(--font-pv2-sans), Helvetica, sans-serif; /* Inter */
--pv2-font-mono:       var(--font-pv2-mono), ui-monospace, monospace; /* IBM Plex Mono */
`

const COLOR_GROUPS = [
    {
        title: 'Superficies Obsidiana',
        purpose: 'Construyen profundidad por contraste de valor (4 niveles) y bordes de 1px, sin recurrir a sombras neón ni blur decorativo.',
        swatches: [
            { token: '--pv2-bg', hex: '#080a09', role: 'Fondo raíz de toda la aplicación' },
            { token: '--pv2-bg-panel', hex: '#101312', role: 'Paneles y contenedores de primer nivel' },
            { token: '--pv2-bg-raised', hex: '#161a18', role: 'Menús, tooltips y elementos elevados' },
            { token: '--pv2-bg-hover', hex: '#1d2220', role: 'Feedback táctil en hover' },
        ],
    },
    {
        title: 'Tinta y Acentos Editoriales',
        purpose: 'Jerarquía de lectura serena con contraste AA/AAA verificado en pruebas automáticas (axe-core).',
        swatches: [
            { token: '--pv2-ink-strong', hex: '#f8faf8', role: 'Titulares, cifras clave y CTA primario' },
            { token: '--pv2-ink', hex: '#e4e8e5', role: 'Cuerpo de texto y celdas de tabla' },
            { token: '--pv2-muted', hex: '#9aa39d', role: 'Descripciones y ejes de gráficos' },
            { token: '--pv2-champagne', hex: '#d6be92', role: 'Bonos soberanos, acento editorial y categorías' },
        ],
    },
    {
        title: 'Polaridad Semántica Obligatoria',
        purpose: 'El color comunica estado financiero real, nunca adorno. Si una curva cae o la salud es crítica, debe ir en rojo.',
        swatches: [
            { token: '--pv2-positive', hex: '#4ade80', role: 'Retorno positivo (≥ 0%) y Salud Sólida (≥ 70)' },
            { token: '--pv2-warning', hex: '#fbbf24', role: 'Salud en Atención (45–69), drawdown medio y alertas' },
            { token: '--pv2-negative', hex: '#f87171', role: 'Pérdida (< 0%), Salud Crítica (< 45) y zona de peligro' },
            { token: '--pv2-accent', hex: '#22c55e', role: 'Estados activos de navegación y switches' },
        ],
    },
]

const SURFACE_MODES = [
    {
        mode: 'Operate',
        routes: '/dashboard/*, /dashboard/settings, /admin/*',
        objective: 'Completar tareas financieras rápido y sin fricción.',
        rules: 'Escaneabilidad inmediata, tablas con números tabulares alineados, estados de carga/vacío claros, cero animaciones que bloqueen clics.',
    },
    {
        mode: 'Persuade',
        routes: '/, /pricing, /herramientas, /contact',
        objective: 'Que el inversor entienda el valor de la gobernanza sin humo ni promesas.',
        rules: 'Titulares en Lora con presencia editorial, datos reales del dólar en vivo, contraste neto entre plan Gratis y PRO, CTA blanco sólido (#f8faf8).',
    },
    {
        mode: 'Read',
        routes: '/blog/*, /dashboard/news/[uuid], /manifiesto, /legal/*',
        objective: 'Lectura sostenida de ensayos, noticias y documentación legal.',
        rules: 'Ancho de línea cómodo (65–75ch), selector de tipografía y tamaño en el lector interno de noticias, pausas visuales claras por encabezados.',
    },
]

const FORBIDDEN_PATTERNS = [
    {
        rule: 'Curvas o salud siempre en verde',
        why: 'Engaña al inversor. Si la cartera cae en el período elegido o el Radar de Salud baja de 45, el sistema DEBE virar a rojo (#f87171) y a ámbar (#fbbf24) entre 45 y 69.',
    },
    {
        rule: 'Puntitos titilantes (animate-ping) y brillos neón',
        why: 'Ruido visual típico de plantillas genéricas de IA. Distrae de los números reales y degrada la estética institucional.',
    },
    {
        rule: 'Tarjetas anidadas dentro de tarjetas',
        why: 'Genera cajas redundantes y rompe la densidad informativa. Dentro de un .pv2-dash-panel se usan divisores 1px (divide-y / border-t) o grillas limpias.',
    },
    {
        rule: 'Iconos genéricos en cajas de colores repetitivas',
        why: 'Evitamos rayos, chispas, cohetes o grillas idénticas de ícono + título + párrafo. Cuando el texto o la sigla del activo alcanza, se omite el ícono.',
    },
    {
        rule: 'Eyebrows repetitivos y texto con gradiente',
        why: 'El título en Lora o Inter carga su propio peso jerárquico sin necesidad de una etiqueta en mayúsculas arriba ni degradados decorativos.',
    },
    {
        rule: 'Aritmética nativa JS en dinero o exposición',
        why: 'Todo cálculo patrimonial, ROI, brecha cambiaria o arbitraje de CEDEARs debe resolverse con decimal.js para evitar errores de punto flotante.',
    },
]

export default function AdminDesignSystemPage() {
    const [copiedKey, setCopiedKey] = useState<string | null>(null)

    const copyText = (key: string, value: string) => {
        navigator.clipboard.writeText(value)
        setCopiedKey(key)
        setTimeout(() => setCopiedKey(null), 2000)
    }

    return (
        <div className="space-y-8 pb-10">
            {/* Encabezado principal */}
            <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--pv2-line)] pb-6">
                <div className="space-y-1.5 max-w-3xl">
                    <h1 className="pv2-editorial text-3xl sm:text-4xl text-[var(--pv2-ink-strong)]">
                        Sistema de Diseño · Obsidian Editorial
                    </h1>
                    <p className="text-sm text-[var(--pv2-muted)] leading-relaxed">
                        Especificación oficial de PRAGMA.investments: principios visuales, por qué elegimos esta arquitectura, reglas de polaridad semántica, tipografía, componentes y límites estrictos para todo el producto.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => copyText('all-tokens', FULL_CSS_TOKENS)}
                    className="pv2-btn-white px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer shrink-0"
                >
                    {copiedKey === 'all-tokens' ? (
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{copiedKey === 'all-tokens' ? 'Tokens CSS copiados' : 'Copiar tokens CSS'}</span>
                </button>
            </header>

            {/* 1. Filosofía y Objetivo */}
            <section className="pv2-dash-stage p-6 sm:p-7 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <span className="w-10 h-10 rounded-xl bg-black/50 border border-[var(--pv2-line-strong)] flex items-center justify-center shrink-0">
                            <Image src="/logo.svg" alt="PRAGMA" width={22} height={22} className="w-5 h-5" />
                        </span>
                        <div>
                            <h2 className="pv2-heading text-lg text-[var(--pv2-ink-strong)]">
                                1. Propósito y tesis visual
                            </h2>
                            <p className="text-xs text-[var(--pv2-muted)]">
                                Por qué PRAGMA se ve como una mesa de análisis editorial y no como una app cripto fosforescente.
                            </p>
                        </div>
                    </div>
                    <span className="pv2-mono text-[11px] px-2.5 py-1 rounded-md bg-white/[0.05] border border-[var(--pv2-line)] text-[var(--pv2-champagne)]">
                        v2.2 · Obsidian Editorial
                    </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2 border-t border-[var(--pv2-line)] text-sm">
                    <div className="space-y-1.5">
                        <h3 className="font-semibold text-[var(--pv2-ink-strong)]">Claridad antes que espectáculo</h3>
                        <p className="text-xs text-[var(--pv2-muted)] leading-relaxed">
                            Un inversor entra a PRAGMA para auditar decisiones reales con su patrimonio. El lienzo oscuro obsidiana (<code className="pv2-mono text-[var(--pv2-ink)]">#080a09</code>) reduce fatiga visual y deja que las cifras, fechas y tesis dominen la escena sin ruido.
                        </p>
                    </div>
                    <div className="space-y-1.5">
                        <h3 className="font-semibold text-[var(--pv2-ink-strong)]">Honestidad semántica</h3>
                        <p className="text-xs text-[var(--pv2-muted)] leading-relaxed">
                            El color solo señala dirección o riesgo real. Una cartera en pérdida o una salud patrimonial por debajo de 45 puntos se muestra en rojo; nunca disfrazamos una mala métrica con verde corporativo.
                        </p>
                    </div>
                    <div className="space-y-1.5">
                        <h3 className="font-semibold text-[var(--pv2-ink-strong)]">Fluidez sin aceleración gráfica</h3>
                        <p className="text-xs text-[var(--pv2-muted)] leading-relaxed">
                            El sistema funciona igual de nítido en computadoras sin GPU dedicada mediante el detector automático <code className="pv2-mono text-[var(--pv2-ink)]">data-perf=&quot;lite&quot;</code>, porque su jerarquía nace de tipografía y líneas de 1px, no de blur costoso.
                        </p>
                    </div>
                </div>
            </section>

            {/* 2. Contextos de uso (Modos de superficie) */}
            <section className="pv2-dash-panel overflow-hidden">
                <div className="px-6 py-4 border-b border-[var(--pv2-line)]">
                    <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                        2. En qué contexto se aplica cada modo
                    </h2>
                    <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                        Un mismo sistema de tokens se adapta según lo que el usuario necesita lograr en cada pantalla.
                    </p>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                        <thead>
                            <tr className="border-b border-[var(--pv2-line)] text-[11px] pv2-mono uppercase tracking-wider text-[var(--pv2-faint)]">
                                <th className="py-3 px-6 font-medium">Modo</th>
                                <th className="py-3 px-4 font-medium">Rutas donde rige</th>
                                <th className="py-3 px-4 font-medium">Objetivo</th>
                                <th className="py-3 px-6 font-medium">Criterio de diseño</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--pv2-line-soft)]">
                            {SURFACE_MODES.map((m) => (
                                <tr key={m.mode}>
                                    <td className="py-3.5 px-6 pv2-mono font-semibold text-[var(--pv2-champagne)] whitespace-nowrap">
                                        {m.mode}
                                    </td>
                                    <td className="py-3.5 px-4 pv2-mono text-[11px] text-[var(--pv2-ink)]">
                                        {m.routes}
                                    </td>
                                    <td className="py-3.5 px-4 text-[var(--pv2-ink-strong)] font-medium">
                                        {m.objective}
                                    </td>
                                    <td className="py-3.5 px-6 text-[var(--pv2-muted)] leading-relaxed">
                                        {m.rules}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* 3. Paleta y Polaridad */}
            <section className="space-y-4">
                <div>
                    <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                        3. Tokens de color y reglas de polaridad
                    </h2>
                    <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                        Tocá cualquier muestra para copiar su variable CSS. Helpers obligatorios en{' '}
                        <code className="pv2-mono text-[var(--pv2-ink)]">src/lib/dashboard-presenter.ts</code>:{' '}
                        <code className="pv2-mono text-[var(--pv2-ink)]">getPerformanceTone()</code> y{' '}
                        <code className="pv2-mono text-[var(--pv2-ink)]">getHealthTone()</code>.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {COLOR_GROUPS.map((group) => (
                        <div key={group.title} className="pv2-dash-panel p-5 space-y-4">
                            <div>
                                <h3 className="text-sm font-semibold text-[var(--pv2-ink-strong)]">{group.title}</h3>
                                <p className="text-xs text-[var(--pv2-muted)] mt-1 leading-relaxed">{group.purpose}</p>
                            </div>
                            <div className="space-y-2">
                                {group.swatches.map((s) => {
                                    const copied = copiedKey === s.token
                                    return (
                                        <button
                                            key={s.token}
                                            type="button"
                                            onClick={() => copyText(s.token, `var(${s.token})`)}
                                            className="w-full pv2-dash-well p-2.5 flex items-center gap-3 text-left hover:border-white/20 transition-colors cursor-pointer"
                                        >
                                            <span
                                                className="w-8 h-8 rounded-lg border border-white/15 shrink-0"
                                                style={{ backgroundColor: s.hex }}
                                                aria-hidden="true"
                                            />
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)] truncate">
                                                        {s.token}
                                                    </span>
                                                    <span className="pv2-mono text-[10px] text-[var(--pv2-faint)] shrink-0">
                                                        {copied ? 'Copiado' : s.hex}
                                                    </span>
                                                </div>
                                                <p className="text-[11px] text-[var(--pv2-muted)] truncate mt-0.5">
                                                    {s.role}
                                                </p>
                                            </div>
                                        </button>
                                    )
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* 4. Tipografía Tri-Voz */}
            <section className="pv2-dash-panel p-6 space-y-5">
                <div>
                    <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                        4. Sistema tipográfico tri-voz
                    </h2>
                    <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                        Cargado como fuentes variables oficiales en <code className="pv2-mono text-[var(--pv2-ink)]">src/app/layout.tsx</code> (licencia SIL Open Font License, sin riesgo legal).
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2 border-t border-[var(--pv2-line)]">
                    <div className="space-y-2">
                        <span className="pv2-mono text-[11px] text-[var(--pv2-champagne)]">Lora · .pv2-editorial</span>
                        <p className="pv2-editorial text-2xl text-[var(--pv2-ink-strong)] leading-snug">
                            Gobernanza de capital auditada.
                        </p>
                        <p className="text-xs text-[var(--pv2-muted)] leading-relaxed">
                            Reservada para titulares de páginas editoriales, artículos, manifiesto y encabezados principales de sección. Nunca en botones ni etiquetas chicas.
                        </p>
                    </div>

                    <div className="space-y-2">
                        <span className="pv2-mono text-[11px] text-[var(--pv2-ink)]">Inter · font-sans</span>
                        <p className="text-lg font-semibold text-[var(--pv2-ink-strong)] leading-snug">
                            Interfaz operativa, navegación y formularios.
                        </p>
                        <p className="text-xs text-[var(--pv2-muted)] leading-relaxed">
                            Voz neutral de alta legibilidad para menús, párrafos, filtros, descripciones y alertas. Piso mínimo de legibilidad: 11px en etiquetas secundarias, 14–16px en cuerpo.
                        </p>
                    </div>

                    <div className="space-y-2">
                        <span className="pv2-mono text-[11px] text-[var(--pv2-positive)]">IBM Plex Mono · .pv2-mono</span>
                        <p className="pv2-mono text-2xl font-semibold text-[var(--pv2-ink-strong)] tabular-nums">
                            US$ 28.500 · +5,4%
                        </p>
                        <p className="text-xs text-[var(--pv2-muted)] leading-relaxed">
                            Exclusiva para datos, tickers, precios, porcentajes, fechas y códigos. Siempre acompañada de <code className="pv2-mono">tabular-nums</code> para alinear columnas.
                        </p>
                    </div>
                </div>
            </section>

            {/* 5. Componentes, Logos, Privacidad y Transiciones */}
            <section className="pv2-dash-panel p-6 space-y-4">
                <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                    5. Reglas de implementación técnica y componentes
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="pv2-dash-well p-4 space-y-1.5">
                        <p className="font-semibold text-[var(--pv2-ink-strong)]">Contenedores canónicos</p>
                        <p className="text-[var(--pv2-muted)] leading-relaxed">
                            <code className="pv2-mono text-[var(--pv2-ink)]">.pv2-dash-stage</code> para escenarios principales (patrimonio, destacado de blog o plan PRO);{' '}
                            <code className="pv2-mono text-[var(--pv2-ink)]">.pv2-dash-panel</code> para módulos estándar;{' '}
                            <code className="pv2-mono text-[var(--pv2-ink)]">.pv2-dash-well</code> para controles internos y filas accionables.
                        </p>
                    </div>

                    <div className="pv2-dash-well p-4 space-y-1.5">
                        <p className="font-semibold text-[var(--pv2-ink-strong)]">Resolución universal de logos (&lt;AssetLogo /&gt;)</p>
                        <p className="text-[var(--pv2-muted)] leading-relaxed">
                            Todos los módulos deben renderizar activos vía <code className="pv2-mono text-[var(--pv2-ink)]">AssetLogo</code> (y <code className="pv2-mono text-[var(--pv2-ink)]">/api/asset-logo</code> para capturas PNG). Normaliza pares de cualquier exchange (<code className="pv2-mono">BINANCE:BTCUSDT</code> → <code className="pv2-mono">btc</code>), sufijos <code className="pv2-mono">.BA</code> y bonos soberanos.
                        </p>
                    </div>

                    <div className="pv2-dash-well p-4 space-y-1.5">
                        <p className="font-semibold text-[var(--pv2-ink-strong)]">Modo Privacidad y Transiciones</p>
                        <p className="text-[var(--pv2-muted)] leading-relaxed">
                            Todo monto monetario debe usar <code className="pv2-mono text-[var(--pv2-ink)]">pv2-sensitive</code> o <code className="pv2-mono text-[var(--pv2-ink)]">&lt;PrivacyMask /&gt;</code> (atajo <code className="pv2-mono">Alt+P</code>). Toda navegación interna debe usar <code className="pv2-mono">&lt;Link&gt;</code> o <code className="pv2-mono">usePageTransition().navigate()</code> para disparar la cortina global.
                        </p>
                    </div>

                    <div className="pv2-dash-well p-4 space-y-1.5">
                        <p className="font-semibold text-[var(--pv2-ink-strong)]">Identidad de Marca y Logos</p>
                        <p className="text-[var(--pv2-muted)] leading-relaxed">
                            El isotipo oficial vive en <code className="pv2-mono text-[var(--pv2-ink)]">/logo.svg</code> y se renderiza siempre con <code className="pv2-mono">next/image</code>. No se imprime la marca &quot;PRAGMA&quot; como relleno repetido dentro de cada tarjeta de activo.
                        </p>
                    </div>
                </div>
            </section>

            {/* 6. Anti-patrones prohibidos */}
            <section className="rounded-2xl border border-red-500/25 bg-red-950/10 p-6 space-y-4">
                <div>
                    <h2 className="pv2-heading text-base text-[var(--pv2-negative)]">
                        6. Qué está explícitamente prohibido en PRAGMA
                    </h2>
                    <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                        Cualquier PR o componente nuevo que incluya alguno de estos patrones debe corregirse antes de pasar a producción.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
                    {FORBIDDEN_PATTERNS.map((item) => (
                        <div key={item.rule} className="rounded-xl border border-white/[0.07] bg-black/35 p-4 space-y-1">
                            <p className="font-semibold text-[var(--pv2-ink-strong)]">{item.rule}</p>
                            <p className="text-[var(--pv2-muted)] leading-relaxed">{item.why}</p>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    )
}
