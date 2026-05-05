# tryfix-UX.md — Auditoría Heurística, Cognitiva y Estructural: PRAGMA.investments
**Analista:** Investigador Principal de Experiencia de Usuario / Arquitecto de Información Senior  
**Fecha:** 05 de Mayo de 2026  
**Metodología:** Lectura directa del código fuente (TSX, CSS Tailwind), trazado de flujos de navegación, análisis de árboles de componentes, inspección de jerarquías tipográficas, evaluación contra heurísticas de Nielsen, WCAG 2.2 AA, y principios de diseño financiero de alta fidelidad (Bloomberg Terminal, Robinhood, Revolut Pro, Carta).  
**Scope:** Toda la plataforma — rutas de marketing (`/`), autenticación (`/auth/*`), dashboard operativo (`/dashboard/*`), panel administrativo (`/admin/*`), vista demo (`/dashmock/*`).

---

## 0. Declaración de Límite Analítico

Este documento refleja exclusivamente hallazgos y soluciones basados en el código fuente verificado. Cada diagnóstico referencia el archivo exacto y la línea donde reside el problema. No se han inferido intenciones de diseño no respaldadas por el código. Si durante la lectura algún elemento del diagnóstico presenta ambigüedad de negocio o de flujo de usuario que impida formular una solución de máxima fidelidad, se indica explícitamente con una bandera `❓ REQUIERE CONFIRMACIÓN`.

---

## 1. Resumen Ejecutivo

PRAGMA.investments es una plataforma de gobernanza de capital con fundación estética sólida: dark mode coherente, glassmorphism sofisticado, sistema de tokens de diseño (variables CSS) en adopción. Sin embargo, la auditoría microscópica del código fuente revela **tres vectores sistémicos de fricción** que degradan la experiencia de usuario desde el nivel "premium" potencial al nivel "funcional":

1. **Violaciones tipográficas sub-12px en masa** — presentes en al menos 7 componentes críticos, imposibilitando la lectura de datos financieros clave sin acercar el dispositivo.
2. **Incoherencias estructurales de responsividad** — la app alterna entre adaptación inteligente y compresión bruta dependiendo del componente, sin un sistema unificado.
3. **Ausencia de estados de sistema defensivos** — vacíos de datos (empty states), estados de carga (loading skeletons), y estados de error en formularios interactivos no siguen un patrón consistente, exponiendo a usuarios a pantallas incompletas sin orientación.

El diseño actual comunica autoridad. Los bugs de micro-UX erosionan la confianza en una app que gestiona patrimonio real.

---

## 2. Escala de Severidad

| Nivel | Símbolo | Definición | Umbral de Acción |
|-------|---------|------------|-----------------|
| Crítico | 🔴 | Bloquea operación, impide lectura de datos financieros, o viola WCAG AA en texto de datos | Sprint actual |
| Alto | 🟠 | Fricción cognitiva severa, inconsistencia que rompe modelo mental, violación de accesibilidad en elementos decorativos | Próximo sprint |
| Medio | 🟡 | Inconsistencia visual, feedback ausente en interacciones secundarias, oportunidad de claridad | Backlog priorizado |
| Bajo | 🟢 | Pulido estético, microinteracción no implementada, variante de microcopy mejorable | Backlog abierto |

---

## 3. Auditoría por Componente y Ruta

---

### 3.1 `src/components/ui/empty-state.tsx`
**Ruta de uso:** `heatmap-view.tsx:79`, `currency-exposure.tsx:22`, y cualquier componente que importe `EmptyState`

#### Diagnóstico

**Fortalezas verificadas:**
- Icono dinámico vía prop `LucideIcon` — correcto, evita acoplamiento.
- CTA doble (href / onClick) — correcto.
- Rounded-3xl + dark overlay + text-center — visualmente coherente con el resto del sistema.

**Hallazgo 3.1-A** 🟡 **Media — Ausencia de variante `secondaryAction`**  
El componente acepta un único `action`. Hay casos de uso (ej. heatmap vacío) donde la acción correcta es "Agregar Transacción" (primaria) y "Ver Tutorial" (secundaria). Forzar un solo CTA reduce la capacidad de guiar al usuario a través de múltiples rutas de recuperación.

**Hallazgo 3.1-B** 🟡 **Media — El ícono nunca recibe color contextual**  
El ícono siempre renderiza en `text-zinc-500`. Para el estado de error financiero (ej. "Sin Exposición por Divisa"), un ícono en `text-amber-500` o `text-rose-500` comunicaría urgencia vs. neutralidad de forma pre-atentiva.

**Hallazgo 3.1-C** 🟢 **Baja — Sin animación de entrada**  
El componente aparece sin transición. Una entrada suave (`animate-in fade-in duration-300`) cohesionaría con el lenguaje de movimiento del resto del dashboard.

#### Solución Arquitectónica

```tsx
// empty-state.tsx — Versión extendida
interface EmptyStateProps {
    icon: LucideIcon
    iconVariant?: 'neutral' | 'warning' | 'error' | 'info' // nuevo
    title: string
    description: string
    action?: { label: string; href?: string; onClick?: () => void }
    secondaryAction?: { label: string; href?: string; onClick?: () => void } // nuevo
}

// Mapeo de variantes:
const iconColorMap = {
    neutral: 'text-zinc-500',
    warning: 'text-amber-400',
    error: 'text-rose-400',
    info: 'text-blue-400',
}

// CTA secundario: ghost button con border-white/20, misma jerarquía que el botón
// outline de auth-code-error/page.tsx:21 para consistencia.
```

---

### 3.2 `src/components/dashboard/analytics/unified-stats-grid.tsx`
**Ruta de uso:** `/dashboard/analytics`

#### Diagnóstico

**Hallazgo 3.2-A** 🔴 **Crítico — Texto sub-12px en datos financieros primarios**  
- Línea 77: `text-[10px]` → etiqueta "Tenencia Total / Equity Short"  
- Línea 81: `text-[8px]` → badge "SHORT / SHORT 2×"  
- Línea 86: `text-[8px]` → badge de leverage "2×"  
- Línea 105: `text-[10px]` → etiqueta "Costo Promedio / Precio Entrada"  
- Línea 131: `text-[10px]` → etiqueta "Resultado Flotante"  
- Línea 152: `text-[10px]` → etiqueta "Posición 52W"  
- Líneas 169-170: `text-[10px]` → valores extremos del 52W Range (`low52`, `high52`)  

**Impacto:** Un usuario mirando su P/L flotante no puede leer el label que contextualiza qué número está viendo. En mercados de alta volatilidad, esta ambigüedad cognitiva tiene consecuencias reales.  
**Umbral WCAG 2.2 AA (texto normal):** mínimo 12px. Todos los valores listados están por debajo.

