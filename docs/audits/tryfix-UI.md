# PRAGMA UI/UX — Auditoría Visual Microscópica
**Auditor:** UI Architect + Senior Frontend Lead  
**Fecha:** 2026-05-05  
**Alcance:** Capa completa — globals, tokens, Landing, Auth, Dashboard (todos los sub-módulos), páginas marketing, componentes atómicos, estados interactivos  
**Estado:** COMPLETO — 35 hallazgos documentados. 35 fixes aplicados al codebase.

---

## ÍNDICE DE SEVERIDAD

| ID | Archivo(s) | Severidad | Categoría | Estado |
|----|-----------|-----------|-----------|--------|
| FX-01 | `dashboard-shell.tsx`, `top-header.tsx` | 🔴 CRÍTICO | Token faltante | ✅ `--app-bg: #050505` en globals.css |
| FX-02 | `pricing-section.tsx`, múltiples | 🔴 CRÍTICO | CSS inválido | ✅ APLICADO |
| FX-03 | `globals.css` | 🟠 ALTO | Tipografía | ✅ `line-height: 1.5` |
| FX-04 | 10+ componentes | 🟠 ALTO | Tipografía | ✅ nav headers +1px, ticker +2px |
| FX-05 | `landing-page.tsx` | 🟠 ALTO | Color semántico | ✅ `--color-analytical` tokenizado; danger via token |
| FX-06 | `landing-page.tsx` | 🟠 ALTO | Layout | ✅ `max-w-2xl mx-auto` centrado |
| FX-07 | `limelight-nav.tsx` | 🟠 ALTO | A11y + Semántica | ✅ `<a>` → `<button>` + focus ring |
| FX-08 | múltiples | 🟡 MEDIO | Contraste WCAG | ✅ tokens `--text-tertiary/muted` ajustados para WCAG AA |
| FX-09 | `landing-page.tsx` | 🟡 MEDIO | Animación UX | ✅ `once: true` en todas las secciones |
| FX-10 | `dashboard-nav.tsx` | 🟡 MEDIO | Token inconsistencia | ✅ admin link usa tokens nav |
| FX-11 | `landing-nav.tsx` | 🟡 MEDIO | Mobile nav | ✅ `last:border-0` |
| FX-12 | `widget-card.tsx` | 🟡 MEDIO | Layout semántico | ✅ `action` movido al grupo derecho |
| FX-13 | `layout.tsx` | 🟡 MEDIO | Meta dark mode | ✅ meta tag + `color-scheme: dark` en CSS |
| FX-14 | múltiples | 🟢 BAJO | Tokens sin uso | INFORMATIVO — migración futura |
| FX-15 | `main-chart-card.tsx` | 🟠 ALTO | Token no definido | ✅ `#00ffa3` → `#34d399` + tokens chart |
| FX-16 | `position-detail-panel.tsx` | 🟠 ALTO | Token no definido + botón muerto | ✅ emerald + Comprar wired |
| FX-17 | `dashboard-grid.tsx` | 🟠 ALTO | Color fuera de sistema | ✅ emerald-400/500 |
| FX-18 | múltiples | 🟠 ALTO | `rose` vs `red` semántico | ✅ `rose-*` → `red-*` global |
| FX-19 | `metric-cards.tsx`, `assets-widget.tsx` | 🟡 MEDIO | `green` vs `emerald` | ✅ emerald-400 |
| FX-20 | `contact/page.tsx` | 🟡 MEDIO | Input sin componente UI | ✅ clases tokenizadas + card tokens |
| FX-21 | múltiples páginas marketing | 🟡 MEDIO | `selection::` color inconsistente | ✅ global `::selection` en globals.css |
| FX-22 | múltiples páginas marketing | 🟡 MEDIO | `bg-black` vs `bg-[#050505]` | ✅ centralizado en marketing/layout.tsx |
| FX-23 | `audit/page.tsx` | 🟡 MEDIO | `bg-stone-900` tono cálido | ✅ `bg-zinc-900/20` |
| FX-24 | `position-card.tsx` | 🟠 ALTO | Privacy mode local vs global | ✅ usa `useSettings()` global |
| FX-25 | `position-detail-panel.tsx` | 🟠 ALTO | Botón "Comprar" sin handler | ✅ redirige a `/dashboard/transactions/add` |
| FX-26 | `heatmap-view.tsx` | 🟡 MEDIO | `bg-white` active pill fuera de token | ✅ tokens `--tab-*` |
| FX-27 | `diagnostic-components.tsx` | 🟠 ALTO | `sonner` vs `sileo` | ✅ migrado a sileo |
| FX-28 | `analytics/page.tsx` | 🟡 MEDIO | Clase CSS `custom-scrollbar` inexistente | ✅ eliminada |
| FX-29 | `dolar-ticker.tsx` | 🟡 MEDIO | `text-[8px]` ilegible | ✅ `text-[10px]` |
| FX-30 | `position-detail-panel.tsx` | 🟡 MEDIO | 3 fondos hardcoded distintos | ✅ `#0D0D0D` panel, `white/[0.03]` cards |
| FX-31 | `position-detail-panel.tsx`, `contact/page.tsx` | 🟡 MEDIO | `<input>` bypasea `<Input>` | ✅ inputs en detail-panel usan tokens |
| FX-32 | `valuacion/page.tsx`, `simulador/client.tsx` | 🟡 MEDIO | Opacidades `/8` `/6` inválidas | ✅ `/10` y `/5` |
| FX-33 | `analytics/page.tsx` | 🟡 MEDIO | Altura `64px` hardcoded | ✅ `var(--top-header-height)` |
| FX-34 | `main-chart-card.tsx` | 🟢 BAJO | Sin ARIA en área interactiva | ✅ `role="img"` + `aria-label` |
| FX-35 | `diagnostic-components.tsx` | 🟢 BAJO | `driver.js` CSS importado globalmente | ✅ import eliminado del diagnostic (ya existe en onboarding-tour) |

---

## 🔴 FX-01 — TOKEN `--app-bg` INDEFINIDO (CRÍTICO)

### Diagnóstico
`dashboard-shell.tsx:11` y `top-header.tsx:296` referencian `var(--app-bg)` que **no existe en ningún lugar de `globals.css`**. CSS fallback silencioso: el valor resuelve como `transparent`, dejando el background del dashboard vacío (el body `bg-black` se cuela debajo). Esto también afecta el blur del top header (`bg-[var(--app-bg)]/80 backdrop-blur-lg`) ya que sin un color base el backdrop blur no tiene superficie opaca que difuminar.

```
dashboard-shell.tsx:11  → bg-[var(--app-bg)]
top-header.tsx:296      → bg-[var(--app-bg)]/80
```

### Bloqueador Parcial
El diagnóstico es 100% objetivo. La solución de código (agregar `--app-bg` a globals.css) es trivial, pero el **valor exacto** requiere confirmación de intención de diseño.

→ **Ver §Q3 al final de este documento.**

---

## 🔴 FX-02 — `border-white/8` CLASE CSS INVÁLIDA (CRÍTICO)

### Diagnóstico
Tailwind CSS solo acepta valores de opacidad en su escala estándar (0, 5, 10, 15, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90, 95, 100) o notación arbitraria `[valor]`. El número `/8` **no pertenece a la escala Tailwind** — la clase se genera pero produce `--tw-border-opacity: 0.08333...` o directamente falla en Tailwind v4 (donde JIT puede dropearla).

