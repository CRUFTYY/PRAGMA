# Rendimiento sin aceleración por hardware

La app tiene que ir fluida con la aceleración por hardware DESACTIVADA (Chrome rasteriza y compone en la CPU, WebGL corre en SwiftShader) y con la CPU 4 veces más lenta. Si va bien así, va bien en cualquier equipo.

Estas reglas son obligatorias para todo cambio de UI. Las comprueban `npm run lint` (ESLint) y `e2e/perf.spec.ts`.

## 1. Qué se puede animar

- Solo `opacity` y `transform` (`x`, `y`, `scale`, `rotate`, `scaleX` con `originX: 0` para barras de progreso).
- Prohibido animar `width`, `top`, `left`, `margin*`, `padding*`, `box-shadow`, `filter`, `border-radius` y `background-color` de superficies grandes. El test estático falla si aparecen en `initial` / `animate` / `exit` / `whileInView` / `whileHover` / `whileTap`.
- `height: 'auto'` solo en acordeones y paneles con contenido pequeño. Si el contenido es una lista o un bloque grande, entra con `opacity` + `y` corto y la altura cambia sin animar.
- Prohibido `transition-all` y `transition: all` (lo frena ESLint). Cada transición declara solo lo que cambia: `transition-colors`, `transition-opacity`, `transition-transform`, `transition-[border-color,translate]`.

## 2. Framer Motion

- Siempre `m.*`, nunca `motion.*`: lo exige ESLint (`no-restricted-imports`). `components/providers.tsx` envuelve la app en `<LazyMotion>` y carga las features en un chunk diferido (`lib/motion-features.ts`). La única excepción es `Reorder`, que usa `motion` por dentro.
- Duraciones y springs **solo** desde `@/lib/motion`:
  - `transitions.fast` (150 ms): microinteracciones.
  - `transitions.base` (220 ms): paneles, modales y reveals.
  - `transitions.exit` (140 ms): salidas, más cortas que las entradas.
  - `transitions.spring`: firme, se asienta en menos de 300 ms.
  - `stagger(i)`: 40 ms y como máximo 8 elementos.
  - `reveal` / `fadeUpVariants` / `press`.
- Nada por encima de 300 ms salvo un momento firmado y justificado (por ejemplo, el avión de papel de `/contact`).
- `layout` / `layoutId`: solo en piezas pequeñas y puntuales (el indicador del switch de precios). Nunca en ítems de una lista: lo comprueba el test. `Reorder.Item` solo se monta en el modo edición del dashboard.
- `AnimatePresence mode="wait"` está prohibido (ESLint): usar `popLayout` o el modo por defecto.
- Reveals al hacer scroll (`whileInView`) solo en unos pocos bloques destacados, con `y` de 16 px como máximo y `viewport={{ once: true, amount: 0.2 }}`. Nunca en tarjetas repetidas, listas ni párrafos.
- Las variants se definen fuera del componente. Los valores continuos van en `useMotionValue`, nunca en `useState`.
- El `h1` y el resto del contenido que cuenta para el LCP nunca arrancan en `opacity: 0`. La primera carga no tiene fundido de página: `app/template.tsx` solo anima las navegaciones posteriores, 150 ms por CSS. Lo comprueba el test "LCP visible desde el primer pintado".

## 3. Efectos de pintado: sustitutos

| Efecto caro | Sustituto |
| --- | --- |
| `backdrop-blur` en un header, modal o tarjeta | Se puede usar: en modo ligero se reemplaza solo por una superficie casi opaca (`globals.css`) |
| Halo con `blur-3xl` / `blur-[100px]` | `radial-gradient(...)` en `style` + `data-ambient` (en modo ligero se oculta) |
| Sombra que crece en hover | Cambio de borde + `hover:-translate-y-px` |
| Sombra grande (`shadow-2xl`, `shadow-[0_…]`) | Se puede usar: en modo ligero se reduce a `0 1px 2px` |
| Shimmer de skeleton | El haz lleva `data-sk-beam`; en modo ligero el bloque queda estático |
| `mix-blend-*` | Colores precalculados; en modo ligero se fuerza `normal` |
| Contenedor de página con `animate-in slide-in duration-700` | Nada: el contenido aparece. Toda entrada de `tw-animate-css` queda limitada a 260 ms |
| Efectos que siguen al cursor (`MagneticWrapper`, glows con GSAP) | Se apagan solos en modo ligero |

## 4. Modo ligero / completo

- `<html data-perf="lite|full">` lo fija el script inline de `app/layout.tsx` antes del primer pintado.
- Modo ligero si se da cualquiera de estas señales:
  - WebGL no disponible o renderizado por software (SwiftShader, llvmpipe);
  - `prefers-reduced-motion`;
  - Save-Data;
  - 2 núcleos o menos, o 2 GB de memoria o menos;
  - una sonda de frames tras la carga con una mediana de más de 20 ms (18 ms en equipos de 4 núcleos o 4 GB). El resultado se recuerda 7 días.
- Ajuste manual: Configuración → Efectos visuales (Automático / Completos / Reducidos). Se guarda en `localStorage['pragma-perf']`.
- Hooks (`hooks/use-perf-lite.ts`):
  - `usePerfLite()`: para elegir qué se pinta (WebGL, partículas). En el servidor devuelve la variante barata.
  - `usePerfLiteConfig()`: para configuración que no pinta DOM (`MotionConfig`).
- En modo ligero `MotionConfig` usa `reducedMotion="always"`: sin transforms, solo fundidos cortos. Las presiones de botón, los cambios de color y los fundidos se mantienen: el modo ligero no tiene que verse pobre.

## 5. Carga

- Las librerías pesadas se cargan diferidas:
  - Supabase en la portada: al hacer clic en "Entrar" o cuando el hilo principal queda libre;
  - el `Toaster` de sileo (trae Motion completo);
  - las features de Motion;
  - shaders y partículas.
- Las pestañas ocultas de un widget se montan recién la primera vez que se abren, no todas al cargar.
- Las secciones largas bajo el pliegue llevan `cv-auto` (`content-visibility: auto`).
- Reservar espacio para el contenido que llega del cliente (el `min-h-[100svh]` antes del footer del dashboard evita el CLS).

## 6. Cómo medir

```bash
npm run build && npx next start -p 3100
node scripts/perf-measure.mjs resultado.json          # sin GPU + CPU 4x, modo automático
node scripts/perf-measure.mjs resultado.json --gpu    # con aceleración: comprobar que no hay regresiones
```

El script mide fps medio y mínimo, frames perdidos, tareas largas, ms de pintado y composición por frame, INP, LCP, CLS, TBT, JS y nodos del DOM en cada recorrido. Todo cambio de rendimiento se justifica con una medición antes y después.