**Hallazgo 3.2-B** 🟠 **Alto — Los valores 52W extremos tienen contraste insuficiente**  
Línea 169: `text-zinc-400` sobre fondo `bg-[#0E0E10]`.  
Cálculo de contraste: `#a1a1aa` (#zinc-400) sobre `#0E0E10` → ratio ≈ 4.1:1. WCAG AA para texto pequeño requiere **4.5:1**. Falla por 0.4 puntos. En texto de `text-[10px]` (texto grande requiere 3:1, texto pequeño 4.5:1), el texto está en la zona de incumplimiento.

**Hallazgo 3.2-C** 🟠 **Alto — Badge SHORT a 8px es ilegible y tiene touch target de ~20x16px**  
Líneas 81-88: Los badges SHORT y leverage usan `text-[8px]`. Son informativos críticos (el usuario necesita saber si está en una posición apalancada). Un badge de 8px sobre fondo oscuro es funcionalmente invisible a distancia normal del dispositivo.

**Hallazgo 3.2-D** 🟡 **Medio — Sin skeleton loading**  
El componente renderiza con `—` cuando no hay datos (líneas 93, 111, 155), pero no hay un estado de "cargando precio". Si `livePrice` llega con delay, el usuario ve "—" y no sabe si el sistema está cargando o si no existe el dato. La diferencia entre "dato ausente" y "dato cargando" es crítica en un contexto financiero.

**Hallazgo 3.2-E** 🟡 **Medio — El indicador "vs Market" es ambiguo para posiciones cortas**  
Línea 113-118: Para posiciones largas: "↑ vs Market" o "↓ vs Market". Para cortas: "↓ Bajo entrada" o "↑ Sobre entrada". El usuario que tiene ambos tipos de posiciones en el mismo portafolio debe cambiar su modelo mental al navegar entre ellas. La semántica de dirección (↑/↓) es opuesta según el tipo — esto es un vector de confusión alto en usuarios que manejan shorts por primera vez.

#### Soluciones Arquitectónicas

**Fix 3.2-A (tipografía):** Elevar todos los labels de `text-[10px]` a `text-[11px]` mínimo, y los badges de `text-[8px]` a `text-[10px]` con `font-bold`:

```tsx
// Antes (línea 77):
<span className="text-[10px] text-zinc-500 uppercase tracking-[0.15em] font-bold">

// Después:
<span className="text-[11px] text-zinc-500 uppercase tracking-[0.12em] font-bold">

// Antes (línea 81):
<span className="text-[8px] font-black uppercase tracking-wider text-rose-400 ...">

// Después:
<span className="text-[10px] font-black uppercase tracking-wide text-rose-400 ...">
```

**Fix 3.2-B (contraste 52W):** Subir valores extremos de `text-zinc-400` a `text-zinc-300`:
```tsx
// Línea 169:
<div className="flex justify-between text-[11px] font-mono text-zinc-300 mt-1.5 font-bold">
```

**Fix 3.2-D (skeleton):** Envolver el componente en un check de `isLoading`:
```tsx
// Añadir prop: isLoading?: boolean
// Si isLoading, renderizar 4 divs con clase animate-pulse bg-zinc-800/50 rounded-2xl min-h-[100px]
```

**Fix 3.2-E (claridad shorts):** Añadir una pequeña nota contextual debajo del indicador:
```tsx
// Para shorts: mostrar "Beneficio si precio ↓" en text-[10px] text-zinc-600 
// Solo la primera vez que el usuario ve una posición corta (localStorage flag)
```

---

### 3.3 `src/components/dashboard/coherence-radar.tsx`
**Ruta de uso:** `/dashboard/exposure`, `/dashboard` (widget)

#### Diagnóstico

**Hallazgo 3.3-A** 🔴 **Crítico — Overflow del contenedor: height conflict**  
Línea 54: `<div className="h-[260px] relative">`  
Línea 55: `<div className="w-full h-full min-h-[300px]">`  

El div exterior tiene `h-[260px]` pero el interior tiene `min-h-[300px]`. Esto genera un overflow silencioso: el gráfico tiene 300px de alto real pero su contenedor solo acepta 260px. En navegadores con `overflow: hidden` por defecto en `relative`, el gráfico se **corta 40px desde abajo**, ocultando las etiquetas inferiores del radar (las dimensiones en la parte baja del gráfico: posiblemente "Liquidez" o "Diversificación"). El usuario ve un radar incompleto sin ninguna indicación de que hay información truncada.

**Hallazgo 3.3-B** 🟠 **Alto — Tooltip del radar a 10px**  
Líneas 80-87: `fontSize: '10px'` en el `contentStyle` del Tooltip. Los tooltips son el único mecanismo de revelación de valores exactos en el radar (los ejes numéricos están ocultos — `tick={false}`). Si el tooltip es ilegible, el usuario no puede obtener el score numérico de ninguna dimensión individual.

**Hallazgo 3.3-C** 🟠 **Alto — Información crítica oculta en mobile (`hidden md:inline`)**  
Línea 104: `<span className="... hidden md:inline shrink-0">Débil: [dimensión]</span>`  
La dimensión más débil del portafolio (el punto más accionable del widget) está oculta en mobile. Esta es información financiera de alta prioridad — el usuario necesita saber qué está fallando en su portafolio independientemente del dispositivo.

**Hallazgo 3.3-D** 🟡 **Medio — Sin empty state cuando `data` es array vacío**  
El componente recibe `data: { subject, A, fullMark }[]`. Si `data` es `[]`, el `useMemo` de score retorna `0` (línea 23: `if (!data || data.length === 0) return 0`) y el radar se renderiza con un gráfico vacío (sin área coloreada). El score muestra "0/100 — Desbalanceado" para un usuario que simplemente no tiene datos aún, enviando una señal de alarma falsa.

**Hallazgo 3.3-E** 🟡 **Medio — El color del radar solo cambia por `lowRiskScore`, no por score global**  
Línea 72: `stroke={lowRiskScore ? "#f43f5e" : "#3b82f6"}` — el radar es siempre azul a menos que haya riesgo cripto excesivo. Un portafolio con score 28/100 (estado "Desbalanceado") muestra un radar azul tranquilizador. El color debería mapear el score global: rojo (<50), ámbar (50-74), verde (≥75).

**Hallazgo 3.3-F** 🟢 **Baja — Etiquetas de eje en `fontSize: 11` (PolarAngleAxis)**  
Línea 60: `tick={{ fill: '#a1a1aa', fontSize: 11 }}`. Justo en el límite. En viewports estrechos (375px), las etiquetas del radar pueden solaparse. Se recomienda 12px con reducción responsiva controlada.

#### Soluciones Arquitectónicas

**Fix 3.3-A (overflow):** Unificar las alturas — eliminar el div intermedio innecesario:
```tsx
// Antes:
<div className="h-[260px] relative">
    <div className="w-full h-full min-h-[300px]">
        <ResponsiveContainer ...>

// Después (eliminar div intermedio, unificar en 300px):
<div className="h-[300px] relative">
    <ResponsiveContainer width="100%" height="100%">
```

**Fix 3.3-B (tooltip):** Elevar fontSize en el tooltip:
```tsx
contentStyle={{ ..., fontSize: '12px' }}
```

**Fix 3.3-C (mobile):** Cambiar `hidden md:inline` por un layout apilado en mobile:
```tsx
// Antes: hidden md:inline
// Después: mostrar siempre pero como chip coloreado debajo del score:
<div className="flex flex-wrap items-center gap-2">
    <span className="text-[11px] text-zinc-500 uppercase tracking-widest font-bold">Coherencia</span>
    <span className={`text-sm font-bold font-mono ${scoreColor}`}>{score}/100</span>
    <span className="text-[11px] text-zinc-500">— {scoreLabel}</span>
    {weakest && (
        <span className="text-[10px] text-zinc-400 bg-white/5 px-2 py-0.5 rounded-full">
            ↓ {weakest.subject}
        </span>
    )}
</div>
```

**Fix 3.3-D (empty state):** Añadir guardia antes del return principal:
```tsx
if (!data || data.length === 0) {
    return (
        <EmptyState
            icon={Activity} // lucide-react
            iconVariant="neutral"
            title="Sin Datos de Coherencia"
            description="Agrega al menos 3 posiciones para calcular la salud estructural de tu portafolio."
            action={{ label: "Agregar Transacción", href: "/dashboard/transactions/add" }}
        />
    )
}
```

**Fix 3.3-E (color dinámico):** Mapear color al score global:
```tsx
const radarColor = score >= 75 ? "#10b981" : score >= 50 ? "#f59e0b" : "#f43f5e"
// Usar radarColor en lugar de la lógica lowRiskScore para stroke y fill
```

---

### 3.4 `src/components/dashboard/exposure/currency-exposure.tsx`
**Ruta de uso:** `/dashboard/exposure`

#### Diagnóstico

**Hallazgo 3.4-A** 🔴 **Crítico — Legend superpuesto con Pie en viewports < 480px**  
Líneas 61-68: `<Legend layout="vertical" verticalAlign="middle" align="right">`. En un `PieChart` con `cx="50%"`, el pie ocupa el ancho completo. La leyenda con `align="right"` se posiciona a la derecha del pie, comprimiéndolo. En pantallas < 480px, el pie colapsa a un tamaño no interactivo (< 80px de diámetro) y la leyenda desborda o se solapa.

**Hallazgo 3.4-B** 🟠 **Alto — Sin PrivacyMask en la leyenda**  
Línea 63-67: El formatter de la leyenda muestra `value ({percentage}%)` — el `value` aquí es el nombre de la divisa (ej. "USD"), no el monto, por lo que esto no es un error de privacidad directo. Sin embargo, el Tooltip (líneas 51-57) sí expone el valor monetario real vía `formatCurrency(num)` dentro de un `<PrivacyMask>` — correcto. La inconsistencia es que la leyenda no tiene `PrivacyMask` en el `percentage` (que es un dato de composición del portafolio, potencialmente sensible si el usuario activó Privacy Mode). ❓ **REQUIERE CONFIRMACIÓN**: ¿Los porcentajes de exposición deben ocultarse en Privacy Mode?

**Hallazgo 3.4-C** 🟠 **Alto — Gráfico con height fijo 300px, sin aspect-ratio container**  
Línea 33: `<div className="h-[300px] w-full mt-4">`. En SSR/hydration, si el componente se monta antes de que el DOM esté listo, `ResponsiveContainer` puede medir `width=0` y renderizar un gráfico colapsado (CLS). Recharts necesita un contenedor con dimensiones disponibles en el momento del primer paint.

**Hallazgo 3.4-D** 🟡 **Medio — `paddingAngle={5}` con segmentos pequeños**  
Línea 44: `paddingAngle={5}`. Si el portafolio tiene 5+ divisas con distribución desigual, los segmentos < 5% del total se vuelven tan delgados que el `paddingAngle` consume su ancho entero, haciéndolos invisibles. No hay manejo de segmentos micro (agrupación en "Otras").

**Hallazgo 3.4-E** 🟢 **Baja — Sin animación de entrada declarada explícitamente**  
Recharts tiene `isAnimationActive={true}` por defecto, pero la duración default (400ms) no está declarada, lo que significa que un futuro refactor podría alterar el comportamiento. Declarar explícitamente `animationBegin={0} animationDuration={800}` como en `coherence-radar.tsx:76`.

#### Soluciones Arquitectónicas

**Fix 3.4-A (leyenda responsiva):** Layout adaptativo — leyenda abajo en mobile, derecha en desktop:
```tsx
// Añadir estado o usar CSS para cambiar layout de leyenda:
<Legend 
    layout="vertical"
    verticalAlign="middle"
    align="right"
    wrapperStyle={{ 
        paddingLeft: '8px',
        fontSize: '11px',
        maxWidth: '40%' // previene overflow
    }}
/>

// En mobile (< 480px): cambiar a layout="horizontal" verticalAlign="bottom"
// Implementar con hook useWindowSize o CSS media query en wrapperStyle
```

**Fix 3.4-C (CLS):** Envolver en contenedor con aspect-ratio:
```tsx
// Reemplazar div con h-[300px]:
<div className="relative w-full" style={{ aspectRatio: '4/3', maxHeight: '320px' }}>
    <ResponsiveContainer width="100%" height="100%">
```

**Fix 3.4-D (micro-segmentos):** Agrupar divisas con < 2% en "Otras":
```tsx
// En el componente padre que prepara data, antes de pasar a CurrencyExposureChart:
const THRESHOLD = 0.02 // 2%
const grouped = data.filter(d => d.percentage >= THRESHOLD * 100)
const others = data.filter(d => d.percentage < THRESHOLD * 100)
if (others.length > 0) {
    grouped.push({
        name: 'Otras',
        value: others.reduce((s, d) => s + d.value, 0),
        percentage: others.reduce((s, d) => s + d.percentage, 0),
        color: '#3f3f46' // zinc-700
    })
}
```

---

### 3.5 `src/components/dashboard/heatmap-view.tsx`
**Ruta de uso:** `/dashboard/heatmap`

#### Diagnóstico

**Hallazgo 3.5-A** 🟠 **Alto — Tooltip de hover inaccesible en mobile (touch)**  
Líneas 131-156: El tooltip de detalle se activa con `onHoverStart` / `onHoverEnd` (Framer Motion hover events). En dispositivos touch, el hover no existe. El usuario en mobile no puede obtener el valor exacto (Valor Mercado, Peso, Rendimiento) de ninguna celda del heatmap. Los únicos datos visibles son símbolo, `weight%`, y badge P/L — sin valor absoluto en moneda.

**Hallazgo 3.5-B** 🟠 **Alto — `text-[10px]` en badge P/L**  
Línea 126: `className="... text-[10px] font-bold px-2 py-0.5 rounded-full"`. El dato más crítico del heatmap — el rendimiento de cada posición — está en 10px. En celdas medianas (140x200px) y pequeñas (100x160px), este badge es el único indicador de performance de la posición.

**Hallazgo 3.5-C** 🟠 **Alto — `text-[10px]` en leyenda inferior**  
Líneas 165-175: Las tres etiquetas de la leyenda ("Pérdida", "Ganancia", explicación de tamaño/color) usan `text-[10px]`. La explicación del sistema de codificación visual (fundamental para que el usuario entienda la semántica del gráfico) es ilegible.

**Hallazgo 3.5-D** 🟡 **Medio — Layout flex-wrap no es un treemap real**  
Líneas 85-158: El layout usa `flexGrow` y `flexBasis` para simular un treemap. Este approach no garantiza proporciones fijas: en viewports estrechos, el algoritmo de flex-wrap puede distribuir celdas de forma que el layout no refleje visualmente la distribución del portafolio. Ej.: un activo con 15% puede verse más pequeño que uno con 8% dependiendo del orden de wrapping.  
❓ **REQUIERE CONFIRMACIÓN**: ¿Hay intención de migrar a una librería de treemap real (ej. `recharts Treemap`, `d3-hierarchy`) o el layout actual es una decisión deliberada de diseño?

**Hallazgo 3.5-E** 🟢 **Baja — Sin estado de carga (skeleton)**  
El componente renderiza `EmptyState` cuando `filteredAssets.length === 0` (correcto), pero si el padre está fetcheando y pasa `assets=[]` temporalmente, el usuario ve el empty state antes de que lleguen los datos reales.

**Hallazgo 3.5-F** 🟢 **Baja — Ícono `Info` de la leyenda a `text-zinc-600`**  
Línea 173: `<Info className="w-3 h-3 text-zinc-600" />`. Ratio de contraste de `#52525b` (zinc-600) sobre `#000` ≈ 2.3:1 — invisible para daltonismo. Elevar a `text-zinc-500`.

#### Soluciones Arquitectónicas

**Fix 3.5-A (touch access):** Implementar tap-to-toggle en mobile:
```tsx
// En lugar de solo onHoverStart/onHoverEnd, añadir estado de tap:
const [tapped, setTapped] = useState<string | null>(null)

// En el componente de celda:
onClick={() => setTapped(tapped === asset.symbol ? null : asset.symbol)}

// El tooltip se muestra si: hovered === asset.symbol (desktop) OR tapped === asset.symbol (mobile)
const showTooltip = hovered === asset.symbol || tapped === asset.symbol
```

**Fix 3.5-B/C (tipografía):**
```tsx
// Badge P/L: text-[10px] → text-xs (12px)
<span className="mt-1 text-xs font-bold px-2 py-0.5 rounded-full ...">

// Leyenda: text-[10px] → text-xs
<span className="text-xs text-zinc-500 font-bold uppercase tracking-widest">Pérdida</span>
```

---

### 3.6 `src/components/dashboard/transactions-list.tsx`
**Ruta de uso:** `/dashboard/transactions`

#### Diagnóstico

**Hallazgo 3.6-A** 🟠 **Alto — `text-[8px]` en badge SHORT/leverage**  
Líneas 94-101: Badges "SHORT" y leverage (ej. "2x") en `text-[9px]`. En la tabla de transacciones, el tipo de operación es un campo crítico — un usuario necesita identificar instantáneamente si una fila es una compra larga o una posición corta apalancada. A 9px en un badge, la diferencia entre "BUY" y "SHORT" requiere esfuerzo visual.

**Hallazgo 3.6-B** 🟠 **Alto — Asset type label a `text-[8px]`**  
Línea 82: `<span className="text-[8px] text-zinc-600 font-bold uppercase">{tx.asset_type}</span>`. El tipo de activo (STOCK/CRYPTO) en 8px sobre `zinc-600` es prácticamente invisible.

**Hallazgo 3.6-C** 🟠 **Alto — Empty state en mobile no usa el componente `EmptyState`**  
Líneas 237-241 (mobile): 
```tsx
<div className="p-8 text-center text-zinc-500 text-sm italic">
    No se encontraron transacciones.
</div>
```
Versus líneas 161-165 (desktop):
```tsx
<tr><td colSpan={8} className="p-12 text-center text-zinc-500 italic">
    No se encontraron transacciones.
</td></tr>
```
Ambas versiones usan texto plano en lugar del componente `EmptyState` con CTA. Un usuario nuevo que llega a `/dashboard/transactions` sin transacciones ve texto gris sin orientación. **El componente `EmptyState` con `action={{ label: "Nueva Transacción", href: "/dashboard/transactions/add" }}` ya existe y no está siendo usado aquí.**

**Hallazgo 3.6-D** 🟡 **Medio — Sin `PrivacyMask` en `tx.quantity` (tabla desktop)**  
Línea 105: `{tx.quantity}` — se renderiza sin `PrivacyMask`. El precio unitario y total sí usan `PrivacyMask`, pero la cantidad no. En Privacy Mode, la cantidad revela información parcial del portafolio (alguien puede calcular el valor aproximado si conoce el precio del activo).

**Hallazgo 3.6-E** 🟡 **Medio — En mobile, el "Total" de la transacción no se muestra**  
En la vista mobile (líneas 202-214), el grid de 2 columnas muestra "Cantidad" y "Precio" pero no "Total" (cantidad × precio). El total es el dato financiero más relevante de una transacción. El usuario debe multiplicar mentalmente para obtenerlo.

**Hallazgo 3.6-F** 🟡 **Medio — El nombre del portafolio tiene `max-w-[100px]` con truncación silenciosa**  
Líneas 129-131: `<div className="truncate max-w-[100px]">{tx.portfolios?.name}</div>`. Si el nombre del portafolio tiene > 12 caracteres, se trunca sin tooltip que revele el nombre completo. El usuario no puede distinguir "Portafolio Principal 2024" de "Portafolio Personal 2024" sin hover.

**Hallazgo 3.6-G** 🟡 **Medio — `expandedTx` (tesis) no es accesible desde la vista mobile**  
Líneas 23-24, 67-68: El mecanismo de expansión para ver la nota de tesis (click en la fila → expande) solo está implementado en la tabla desktop. La vista mobile muestra las notas directamente (líneas 226-234) con `line-clamp-3` — correcto, pero las notas largas se truncan sin opción de expandir.

#### Soluciones Arquitectónicas

**Fix 3.6-A/B (tipografía):**
```tsx
// text-[9px] → text-[11px] para badges secundarios
// text-[8px] → text-[10px] para asset_type label (y cambiar zinc-600 → zinc-500)
```

**Fix 3.6-C (empty state):** Reemplazar texto plano por componente:
```tsx
// En mobile (líneas 237-241):
{(!transactions || transactions.length === 0) && (
    <div className="p-4">
        <EmptyState
            icon={FileText}
            title="Sin Transacciones"
            description="Registrá tu primera operación para comenzar a rastrear tu portafolio."
            action={{ label: "Nueva Transacción", href: "/dashboard/transactions/add" }}
        />
    </div>
)}

// En desktop (dentro del tbody):
// Envolver en un <div> container fuera de la tabla para poder usar EmptyState
// O mantener el <td colSpan={8}> con EmptyState renderizado dentro
```

**Fix 3.6-D (PrivacyMask en quantity):**
```tsx
// Línea 105:
<PrivacyMask value={String(tx.quantity)} />
```

**Fix 3.6-E (Total en mobile):** Añadir fila de total en el grid mobile:
```tsx
// Cambiar grid-cols-2 a grid-cols-3 o añadir tercera fila:
<div className="flex flex-col items-end">
    <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Total</span>
    <span className="text-sm font-mono text-white font-bold">
        {tx.price_per_unit ? (
            <PrivacyMask value={formatCurrency(tx.quantity * tx.price_per_unit)} />
        ) : '-'}
    </span>
</div>
```

**Fix 3.6-F (tooltip en truncación):** Añadir `title` attribute al div truncado:
```tsx
<div className="truncate max-w-[100px]" title={tx.portfolios?.name}>
    {tx.portfolios?.name}
</div>
```

**Fix 3.6-G (expandir tesis en mobile):** Añadir botón "ver más" con toggle local:
```tsx
// Estado local: expandedNote: string | null (ID de tx)
// Botón "ver más" bajo la nota truncada que toggle el estado
```

---

### 3.7 `src/app/admin/layout.tsx`
**Ruta de uso:** Todas las rutas `/admin/*`

#### Diagnóstico

**Hallazgo 3.7-A** 🟠 **Alto — Active state ausente en nav links (desktop y mobile)**  
Líneas 52-60 (desktop): Los `<Link>` del nav admin usan clases estáticas `text-zinc-400 hover:text-white hover:bg-white/5`. No hay indicación visual de cuál es la ruta activa. El usuario no sabe en qué sección del panel está.  
Líneas 86-89 (mobile): Idéntico problema.  
**Solución:** Usar `usePathname()` de Next.js para comparar contra `item.href` y aplicar clase activa.

**Hallazgo 3.7-B** 🟡 **Medio — Mobile nav sin labels (solo íconos)**  
Líneas 84-90 (mobile header): La navegación mobile del admin muestra solo íconos. El layout tiene `overflow-x-auto` (scroll horizontal). Los íconos no tienen `aria-label` ni tooltip. Un administrador que no memorice el mapa de íconos no puede navegar sin explorar.

**Hallazgo 3.7-C** 🟡 **Medio — `min-w-[44px] min-h-[44px]` en mobile** (✅ ya implementado)  
Línea 86: `min-w-[44px] min-h-[44px]` — **este hallazgo del audit anterior ya fue corregido**. Los touch targets cumplen el estándar 44×44px. Se registra como resolved.

**Hallazgo 3.7-D** 🟡 **Medio — `console.warn` expone email en logs del servidor**  
Línea 25: `console.warn(\`Admin access denied: ${user?.email || 'No user'}\`)`. En producción, esto registra emails de usuarios que intentaron acceder al panel admin (directamente o por error) en los logs del servidor. Dependiendo del proveedor de logging, estos emails pueden quedar expuestos. Reemplazar con un log genérico sin PII.

**Hallazgo 3.7-E** 🟢 **Baja — Logo admin sin `DollarSign` ni indicador visual de "modo admin"**  
El sidebar desktop muestra el logo y "PRAGMA.investments / ADMIN" (líneas 43-48), correcto. El mobile header también (línea 82). Sin embargo, el badge "ADMIN" en mobile usa `text-[8px]` — ilegible en contexto de uso real.

#### Soluciones Arquitectónicas

**Fix 3.7-A (active state):**
```tsx
// Añadir al componente:
'use client' // necesario para usePathname
import { usePathname } from 'next/navigation'

// En el Link:
const pathname = usePathname()
const isActive = pathname === item.href || 
    (item.href !== '/admin' && pathname.startsWith(item.href))

className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all group
    ${isActive 
        ? 'bg-white/10 text-white border border-white/10' 
        : 'text-zinc-400 hover:text-white hover:bg-white/5'
    }`}