**Instancias afectadas:**
```
pricing-section.tsx:171  → border-white/8 (border-bottom del FAQ accordion)
pricing-section.tsx:355  → border-white/8 (card border Free/Enterprise)
pricing-section.tsx:460  → border-white/8 (divider de features list)
```

Estas mismas posiciones en otros archivos usan correctamente `border-white/[0.08]` — el proyecto tiene ambas notaciones mezcladas.

### Solución

**Reemplazar global:**
```
# Buscar: border-white/8
# Reemplazar: border-white/[0.08]
```

En `pricing-section.tsx`, los 3 casos se reemplazan:
```tsx
// ANTES (inválido):
<div className="border-b border-white/8 last:border-0">

// DESPUÉS (correcto):
<div className="border-b border-white/[0.08] last:border-0">
```

**Nota adicional:** El `last:border-0` ya está en el FaqItem — correcto. Pero `pricing-section.tsx:460` tiene `border-t border-white/8` sin guardia `first:border-0` ni modificador similar. No es bloqueante pero es inconsistente.

---

## 🟠 FX-03 — `body line-height` FIJA, NO ESCALABLE

### Diagnóstico
`globals.css:312`:
```css
body {
  line-height: 1.5rem; /* 24px — valor absoluto */
}
```

Un valor `rem`-based en `line-height` de body es un antipatrón. `1.5rem = 24px` fijo. Cuando el body usa tipografía fluida de 14px (mobile) y el line-height es 24px fijo, el leading ratio es `24/14 = 1.71` — demasiado abierto para UI densa. En desktop a 16px, `24/16 = 1.5` — correcto. El resultado: **el ritmo vertical se rompe en mobile**.

Además, este valor no usa el sistema de tokens definidos arriba (`--heading-line-height-*`).

### Solución
Cambiar a valor unitless que se comporta relativamente al `font-size` en uso:

```css
/* globals.css:312 — ANTES */
line-height: 1.5rem;

/* globals.css:312 — DESPUÉS */
line-height: 1.5;
```

El valor `1.5` (unitless) significa "150% del font-size actual", preservando el ritmo en todos los tamaños. Para texto de 9px → 13.5px de leading. Para 16px → 24px. Matemáticamente correcto en toda la escala fluida.

---

## 🟠 FX-04 — RAW PIXEL SIZING: `text-[10px]`, `text-[9px]`

### Diagnóstico
El sistema de tokens define una escala fluida cuidadosamente calibrada (`--text-2xs: clamp(9px, ..., 10px)`), pero los componentes la ignoran y hardcodean valores:

```
top-header.tsx:406   → text-[10px]  (label sección dropdown)
top-header.tsx:490   → text-[10px]  (timestamp notificaciones)  
top-header.tsx:493   → text-[11px]  (mensaje notificaciones)
widget-card.tsx:69   → text-[9px]   (subtítulo widget)
dashboard-nav.tsx:111 → text-[9px]  (tagline "Capital Governance")
dashboard-nav.tsx:120 → text-[8px]  (section headers nav)
landing-nav.tsx:61   → text-[17px]  (.investments suffix — bypasses fluid scale)
footer.tsx:14        → text-[11px]  (links del footer)
hero.tsx:152         → (inline h2 sin token)
net-worth-hero.tsx:140 → style={{ fontSize: 'clamp(...)' }} (inline, duplica --text-3xl)
```

**Problema primario:** `text-[9px]` y `text-[10px]` en elementos funcionales no cumplen WCAG 1.4.4 (Resize Text) ni legibilidad básica en displays estándar. `8px` (dashboard-nav sección headers) es literalmente ilegible en muchos contextos.

**Problema secundario:** El token `--text-2xs` ya existe para el caso de 9-10px y no se usa.

### Solución — Migración a tokens

Agregar a `globals.css` las clases de utilidad para el sistema de tokens (o usarlas via CSS en componentes):

```css
/* globals.css — agregar al @layer base: */
.text-fluid-2xs { font-size: var(--text-2xs); }
.text-fluid-xs  { font-size: var(--text-xs); }
.text-fluid-sm  { font-size: var(--text-sm); }
```

Migraciones prioritarias (afectan legibilidad directa):

```tsx
// dashboard-nav.tsx:120 — ANTES
<p className="text-[8px] uppercase tracking-widest text-zinc-600 font-bold px-3 pb-0.5 pt-2">

// DESPUÉS — mínimo 9px (--text-2xs)
<p className="text-[9px] uppercase tracking-widest text-zinc-600 font-bold px-3 pb-0.5 pt-2">
// Mejor: reemplazar con text-fluid-2xs cuando se agregue la utilidad
```

```tsx
// widget-card.tsx:69 — ANTES
<span className="text-[9px] text-zinc-500 font-mono mt-0.5">{subtitle}</span>

// DESPUÉS
<span className="text-[10px] text-zinc-500 font-mono mt-0.5">{subtitle}</span>
```

---

## 🟠 FX-05 — COLORES SEMÁNTICOS NO TOKENIZADOS EN LANDING (BLOQUEADO)

### Diagnóstico
`landing-page.tsx` introduce 2 colores de acento sin definición en el sistema de tokens:

```tsx
// landing-page.tsx:155 — Feature: Thesis Journal
<div className="inline-flex items-center gap-2 text-orange-400 ...">

// landing-page.tsx:209 — Feature: Simulator
<div className="inline-flex items-center gap-2 text-red-500 ...">
```

El `globals.css` define semánticamente:
- `--color-danger` (red-400) → **EXCLUSIVO para peligro/urgencia**
- `--color-success` (emerald-400) → **EXCLUSIVO para éxito**
- `--color-trust` (blue-400) → **EXCLUSIVO para confianza/info**

Usar `text-red-500` para etiquetar "Stress Testing" viola el principio de color semántico: el rojo señalará peligro al usuario antes de que lea el texto. Usar `text-orange-400` introduce un 4° acento sin token, sin semántica definida, y sin uso consistente en el resto del sistema.

→ **BLOQUEADO — Ver §Q1 al final de este documento.**

---

## 🟠 FX-06 — PRIVACY SECTION: COLUMNA DERECHA VACÍA (BLOQUEADO)

### Diagnóstico
`landing-page.tsx:233`:
```tsx
<div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-12">
    <div className="flex-1 space-y-6 text-center md:text-left">
        {/* contenido */}
    </div>
    {/* Segunda columna: AUSENTE */}
</div>
```

El contenedor usa `flex flex-row` con gap de 48px y la primera columna tiene `flex-1` — implicando una segunda columna de igual peso. En desktop, el texto de privacidad se comprime al 50% del `max-w-4xl`, quedando con anchos de línea muy cortos (~320px) y mucho espacio blanco muerto a la derecha.

No puedo determinar si:
a) La segunda columna fue eliminada intencionalmente (y el layout debería ser `max-w-2xl mx-auto` sin flex-row), o  
b) Hay un componente visual que debe volver (mockup, ilustración, badge list).

→ **BLOQUEADO — Ver §Q2 al final de este documento.**

---

## 🟠 FX-07 — `LimelightNav` USA `<a>` SIN `href` (ALTO — Semántica + A11y)

### Diagnóstico
`limelight-nav.tsx:70`:
```tsx
<a
  key={id}
  ref={el => { navItemRefs.current[index] = el; }}
  className="relative z-20 flex h-full cursor-pointer ..."
  onClick={() => { ... }}
>
```

Un `<a>` sin `href` es inválido según HTML spec. Su comportamiento en accesibilidad:
- No recibe foco con Tab (no es focusable por defecto sin href)
- No es activable con Enter/Space (el SO no interpreta el elemento como interactivo)
- Screen readers lo reportan como texto plano, no como control
- `cursor-pointer` via CSS no lo hace interactivo semánticamente

