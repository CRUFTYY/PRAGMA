# Prompt de Optimización Ultraligera para PRAGMA.investments

Usá este prompt **durante o inmediatamente después** de migrar `/preview-v2` y `/preview-v2/dashmock` a producción (`/` y `/dashmock`), para volver la aplicación lo más liviana, rápida y fluida posible (incluso sin aceleración por hardware) **sin reescribir el stack ni sacrificar motion graphics, diseño ni funcionalidades**.

> Copiá y pegá el bloque completo de abajo en una nueva conversación o al momento de encarar la pasada de rendimiento.

---

````markdown
Necesito hacer una pasada profunda de optimización de peso y rendimiento en **PRAGMA.investments** para que toda la aplicación se sienta **ultraligera** (incluso con aceleración por hardware desactivada y CPU 4× más lenta), **sin reescribir a Rust** y **manteniendo al 100% el diseño visual, los motion graphics, la accesibilidad, el Modo Privacidad, la precisión con `decimal.js` y todas las funcionalidades**.

## Skills y reglas obligatorias antes de tocar código
1. Leé y aplicá desde el arranque estas skills:
   - `ponytail` (nivel `full`: el cambio mínimo completo, sin sobreingeniería ni abstracciones innecesarias).
   - `modern-web-guidance` (ejecutar `search` y `retrieve` antes de escribir o refactorizar HTML/CSS/JS moderno en cliente).
   - `animation-performance` (mantener todo dentro del presupuesto de frame en propiedades compuestas).
   - `react-best-practices` (reducir waterfalls, achicar bundles, aislar re-renders y optimizar Server/Client boundaries).
   - `impeccable` (cuidar integridad visual, legibilidad, contraste y UX móvil/desktop).
   - `security-audit` en **modo guía** antes de diseñar los cambios y antes de cerrar la entrega.
2. Reglas inquebrantables del proyecto:
   - **JAMÁS borrar ni tocar destructivamente la base de datos**, ni exponer `.env`, credenciales o secretos.
   - Respetar al 100% `.claude/rules/performance.md` (incluyendo `<html data-perf="lite|full">`, `usePerfLite()`, `LCP` visible desde el primer pintado sin `opacity: 0`, prohibido `transition-all`, `AnimatePresence mode="wait"`, `motion.*` directo o `layout` en listas).
   - Todo cálculo financiero/monetario sigue en `decimal.js`.
   - Toda navegación que salga de la ruta actual sigue ejecutando la transición global de `PageTransitionProvider`.
   - Todo dato monetario respeta `privacyMode` de `SettingsContext`.
   - Basar las decisiones de limpieza siempre en el estado real del repo en ese momento (verificar con `git grep` antes de eliminar o consolidar cualquier paquete o archivo).

---

## Fase 0 — Línea base cuantitativa obligatoria (antes de editar nada)
Medí el estado inicial exacto para poder comparar **Antes vs. Después** con números reales:
1. Ejecutar `npm run lint` y `npm run typecheck` para confirmar partida limpia.
2. Ejecutar `npm run build` y guardar el reporte de **First Load JS** y tamaño de chunks por ruta (`/`, `/dashmock`, `/dashboard`, `/admin`, etc.).
3. Levantar `npx next start -p 3100` y ejecutar:
   - `node scripts/perf-measure.mjs baseline-lite.json` (sin GPU + CPU 4× más lenta)
   - `node scripts/perf-measure.mjs baseline-gpu.json --gpu`
4. Ejecutar `npx playwright test e2e/perf.spec.ts` para verificar cumplimiento actual del presupuesto de rendimiento.

---

## Fase 1 — Poda de dependencias muertas y consolidación de duplicados
Auditá `package.json` con `git grep` sobre `src/` y eliminá peso muerto o librerías duplicadas:
1. **Paquetes sin uso real en `src/`** (verificar primero con `git grep`):
   - `officegen` y `html2canvas` (si siguen en 0 usos, desinstalar).
   - Revisar si `@tsparticles/react`, `@tsparticles/slim`, `@paper-design/shaders-react`, `adm-zip` o `xml2js` quedaron huérfanos tras retirar la landing legacy o si solo pertenecen a rutas puntuales; remover todo lo que ya no se use.
2. **Consolidar sistema de notificaciones (toasts):**
   - Actualmente conviven `sileo` (trae runtime de Framer Motion completo y se usa en ~15 archivos) y `sonner` (otros ~15 archivos). Unificar en **una sola** librería liviana (o toast CSS/accessible propio ultra compacto), migrando todos los call sites sin perder feedback ni accesibilidad.
3. **Consolidar motores de animación:**
   - Eliminar `gsap` + `@gsap/react` (solo en `src/app/admin/components/admin-animations.tsx` y `src/components/dashboard/net-worth-hero.tsx`) y `animejs` (solo en `src/components/preview-v2/anime-blueprint-stage.tsx` y `src/components/preview-v2/smooth-scroll.ts`) reemplazando sus efectos con CSS/WAAPI puro o utilidades nativas que mantengan exactamente el mismo look & feel.
4. **Consolidar exportación a Excel (server-side):**
   - Evaluar unificar `xlsx-populate` (`src/app/api/export-diagnostic-premium/route.ts`) y `exceljs` (`src/app/api/export-diagnostic/route.ts`) en una sola librería para reducir peso de despliegue y superficie de mantenimiento.

---