// Ícono activo:
<item.icon className={`w-4 h-4 transition-colors ${isActive ? 'text-indigo-400' : 'text-zinc-500 group-hover:text-indigo-400'}`} />
```

**Fix 3.7-B (labels en mobile):** Añadir tooltip o label bajo ícono:
```tsx
// Versión con label visible:
<Link href={item.href} className="p-2 flex flex-col items-center gap-0.5 min-w-[52px]">
    <item.icon className="w-5 h-5 text-zinc-400" />
    <span className="text-[9px] text-zinc-500 font-bold">{item.name}</span>
</Link>
// O usar Tooltip de Radix (ya en dependencias como @radix-ui/react-popover)
```

**Fix 3.7-D (logging):**
```tsx
// Reemplazar:
console.warn(`Admin access denied: ${user?.email || 'No user'}`)
// Con:
console.warn('Admin access denied: unauthorized user attempt')
```

---

### 3.8 `src/app/auth/auth-code-error/page.tsx`
**Ruta de uso:** `/auth/auth-code-error`

#### Diagnóstico

**Hallazgo 3.8-A** 🟡 **Medio — Emoji `⚠️` inconsistente con el sistema de diseño**  
Línea 9: `<span className="text-3xl">⚠️</span>`. El resto de la aplicación usa exclusivamente íconos de Lucide React. El emoji ⚠️ varía de apariencia entre sistemas operativos (en Windows 11 se ve distinto que en iOS o Android), rompiendo la consistencia visual y el nivel de control sobre la experiencia premium. El `AlertTriangle` o `ShieldAlert` de Lucide sería la solución coherente.

**Hallazgo 3.8-B** 🟡 **Medio — Sin layout wrapper (navbar/header)**  
El componente renderiza directamente sin `layout.tsx` visible para esta ruta. Revisando la estructura: `/auth/auth-code-error` está dentro de `/auth/`, cuyo layout puede o no incluir navbar. Si el usuario llega a esta página desde un email y no tiene sesión activa, ve la pantalla de error flotando en el vacío sin forma de navegar al resto del sitio más allá de los dos botones provistos. Los dos CTAs son suficientes ("Solicitar nuevo acceso" + "Volver a Inicio"), pero falta el logo de la app para contextualizar dónde está el usuario.

**Hallazgo 3.8-C** 🟢 **Baja — Sin opción de "Contactar Soporte"**  
Si el enlace mágico falla repetidamente (bug del lado del servidor, problema con el proveedor de email, etc.), el usuario queda atrapado en un loop: solicita nuevo acceso → el link expira o no llega → regresa a esta pantalla. Un tercer CTA ghost "¿Problemas? Contactar soporte" con `href="/contact"` rompe el loop.

#### Soluciones Arquitectónicas

**Fix 3.8-A (icono):**
```tsx
import { ShieldAlert } from 'lucide-react'