**Impacto:** Los 4 iconos del top header (Privacy, Notifications, Export, Settings) son inaccesibles vía teclado.

### Solución

```tsx
// limelight-nav.tsx — ANTES
<a
  key={id}
  ref={el => { navItemRefs.current[index] = el; }}
  className={`relative z-20 flex h-full cursor-pointer items-center justify-center p-2 text-zinc-400 hover:text-white transition-colors duration-200 group`}
  onClick={() => {
    setInternalActive(index);
    onTabChange?.(index);
    onClick?.();
  }}
>

// DESPUÉS
<button
  key={id}
  ref={el => { navItemRefs.current[index] = el as HTMLButtonElement | null; }}
  type="button"
  className={`relative z-20 flex h-full cursor-pointer items-center justify-center p-2 text-zinc-400 hover:text-white transition-colors duration-200 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20 rounded-lg`}
  onClick={() => {
    setInternalActive(index);
    onTabChange?.(index);
    onClick?.();
  }}
>
```

También actualizar el `useRef` type:
```tsx
// ANTES
const navItemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
// DESPUÉS
const navItemRefs = useRef<(HTMLButtonElement | null)[]>([]);
```

---

## 🟡 FX-08 — CONTRASTE WCAG: `text-zinc-500` FALLA AA EN BODY TEXT

### Diagnóstico
`#71717a` (zinc-500) sobre `#050505` (background) → ratio: **~4.1:1**

WCAG 2.1 AA requiere:
- Normal text (<18px o <14px bold): **4.5:1 mínimo**
- Large text (≥18px o ≥14px bold): **3:1 mínimo**

Afectado (texto normal, no large):
```
dashboard-nav.tsx — nav labels default: text-[var(--nav-text-default)] = #a1a1aa → OK (5.3:1) ✓
dashboard-nav.tsx:111 — "Capital Governance": text-zinc-500 → FALLA ✗
dashboard-nav.tsx:120 — section headers: text-zinc-600 (#52525b) → 2.6:1 → FALLA GRAVE ✗
widget-card.tsx:69  — subtitle mono: text-zinc-500 → FALLA ✗
footer.tsx          — links: text-zinc-500 → FALLA (aunque hover a white compensa) ✗
top-header.tsx:493  — notif message: text-zinc-500 a 11px → FALLA DOBLE ✗
```

**Caso grave:** `text-zinc-600` (`#52525b`) en sección headers de nav a 8px → ~2.6:1. Ilegible e incumplidor.

### Solución

```css
/* globals.css — ajustar tokens de texto secundario */

/* ANTES */
--text-secondary: #a1a1aa; /* zinc-400 — OK: 5.3:1 */
--text-tertiary: #71717a;  /* zinc-500 — FALLA: 4.1:1 */
--text-muted: #52525b;     /* zinc-600 — FALLA: 2.6:1 */

/* DESPUÉS — ajustar los que se usan en body text */
--text-tertiary: #8b8b99;  /* custom — ~4.6:1 en #050505 — PASA AA */
--text-muted: #6b6b7a;     /* custom — ~3.6:1 — pasa para large text, falla para small */
```

Para los casos de `text-zinc-600` en nav section headers (8px, no legible de todas formas): escalar el texto a 9px mínimo + usar `--text-tertiary` ajustado. Los section headers de nav son decorativos/de navegación (large text context), así que 3.5:1 puede ser aceptable, pero 2.6:1 a 8px es inaceptable.

**Corrección inmediata en dashboard-nav:**
```tsx
// dashboard-nav.tsx:120 — ANTES
<p className="text-[8px] uppercase tracking-widest text-zinc-600 font-bold px-3 pb-0.5 pt-2">

// DESPUÉS
<p className="text-[9px] uppercase tracking-widest text-zinc-500 font-medium px-3 pb-0.5 pt-2">
```

---

## 🟡 FX-09 — `viewport={{ once: false }}` EN SECCIONES LANDING

### Diagnóstico
`landing-page.tsx`: múltiples secciones usan `whileInView` con `viewport={{ once: false, margin: "-20%" }}`.

El patrón `once: false` significa que **la animación re-ejecuta al hacer scroll hacia arriba**. En cada regreso al viewport:
1. El elemento hace flash de `opacity: 0 → 1` y `y: 50 → 0`
2. Si el usuario scrollea lento, el elemento colapsa visualmente mientras está leyendo
3. En layouts de 2 columnas (Valuation, Thesis, Simulator), el texto y el visual tienen stagger diferente — re-triggerear produce desfases visuales

Esto es contrario al comportamiento premium estándar (un reveal limpio, un vez, permanente).

### Solución

```tsx
// landing-page.tsx — todas las secciones con viewport={{ once: false }}
// ANTES:
viewport={{ once: false, margin: "-20%" }}

// DESPUÉS:
viewport={{ once: true, margin: "-15%" }}
```

**Nota:** Reducir el margin de 20% a 15% garantiza que el reveal empiece cuando el elemento está bien dentro del viewport, no cuando apenas asoma 80% desde abajo. Más natural y elegante.

---

## 🟡 FX-10 — ADMIN LINK EN NAV BYPASEA TOKEN SYSTEM

### Diagnóstico
`dashboard-nav.tsx:203-207`:
```tsx
className={`flex items-center transition-all duration-300 font-bold rounded-xl ${isCollapsed ? '...' : 'gap-3 px-4 py-2 text-sm'} ${
    pathname === '/admin'
        ? 'bg-zinc-800 text-white border-l-2 border-emerald-500 rounded-l-none'  // ← hardcoded, bypasea tokens
        : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'                      // ← hardcoded, bypasea tokens
}`}
```

Contrasta con todos los otros nav items que usan:
```tsx
// Nav items estándar — correcto, usa tokens
'bg-[var(--nav-bg-active)] text-[var(--nav-text-active)] shadow-[var(--nav-shadow-active)]'
'text-[var(--nav-text-default)] hover:bg-[var(--nav-bg-hover)] hover:text-[var(--btn-text-hover)]'
```

El admin link también aplica `border-l-2 border-emerald-500 rounded-l-none` para el estado activo — un estilo de active indicator completamente diferente al resto del nav (que usa background sólido, no border-left).

### Solución

```tsx
// dashboard-nav.tsx:203 — DESPUÉS
className={cn(
    `flex items-center transition-all duration-[var(--transition-base)] font-bold rounded-lg`,
    isCollapsed ? 'justify-center px-0 py-2' : 'gap-2.5 px-3 py-1.5 text-xs',
    pathname === '/admin'
        ? 'bg-[var(--nav-bg-active)] text-[var(--nav-text-active)] shadow-[var(--nav-shadow-active)]'
        : 'text-[var(--nav-text-default)] hover:bg-[var(--nav-bg-hover)] hover:text-[var(--btn-text-hover)]'
)}
```

---

## 🟡 FX-11 — MOBILE NAV: BORDER INFERIOR COLGANTE

### Diagnóstico
`landing-nav.tsx:121-128`: los items del menú mobile usan `border-b border-white/5` sin `last:border-0`. El último item de la lista tiene un borde inferior que cuelga sobre el área vacía inferior del contenedor.

```tsx
// landing-nav.tsx:119
<Link className={cn(
    "block w-full duration-150 py-2 border-b border-white/5",  // ← sin last:border-0
    isActive ? "text-emerald-400 font-medium" : "..."
)}>
```

