# Changelog

Todos los cambios relevantes de PRAGMA.investments se registran en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [Versionado Semántico](https://semver.org/lang/es/):

- **MAJOR** (`2.0.0`): cambios que rompen algo para el usuario o los datos, por ejemplo una migración no retrocompatible o una funcionalidad que se retira.
- **MINOR** (`1.2.0`): funcionalidades nuevas o mejoras visibles que no rompen nada.
- **PATCH** (`1.1.1`): correcciones de errores.

Cada versión tiene un tag `vX.Y.Z` en GitHub y un Release con estas mismas notas. El proceso está en la sección "Versiones" del README.

## [Sin publicar]

## [2.0.0] - 2026-12-13

Gran migración arquitectónica y visual a producción (**Obsidian Editorial v2.0.0**). Promueve el sistema editorial de `/preview-v2` y `/preview-v2/dashmock` como identidad única en la portada (`/`), la demo interactiva (`/dashmock/*`), todo el bloque público (`(marketing)/*`), el acceso (`/auth`) y el dashboard protegido en producción (`/dashboard/*`), preservando al 100% la lógica financiera determinista con `decimal.js`, la paridad funcional completa de usuario y las cotizaciones vivas del mercado argentino.

### Arquitectura de Diseño y Topología de Rutas

```mermaid
flowchart TD
    Root["RootLayout (src/app/layout.tsx)<br/>Lora · Inter · IBM Plex Mono<br/>Obsidian Editorial (#080a09) + preview-v2.css"]
    Prov["Providers (src/components/providers.tsx)<br/>LazyMotion · MotionConfig (lite/full) · PageTransitionProvider único"]

    Root --> Prov
    Prov --> Home["/ (src/app/page.tsx)<br/>LandingV2 + Live Market SSR + Footer"]
    Prov --> Mkt["(marketing)/* (layout.tsx)<br/>MarketingShell + PushDownDrawer (mode='subpage')"]
    Prov --> Demo["/dashmock/* (_render-dashmock.tsx)<br/>DashMockV2 + 13 subrutas + /settings"]
    Prov --> Dash["/dashboard/* (DashboardShell)<br/>DashboardNav · TopHeader · NetWorthHero · Widgets"]
    Prov --> Auth["/auth (src/app/auth/page.tsx)<br/>Acceso OAuth/Email Obsidian Editorial"]
    Prov --> Redir["/preview-v2 & /preview-v2/dashmock<br/>Redirects permanentes a / y /dashmock"]

    Mkt --> Pricing["/pricing · /faq · /herramientas · /blog · /comparativas · /legal · /contact"]
```

### Cascada de Datos Reales del Mercado Argentino en SSR

```mermaid
flowchart LR
    subgraph Providers["Fuentes Externas (Server-Side Only)"]
        Dolar["DolarAPI<br/>Oficial · Blue · MEP · CCL · Cripto"]
        Bon["Bonistas / Yahoo Finance<br/>AL30D.BA · GD30D.BA"]
        Glob["Yahoo Finance / Finnhub<br/>BINANCE:BTCUSDT · SPY · NVDA"]
    end

    Cache["src/lib/live-landing-market.ts<br/>fetchLiveLandingMarket()<br/>Promise.allSettled · Timeout 2000ms<br/>globalThis cache (TTL 5 min) + fallback determinista"]

    Dolar --> Cache
    Bon --> Cache
    Glob --> Cache

    Cache --> Hero["/ (LandingV2)<br/>Ticker Tape · Hero USD/ARS · Bonos · Simulador · PRO ARS"]
    Cache --> Drawer["PushDownDrawer<br/>Cotizaciones MEP / CCL / Blue en / y (marketing)/*"]
    Cache --> DashDemo["/dashmock/* (DashMockV2)<br/>Strip 'Dólar en vivo' + Effective MEP + Arbitraje CEDEAR"]

    LiveCtx["RatesContext (useRates)<br/>Cotizaciones en vivo dentro del Dashboard"] --> ProdHdr["/dashboard/*<br/>TopHeader (MEP/CCL/Blue) + DolarTicker lateral"]
```

### Interacción Push-Down Drawer y Transiciones Globales

```mermaid
sequenceDiagram
    actor U as Usuario
    participant H as Header (Landing / MarketingShell)
    participant D as PushDownDrawer (#pv2-push-drawer)
    participant S as Contenido (.pv2-push-stage)
    participant P as PageTransitionProvider (providers.tsx)

    U->>H: Clic en botón "Menú"
    H->>D: Renderiza panel 3 columnas (Secciones, Rutas, Acciones + Dólar AR)
    D-->>H: ResizeObserver mide altura real (H)
    H->>S: Aplica inert + translate3d(0, H px, 0) en compositor
    U->>D: Esc / Clic en velo / "Cerrar" o enlace
    D->>S: Restaura translate3d(0, 0, 0) y foco en botón Menú
    U->>P: Clic en cualquier enlace de cambio de ruta
    P->>P: Cortina global única #050706 (280ms, respeto data-perf='lite')
```

### Comparativa Técnica: v1.1.0 vs v2.0.0

| Dimensión | v1.1.0 | v2.0.0 (Obsidian Editorial) |
| :--- | :--- | :--- |
| **Sistema tipográfico global** | `Hanken Grotesk` únicamente en root; `Lora`/`IBM Plex Mono` aisladas en `/preview-v2` | `Lora` (`--font-pv2-editorial`), `Inter` (`--font-pv2-sans`) e `IBM Plex Mono` (`--font-pv2-mono`) unificados en `src/app/layout.tsx` |
| **Superficie y paleta** | Negro `#000`/`zinc-900` con gradientes emerald difusos | Fondo obsidiana `#080a09` (`--pv2-bg`), superficies `#101312`/`#161a18` y filetes de cabello (`--pv2-line`) |
| **Portada pública (`/`)** | Landing legacy en `src/app/(marketing)/page.tsx` con `LandingNav` clásico | `src/app/page.tsx` con `LandingV2`, ticker y simulador con mercado argentino en vivo y `PushDownDrawer` |
| **Demo interactiva (`/dashmock`)** | Shell legacy acoplado a `DashboardNav` y datos fijos | `DashMockV2` completo vía `_render-dashmock.tsx` en 13 subrutas + `/dashmock/settings` en Obsidian Editorial |
| **Header de subpáginas** | `LandingNav` flotante independiente | `MarketingShell` unificado con `PushDownDrawer mode="subpage"`, estado auth diferido y CTA `.pv2-btn-white` |
| **Dashboard real (`/dashboard/*`)** | Tarjetas `zinc-900/60`, glow GSAP por puntero en Hero y leyenda larga | `.pv2-dash-stage`, `.pv2-dash-well`, strip MEP/CCL/Blue en `TopHeader`, donut top-8+`Otros` con paginación (10/pág) y 100% paridad de acciones/confirmaciones |
| **Modo Privacidad** | Puntos literales `••••••` en `PrivacyMask` y `NumberTicker` | Desenfoque óptico unificado (`blur-[5px]`/`blur-[6px]` + `[data-privacy='true'] .pv2-sensitive`) |
| **Tarjeta PRO & `/pricing`** | Gradiente verde brillante + partículas Canvas (`Sparkles`) | Marco `.pv2-pro-frame` + `.pv2-panel-pro` con insignia sólida `Recomendado`, CTA `.pv2-btn-white`, sin partículas canvas ni glows neon |
| **Arquitectura Next.js 16** | Exports `posts` y `comparativas` dentro de archivos `page.tsx`; `supabaseAdmin` top-level | Datos extraídos a `src/lib/blog-posts.ts` y `src/lib/comparativas-data.ts`; `getSupabaseAdmin()` lazy y guards fail-closed para build/preview |

### Agregado
- **Portada unificada en producción (`src/app/page.tsx`):** Consolida verificación SSR de sesión (`createClient().auth.getUser()` → `redirect('/dashboard')`), Schema.org JSON-LD `SoftwareApplication`, `getPublicPricingSettings()`, `fetchLiveLandingMarket()`, `LandingV2` y `Footer`.
- **Servicio server-side de mercado vivo (`src/lib/live-landing-market.ts`):** Exporta `fetchLiveLandingMarket()` combinando `fetchDolarRates()` y `getBulkPrices(['BINANCE:BTCUSDT', 'SPY', 'NVDA', 'AL30D.BA', 'GD30D.BA'])` mediante `Promise.allSettled`, límite estricto de 2.000 ms, caché compartida en `globalThis.__pragmaLandingMarketCache` (TTL 5 min) y respaldo determinista si algún proveedor falla.
- **Shell de navegación marketing (`src/components/landing/marketing-shell.tsx`):** Cabecera fija Obsidian Editorial para todas las subrutas `(marketing)` con detección diferida de sesión Supabase (`Ir al dashboard` vs `Crear cuenta`) y cajón Push-Down.
- **Cajón Push-Down reutilizable (`src/components/preview-v2/push-down-drawer.tsx`):** Despliegue físico en compositor (`transform: translate3d`) con prop `mode?: 'landing' | 'subpage'`, `dolarRates` dinámicas y `showRightRailOffset`, soporte `ResizeObserver`, `inert` sobre el stage empujado, cierre por Escape/backdrop y restauración de foco.
- **Helper SSR compartido para la demo (`src/app/dashmock/_render-dashmock.tsx`):** Inyecta `liveMarket.dolarRates`, `isLiveRates` y `initialStressMode` (`demo | worst | empty | one | huge`) en todas las rutas `/dashmock/*`.
- **Módulos puros de contenido (`src/lib/blog-posts.ts` y `src/lib/comparativas-data.ts`):** Desacoplan tipos y datasets del árbol de rutas App Router para compatibilidad estricta con Next.js 16.
- **Tira cambiaria en vivo en el dashboard real (`src/components/dashboard/top-header.tsx`):** Indicador `MEP · CCL · Blue` en tiempo real desde `useRates()` (`bolsa?.venta ?? mep?.venta`, `contadoconliqui?.venta ?? ccl?.venta`, `blue?.venta`).
- **Leyenda paginada en distribución patrimonial (`src/components/dashboard/allocation-chart.tsx`):** Gráfico donut anclado arriba con agrupación determinista vía `decimal.js` (top 8 activos + `Otros`) y paginación en grilla de 10 ítems por página (`Anterior` / `Siguiente`) para carteras extensas.
- **Guía técnica de optimización (`docs/guides/PROMPT_OPTIMIZACION_ULTRALIGERA.md`):** Documentada e indexada en `docs/README.md`.

### Cambiado
- **Sistema de diseño global (`src/app/layout.tsx`, `src/app/globals.css`, `src/app/preview-v2/preview-v2.css`):** Unificación total de tokens `--color-app`, `--color-surface`, `--color-surface-2`, `--widget-*`, `--nav-*`, `[data-perf="lite"]`, `pv2-root`, `data-pv2-theme="dark"` y fuentes Google (`Lora`, `Inter`, `IBM Plex Mono`).
- **LandingV2 (`src/components/preview-v2/landing-v2.tsx`):** Integración en vivo de tipos de cambio en Ticker Tape, hero card, tarjetas split USD/ARS, cotizaciones `AL30D`/`GD30D`, tasa MEP del simulador (vía `Decimal`), cálculo `proArsEstimate` al dólar cripto y actualización de enlaces internos a `/` y `/dashmock`.
- **Demo interactiva (`src/components/preview-v2/dashmock-v2.tsx`, `src/app/dashmock/layout.tsx` y 13 páginas en `src/app/dashmock/*`):** `DashMockV2` acepta `initialRoute`, `liveDolarRates` e `isLiveRates`; `/dashmock/layout.tsx` utiliza `PreviewThemeProvider`; `/dashmock/settings/page.tsx` preserva `<EffectsSetting />` estilizado con `.pv2-dash-panel`.
- **Rutas heredadas de preview (`src/app/preview-v2/page.tsx`, `src/app/preview-v2/dashmock/page.tsx`, `src/app/preview-v2/layout.tsx`):** Redirección directa hacia `/` y `/dashmock` con metadatos `noindex, nofollow`.
- **Dashboard real en producción (`/dashboard/*`) con paridad funcional íntegra:**
  - `src/components/dashboard/dashboard-shell.tsx`: Expone `data-privacy={privacyMode ? 'true' : 'false'}` conectado a `useSettings()`.
  - `src/components/dashboard/dashboard-nav.tsx`: Rediseño obsidiana de barra lateral y drawer móvil Radix manteniendo los 13 enlaces (`id="tour-nav-*"`), secciones, estado admin, `DolarTicker`, `LogoutButton`, reinicio de tour guiado (`id="tour-restart-button"`) y banner PRO sobrio (`#0e1712`).
  - `src/components/dashboard/top-header.tsx`: Preserva selector multi-portafolio, toggles de visibilidad por clase (`STOCK`/`ETF`/`CRYPTO`/`FIAT`), dropdown de notificaciones con badge, exportación `PDF`/`CSV`/`JSON`, botón `+ Operación` (`id="tour-add-transaction"` → `QuickAddModal`) y `GlobalSettingsModal` (incluyendo confirmación textual `'ELIMINAR'` para borrado de cuenta y cancelación de suscripción).
  - `src/components/dashboard/net-worth-hero.tsx`: Adopta `.pv2-dash-stage`, elimina bucles `gsap`/`@gsap/react` dependientes de puntero, y mantiene `NumberTicker`, switch `USD`/`ARS`, botón de privacidad, `Total Invertido`, `ROI`, `P/L` y `Variación` (`1D`/`7D`/`1M` + CTA PRO).
  - `src/components/dashboard/dolar-ticker.tsx`, `widget-card.tsx` y `upgrade-prompt.tsx`: Armonizados a `.pv2-dash-well`, `.pv2-dash-panel` y barra superior obsidiana con botón `.pv2-btn-white`.
- **Modo Privacidad óptico (`src/components/ui/privacy-mask.tsx` y `src/components/ui/number-ticker.tsx`):** Reemplazo uniforme de `••••••` por desenfoque CSS (`blur-[5px]` / `blur-[6px] opacity-65 select-none`) respetando `aria-label` accesible y ancho tabular estable.
- **Páginas secundarias, Pricing, Auth y Footer (`src/app/(marketing)/layout.tsx`, `src/components/footer.tsx`, `src/app/auth/page.tsx`, `src/components/ui/pricing-section.tsx`):** Unificación a Obsidian Editorial preservando enlaces legales obligatorios (Res. SCI 424/2020 `Botón de arrepentimiento`, `Botón de baja`, `CookiePreferencesButton`), flujo completo de referidos y checkout de Mercado Pago (`CheckoutLegalNote`).

### Corregido
- **Violación de exports en Next.js 16:** Corregido el error de compilación TypeScript en `next build` causado por exportar `posts` y `comparativas` desde archivos `page.tsx`; actualizados todos los consumidores (`sitemap.ts`, `blog/page.tsx`, `blog/[slug]/opengraph-image.tsx`, `comparativas/page.tsx`, `comparativas/[slug]/opengraph-image.tsx` y `autor/elias-mateo/page.tsx`).
- **Crash de `collectPageData` en build sin secretos:** Diferida la creación de `supabaseAdmin` en `src/app/api/webhook/mp/route.ts` dentro de `getSupabaseAdmin()` para evitar fallo en tiempo de importación cuando las variables de Supabase no están definidas durante el build.
- **Manejo fail-closed sin credenciales en preview/build local (`src/middleware.ts`, `src/lib/supabase-server.ts`, `src/lib/supabase.ts`):** Previene errores HTTP 500 en `/`, `/pricing` y `/auth` cuando no existen variables Supabase en local, manteniendo bloqueo estricto (redirect a `/`) para cualquier acceso a `/dashboard/*` y `/admin/*`.
- **Regla ESLint `no-restricted-syntax` (`src/components/ui/number-ticker.tsx`):** Reemplazado `transition-all` por `transition-[filter,opacity]` para cumplir el presupuesto de rendimiento sin aceleración por hardware.
- **Tipado de cotizaciones en cabecera (`src/components/dashboard/top-header.tsx`):** Corregido el acceso a `.venta` sobre objetos `DolarRate` de `RatesContext`.

### Eliminado
- `src/app/(marketing)/page.tsx`: Eliminada para ceder la ruta raíz `/` a `src/app/page.tsx` sin conflicto de rutas paralelas en App Router.
- `gsap` + `@gsap/react` pointer-follow loop en `src/components/dashboard/net-worth-hero.tsx`: Sustituido por gradiente radial estático sin costo por frame.
- Canvas de partículas `Sparkles` y glows radiales de `mix-blend-mode: screen` en `src/components/ui/pricing-section.tsx`.
- Enmascaramiento por caracteres `••••••` en `PrivacyMask`, `NumberTicker` y el dropdown de portafolios de `TopHeader`.
- Puntos decorativos pulsantes/verdes en encabezados de `widget-card.tsx` y botones con sombreado neón.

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

[Sin publicar]: https://github.com/CRUFTYY/PRAGMA/compare/v2.0.0...HEAD
[2.0.0]: https://github.com/CRUFTYY/PRAGMA/compare/v1.1.0...v2.0.0
[1.1.0]: https://github.com/CRUFTYY/PRAGMA/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/CRUFTYY/PRAGMA/releases/tag/v1.0.0