## Fase 2 — Motion graphics nativos en compositor (CSS + WAAPI + View Transitions)
Mantener toda la fluidez, microinteracciones y personalidad visual bajando el runtime JS de animación al mínimo:
1. Consultar `modern-web-guidance` para usar patrones estándar actuales (`@starting-style`, transitions discretas, `Popover`/top-layer o CSS transitions con `opacity` y `transform`, scroll nativo suave).
2. Migrar progresivamente los usos simples de `framer-motion` (actualmente ~51 archivos para fades, reveals, modales, drawers, tabs, press states) a animaciones CSS / WAAPI que corran exclusivamente en el compositor (`transform` y `opacity`, `<= 220-260ms`, respetando `data-perf="lite"` y `prefers-reduced-motion`).
3. Dejar `<LazyMotion>` (`m.*`) únicamente donde haya gestos complejos, `Reorder` en modo edición del dashboard o interpolaciones que realmente no convengan en CSS/WAAPI puro; evitar cargar features de Motion en la carga inicial de la landing pública y rutas estáticas.
4. Verificar que todas las animaciones cumplan los tests estáticos de `e2e/perf.spec.ts` (sin `filter`, `width`, `box-shadow`, `top`/`left` animados).

---

## Fase 3 — Más Server Components (RSC) y fronteras `"use client"` mínimas
Reducir hidratación y JS enviado al navegador:
1. Auditar las páginas y layouts bajo `src/app/` marcados con `"use client"` (~25 archivos actualmente).
2. Convertir shells de página, contenedores estáticos, textos editoriales, headers de sección y fetches iniciales a **React Server Components**, bajando `"use client"` exclusivamente a las islas interactivas (formularios, filtros, toggles, gráficos).
3. Eliminar waterfalls de red en servidor y cliente usando `Promise.all` y `Suspense` con skeletons livianos sin `mix-blend-*` ni blur costoso.
4. Asegurar `cv-auto` (`content-visibility: auto`) en secciones largas bajo el pliegue de la landing y páginas públicas de marketing.

---

## Fase 4 — Code-splitting agresivo y carga bajo demanda
Que el usuario descargue únicamente lo que está viendo en pantalla:
1. **Exportadores y utilidades pesadas (solo `import()` dinámico al clic):**
   - `jspdf` (`src/lib/pdf-generator.ts`), `html-to-image` (reportes PDF y share cards), `papaparse` (`src/lib/csv-parsers.ts`) y `driver.js` (tour guiado) deben cargarse recién cuando el usuario dispara "Exportar PDF", "Compartir tarjeta", "Importar CSV" o "Iniciar tour".
2. **Gráficos (`recharts`):**
   - Cargar los componentes con `recharts` mediante `next/dynamic` (`ssr: false` si corresponde + skeleton de misma altura para `CLS = 0`).
   - En pestañas ocultas o vistas secundarias, montar cada gráfico recién al abrir la pestaña (lazy mount).
   - Donde un gráfico sea puramente geométrico y simple (sparklines, anillos/donuts de distribución, barras porcentuales), evaluar SVG/CSS puro si iguala exactamente el diseño visual y elimina decenas de KB de cliente.
3. **Auth y SDKs en rutas públicas:**
   - Confirmar que Supabase client, pasarelas de pago y dependencias autenticadas no entren en el bundle inicial de `/`.

---

## Fase 5 — Escalabilidad de DOM, listas grandes y re-renders
1. Verificar que tablas/listas de alto volumen (`Distribución de cartera`, `Bitácora de Tesis`, `Posiciones`, `Transacciones`, `Noticias`) usen paginación o windowing limpio y nunca monten cientos/miles de nodos DOM interactivos simultáneamente.
2. Confirmar que el árbol cliente respete los 3 sub-contextos aislados de `src/context/price-context.tsx` (`LivePricesContext`, `RatesContext`, `SettingsContext`) para que los ticks de precios en vivo no re-rendericen layout, sidebar, tesis ni gráficos que no dependen del tick.

---

## Fase 6 — Evaluación quirúrgica de Rust / WASM (solo si hay cuello de CPU real medido)
**NO reescribir la UI, el routing ni el backend a Rust.**
Únicamente si el profiling real detecta tareas CPU-bound bloqueantes en cliente (ej. simulaciones Monte Carlo de miles de iteraciones, frontera eficiente de Markowitz o parsing masivo de >50.000 filas CSV), proponer compilar **solo esa función numérica pura** a WASM vía Rust detrás de un Web Worker, manteniendo intactos Next.js, Vercel y el diseño.

---

## Fase 7 — Verificación final obligatoria (Antes vs. Después)
1. Ejecutar:
   - `npm run lint`
   - `npm run typecheck`
   - `npm run build`
   - `npx playwright test e2e/perf.spec.ts`
   - `npx next start -p 3100` + `node scripts/perf-measure.mjs after-lite.json` + `node scripts/perf-measure.mjs after-gpu.json --gpu`
2. Validar visualmente e interactivamente en navegador (desktop `1440px` y móvil `390px`, incluyendo modo `lite` y `full`, modo privacidad, búsqueda y paginaciones) con 0 errores de consola/red y 0 overflow horizontal.
3. Correr revisión enfocada de `security-audit` (modo guía) sobre todo lo modificado y ejecutar `graphify update .`.
4. **Reporte final obligatorio:** entregar una tabla comparativa exacta **Antes vs. Después** con datos medidos:
   - First Load JS por ruta principal (`/`, `/dashmock`, `/dashboard`).
   - FPS medio y mínimo, frames perdidos, pintado/composición por frame, LCP, INP, CLS, TBT y nodos DOM (`lite` sin GPU + CPU 4× y `--gpu`).
   - Lista exacta de dependencias eliminadas/consolidadas y archivos tocados.
   - Si esta pasada forma parte del corte de versión, actualizar `CHANGELOG.md` de forma técnica, forense y exhaustiva (con comparativas y diagramas Mermaid) sin resumir por arriba.
````