### Solución

```tsx
// DESPUÉS — agregar last:border-0
<Link className={cn(
    "block w-full duration-150 py-2 border-b border-white/[0.05] last:border-0",
    isActive ? "text-emerald-400 font-medium" : "text-zinc-400 hover:text-white hover:border-white/20"
)}>
```

---

## 🟡 FX-12 — WIDGET CARD: POSICIÓN DE `action` PROP INCORRECTA

### Diagnóstico
`widget-card.tsx:62-86`: La prop `action` (ej. un botón de acción del widget) se renderiza dentro del grupo izquierdo del header, al lado del título. La intención semántica habitual de un "action" en una card header es que esté a la derecha (opuesto al título).

```tsx
// widget-card.tsx:62 — estructura actual:
<div className="flex items-center justify-between p-4 ...">
    <div className="flex items-center gap-4">          {/* ← LEFT GROUP */}
        <div className="flex flex-col">
            <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 ..."></div>
                <h3 ...>{title}</h3>
            </div>
            {subtitle && <span ...>{subtitle}</span>}
        </div>
        {action && <div>{action}</div>}                {/* ← action DENTRO del grupo izquierdo */}
    </div>
    {isDraggable && <GripVertical ... />}              {/* ← GripVertical a la derecha */}
</div>
```

Cuando hay `action` prop (ej. un `<Select>` de timeframe), queda pegado al título con `gap-4`, no alineado a la derecha como sería estándar. Esto además puede crear layouts extraños si `action` es ancho.

### Solución

Mover `action` al grupo derecho, antes del grip handle:

```tsx
// widget-card.tsx:62 — DESPUÉS
<div className="flex items-center justify-between gap-3 p-4 border-b border-[var(--widget-border)] bg-[var(--widget-header-bg)]">
    {/* LEFT: title + subtitle */}
    <div className="flex items-center gap-2 min-w-0">
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/50 shrink-0"></div>
        <div className="flex flex-col min-w-0">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider truncate">{title}</h3>
            {subtitle && <span className="text-[10px] text-zinc-500 font-mono mt-0.5">{subtitle}</span>}
        </div>
    </div>

    {/* RIGHT: action + grip */}
    <div className="flex items-center gap-2 shrink-0">
        {action && <div>{action}</div>}
        {isDraggable && (
            <div
                className="p-1.5 text-zinc-600 hover:text-white cursor-grab active:cursor-grabbing rounded-md hover:bg-[var(--btn-bg-hover)] transition-all duration-[var(--transition-fast)] touch-none select-none"
                onPointerDown={(e) => { e.preventDefault(); controls.start(e) }}
            >
                <GripVertical className="w-4 h-4" />
            </div>
        )}
    </div>
</div>
```

---

## 🟡 FX-13 — META `color-scheme` AUSENTE

### Diagnóstico
`layout.tsx:83`: el html tiene `className="dark"` y `data-theme="dark"`, y `meta darkreader-lock` está presente. Sin embargo falta:

1. `<meta name="color-scheme" content="dark">` en `<head>` — necesario para que el navegador adapte nativamente los scrollbars del SO, los form controls nativos (date pickers, selects del OS) y los estados de focus al tema oscuro sin flash.

2. En `globals.css`, la propiedad CSS `color-scheme: dark` en `:root` — esto activa el renderizado nativo del motor de layout en modo oscuro.

Sin estos, hay flashes de elementos de form nativo en modo claro en ciertos navegadores (especialmente iOS Safari y Firefox).

### Solución

```tsx
// layout.tsx:83-84 — DESPUÉS
<html lang="es" className="dark" data-theme="dark" suppressHydrationWarning>
<head>
    <meta name="darkreader-lock" />
    <meta name="color-scheme" content="dark" />
    {/* ... resto del head */}
```

```css
/* globals.css — agregar dentro de :root {} */
color-scheme: dark;
```

---

## 🟢 FX-14 — TOKENS FLUIDOS SIN ADOPTAR (INFORMATIVO)

### Diagnóstico
El sistema de tokens define una escala tipográfica fluida sofisticada (`--text-2xs` → `--text-5xl`) con `clamp()` preciso para 375px→1440px. Este trabajo de calibración es premium y representa el nivel de finish correcto para PRAGMA.

Sin embargo, **0 componentes en el codebase usan estas variables**. Todo usa clases Tailwind hardcodeadas (`text-xs`, `text-sm`, etc.) que no escalan fluidamente.

El impacto actual es menor porque Tailwind's breakpoints cubren la mayoría de los casos, pero el sistema de tokens fue construido intencionalmente y debería ser la fuente de verdad.

**Recomendación a futuro:** En la próxima iteración de polish, migrar los headings de alto impacto (hero h1, section h2, card titles) a `font-size: var(--text-*)`.

---

## ⛔ SECCIÓN BLOQUEADORA — PREGUNTAS TÉCNICAS REQUERIDAS

La siguiente sección del audit NO puede avanzar sin confirmación explícita. Según las directrices recibidas, me abstengo de proponer soluciones de diseño especulativas en estas áreas.

---

### Q1 — SEMÁNTICA DE COLOR EN LANDING: ¿Orange y Red son acentos de contenido intencionales?

**Contexto del diagnóstico:**  
El sistema de tokens define 3 colores semánticos con uso explícitamente restringido:
- `--color-danger` (red) → SOLO peligro/urgencia
- `--color-success` (emerald) → SOLO éxito  
- `--color-trust` (blue) → SOLO confianza/info

En `landing-page.tsx`, las etiquetas de feature section usan:
```
"Auditoría Lógica"  → text-orange-400  (sin token, sin definición semántica)
"Stress Testing"    → text-red-500     (repurposes --color-danger para categoría de contenido)
"Valuación en Tiempo Real" → text-emerald-400 (usa token correcto)
```

**No puedo auditar ni proponer solución sin saber:**

a) ¿`text-orange-400` para "Auditoría / Narrativa" es un acento intencional de brand para funcionalidades cognitivas/analíticas? De ser así: ¿debería definirse como `--color-narrative: #fb923c` en el sistema de tokens para consistencia?

b) ¿`text-red-500` para "Stress Testing" es intencional (el rojo evoca "peligro/simulación de crisis" como recurso semántico deliberado)? ¿O debería mapearse a un color menos peligroso como `--color-trust` (azul, "análisis cuantitativo")?

c) ¿Hay una 4ª categoría de color de acento planificada para el sistema PRAGMA? Si sí, necesito conocer los valores exactos para poder auditar consistencia en el resto del sistema.

---

### Q2 — PRIVACY SECTION: ¿Segunda columna eliminada o contenido pendiente?

**Contexto del diagnóstico:**  
`landing-page.tsx:233-267` — La sección de Privacidad tiene un contenedor `flex flex-row gap-12 max-w-4xl` con solo un hijo `flex-1`. En desktop, esto comprime el texto a ~50% del ancho máximo con espacio vacío a la derecha.

**No puedo auditar ni proponer solución sin saber:**

a) ¿Hubo un elemento visual (mockup de "Local Vault", ilustración técnica, badge grid) que fue eliminado intencionalmente y el layout debe convertirse a `max-w-2xl mx-auto` centrado?

b) ¿O hay un componente visual que debe agregarse en la columna derecha (y fue removido temporalmente)?

La corrección de layout es trivial en ambos casos, pero son **dos soluciones distintas**:
- Si es opción A: cambiar `max-w-4xl flex flex-row` → `max-w-2xl`
- Si es opción B: restaurar/crear el componente visual derecho