// Reemplazar:
<span className="text-3xl">⚠️</span>
// Con:
<ShieldAlert className="w-10 h-10 text-rose-500" />
```

**Fix 3.8-C (soporte):**
```tsx
// Añadir tercer botón:
<Link href="/contact" className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors underline underline-offset-4 mt-2">
    ¿Problemas persistentes? Contactar soporte
</Link>
```

---

## 4. Hallazgos Cross-Cutting (Sistémicos)

Estos hallazgos afectan a múltiples componentes y requieren solución a nivel de sistema de diseño, no de componente individual.

---

### 4.1 Sistema de Tipografía — Violación Masiva del Umbral 12px

**Severidad:** 🔴 Crítico  
**Archivos afectados:** `unified-stats-grid.tsx`, `coherence-radar.tsx`, `heatmap-view.tsx`, `transactions-list.tsx`, `admin/layout.tsx`, y múltiples componentes no auditados en este scope.

**Diagnóstico:**  
La plataforma usa extensivamente clases Tailwind no estándar como `text-[8px]`, `text-[9px]`, `text-[10px]`, `text-[11px]`. Aunque el sistema de diseño evidentemente tiene intención de usar tipografía micro para etiquetas, **WCAG 2.2 AA (criterio 1.4.3)** establece que el texto de 14px bold (o 18px normal) y menor requiere contraste de 4.5:1. A tamaños < 12px, el texto se vuelve ilegible independientemente del contraste.

**El problema de fondo:** Se usa `text-[10px]` como señal semántica de "esto es una etiqueta secundaria" cuando la semántica correcta es `font-medium text-zinc-500 text-xs` (12px). La diferencia entre mostrar datos financieros y etiquetarlos debe comunicarse a través de peso de fuente y color, **no de tamaño de fuente sub-12px**.

**Solución sistémica:**

```css
/* tailwind.config.ts — Agregar tamaño mínimo de texto */
theme: {
    extend: {
        fontSize: {
            /* Eliminar el uso de valores < 11px en la app */
            'label': ['11px', { lineHeight: '1.4', letterSpacing: '0.12em', fontWeight: '700' }],
            'micro': ['12px', { lineHeight: '1.5', letterSpacing: '0.08em' }],
        }
    }
}
```

**Regla de diseño:** Todo texto de etiqueta usa `text-label` (11px bold) como mínimo. Ningún texto de dato financiero (valores numéricos, precios, porcentajes) puede estar por debajo de `text-xs` (12px). Los badges de estado (SHORT, BUY, SELL) usan `text-[10px]` solo en componentes donde el badge es decorativo y el dato está disponible en otro lugar de la UI.

---

### 4.2 Loading States — Ausencia de Patrón Unificado

**Severidad:** 🟠 Alto  
**Archivos afectados:** `unified-stats-grid.tsx`, `currency-exposure.tsx`, `coherence-radar.tsx`, `heatmap-view.tsx`, y probablemente todas las páginas analíticas del dashboard.

**Diagnóstico:**  
Los componentes analíticos del dashboard reciben datos desde el servidor (SSR) o desde APIs del cliente. Cuando los datos están disponibles, se renderizan correctamente. Sin embargo:
- No existe un componente `<Skeleton>` unificado para estados de carga.
- Los componentes que muestran `—` cuando no hay precio no distinguen entre "sin dato" y "cargando dato".
- El PriceContext (mencionado en la exploración) actualiza precios en tiempo real — durante el intervalo de actualización, los valores podrían momentáneamente ser `0` o `undefined`, causando renders intermedios con `—`.

**Solución sistémica:** Crear un componente `SkeletonBlock` en `src/components/ui/skeleton.tsx`:
```tsx
export function SkeletonBlock({ className }: { className?: string }) {
    return (
        <div className={cn(
            "animate-pulse rounded-md bg-zinc-800/60",
            className
        )} />
    )
}

