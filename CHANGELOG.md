# Changelog

Todos los cambios relevantes de PRAGMA.investments se registran en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [Versionado Semántico](https://semver.org/lang/es/):

- **MAJOR** (`2.0.0`): cambios que rompen algo para el usuario o los datos, por ejemplo una migración no retrocompatible o una funcionalidad que se retira.
- **MINOR** (`1.2.0`): funcionalidades nuevas o mejoras visibles que no rompen nada.
- **PATCH** (`1.1.1`): correcciones de errores.

Cada versión tiene un tag `vX.Y.Z` en GitHub y un Release con estas mismas notas. El proceso está en la sección "Versiones" del README.

## [Sin publicar]

## [2.2.0] - 2026-12-13

Reconstrucción nativa integral de las secciones operativas restantes (**Deep Argentina**, **Riesgo y Simulador**, **Noticias + Lector Editorial EN→ES**, **Diagnóstico Financiero**, **Detector de Fugas independiente**, **Tutorial Guiado** y **Consola de Administración `/admin/*`**), eliminando por completo las vistas heredadas tipo copy-paste y unificando cada pantalla bajo los principios, gráficos, precisión (`decimal.js`) y sistema **Obsidian Editorial**.

### Arquitectura Unificada de Módulos Reconstruidos

```mermaid
flowchart TD
    Root["Obsidian Editorial Design System<br/>#080a09 · #101312 · pv2-dash-panel · CHART_STYLE · Lora / Inter / IBM Plex Mono"]

    Root --> Deep["Deep Argentina (/dashboard/analysis)<br/>GapHistoryChart · ArbitrageCalculator · InflationVsDollarChart (UVA) · DividendCard"]
    Root --> Risk["Riesgo y Simulador (/dashboard/analytics)<br/>AnalyticsWorkspaceTabs -> RiskSimulatorView + Terminal por Activo"]
    Root --> News["Noticias y Lector (/dashboard/news -> /dashboard/news/[uuid])<br/>DashboardNewsClient + ArticlePageClient (EN->ES · Serif/Sans/Mono · A-/A+)"]
    Root --> Diag["Diagnóstico Integral (/dashboard/diagnostic)<br/>DiagnosticView 4 Tabs: Flujo/Calendario · Movimientos · Billeteras · Comercio"]
    Root --> Leaks["Detector de Fugas (/dashboard/leak-finder)<br/>Ítem dedicado en Sidebar · AreaChart Compuesto 20a · Presets y Toggles"]
    Root --> Tour["Tutorial Guiado (OnboardingTour)<br/>tour-styles.css Obsidian + OMNI_REGISTRY voseo actualizado"]
    Root --> Admin["Consola Admin (/admin/*)<br/>Layout Obsidian · KPIs · Charts · Users · Payments · Pricing · Invitations"]
```

### Flujo de Lectura Editorial, Traducción y Personalización Tipográfica

```mermaid
sequenceDiagram
    actor U as Usuario
    participant H as Resumen / Noticias (/dashboard/news)
    participant R as Lector PRAGMA (/dashboard/news/[uuid])
    participant A as /api/news/article & /api/news/translate

    U->>H: Clic en titular (Reseña principal, grilla o tira en Resumen)
    H->>R: Navegación interna vía Next Link (PageTransitionProvider)
    R->>A: GET /api/news/article?url=...
    A-->>R: HTML sanitizado (DOMParser) + autor + fecha + descripción
    U->>R: Ajusta tipografía (Serif / Sans / Mono) y tamaño (A- / A+)
    U->>R: Pulsa "Traducir ES"
    R->>A: POST /api/news/translate (title, description, content)
    A-->>R: Contenido traducido al español manteniendo estructura HTML
```

### Matriz de Rediseño Desde Cero (Legacy Copy-Paste -> Nativo Obsidian `v2.2.0`)

| Sección | Estado Previo (`v2.1.0`) | Reconstrucción Nativa (`v2.2.0`) | Archivo Principal |
|---|---|---|---|
| Noticias & Lector | Tarjetas básicas que abrían enlace externo directo a Yahoo | Feed editorial con nota destacada, fuentes `Verificadas`, y apertura directa en **Lector PRAGMA** (`/dashboard/news/[uuid]`) con **Traductor EN → ES**, tamaño `A-/A+` y selector **`Serif / Sans / Mono`** | `src/components/dashboard/news/dashboard-news-client.tsx` · `article-page-client.tsx` |
| Deep Argentina | Tarjetas legacy oscuras (`zinc-900`) copiadas de v1 | `GapHistoryChart` (Oficial/MEP/CCL/Blue), `ArbitrageCalculator` (chips populares + 250+ ratios `CEDEARS` con `Decimal.js`), `InflationVsDollarChart` (UVA vs Blue vs Oficial base 100) y `DividendCard` en estandarizado `CHART_STYLE` | `src/components/dashboard/gap-history-chart.tsx` · `arbitrage-calculator.tsx` · `inflation-vs-dollar-chart.tsx` |
| Riesgo y Simulador | Terminales per-ticker legacy sin vista agregada de estrés/riesgo | `AnalyticsWorkspaceTabs` con modo **Riesgo y Simulador** (`Sharpe`, `Exceso vs S&P 500`, `Max Drawdown`, `Volatilidad`, Backtesting 1A vs SPY/BTC, **Simulador macro sobre posiciones reales**, `CoherenceRadarSculptural` en 5 ejes, Proyección compuesta) + **Terminal por Activo** | `src/components/dashboard/analytics/risk-simulator-view.tsx` · `dashmock-widgets.tsx` |
| Diagnóstico Financiero | Componente monolítico de ~1.900 líneas saturado de widgets simultáneos | Reconstruido desde cero (~550 líneas) en **4 KPIs** + barra de período/moneda/Auto-Sync/Barrido + **4 pestañas progresivas** (`Resumen y Flujo`, `Movimientos`, `Billeteras`, `Actividad Comercial`) | `src/components/dashboard/diagnostic/diagnostic-components.tsx` |
| Detector de Fugas | Mezclado bajo Diagnóstico | Separado con ruta dedicada en Sidebar (`Detector de Fugas`, `tour-nav-leaks`), **gráfico compuesto a 20 años (`AreaChart`)**, toggles por gasto y presets rápidos | `src/app/dashboard/leak-finder/page.tsx` · `dashboard-nav.tsx` |
| Tutorial Guiado | Estilos neón con puntos verdes parpadeantes y descripciones antiguas | Tema puro Obsidian (`#101312`, botón blanco `#f8faf8`, serif `Lora`) y `OMNI_REGISTRY` actualizado en voseo sobre cada vista real | `src/components/dashboard/tour-styles.css` · `onboarding-tour.tsx` |
| Consola Admin (`/admin/*`) | Tarjetas `zinc-900` / `bg-slate-900` heredadas de v1 con `backdrop-blur-3xl` e `<img>` | Sidebar Obsidian de `240px`, `<Image />`, `pv2-dash-panel`, gráficos (`UserGrowthChart`, `RevenueChart`, `ActivityAverageChart`) y tablas uniformes en `/admin`, `users`, `payments`, `pricing`, `invitations` | `src/app/admin/layout.tsx` · `src/app/admin/*.tsx` |

### Agregado
- `src/components/dashboard/analytics/risk-simulator-view.tsx` y `analytics-workspace-tabs.tsx`: vista integral de Riesgo Cuantitativo y Simulador Macro de estrés sobre posiciones reales (`decimal.js` + `/api/analytics/benchmark` + `calculateCompoundInterest`), alternable con `Terminal por Activo`.
- Acceso dedicado al **Detector de Fugas** en el menú principal (`tour-nav-leaks` dentro de `DashboardNav`), junto con gráfico de costo de oportunidad compuesto a 20 años, presets rápidos y casillas activar/desactivar por fuga en `src/app/dashboard/leak-finder/page.tsx`.
- Selector de familia tipográfica (**Serif / Sans / Mono**) persistido en `localStorage` (`pragma_reader_font`) y escala extendida hasta `xl` en el lector integrado `src/app/dashboard/news/[uuid]/article-page-client.tsx`.
- Soporte de ejes dinámicos (`axes` prop + hints por dimensión) en `CoherenceRadarSculptural` (`src/components/preview-v2/dashmock-widgets.tsx`) manteniendo compatibilidad total con `/dashmock`.

### Cambiado
- `src/components/dashboard/news/dashboard-news-client.tsx` y `dashboard-live-view.tsx`: reemplazo de enlaces externos directos hacia Yahoo por navegación interna a PRAGMA Article Reader (`/dashboard/news/[uuid]?src=...`) con nota editorial destacada, filtro de fuentes `Verificadas` y miniaturas optimizadas.
- `src/app/dashboard/news/[uuid]/article-page-client.tsx`: migración completa a estética Obsidian Editorial conservando `/api/news/article`, sanitización HTML, barra de progreso de lectura, copiado de enlace y traducción en vivo **EN → ES** (`/api/news/translate`).
- `src/components/dashboard/gap-history-chart.tsx`, `arbitrage-calculator.tsx`, `inflation-vs-dollar-chart.tsx`, `dividend-card.tsx` y `src/app/dashboard/analysis/page.tsx`: reconstrucción nativa completa con `CHART_STYLE`, grillas de 12 columnas, selectores de período (`90D`/`180D`/`1A`), cálculo implícito con `Decimal.js` sobre el padrón completo de `CEDEARS` y tasas en vivo.
- `src/components/dashboard/diagnostic/diagnostic-components.tsx`: reescritura limpia desde cero organizando los 10 server actions existentes (`addExpense`, `updateExpense`, `deleteExpense`, `sweepToLiquidity`, `addCommercialProduct`, `updateCommercialProduct`, `deleteCommercialProduct`, `addDiagnosticWallet`, `deleteDiagnosticWallet`, `setDiagnosticSyncPref`) y descarga Excel en 4 pestañas claras sin sobrecarga visual.
- `src/components/dashboard/tour-styles.css` y `onboarding-tour.tsx`: actualización visual Obsidian del tour de bienvenida y sincronización de anclajes reales (`#tour-coherence-radar`, `#tour-nav-leaks`, etc.).
- `src/app/admin/layout.tsx`, `src/components/admin/admin-nav.tsx`, `src/app/admin/page.tsx`, `users/page.tsx`, `payments/page.tsx`, `pricing/page.tsx`, `invitations/page.tsx`, `user-growth-chart.tsx`, `revenue-chart.tsx` y `activity-chart.tsx`: unificación completa del panel administrativo sobre tokens Obsidian Editorial sin alterar guardas `ADMIN_EMAIL` ni consultas Prisma.

### Corregido
- Eliminación de enlaces rotos fuera de PRAGMA en el flujo de Noticias (restaurando acceso directo al visor editorial con traductor integrado desde Resumen y `/dashboard/news`).
- Eliminación de sincronizaciones `setState` dentro de `useEffect` en `RiskSimulatorView` y `ArbitrageCalculator`, alcanzando **0 errores y 0 advertencias ESLint** en los 20 archivos nuevos/reconstruidos.
- Reemplazo de etiquetas `<img>` planas por `<Image />` de Next.js en `src/app/admin/layout.tsx` y remoción de indicadores parpadeantes (`animate-pulse`) en `tour-styles.css` y `/admin/users`.

### Eliminado
- Layout monolítico sobrecargado previo de `DiagnosticView` (reemplazado por arquitectura modular de 4 pestañas con revelación progresiva).
- Tarjetas y estilos heredados `bg-slate-900` / `bg-zinc-900` / gradientes neón en `/admin/*`, Deep Argentina (`src/components/dashboard/*`) y `tour-styles.css`.
- Tab redundante de *Detector de fugas* dentro de `DashboardSectionTabs` (`diagnostico`) al promoverse como sección propia en `DashboardNav`.

## [2.1.0] - 2026-12-13

Paridad arquitectónica y visual completa del **Dashboard en Producción (`/dashboard/*`) con Obsidian Editorial (`/dashmock`)**. Reconstruye integralmente el cockpit operativo de usuarios autenticados combinando la interfaz de `DashMockV2` con datos reales de Supabase (PostgreSQL + RLS), cotizaciones de dólar e instrumentos en vivo (`PriceProvider` + `/api/market/*`), cálculo determinista en precisión financiera (`decimal.js`) y todas las confirmaciones, exportaciones, alertas y controles de producción.

### Arquitectura de Datos Reales vs. Presentación Obsidian Editorial

```mermaid
flowchart TD
    subgraph AuthData["Capa Autenticada (Supabase + RLS + SSR)"]
        DBPort["portfolios & transactions"]
        DBTheses["investment_theses & assets"]
        DBNotif["notifications & profiles"]
    end

    subgraph Engine["Motor Financiero y Contexto Reactivo"]
        PriceCtx["SettingsContext (displayCurrency · privacyMode · preferredFx)<br/>LivePricesContext · RatesContext (Dólar Oficial/MEP/CCL/Blue)"]
        Metrics["usePortfolioMetrics (double-pass: stable charts + live KPIs)<br/>usePortfolioVariations (1D · 7D · 30D)"]
        Presenter["src/lib/dashboard-presenter.ts (decimal.js)<br/>buildClassBreakdown · toSculpturalRingRows · computeCompositeHealth<br/>normalizeSearch · tokenizeQuery · extractHighlightSnippet"]
    end

    subgraph Cockpit["Obsidian Editorial /dashboard/*"]
        Shell["DashboardNav (Sidebar 240px/68px + Bottom Bar móvil + Drawer)<br/>TopHeader (Dólar en vivo · Selector Portafolio · USD/ARS · Export PDF/CSV/JSON)"]
        Cmd["DashboardCommandPalette (Ctrl/⌘ + K)<br/>Tesis Supabase · Activos · 13 Vistas · Acciones rápidas"]
        Hero["DashboardLiveView (/dashboard)<br/>Stage Hero + Curva vs S&P 500 (/api/analytics/benchmark)<br/>PragmaMetallicCard · AllocationRingSculptural · Salud · Noticias"]
        Tabs["DashboardSectionTabs<br/>Cartera (Posiciones · Bonos · Mapa · Exposición · Ops)<br/>Gobernanza (Bitácora Tesis · Trading)<br/>Diagnóstico (Diagnóstico · Fugas · PRO)"]
    end

    DBPort --> Metrics
    DBTheses --> Hero
    DBTheses --> Cmd
    DBNotif --> Shell
    PriceCtx --> Metrics
    Metrics --> Presenter
    Presenter --> Hero
    Presenter --> Shell
    Shell --> Cmd
    Hero --> Tabs
```

### Flujo de Búsqueda Inteligente (`Ctrl+K` / `⌘K`), Moneda Global y Exportaciones

```mermaid
sequenceDiagram
    actor U as Usuario Autenticado
    participant H as TopHeader (Desktop & Mobile)
    participant C as SettingsContext (localStorage)
    participant P as DashboardCommandPalette
    participant S as Supabase RLS + /api/news

    U->>H: Pulsa Ctrl+K / ⌘K o botón Buscar
    H->>P: Abre paleta modal
    P->>S: Lazy-load de investment_theses & transactions (RLS)
    U->>P: Escribe frase libre (ej. "tesis extensa")
    P-->>U: Coincidencia insensible a tildes con extractHighlightSnippet()
    U->>P: Selecciona tesis o activo
    P-->>U: Navega a /dashboard/audit?q=... o /dashboard/positions?symbol=...

    U->>H: Cambia switch USD / ARS
    H->>C: setDisplayCurrency('ARS' | 'USD')
    C-->>H: Actualiza totales de dropdown y TopHeader
    C-->>U: Recalcula Hero Net Worth, Curva S&P 500, Tarjeta Metálica y Anillo
```

### Matriz de Paridad Funcional (Producción v1/v2.0 -> Obsidian v2.1.0)

| Módulo / Funcionalidad | Origen Producción | Implementación en `v2.1.0` | Estado |
|---|---|---|---|
| Selección de portafolio + visibilidad por clase | `TopHeader` dropdown (`portfolios`, `setHiddenClasses`) | Popover unificado en `header` accesible en desktop y móvil (`< lg`) | Preservado 100% |
| Moneda global (`USD` / `ARS`) | Estado local en `DashboardLiveView` | `SettingsContext.displayCurrency` compartido entre Header, Sidebar y Resumen | Mejorado |
| Buscador global inteligente (`Ctrl+K` / `⌘K`) | N/A en producción (sólo en `/dashmock`) | `DashboardCommandPalette` conectado a Supabase `investment_theses` y `transactions` | Agregado |
| Resumen patrimonial + Tarjeta Metálica | `NetWorthHero` + `DashboardGrid` legado | `DashboardLiveView` (`.pv2-dash-stage`, `NumberFlow`, `PragmaMetallicCard`, `AllocationRingSculptural`) | Reconstruido |
| Comparativa histórica vs. S&P 500 | Widget aislado | Gráfico `ComposedChart` (`7D/30D/90D/1A`) alimentado por `/api/analytics/benchmark` | Reconstruido |
| Simulador macroeconómico (`SimulatorPanel`) | Botón en sidebar + panel | Toggle directo en cabecera de Resumen (`Simular escenario`) + sincronización en vivo | Preservado 100% |
| Exportación PDF, CSV y JSON | Menú en `TopHeader` + `PdfReportTemplate` | `#pdf-report-payload` oculto + dropdown Obsidian `Exportar` (`Reporte PDF`, `CSV`, `JSON`) | Preservado 100% |
| Noticias de mercado del portafolio | Sólo `/dashboard/news/[uuid]` o widget | Ruta completa `/dashboard/news` (`DashboardNewsClient`) + tira viva en Resumen vía `/api/news` | Agregado |
| Bitácora de Tesis y Auditoría | `/dashboard/audit` con tabla legada `assets` | Consulta unificada a `investment_theses` + fallback `assets`, `?q=` URL prefill y búsqueda en vivo | Mejorado |
| Tour guiado, Onboarding y Confirmaciones | `#tour-*`, `NewUserOnboarding`, `'ELIMINAR'` | Todos los `#tour-*` anclados dinámicamente al viewport visible + modales intactos | Preservado 100% |

### Agregado
- `src/lib/dashboard-presenter.ts`: módulo puro con `Decimal.js` para buckets de clase (`CEDEAR`, `BOND`, `CRYPTO`, `FIAT`), `normalizeClassBucket`, `toLogoKind`, `fmtDashboardMoney`, `fmtSignedPct`, `buildClassBreakdown`, `toSculpturalRingRows`, `computeCompositeHealth` y utilidades de búsqueda insensible a diacríticos (`normalizeSearch`, `tokenizeQuery`, `matchesAllTokens`, `extractHighlightSnippet`).
- `src/components/dashboard/dashboard-command-palette.tsx`: buscador modal inteligente (`Ctrl+K` en Windows/Linux, `⌘K` en macOS) que consulta por demanda `investment_theses` y `transactions` bajo RLS, resaltando fragmentos coincidentes dentro de notas de tesis, activos en tenencia, las 13 subrutas del dashboard y acciones directas (`Registrar operación`, `Privacidad`, `USD/ARS`, `Configuración`).
- `src/components/dashboard/dashboard-section-tabs.tsx`: barra de subnavegación contextual Obsidian Editorial para agrupar `cartera` (`Posiciones`, `Bonos AR`, `Mapa de calor`, `Exposición`, `Operaciones`), `gobernanza` (`Bitácora de Tesis`, `Diario de Trading`) y `diagnostico` (`Diagnóstico integral`, `Detector de Fugas`, `Centro PRO`).
- `src/app/dashboard/news/page.tsx` y `src/components/dashboard/news/dashboard-news-client.tsx`: índice completo de Noticias de Mercado en `/dashboard/news`, con filtros automáticos por símbolos activos de la cartera del usuario, pestaña `Mercado Global`, buscador por ticker y enlace directo desde etiquetas hacia la bitácora (`/dashboard/audit?q=...`).

### Cambiado
- `src/context/price-context.tsx`: incorporación de `displayCurrency` (`'USD' | 'ARS'`) y `setDisplayCurrency` en `SettingsContext`, persistidos en `localStorage` (`pragma_currency`) para mantener coherencia de moneda en toda la sesión.
- `src/app/dashboard/layout.tsx`: ampliación del contenedor principal (`max-w-[1440px] px-4 sm:px-6 lg:px-8`), margen inferior móvil (`pb-20 lg:pb-0`) para despejar la barra fija de 5 accesos, envío de nombre activo de portafolio y transacciones a `DashboardNav` y pie de página integrado sobre superficie Obsidian Editorial (`var(--pv2-bg)`).
- `src/components/dashboard/dashboard-nav.tsx`: rediseño fiel al sidebar de `DashMockV2` (`w-[240px]` expandido / `w-[68px]` colapsado), tarjeta compacta de patrimonio vivo + barra segmentada por clase con soporte `pv2-sensitive`, barra inferior fija de 5 pestañas en móvil y hoja deslizante (`open-mobile-account-drawer`) con vistas secundarias, `DolarTicker`, configuración y cierre de sesión.
- `src/components/dashboard/top-header.tsx`: reemplazo de la barra legada por el encabezado operativo de dos variantes de `DashMockV2` (compacto táctil `< lg` y barra desktop `h-14` `>= lg`), incorporando tira viva de dólar (`Oficial`, `MEP`, `CCL`, `Blue`), selector de portafolio + toggles de visibilidad de clases unificados para ambos viewports, botón de búsqueda `Ctrl/⌘K`, switch `USD/ARS`, privacidad, notificaciones con contador no leído, exportación `PDF/CSV/JSON`, configuración y `+ Registrar operación` (anclando `#tour-add-transaction` sin duplicidad en el DOM al botón visible).
- `src/app/dashboard/page.tsx` y `src/components/dashboard/dashboard-live-view.tsx`: reemplazo completo del resumen heredado por la composición Obsidian Editorial de 3 bandas: Hero Stage (`NumberFlow` + ROI + variaciones `24H/7D/30D` + barra interactiva + 4 KPIs + gráfico vs. `S&P 500` real desde `/api/analytics/benchmark` + `PragmaMetallicCard`), Principales Posiciones (`Visual/Tabla` con sparklines y `AssetLogo`) + `AllocationRingSculptural`, y banda inferior con Dial de Salud Patrimonial (`Radar`), spotlight de `investment_theses` reales y titulares vivos desde `/api/news`.
- `src/app/dashboard/audit/page.tsx`: migración desde la consulta aislada a `assets` hacia unión completa con `investment_theses` + `transactions` (preservando lectura retrocompatible de `assets`), prefiltrado por `?q=` envuelto en `<Suspense>`, búsqueda por tokens y tarjetas Obsidian Editorial.
- `src/app/dashboard/positions/page.tsx`, `bonds/page.tsx`, `heatmap/page.tsx`, `exposure/page.tsx`, `transactions/page.tsx`, `analysis/page.tsx`, `analytics/page.tsx`, `trading/page.tsx`, `diagnostic/page.tsx`, `leak-finder/page.tsx` y `pro/page.tsx`: unificación de cabeceras, superficies `.pv2-dash-panel` / `.pv2-dash-stage`, tipografía tabular `pv2-mono` y navegación transversal con `DashboardSectionTabs`, conservando intactos todos los calculadores, gráficos, formularios, importadores CSV y guardas PRO.
- `package.json`, `package-lock.json` y `graphify-out/`: actualización a versión semántica `2.1.0` y refresco AST del grafo de conocimiento (`graphify update .`).

### Corregido
- Disponibilidad del selector de portafolios y toggles de visibilidad por clase en dispositivos móviles (`< lg`), extrayendo el popover compartido fuera del contenedor `hidden lg:flex` en `TopHeader` y unificando la detección de clic externo entre disparadores móvil y escritorio.
- Colisión de identificadores duplicados `#tour-add-transaction` en `TopHeader` al tener variantes móvil y desktop separadas, garantizando un único nodo activo en el DOM según viewport para `OnboardingTour`.
- Lectura de parámetro `?q=` en `/dashboard/audit` protegida con `<Suspense>` para compatibilidad total de prerender y navegación cliente desde la Paleta de Comandos y Noticias.
- Consistencia de precisión monetaria en `dashboard-presenter.ts` al tipar acumuladores con `InstanceType<typeof Decimal>` y alinear las filas del anillo escultural (`ValuedDemoPosition`: `effectivePriceUsd`, `plUsd`, `plPct`).

### Eliminado
- Limpieza de dependencias legadas en la cabecera de producción (`LimelightNav`, `Briefcase`, `switchAssetClass`, `useRouter` sin uso) y de importaciones redundantes (`Suspense`, íconos huérfanos en `bonds/page.tsx`), además de la remoción del resumen antiguo basado en `NetWorthHero` + `DashboardGrid` como vista principal de `/dashboard`.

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

[Sin publicar]: https://github.com/CRUFTYY/PRAGMA/compare/v2.2.0...HEAD
[2.2.0]: https://github.com/CRUFTYY/PRAGMA/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/CRUFTYY/PRAGMA/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/CRUFTYY/PRAGMA/compare/v1.1.0...v2.0.0
[1.1.0]: https://github.com/CRUFTYY/PRAGMA/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/CRUFTYY/PRAGMA/releases/tag/v1.0.0