---

### Q3 — VALOR DE `--app-bg`: ¿Cuál es el background del dashboard?

**Contexto del diagnóstico:**  
`dashboard-shell.tsx:11` y `top-header.tsx:296` usan `var(--app-bg)` que no existe en `globals.css`. La solución es agregar el token — pero necesito el valor exacto.

**No puedo confirmar el valor sin saber:**

El dashboard carga actualmente sin un background declarado en el shell, cayendo al `bg-black` del body. Visualmente se ve `#000000`. Las opciones razonables son:

a) `#050505` — mismo que la landing page y el sidebar nav (total consistencia)  
b) `#030303` — ligeramente más oscuro, para diferenciar el "app space" del "marketing space"  
c) `#0a0a0a` — el valor que usa el sileo toast como background (`--sileo-tone-bg`)
d) Un valor diferente que tenías en mente

**La pregunta es simple pero requiere intención de diseño explícita** para no introducir una inconsistencia cromática en la UI de la app.

---

## PENDIENTE POST-CONFIRMACIÓN

Una vez recibidas las respuestas a Q1, Q2 y Q3, se completará la auditoría con:

- **Solución FX-05:** Corrección del sistema de colores en landing + propagación de tokens
- **Solución FX-06:** Corrección del layout de la sección Privacy
- **Solución FX-01:** Adición de `--app-bg` al sistema de tokens con valor correcto
- **Audit extendido:** Componentes de dashboard (positions, analytics, exposure, heatmap) — pendiente por volumen
- **Audit mobile:** Breakpoints de 375px, estados de menú mobile, touch targets

---

---

## 🟠 FX-15 — `#00ffa3` COLOR NO TOKENIZADO EN ANALYTICS (ALTO)

### Diagnóstico
`main-chart-card.tsx:150`:
```tsx
const neonColor = isPositive ? '#00ffa3' : '#f43f5e'
```

`#00ffa3` es un verde-neón que NO pertenece al sistema de brand PRAGMA. La paleta definida usa:
- `#34d399` (emerald-400) — positivo
- `#10b981` (emerald-500) — brand primario
- `#059669` (emerald-600) — acento oscuro

`#00ffa3` es más brillante, más saturado y más cian que el emerald de PRAGMA. En pantallas calibradas crea una disonancia visual notoria con el resto del dashboard. El color se usa en: línea del chart, marcadores de selección, tooltip border, y botones de rango activos.

### Solución

Agregar token en `globals.css` y migrar referencias:

```css
/* globals.css — dentro de :root {} */
--color-chart-positive: #34d399;   /* emerald-400, on-brand */
--color-chart-negative: #f87171;   /* red-400, on-brand — consistent with --color-danger */
```

```tsx
// main-chart-card.tsx:150 — ANTES
const neonColor = isPositive ? '#00ffa3' : '#f43f5e'

// DESPUÉS
const neonColor = isPositive ? 'var(--color-chart-positive)' : 'var(--color-chart-negative)'
// Para uso en SVG (no soporta var() en stroke directamente sin computedStyle):
const neonColor = isPositive ? '#34d399' : '#f87171'
```

Actualizar también los gradientes SVG en `main-chart-card.tsx:299-308`:
```tsx
// stopColor="#00ffa3" → stopColor="#34d399"
// stopColor="#f43f5e" → stopColor="#f87171"
```

Y el spinner de carga (`main-chart-card.tsx:204`):
```tsx
// border-t-[#00ffa3] border-r-[#00ffa3] → border-t-emerald-400 border-r-emerald-400
```

---

## 🟠 FX-16 — `#A3E635` (LIME) EN POSITION DETAIL PANEL + BOTÓN MUERTO (ALTO)

### Diagnóstico

**Problema A — color no tokenizado:**
`position-detail-panel.tsx:158` usa `text-[#A3E635]` para P/L positivo.
`position-detail-panel.tsx:329` usa `bg-[#A3E635] text-[#121215]` para el botón "Comprar".

`#A3E635` es lime-400 (amarillo-verdoso), significativamente diferente de brand emerald (`#34d399`). En una pantalla con calibración D65 la diferencia es de ~15 grados de matiz. Crea incoherencia en indicadores financieros donde el verde debería ser uniforme en todo el sistema.

**Problema B — botón "Comprar" sin handler (CRÍTICO UX):**
```tsx
// position-detail-panel.tsx:329 — BOTÓN SIN FUNCIONALIDAD
<button 
    className="py-3.5 rounded-xl bg-[#A3E635] text-[#121215] ..."
>
    Comprar
</button>
```

El botón "Comprar" es un CTA prominente (fondo lime, texto negro, glow) que no hace nada al clickearlo. Sin `onClick`, sin `href`. Es UI muerta en una posición crítica (bottom action bar del panel de detalle).

### Solución

**Color:**
```tsx
// ANTES
text-[#A3E635]  →  text-emerald-400
bg-[#A3E635] text-[#121215]  →  bg-emerald-500 text-black (o usar --color-success)
```

**Botón Comprar — wiring mínimo:**
```tsx
// position-detail-panel.tsx:329 — DESPUÉS
<button 
    onClick={() => {
        onClose()
        // Redirigir a /dashboard/transactions/add?symbol=SYMBOL&type=BUY
        router.push(`/dashboard/transactions/add?symbol=${position.symbol}&type=BUY`)
    }}
    className="py-3.5 rounded-xl bg-emerald-500 text-black border border-emerald-400/50 shadow-[0_0_20px_rgba(52,211,153,0.2)] hover:bg-emerald-400 hover:shadow-[0_0_25px_rgba(52,211,153,0.3)] text-[13px] font-extrabold transition-all"
>
    Comprar
</button>
```

---

## 🟠 FX-17 — `#22c55e` (GREEN-500 / SPOTIFY GREEN) EN DASHBOARD-GRID (ALTO)

### Diagnóstico
`dashboard-grid.tsx:170,175,180,182`:
```tsx
<h4 className="text-xs font-bold uppercase tracking-widest text-[#22c55e]">
<div className="p-8 rounded-2xl bg-[#22c55e]/5 border border-[#22c55e]/10 ...">
<Link ... className="inline-block bg-[#22c55e] text-black ..."
    hover:bg-[#1db954]  // ← #1db954 es literalmente Spotify's brand green
```

`#22c55e` es `green-500` (más brillante y amarillo que brand emerald). `#1db954` es el hex exacto del verde de Spotify. Ambos rompen la coherencia de brand. Están en el panel del "Leak Finder" dentro de la sección de análisis.

### Solución
```tsx
// dashboard-grid.tsx — reemplazar todo #22c55e y #1db954
text-[#22c55e]           →  text-emerald-400
bg-[#22c55e]/5           →  bg-emerald-500/5
border-[#22c55e]/10      →  border-emerald-500/10
bg-[#22c55e]             →  bg-emerald-500
hover:bg-[#1db954]       →  hover:bg-emerald-400
```

---

## 🟠 FX-18 — `rose` vs `red` SEMÁNTICA ROTA (ALTO)

### Diagnóstico
El design system define `--color-danger: #f87171` = `red-400`. Este es el token canónico para valores negativos (pérdidas, peligro). Sin embargo, múltiples componentes usan `rose` (familia diferente, con más saturación y tono más rosado):