// Uso en UnifiedStatsGrid cuando isLoading:
<SkeletonBlock className="h-7 w-24" /> // reemplaza el valor numérico
<SkeletonBlock className="h-3 w-16 mt-1.5" /> // reemplaza la etiqueta secundaria
```

---

### 4.3 Privacy Mode — Cobertura Inconsistente

**Severidad:** 🟠 Alto  
**Archivos afectados:** `transactions-list.tsx`, `currency-exposure.tsx`

**Diagnóstico:**  
El sistema tiene `PrivacyMask` implementado (`src/components/ui/privacy-mask.tsx`). Su uso es inconsistente:
- `unified-stats-grid.tsx`: usa `PrivacyMask` en todos los valores monetarios ✅
- `transactions-list.tsx`: usa `PrivacyMask` en precio y total, pero **no en cantidad** (línea 105)
- `currency-exposure.tsx`: usa `PrivacyMask` en el Tooltip pero **no en la leyenda** (porcentajes de composición)
- `heatmap-view.tsx`: el tooltip de hover usa `formatCurrency` sin `PrivacyMask` (línea 142)

Un usuario que activa Privacy Mode espera que **ningún dato financiero identificable sea visible**. Los huecos en la cobertura rompen la ilusión de privacidad y potencialmente exponen datos sensibles (especialmente en compartir pantalla o capturas de pantalla).

**Solución sistémica:** Auditar todos los usos de `formatCurrency` y valores numéricos financieros en el dashboard. Crear un lint rule o un helper:
```tsx
// Reemplazar usos directos de formatCurrency en UI por:
export function SafeCurrency({ value }: { value: number }) {
    return <PrivacyMask value={formatCurrency(value)} />
}
// Luego buscar y reemplazar: formatCurrency( → <SafeCurrency value={
```

---

### 4.4 Cumulative Layout Shift (CLS) — Gráficos sin Dimensiones Estáticas

**Severidad:** 🟠 Alto  
**Archivos afectados:** `currency-exposure.tsx`, y todos los componentes con `ResponsiveContainer` de Recharts

**Diagnóstico:**  
`ResponsiveContainer` de Recharts necesita que su contenedor padre tenga dimensiones definidas en el momento del render. Si el componente es renderizado en el servidor (SSR/hydration) o si el CSS no está aplicado todavía, `width=0` causa que el gráfico colapse. Esto produce un Layout Shift visible (la página "salta" cuando el gráfico se renderiza correctamente).

**Prueba:** El `CurrencyExposureChart` tiene `h-[300px]` en el div padre — dimensión definida. Sin embargo, el `CoherenceRadar` tiene el conflicto de altura documentado en 3.3-A. Cualquier componente con `ResponsiveContainer` sin altura explícita en el padre experimentará CLS.

**Solución sistémica:**
```tsx
// Patrón seguro para todos los gráficos Recharts:
<div className="relative w-full" style={{ height: '300px' }}>
    <ResponsiveContainer width="100%" height="100%">
        {/* gráfico */}
    </ResponsiveContainer>
