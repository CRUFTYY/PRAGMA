# Changelog

Todos los cambios relevantes de PRAGMA.investments se registran en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [Versionado Semántico](https://semver.org/lang/es/):

- **MAJOR** (`2.0.0`): cambios que rompen algo para el usuario o los datos, por ejemplo una migración no retrocompatible o una funcionalidad que se retira.
- **MINOR** (`1.2.0`): funcionalidades nuevas o mejoras visibles que no rompen nada.
- **PATCH** (`1.1.1`): correcciones de errores.

Cada versión tiene un tag `vX.Y.Z` en GitHub y un Release con estas mismas notas. El proceso está en la sección "Versiones" del README.

## [Sin publicar]

## [1.1.0] - 2026-10-26

Fluidez con la aceleración por hardware desactivada. Todas las mediciones se tomaron con Chromium en `--disable-gpu` y la CPU 4 veces más lenta. Detalle en `CAMBIOS_DE_RENDIMIENTO.md`.

### Agregado
- Modo de efectos adaptativo (`<html data-perf="lite|full">`), decidido antes del primer pintado.
  - Pasa a ligero si WebGL corre por software, con `prefers-reduced-motion`, con Save-Data, en equipos débiles o cuando una sonda de frames mide lentitud.
- Ajuste manual en Configuración → Efectos visuales: Automático / Completos / Reducidos. También está en la demo.
- Presets de animación únicos en `src/lib/motion.ts`: `fast`, `base`, `exit`, `spring`, `stagger`, `reveal`.
- `scripts/perf-measure.mjs`: mide fps, frames perdidos, pintado y composición por frame, INP, LCP, CLS, TBT, JS y DOM sin GPU.
- `e2e/perf.spec.ts`: falla si vuelven a aparecer cualquiera de estos problemas:
  - `layout` en listas;
  - animaciones de `filter`, `width` o márgenes;
  - `backdrop-filter`, blur grande o bucles grandes en modo ligero;
  - un `h1` que arranca transparente.
- Reglas de ESLint que prohíben `motion` (se usa `m`), `transition-all` y `AnimatePresence mode="wait"`.
- `.claude/rules/performance.md`, con las reglas para que el rendimiento no vuelva a degradarse.
- Sistema de versiones: este changelog, tags SemVer y un workflow que publica el Release al empujar un tag.

### Cambiado
- Framer Motion se usa con `LazyMotion` + `m`, y las features se cargan en un chunk diferido.
- La primera carga ya no tiene fundido de página. Las navegaciones posteriores usan un fundido CSS de 150 ms, en lugar de uno de 800 ms a pantalla completa.
- El título de la portada y los encabezados de Valuación, Bitácora, Simulador y Manifiesto son visibles desde el primer pintado.
- Reveals al hacer scroll:
  - solo en bloques destacados, con 16 px y 220 ms;
  - se quitaron de las tarjetas repetidas;
  - el contenido de Precios aparece una sola vez (antes se reanimaba al salir y volver a la pantalla).
- Springs blandos reemplazados por springs firmes, y escalonados limitados a 40 ms y 8 elementos.
- `AnimatePresence mode="wait"` reemplazado por `popLayout` en modales, pestañas y pasos.
- Barras de progreso: animan `scaleX` en vez de `width`.
- Halos con `blur-3xl` / `blur-[100px]` reemplazados por degradados radiales que se ven igual.
- Tarjetas de posición:
  - sin animación de entrada por tarjeta;
  - el hover cambia el borde y sube 1 px, en lugar de agrandar la sombra.
- Contenedores de página del dashboard: sin `slide-in` de 700 ms. Toda entrada de `tw-animate-css` dura 260 ms como máximo.
- Pestañas del widget Análisis: cada una se monta la primera vez que se abre, en vez de montarse las 7 al cargar.
- Tarjetas del dashboard: solo son `Reorder.Item` (con drag y layout) en el modo edición.
- Supabase y el `Toaster` de sileo se cargan diferidos en la portada.
- Las secciones bajo el pliegue de la portada usan `content-visibility: auto`.

### Corregido
- CLS de 0,28 en el dashboard: el footer arrancaba dentro de la pantalla y saltaba cuando cargaban los widgets.
- `transition: all` en los estilos del tour guiado.

### Eliminado
- `src/components/ui/animated-group.tsx`: no se usaba e incluía animaciones de `filter: blur` con springs de rebote largo.

## [1.0.0] - 2026-10-25

Primera versión con número. Reúne el producto tal como estaba en producción.

### Incluye
- Dashboard de patrimonio (cripto, CEDEARs, acciones, bonos y efectivo), con:
  - posiciones y transacciones;
  - análisis, exposición, heatmap, bonos, diagnóstico, auditoría y bitácora de operaciones;
  - simulador.
- Demo pública en `/dashmock`, herramientas gratuitas, blog y comparativas.
- Plan PRO con Mercado Pago y códigos de invitación.
- Sistema legal completo: 11 documentos en `/legal`, aviso de cookies con consentimiento real, aceptación explícita de los términos, formularios con número de caso y eliminación de cuenta íntegra.
- Suite end-to-end y de accesibilidad con Playwright, y CI en GitHub Actions.

[Sin publicar]: https://github.com/CRUFTYY/PRAGMA/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/CRUFTYY/PRAGMA/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/CRUFTYY/PRAGMA/releases/tag/v1.0.0