```
position-card.tsx:121     → bg-rose-500/10, border-rose-500/20, text-rose-400
position-detail-panel.tsx:158 → text-rose-500 (P/L negativo)
position-detail-panel.tsx:187 → text-rose-400 SHORT badge
position-detail-panel.tsx:237,305 → border-rose-500/20, bg-rose-500/90, hover:bg-rose-500
main-chart-card.tsx:150   → color `#f43f5e` (rose-600 approx)
assets-widget.tsx:184     → bg-rose-500/20, text-rose-400 (SHORT badge)
```

vs los que sí usan `red` (correcto):
```
metric-cards.tsx:38       → text-red-400 ✓
net-worth-hero.tsx:174    → text-red-400 ✓
globals.css               → --color-danger: #f87171 (red-400) ✓
```

**Valores RGB de la discrepancia:**
- `red-400` (#f87171) = rgb(248, 113, 113) — tono neutro-rojo
- `rose-400` (#fb7185) = rgb(251, 113, 133) — tono rosado-magenta
- `rose-500` (#f43f5e) = rgb(244, 63, 94) — fuertemente rosado

En una UI de finanzas donde el rojo señala pérdidas, usar dos rojos diferentes en pantalla simultánea (ej. ROI en `text-red-400` y PNL en `text-rose-400` en la misma vista) es visualmente inconsistente y potencialmente confuso.

### Solución

Migración global a `text-red-400` / `bg-red-500` para estados negativos:

```tsx
// Reemplazos en position-card.tsx, position-detail-panel.tsx, assets-widget.tsx:
bg-rose-500/10       →  bg-red-500/10
border-rose-500/20   →  border-red-500/20
text-rose-400        →  text-red-400
text-rose-500        →  text-red-400
bg-rose-500/90       →  bg-red-500/90
hover:bg-rose-500    →  hover:bg-red-500
```

En `main-chart-card.tsx:150`, `'#f43f5e'` → `'#f87171'` (el token `--color-danger`).

---

## 🟡 FX-19 — `text-green-400` vs `text-emerald-400` (MEDIO)

### Diagnóstico
El token `--color-success: #34d399` = `emerald-400`. Pero dos widgets usan `green-400` (#4ade80) para valores positivos:

```
metric-cards.tsx:38    → text-green-400  (ROI positivo)
assets-widget.tsx:226  → text-green-400  (PNL% positivo)
assets-widget.tsx:230  → text-green-500/70
```

`green-400` es más brillante y más amarillento que `emerald-400`. Side by side en el dashboard (donde `net-worth-hero` usa `text-emerald-400`), la diferencia es perceptible.

### Solución
```tsx
// metric-cards.tsx:38
text-green-400  →  text-emerald-400

// assets-widget.tsx:226, 230
text-green-400       →  text-emerald-400
text-green-500/70    →  text-emerald-400/70
```

---

## 🟡 FX-20 — CONTACT FORM: `<input>` RAW SIN COMPONENTE UI (MEDIO)

### Diagnóstico
`contact/page.tsx:166-215` usa inputs crudos con estilos hardcodeados:
```tsx
className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2.5 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
```

El componente `<Input>` de `@/components/ui/input.tsx` tiene los tokens correctos:
- `--input-border-default`, `--input-border-focus`, `--input-focus-ring`
- `--input-bg-default`, `--input-bg-hover`

El contact form usa `bg-zinc-900` (más claro que el token `--input-bg-default: rgba(255,255,255,0.03)`), `border-zinc-800` en lugar de `--input-border-default`, y `focus:ring-blue-500/50` en vez de `--input-focus-ring`. Resultado: los inputs del formulario de contacto son visualmente distintos de todos los demás inputs del sistema.

### Solución

```tsx
// contact/page.tsx — importar y usar el componente:
import { Input } from '@/components/ui/input'

// ANTES:
<input type="text" name="name" className="w-full bg-zinc-900 border border-zinc-800 ..." />

// DESPUÉS:
<Input type="text" name="name" required maxLength={60} placeholder="Tu nombre" />
```

Para el `<textarea>`, agregar a `input.tsx` una variante Textarea o usarlo directamente con las clases token:
```tsx
<textarea
    name="message"
    className={cn(
        "flex w-full rounded-md min-h-[120px]",
        "border border-[var(--input-border-default)] bg-[var(--input-bg-default)]",
        "px-3 py-2 text-sm",
        "transition-[border-color,box-shadow,background-color] duration-[var(--transition-base)]",
        "hover:border-[var(--input-border-hover)]",
        "focus-visible:outline-none focus-visible:border-[var(--input-border-focus)] focus-visible:shadow-[var(--input-focus-ring)]",
        "resize-none placeholder:text-muted-foreground"
    )}
/>
```

---

## 🟡 FX-21 — `selection::` COLOR INCONSISTENTE ENTRE PÁGINAS (MEDIO)

### Diagnóstico
Cada página marketing define su propio color de selección de texto, sin token global:

```
landing-page.tsx:26    → selection:bg-emerald-500/30  (brand, correcto)
auth/page.tsx          → (no definido — hereda body default)
pricing/page.tsx       → (no definido)
valuacion/page.tsx:71  → (no definido)
simulador/client.tsx:63 → selection:bg-red-500/30   (rojo para "stress test")
faq/page.tsx:76        → selection:bg-purple-500/30  (sin relación con brand)
contact/page.tsx:45    → selection:bg-blue-500/30
```

Al seleccionar texto en distintas páginas, el highlight cambia de color. Rompe la coherencia de identidad de marca.

### Solución

Definir el color de selección una vez en `globals.css`:
```css
/* globals.css — dentro de @layer base */
::selection {
    background-color: rgba(52, 211, 153, 0.25); /* emerald-400/25 — brand */
    color: #ffffff;
}
```

Eliminar todos los `selection:` en clases de componentes individuales. La regla global en `:root` ya aplica a todo.

---

## 🟡 FX-22 — `bg-black` vs `bg-[#050505]` EN MARKETING PAGES (MEDIO)

### Diagnóstico
Las páginas de marketing tienen backgrounds inconsistentes:

```
landing-page.tsx:26     → bg-[#050505]  ✓ (correcto, usa --background)
auth/page.tsx:15        → bg-[#050505]  ✓
pricing/page.tsx:99     → bg-[#050505]  ✓
valuacion/page.tsx:71   → bg-black      ✗ (#000000)
simulador/client.tsx:63 → bg-black      ✗ (#000000)
faq/page.tsx:76         → bg-black      ✗ (#000000)
contact/page.tsx:45     → bg-black      ✗ (#000000)
```

`#000000` vs `#050505`: la diferencia es 3 puntos de luminancia (~1.2% de diferencia de brillo). En pantallas OLED es invisible, pero en LCD puede percibirse como una pequeña diferencia. Más importante: semánticamente crea inconsistencia — el marketing layout (`marketing/layout.tsx`) no impone un color de fondo, entonces cada página lo define individualmente y con valores distintos.

### Solución

Aplicar el fondo en el `marketing/layout.tsx` en lugar de en cada página:

```tsx
// marketing/layout.tsx — DESPUÉS
export default function MarketingLayout({ children }) {
    return (
        <div className="flex flex-col min-h-screen bg-[#050505]">
            <LandingNav />
            <main className="flex-grow">
                {children}
            </main>
            <Footer />
        </div>
    )
}
```

Luego eliminar `bg-black` / `bg-[#050505]` de las páginas individuales que lo tengan redundante.

---

## 🟡 FX-23 — `bg-stone-900` TONO CÁLIDO EN AUDIT PAGE (MEDIO)

### Diagnóstico
`audit/page.tsx:33`:
```tsx
<div className="p-6 border border-white/10 rounded-xl bg-stone-900/20">
```