</div>

// Para evitar flash de gráfico vacío, envolver en:
const [mounted, setMounted] = useState(false)
useEffect(() => setMounted(true), [])
if (!mounted) return <SkeletonBlock className="w-full h-[300px] rounded-2xl" />
```

---

### 4.5 Arquitectura de Información — Jerarquía de Página en Analytics

**Severidad:** 🟡 Medio  
**Ruta afectada:** `/dashboard/analytics`

**Diagnóstico (basado en estructura de componentes identificada):**  
La página de analytics tiene la siguiente jerarquía visual:
1. `AnalyticsHeader` (símbolo, precio, cambio 24h)
2. `UnifiedStatsGrid` (4 cards: Tenencia, Costo, P/L, 52W)
3. `MainChartCard` (gráfico de precio histórico)
4. `TransactionHistory` (tabla de txs del activo)

La jerarquía sugiere que el **precio histórico (gráfico)** es menos importante que las **4 métricas estáticas** (stats grid). Sin embargo, en una app de análisis financiero, el gráfico de precio es el centro gravitacional del análisis — el usuario llega a analytics para ver el comportamiento del activo, no para ver sus métricas en aislamiento.

**Recomendación:** Invertir el orden: Gráfico → Stats Grid → Transaction History. El gráfico debe ser lo primero que ve el usuario.

❓ **REQUIERE CONFIRMACIÓN**: ¿El orden actual (Stats → Gráfico) es una decisión deliberada de diseño (mostrar primero el impacto financiero personal antes del contexto de mercado)?

---

## 5. Matriz de Priorización Global

| ID | Severidad | Componente | Hallazgo | Línea(s) | Esfuerzo | Impacto |
|----|-----------|-----------|---------|----------|---------|--------|
| F-3.3-A | 🔴 | `coherence-radar.tsx` | Overflow height 260px/300px — gráfico cortado | 54-55 | XS (5min) | Alto |
| F-3.2-A | 🔴 | `unified-stats-grid.tsx` | Labels financieros a 8-10px | 77,81,86,105,131,152,169 | S (30min) | Alto |
| F-4.1 | 🔴 | Sistema global | Violación masiva umbral 12px tipografía | Multiple | M (2h) | Alto |
| F-3.4-A | 🔴 | `currency-exposure.tsx` | Legend superpuesta con Pie en mobile | 61-68 | S (30min) | Alto |
| F-3.6-C | 🟠 | `transactions-list.tsx` | Empty state no usa componente `EmptyState` | 237-241 | XS (15min) | Medio |
| F-3.5-A | 🟠 | `heatmap-view.tsx` | Tooltip de hover inaccesible en touch | 131-156 | M (2h) | Alto |
| F-3.3-C | 🟠 | `coherence-radar.tsx` | Dimensión débil oculta en mobile | 104 | XS (10min) | Alto |
| F-3.5-B | 🟠 | `heatmap-view.tsx` | Badge P/L a 10px | 126 | XS (5min) | Medio |
| F-3.2-B | 🟠 | `unified-stats-grid.tsx` | Contraste 52W extremos < WCAG AA | 169 | XS (5min) | Medio |
| F-3.7-A | 🟠 | `admin/layout.tsx` | Sin active state en nav links | 52-60 | S (30min) | Alto |
| F-4.3 | 🟠 | Sistema global | PrivacyMask inconsistente en tx.quantity, tooltip heatmap | Multiple | M (1.5h) | Alto |
| F-4.4 | 🟠 | Sistema global | CLS en gráficos Recharts sin dimensiones estáticas | Multiple | M (1h) | Medio |
| F-3.3-D | 🟡 | `coherence-radar.tsx` | Sin empty state para data vacía | 52 | S (20min) | Medio |
| F-3.3-E | 🟡 | `coherence-radar.tsx` | Color del radar no mapea score global | 72 | XS (10min) | Medio |
| F-3.6-E | 🟡 | `transactions-list.tsx` | Total ausente en vista mobile | 202-214 | S (20min) | Medio |
| F-3.6-D | 🟡 | `transactions-list.tsx` | Sin PrivacyMask en quantity | 105 | XS (5min) | Medio |
| F-3.6-F | 🟡 | `transactions-list.tsx` | Truncación de portfolio sin tooltip | 129-131 | XS (5min) | Bajo |
| F-3.8-A | 🟡 | `auth-code-error/page.tsx` | Emoji ⚠️ vs sistema de íconos | 9 | XS (5min) | Bajo |
| F-3.7-D | 🟡 | `admin/layout.tsx` | console.warn expone PII en logs | 25 | XS (2min) | Alto (seguridad) |
| F-3.4-D | 🟡 | `currency-exposure.tsx` | Micro-segmentos sin agrupación | 44 | S (30min) | Bajo |
| F-3.1-A | 🟡 | `empty-state.tsx` | Sin `secondaryAction` prop | 4-11 | S (20min) | Bajo |
| F-4.5 | 🟡 | `/dashboard/analytics` | Orden jerarquía: stats antes que gráfico | — | M (1h) | Medio |
| F-3.7-B | 🟡 | `admin/layout.tsx` | Mobile nav sin labels | 84-90 | S (20min) | Medio |
| F-3.8-C | 🟢 | `auth-code-error/page.tsx` | Sin CTA de soporte técnico | — | XS (5min) | Bajo |
| F-3.5-F | 🟢 | `heatmap-view.tsx` | Ícono Info a zinc-600 invisible | 173 | XS (2min) | Bajo |
| F-3.3-B | 🟠 | `coherence-radar.tsx` | Tooltip del radar a 10px | 80-87 | XS (2min) | Medio |

---

## 6. Backlog Ejecutable por Fases

### Fase 0 — Hotfixes Inmediatos (< 2 horas total)

*Cambios de una sola línea con alto impacto. Ejecutar antes del próximo deploy.*

1. **F-3.3-A**: Cambiar `h-[260px]` a `h-[300px]` en `coherence-radar.tsx:54` — eliminar el div intermedio con `min-h-[300px]`.
2. **F-3.7-D**: Eliminar el email del `console.warn` en `admin/layout.tsx:25`.
3. **F-3.3-C**: Eliminar `hidden md:inline` de la dimensión débil en `coherence-radar.tsx:104`.
4. **F-3.5-F**: Cambiar `text-zinc-600` a `text-zinc-500` en `heatmap-view.tsx:173`.
5. **F-3.8-A**: Reemplazar emoji ⚠️ por `<ShieldAlert>` de Lucide en `auth-code-error/page.tsx:9`.
6. **F-3.6-D**: Envolver `tx.quantity` en `PrivacyMask` en `transactions-list.tsx:105`.
7. **F-3.3-B**: Cambiar `fontSize: '10px'` a `fontSize: '12px'` en el tooltip del radar `coherence-radar.tsx:85`.
8. **F-3.3-E**: Implementar color dinámico del radar según score global en `coherence-radar.tsx:72`.
9. **F-3.5-B**: Cambiar `text-[10px]` a `text-xs` en el badge P/L del heatmap `heatmap-view.tsx:126`.
10. **F-3.2-B**: Cambiar `text-zinc-400` a `text-zinc-300` en los valores extremos del 52W range `unified-stats-grid.tsx:169`.

### Fase 1 — UX Crítica (1-2 días)

*Problemas que bloquean operaciones o envían señales incorrectas al usuario.*

11. **F-4.1**: Auditar y elevar toda la tipografía sub-12px en el sistema. Crear `text-label` y `text-micro` como clases semánticas en `tailwind.config.ts`.
12. **F-3.6-C**: Reemplazar empty states de texto plano en `transactions-list.tsx` con el componente `EmptyState`.
13. **F-3.3-D**: Añadir empty state condicional en `coherence-radar.tsx` cuando `data.length === 0`.
14. **F-3.7-A**: Implementar active state en nav links del admin usando `usePathname()`.
15. **F-4.3**: Auditar cobertura de `PrivacyMask` en todos los componentes del dashboard.

### Fase 2 — Responsividad y Accesibilidad (3-5 días)

*Problemas que degradan la experiencia en dispositivos móviles y tablets.*

16. **F-3.4-A**: Refactorizar leyenda del `PieChart` en `currency-exposure.tsx` a layout adaptativo.
17. **F-3.5-A**: Implementar tap-to-toggle para el tooltip del heatmap en dispositivos touch.
18. **F-4.4**: Estandarizar el patrón de contenedores para `ResponsiveContainer` en todos los gráficos.
19. **F-3.6-E**: Añadir campo "Total" en la vista mobile de `transactions-list.tsx`.
20. **F-3.7-B**: Añadir labels textuales bajo los íconos de la nav mobile del admin.
21. **F-3.6-G**: Implementar expandir-nota en la vista mobile de transacciones.

### Fase 3 — Pulido Premium (1-2 semanas)

*Detalles que elevan el estándar de la plataforma al nivel de referencia fintech internacional.*

22. **F-3.1-A**: Añadir `secondaryAction` y `iconVariant` al componente `EmptyState`.
23. **F-4.2**: Crear componente `SkeletonBlock` y conectarlo en todos los componentes analíticos.
24. **F-3.4-D**: Implementar agrupación de micro-segmentos en `CurrencyExposureChart`.
25. **F-3.8-C**: Añadir CTA de soporte en `auth-code-error/page.tsx`.
26. **F-4.5**: Evaluar (con confirmación del equipo) invertir orden jerarquía en `/dashboard/analytics`.
27. **F-3.2-D**: Implementar skeleton loading en `UnifiedStatsGrid` con prop `isLoading`.
28. **F-3.6-F**: Añadir `title` attribute en truncación de nombre de portafolio.

---

## 7. Conclusión

La plataforma PRAGMA.investments tiene el ADN visual y arquitectónico de un producto premium. Los hallazgos de esta auditoría no cuestionan la dirección estética ni la estructura fundamental — son correcciones de precisión quirúrgica en los detalles que separan una experiencia "buena" de una experiencia "inmaculada".

**El hallazgo estructural más crítico** es la violación sistemática del umbral de legibilidad de 12px en etiquetas de datos financieros. En una aplicación que gestiona patrimonio real, la fricción cognitiva no es un inconveniente estético — es un vector de error. Un usuario que no puede leer "Resultado Flotante" o "Posición 52W" puede malinterpretar qué dato está mirando.

**El segundo hallazgo más crítico** es la cobertura inconsistente de Privacy Mode. Si un usuario activa el modo de privacidad, la expectativa es total: ningún dato financiero identificable debe ser visible. Los huecos actuales en `quantity`, leyendas de pie charts, y tooltips del heatmap rompen esa promesa.

La Fase 0 (hotfixes inmediatos) puede ejecutarse en menos de 2 horas y produce un impacto perceptible e inmediato en la calidad de la experiencia.

---

*Auditoría generada en base a análisis directo del código fuente. Todos los números de línea corresponden al estado actual de los archivos en la rama `master` al 05 de Mayo de 2026. Los hallazgos marcados con ❓ requieren confirmación del equipo antes de implementar soluciones.*