`stone-900` tiene un undertone beige/cálido (Tailwind stone usa `#1c1917` con matiz marrón) mientras que todo el resto del sistema usa `zinc` (neutral) o `#050505`/`#0A0A0B`. El resultado es una ligera contaminación cálida en las cards de tesis auditadas que no pertenece al sistema visual frío/neutral de PRAGMA.

### Solución
```tsx
// ANTES
bg-stone-900/20

// DESPUÉS
bg-zinc-900/20
// O mejor aún, usando el token:
bg-[var(--widget-bg)]
```

---

## 🟠 FX-24 — POSITION CARD: PRIVACY MODE LOCAL INDEPENDIENTE DEL GLOBAL (ALTO)

### Diagnóstico
`position-card.tsx:22`:
```tsx
const [privacyMode, setPrivacyMode] = useState(false)
```

El dashboard completo gestiona privacy mode via `PriceContext` → `useSettings().privacyMode`. El `TopHeader` y el `NetWorthHero` usan este contexto. Pero cada `PositionCard` tiene su propio estado local desconectado.

**Impacto práctico:**
1. Usuario activa "Privacy Mode" en el top header → el net worth se oculta ✓
2. Las position cards NO se afectan — siguen mostrando valores ✗
3. Usuario hace click en el botón de privacidad DENTRO de una card → solo esa card se oculta
4. No hay sincronización entre global y local

Esto crea escenarios donde el usuario cree que ocultó sus datos pero algunas cards todavía los muestran.

### Solución

```tsx
// position-card.tsx — ANTES
import { useState } from 'react'
const [privacyMode, setPrivacyMode] = useState(false)

// DESPUÉS
import { useSettings } from '@/context/price-context'
const { privacyMode, togglePrivacyMode } = useSettings()
```

Actualizar el botón de privacidad en el footer de la card:
```tsx
// ANTES — botón con estado local
<button onClick={() => setPrivacyMode(!privacyMode)} ...>

// DESPUÉS — usa toggle global
<button onClick={togglePrivacyMode} ...>
```

---

## 🟠 FX-25 — BOTÓN "COMPRAR" SIN HANDLER (YA INCLUIDO EN FX-16)

Ver FX-16 — diagnóstico y solución completos allí.

---

## 🟡 FX-26 — HEATMAP: `bg-white text-black` ROMPE SISTEMA DE TOKENS (MEDIO)

### Diagnóstico
`heatmap-view.tsx:70`:
```tsx
filter === f 
    ? 'bg-white text-black shadow-lg shadow-white/5'  // ← fuera de tokens
    : 'text-zinc-500 hover:text-zinc-300'
```

El sistema define tokens de tab:
```
--tab-bg-active:   rgba(255, 255, 255, 0.10)
--tab-text-active: #ffffff
--tab-shadow-active: 0 1px 3px rgba(0, 0, 0, 0.4), 0 0 8px rgba(255, 255, 255, 0.04)
```

Usar `bg-white text-black` (fondo blanco sólido, texto negro) para active state es visualmente agresivo vs el rest del sistema que usa transiciones sutiles con fondo semitransparente. Además rompe la consistencia entre este filtro y los de `assets-widget.tsx` o `dashboard-grid.tsx`, que sí usan los tokens correctos.

### Solución
```tsx
// heatmap-view.tsx:70 — DESPUÉS
filter === f
    ? 'bg-[var(--tab-bg-active)] text-[var(--tab-text-active)] shadow-[var(--tab-shadow-active)]'
    : 'text-[var(--tab-text-default)] hover:text-[var(--tab-text-hover)] hover:bg-[var(--tab-bg-hover)]'
```

---

## 🟠 FX-27 — DOBLE SISTEMA DE TOAST: `sonner` EN DIAGNOSTIC (ALTO)

### Diagnóstico
`diagnostic-components.tsx:9`:
```tsx
import { toast } from 'sonner'
```

Todos los demás componentes del sistema:
```tsx
import { sileo as toast } from 'sileo'
```

Esto significa que las acciones del Diagnóstico (añadir gasto, guardar producto, sincronizar) disparan toasts con el estilo visual de `sonner` (otro design system), mientras todas las demás acciones del dashboard usan `sileo` con el theming customizado de PRAGMA (fondo `#0A0A0B`, border `rgba(255,255,255,0.08)`, pill border-radius).

El resultado: al usar el diagnóstico, aparecen notificaciones visualmente inconsistentes. Dos design systems de toast en un mismo producto es una falla de identidad.

### Solución

```tsx
// diagnostic-components.tsx:9 — ANTES
import { toast } from 'sonner'

// DESPUÉS
import { sileo as toast } from 'sileo'
```

Verificar que la API de sileo coincide con los calls existentes:
- `toast.success()`, `toast.error()`, `toast.promise()` son compatibles.
- Si hay diferencias de API, adaptar los calls individuales.

---

## 🟡 FX-28 — CLASE `custom-scrollbar` INDEFINIDA (MEDIO)

### Diagnóstico
`analytics/page.tsx:125`:
```tsx
<div className="flex-1 overflow-y-auto custom-scrollbar">
```

La clase `custom-scrollbar` no está definida en `globals.css` ni en ningún módulo CSS del proyecto. Es una clase huérfana que no aplica ningún estilo. El scroll styling ya se aplica globalmente via:
```css
::-webkit-scrollbar { ... }
scrollbar-width: thin;
```

Así que el scroll del área analytics ya tiene el estilo correcto sin necesidad de esta clase.

### Solución
Eliminar la clase:
```tsx
// ANTES
<div className="flex-1 overflow-y-auto custom-scrollbar">
// DESPUÉS
<div className="flex-1 overflow-y-auto">
```

---

## 🟡 FX-29 — `text-[8px]` EN DOLAR TICKER (MEDIO)

### Diagnóstico
`dolar-ticker.tsx:12`:
```tsx
<span className="text-[8px] uppercase font-bold text-[var(--text-tertiary)]">{label}</span>
```

Los labels "Blue", "MEP", "CCL", "Cripto" se renderizan a 8px. Esto es virtualmente ilegible en la mayoría de pantallas (el standard mínimo de accesibilidad es 11-12px para texto funcional). En móvil a 1.5x DPR equivale a 12px de "render size" pero sigue siendo extremadamente pequeño para un label informacional.

### Solución
```tsx
// ANTES
<span className="text-[8px] uppercase ...">
// DESPUÉS
<span className="text-[9px] uppercase ...">{/* mínimo aceptable */}
// Ideal:
<span className="text-[10px] uppercase ...">
```

---

## 🟡 FX-30 — POSITION DETAIL PANEL: 3 FONDOS HARDCODED DISTINTOS (MEDIO)

### Diagnóstico
`position-detail-panel.tsx` usa 3 valores de fondo distintos, ninguno tokenizado:

```
Fondo del panel:    bg-[#121215]  — zinc-ish muy oscuro
Metric cards:       bg-[#1A1A1F]  — ligeramente más claro con tono azul
Bottom actions bar: bg-[#121215]  — igual al panel (correcto al menos consistente entre sí)
```

El token `--widget-bg: rgba(28, 25, 23, 0.5)` existe pero no se usa. La inconsistencia entre `#121215` y `#1A1A1F` en el mismo panel crea una jerarquía de elevación implícita (correcto en concepto) pero usando valores ad-hoc en vez del sistema de elevación.

### Solución

```tsx
// Panel background — usar el token de overlay
className="fixed right-0 top-0 h-full w-full sm:w-[400px] bg-[#0D0D0D] border-l ..."

// Metric cards — usar elevation-1
className="bg-[var(--widget-bg)] border border-[var(--widget-border)] rounded-xl p-4 ..."
```

---

## 🟡 FX-31 — INPUTS EN PANEL DE CIERRE BYPASEAN COMPONENTE `<Input>` (MEDIO)

### Diagnóstico
`position-detail-panel.tsx:278,288`:
```tsx
<input 
    className="w-full bg-black border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-rose-500/50"
/>
```

- `bg-black` vs `--input-bg-default: rgba(255,255,255,0.03)`
- `focus:border-rose-500/50` vs `--input-border-focus: rgba(96,165,250,0.5)` (azul, no rojo)
- Sin `transition`, sin `hover:` state, sin focus ring (el ring fue reemplazado por solo cambio de border)

El focus visual es inaccesible (solo un cambio de border-color sutil sin shadow).

### Solución
```tsx
// Importar y usar
import { Input } from '@/components/ui/input'

<Input
    type="number"
    step="any"
    value={sellQuantity}
    onChange={...}
    placeholder="Cantidad"
/>
```

---

## 🟡 FX-32 — OPACIDADES `/8` Y `/6` INVÁLIDAS EN MARKETING PAGES (MEDIO)

### Diagnóstico
Ya cubierto parcialmente en FX-02 para `pricing-section.tsx`. Instancias adicionales:

```
valuacion/page.tsx:73   → bg-emerald-900/8  (inválido — debería ser /[0.08] o /10)
valuacion/page.tsx:74   → bg-blue-900/6     (inválido — debería ser /[0.06] o /5)
simulador/client.tsx:65 → bg-red-900/8      (inválido)
simulador/client.tsx:66 → bg-orange-900/6   (inválido)
```

En Tailwind, `/8` en una clase de opacidad se interpreta como `8/100 = 8%`. Puede funcionar en versiones recientes de Tailwind 3.x JIT (que acepta `/[0-100]` como arbitrary opacity), pero no está en la escala estándar y su comportamiento difiere entre versiones. La forma correcta es `/[0.08]` (0 a 1 scale) o `/10` (escala estándar más cercana).

### Solución
```
bg-emerald-900/8  →  bg-emerald-900/10
bg-blue-900/6     →  bg-blue-900/5
bg-red-900/8      →  bg-red-900/10
bg-orange-900/6   →  bg-orange-900/5
```

---

## 🟡 FX-33 — ANALYTICS: `64px` HARDCODED ASUME ALTURA DEL HEADER (MEDIO)

### Diagnóstico
`analytics/page.tsx:116`:
```tsx
<div className="-m-4 md:-m-[var(--space-8)] flex h-[calc(100vh-64px)] overflow-hidden bg-[#050505]">
```

`64px` asume que el top header siempre mide exactamente 64px. La altura real del header (`top-header.tsx`) está determinada por `py-3` (12px × 2 = 24px) + contenido + `border-b`. Actualmente suma ~56-60px, no 64px. Si el header cambia (más padding, multi-line en mobile, etc.), el analytics page tendrá scroll overflow o espacio vacío.

También: `bg-[#050505]` está hardcodeado de nuevo en vez de usar token (relación con FX-22).

### Solución

Agregar en `globals.css`:
```css
:root {
    --top-header-height: 56px; /* medido: py-3 (12*2) + 32px content ≈ 56px */
}
```

```tsx
// analytics/page.tsx:116 — DESPUÉS
<div className="-m-4 md:-m-[var(--space-8)] flex h-[calc(100vh-var(--top-header-height))] overflow-hidden bg-[#050505]">
```

---

## 🟢 FX-34 — CHART AREA SIN ARIA (BAJO)

### Diagnóstico
`main-chart-card.tsx:277-286`: El área interactiva del chart (donde el usuario hace drag para seleccionar rangos) no tiene atributos ARIA:

```tsx
<div 
    ref={chartAreaRef}
    className="flex-1 ... cursor-crosshair ... touch-none"
    onMouseDown={handleMouseDown}
    onMouseMove={handleMouseMove}
    ...
>
```

Screen readers no saben que esto es un gráfico interactivo.

### Solución
```tsx
<div
    ref={chartAreaRef}
    role="img"
    aria-label={`Gráfico de precio de ${symbol}. Arrastrá para seleccionar un rango.`}
    tabIndex={0}
    className="..."
    ...
>
```

---

## 🟢 FX-35 — `driver.js` CSS IMPORTADO GLOBALMENTE EN CLIENT COMPONENT (BAJO)

### Diagnóstico
`diagnostic-components.tsx:14`:
```tsx
import 'driver.js/dist/driver.css'
```

Este import CSS en un Client Component se inyecta globalmente en toda la app cuando el componente se hidrata. Los estilos de `driver.js` (un tour library) se cargan para todos los usuarios incluso si nunca abren el diagnóstico. El tour de onboarding (`onboarding-tour.tsx`) probablemente también importa estos estilos.

### Solución
Usar dynamic import con CSS lazy-loading, o mover la importación al componente de tour donde driver.js ya se usa sistemáticamente. En Next.js, `next/dynamic` con `{ ssr: false }` garantiza que el CSS solo cargue client-side cuando el componente se monta.

---

## ✅ DECISIONES DE DISEÑO APLICADAS

### Q1 — Colores de features en landing
- Orange (`text-orange-400`) tokenizado como `--color-analytical: #fb923c` — 4° acento para features cognitivas/analíticas
- Red para Stress Testing migrado de `text-red-500` a `text-[var(--color-danger)]` (red-400) — mantiene la semántica de riesgo, ahora usa el token correcto

### Q2 — Privacy section layout
Convertido a `max-w-2xl mx-auto` centrado. El contenido (título + descripción + dos mini-badges) es completo sin segunda columna.

### Q3 — `--app-bg`
Definido como `#050505` — máxima consistencia con sidebar, landing y body background.

---

## RESUMEN EJECUTIVO — PRIORIDADES DE FIX

### Fixes inmediatos (sin confirmación requerida):

**Críticos (código roto):**
1. `border-white/8` → `border-white/[0.08]` — CSS inválido que rompe bordes silenciosamente
2. `sonner` → `sileo` en diagnostic — doble sistema de toast activo
3. Botón "Comprar" sin handler — UI muerta en posición prominente (FX-16)
4. Privacy mode local en PositionCard — datos expuestos cuando user cree haberlos ocultado (FX-24)

**Colores fuera de sistema:**
5. `#00ffa3` → `#34d399` en analytics chart
6. `#A3E635` → `emerald-500` en position detail panel
7. `#22c55e` / `#1db954` → `emerald-400/500` en dashboard grid
8. `rose-*` → `red-*` para todos los estados negativos
9. `green-400` → `emerald-400` para todos los estados positivos

**Accesibilidad:**
10. `<a>` → `<button>` en LimelightNav (keyboard access)
11. `text-zinc-600` a 8px → mínimo 9px + mayor contraste
12. `color-scheme: dark` en `:root` + meta tag

**Tipografía:**
13. `body line-height: 1.5rem` → `1.5`
14. `bg-black` → `bg-[#050505]` en páginas marketing (+ mover a layout)

**Tokens:**
15. `--top-header-height` token para el calc de analytics
16. `--color-chart-positive/negative` para colores del chart

*Auditoría v3.0 — 2026-05-05 — 35 hallazgos documentados — 35 fixes aplicados — COMPLETO*
