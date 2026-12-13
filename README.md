<div align="center">

<img src="public/logo.svg" alt="PRAGMA.investments" width="160" />

# PRAGMA.investments

**Systemic Capital Governance & Quantitative Portfolio Analysis**

[pragma.investments](https://pragma.investments) · [Changelog](./CHANGELOG.md) · [Documentation](./docs/PRD.md) · [License](./LICENSE) · [Contributing](./CONTRIBUTING.md)

**[English](#english)** | **[Español](#español)**

</div>

---

<a id="english"></a>

# English

## Index

1. [Overview](#en-overview)
2. [Core Modules & Capabilities](#en-capabilities)
   - [Portfolio Cockpit & Multi-Currency Valuation](#en-cockpit)
   - [Quantitative Risk & Health Audit](#en-audit)
   - [Macro Stress Testing & Execution Tools](#en-sandbox)
3. [Argentine & Global Market Engine](#en-market-engine)
4. [System Architecture](#en-architecture)
5. [Data Sources & Fallback Cascade](#en-data-sources)
6. [Security, Precision & Performance](#en-engineering)
7. [Technology Stack](#en-stack)
8. [Source Code, Auditing & Modifications](#en-source-modifications)
9. [Technical Documentation](#en-docs)
10. [Author](#en-author)

---

<a id="en-overview"></a>

## 1. Overview

**PRAGMA.investments** is a wealth governance and quantitative portfolio analysis platform built for retail and independent investors operating across global equities, cryptocurrencies, and the Argentine capital market (CEDEARs, sovereign bonds, and multi-tier FX regimes).

Rather than acting solely as a passive balance tracker, PRAGMA combines deterministic financial accounting with behavioral auditing. Every position can be linked to an explicit investment thesis, evaluated against quantitative risk metrics, and stress-tested under macroeconomic shocks.

The live production platform is operated and maintained at **[https://pragma.investments](https://pragma.investments)**. This repository publishes the application source code for transparency, independent verification of financial formulas, architectural review, and community feedback.

---

<a id="en-capabilities"></a>

## 2. Core Modules & Capabilities

<a id="en-cockpit"></a>

### Portfolio Cockpit & Multi-Currency Valuation

The main dashboard consolidates multi-portfolio holdings across asset classes (equities, CEDEARs, sovereign bonds, crypto, and fiat liquidity) into a single real-time valuation model.

- **Multi-portfolio consolidation:** Separate accounts, strategies, or custodial buckets can be managed independently or aggregated into global net worth metrics.
- **Native USD / ARS conversion:** Live valuation supports five Argentine exchange rate tiers (`Oficial`, `Blue`, `MEP`, `CCL`, and `Cripto`) alongside global non-ARS currency pairs.
- **Active and historical positions:** Dedicated position views track average entry price, realized and unrealized PnL, ROI, and fast position closing while preserving full transaction history.
- **Exposure and geographic heatmap:** Breakdowns by asset class, sector, and geography surface concentration risks across the entire portfolio.
- **Global Privacy Mode:** A single toggle obfuscates all monetary balances and quantities across charts, tables, and summary cards without altering underlying calculations.

<a id="en-audit"></a>

### Quantitative Risk & Health Audit

The analytical suite evaluates return quality and structural portfolio balance rather than nominal gains alone.

- **Investment Thesis Log (`dashboard/audit`):** Operations are paired with a written rationale, enabling retrospective audits to distinguish disciplined allocation from emotional or speculative trades.
- **Quantitative Risk Engine (`src/lib/risk.ts`, `src/lib/benchmark.ts`):** Computes Sharpe Ratio, Alpha, Beta, annualized Volatility, and Maximum Drawdown against reference benchmarks such as `SPY`.
- **Portfolio Health Radar:** Scores structural balance from `0` to `100` across five axes: Liquidity, Diversification, Risk Control, Growth Engine, and Profitability. The composite score applies a bottleneck penalty (`weakPenaltyFactor`) when any individual dimension falls below 50, preventing strong scores in four axes from masking a structural weakness in the fifth.
- **Leak Finder (`dashboard/leak-finder`):** Tracks recurring personal expenses and projects their compounded opportunity cost over time.
- **Dividend Calendar (`src/lib/dividend-calendar.ts`):** Projects upcoming cash-flow distributions across dividend-paying holdings.

<a id="en-sandbox"></a>

### Macro Stress Testing & Execution Tools

Execution modules allow investors to model adverse scenarios and generate structured outputs before rebalancing capital.

- **Macroeconomic Scenario Simulator (`src/lib/simulation-engine.ts`):** Runs combined stress tests across exchange-rate devaluations and equity/crypto drawdowns to estimate portfolio sensitivity.
- **Broker & Exchange CSV Import (`src/lib/csv-parsers.ts`):** Parses transaction exports from external brokers and exchanges into normalized ledger entries.
- **Executive Reports (`src/lib/pdf-generator.ts`, `api/export-diagnostic`):** Exports portfolio diagnostics and performance summaries to PDF and structured spreadsheets (`exceljs`).
- **Automated Price Alerts (`api/alerts`, `api/cron/check-alerts`):** Scheduled server-side monitoring dispatches email notifications via SMTP when tracked assets cross user-defined target prices.

---

<a id="en-market-engine"></a>

## 3. Argentine & Global Market Engine

Standard international portfolio trackers rarely model local Argentine market mechanics accurately. PRAGMA implements dedicated domain modules in `src/lib/`:

| Module | Path | Responsibility |
| :--- | :--- | :--- |
| Financial Core | `src/lib/finance.ts` | Deterministic PnL, ROI, cost-basis, and return calculations using `decimal.js`. |
| Risk & Benchmarking | `src/lib/risk.ts`, `src/lib/benchmark.ts` | Sharpe, Alpha, Beta, Volatility, Drawdown, and benchmark normalization. |
| Sovereign Bonds | `src/lib/bonds.ts`, `src/lib/bonds_data.ts` | Argentine sovereign bond database (`AL30`, `GD30`, etc.), amortization schedules, coupons, and YTM. |
| CEDEARs Engine | `src/lib/cedears.ts` | BYMA conversion ratios, implied FX parity, and underlying equity mapping. |
| FX Conversion | `src/lib/exchange.ts` | Cross-currency conversion between `ARS`, `USD`, and global currencies across all five local rate tiers. |
| Exposure & Simulation | `src/lib/exposure.ts`, `src/lib/simulation-engine.ts` | Asset-class exposure mapping and multi-variable macro shock modeling. |

---

<a id="en-architecture"></a>

## 4. System Architecture

PRAGMA is built on Next.js 16 (App Router) with a clear separation between UI presentation, decoupled client market state, pure financial domain logic, and server-side route handlers.

```mermaid
flowchart LR
    UI["Client Interface<br/>Next.js 16 · React 19"]
    CTX["Segmented State Contexts<br/>LivePrices · Rates · Settings"]
    API["Server Route Handlers<br/>Market · Analytics · Alerts · Export"]
    ENG["Financial Engine (src/lib)<br/>decimal.js · Risk · Bonds · CEDEARs"]
    DB[("PostgreSQL (Supabase)<br/>Prisma 7 · Row-Level Security")]
    EXT["External Providers<br/>Bonistas · Yahoo Finance · Finnhub · DolarAPI"]

    UI <--> CTX
    UI <--> API
    API <--> ENG
    API <--> DB
    API --> EXT
```

### Repository Structure

```text
├── assets/                 # Mockups, capture archive (captures/archive/) and market samples
├── docs/                   # Organized documentation (PRD, PRODUCT, metrics, agents/, guides/, audits/, history/)
├── e2e/                    # Playwright E2E, performance & accessibility specs
├── prisma/                 # Database schema & Prisma config
├── public/                 # Static imagery, textures, SVGs and brand assets
├── scripts/                # Maintenance CLIs, SQL helpers (sql/) and diagnostics/
└── src/
    ├── app/
    │   ├── page.tsx        # Production Obsidian Editorial landing (live Argentine market + PushDownDrawer)
    │   ├── (marketing)/    # MarketingShell routes: simulator, pricing, blog, FAQ, comparativas, tools, legal
    │   ├── auth/           # Authentication flows (Supabase Auth + Google OAuth)
    │   ├── dashboard/      # Protected Obsidian Editorial cockpit (positions, audit, bonds, heatmap, news)
    │   ├── dashmock/       # Upgraded DashMockV2 interactive demo with live Argentine FX & 13 sub-routes
    │   ├── preview-v2/     # Legacy preview routes redirecting to production / and /dashmock
    │   ├── admin/          # Internal operations panel (plans, users, payments)
    │   └── api/            # Route handlers: market, analytics, search, alerts, export, webhooks, cron
    ├── components/         # UI primitives, Recharts charts, widgets, dashboard & editorial landing suite
    ├── context/            # Price contexts (LivePrices, Rates, Settings) & simulation state
    ├── hooks/              # Portfolio metrics and data hooks
    ├── lib/                # Pure financial engine, live landing market cache, blog/comparativas data, parsers, Zod
    └── types/              # Shared TypeScript definitions
```

---

<a id="en-data-sources"></a>

## 5. Data Sources & Fallback Cascade

Market data ingestion (`src/lib/market.ts`) uses a prioritized multi-source cascade with in-memory caching to handle upstream rate limits and provider outages without stalling the interface.

| Domain | Primary Source | Fallback / Secondary | Caching Policy |
| :--- | :--- | :--- | :--- |
| Argentine Assets (`.BA`) | Bonistas.com | Yahoo Finance (`v8/chart`) | 5 min in-memory / 60s revalidate |
| Global Equities & Crypto | Yahoo Finance (`query2`) | Yahoo Finance (`query1`) → Finnhub | Live batch / 60s Finnhub fallback |
| ARS Exchange Rates | DolarAPI (`blue`, `bolsa`, `ccl`, `cripto`, `oficial`) | Built-in resilience fallback | 5 min in-memory |
| Global FX Rates | `open.er-api.com` (USD base) | ExchangeRate-API (optional) | 1 hour in-memory |
| Argentine Macro History | ArgentinaDatos (`blue`, `oficial`, `bolsa`, `UVA`) | — | Daily series, Base-100 normalized |

---

<a id="en-engineering"></a>

## 6. Security, Precision & Performance

- **Arbitrary-precision arithmetic:** Native IEEE 754 floating-point math is prohibited for monetary and portfolio calculations. All financial operations run through `decimal.js`.
- **Segmented client state:** `src/context/price-context.tsx` splits real-time state into three isolated contexts (`LivePricesContext`, `RatesContext`, and `SettingsContext`) so high-frequency quote updates do not trigger unnecessary re-renders across unrelated UI trees.
- **Adaptive hardware performance:** A pre-paint probe in `src/app/layout.tsx` inspects WebGL renderer capabilities (detecting software renderers such as SwiftShader/llvmpipe), CPU core count, memory constraints, and `prefers-reduced-motion`, automatically selecting `data-perf="full"` or `data-perf="lite"`. Frame timing is further validated after load, and performance/accessibility budgets are enforced through Playwright (`e2e/perf.spec.ts`) and `@axe-core/playwright`.
- **Defense-in-depth security:** Authentication is handled via Supabase Auth (Email and Google OAuth) with PostgreSQL Row-Level Security (RLS) enforced at the database layer. Request payloads are validated with Zod v4, market endpoints are protected by rate limiting (`src/lib/rate-limit.ts`), and scheduled cron routes require bearer verification (`CRON_SECRET`).

---

<a id="en-stack"></a>

## 7. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| Framework & Language | Next.js 16.1 (App Router, Turbopack), React 19, TypeScript 5 |
| Database & Validation | PostgreSQL (Supabase with RLS), Prisma 7 (`@prisma/adapter-pg`), Zod 4 |
| Financial Computation | `decimal.js`, custom risk, bond, CEDEAR, and scenario simulation modules |
| UI & Visualization | Tailwind CSS 4, Radix UI, Recharts 3, Framer Motion 12, GSAP, `@number-flow/react`, `@paper-design/shaders-react` |
| Reporting & Import | `jsPDF`, `html-to-image`, `exceljs`, `papaparse` |
| External Integrations | Yahoo Finance 2, Finnhub, DolarAPI, ArgentinaDatos, Mercado Pago SDK v2, Nodemailer, Vercel Analytics |
| Testing & Verification | Playwright E2E, `@axe-core/playwright`, ESLint 9 |

---

<a id="en-source-modifications"></a>

## 8. Source Code, Auditing & Modifications

PRAGMA.investments is published as **source-available proprietary software (All Rights Reserved — not open source)** so users, engineers, and reviewers can inspect how financial metrics are computed, how market feeds are normalized, and how user data is isolated. Copying, pasting, cloning for external use, redistributing, self-hosting, or commercially exploiting any part of the codebase is strictly prohibited; see [LICENSE](./LICENSE).

This repository is intended solely as a read-only public source reference and contribution channel for the platform rather than a self-hosted or free distribution. To use the application with managed database infrastructure, live market feeds, and scheduled alerts, visit **[https://pragma.investments](https://pragma.investments)**.

### Reporting Issues & Proposing Modifications

Contributions, formula audits, bug reports, and targeted modifications are welcome through GitHub Issues and Pull Requests under the terms of [CONTRIBUTING.md](./CONTRIBUTING.md) and our [Code of Conduct](./CODE_OF_CONDUCT.md). When proposing changes to the codebase, please observe the following technical constraints:

- **Financial accuracy:** Any modification touching monetary values, PnL, bond cash flows, CEDEAR parity, or FX conversions must use `decimal.js`.
- **Data access & security:** Database queries must respect Supabase RLS boundaries, validate inputs with Zod, and route all external market requests through server-side handlers rather than the browser.
- **UI & privacy:** Components displaying monetary values must honor `privacyMode` from `SettingsContext` and comply with the project's software-rendered performance constraints.

For bug reports or formula discrepancies, open an Issue referencing the relevant file in `src/lib/` along with expected vs. observed outputs.

---

<a id="en-docs"></a>

## 9. Technical Documentation

- [Documentation Index](./docs/README.md)
- [Product Requirements Document (PRD)](./docs/PRD.md)
- [Product Brief](./docs/PRODUCT.md)
- [Financial Metrics Methodology](./docs/METRICS_GUIDE.md)
- [Data Sources & Refresh Cadence](./docs/fuentes_de_datos.md)
- [Roadmap](./docs/ROADMAP.md)
- [Changelog](./CHANGELOG.md)
- [Proprietary License (All Rights Reserved)](./LICENSE)
- [Contributing Guidelines](./CONTRIBUTING.md)
- [Code of Conduct](./CODE_OF_CONDUCT.md)

---

<a id="en-author"></a>

## 10. Author

**Elías Mateo · CRUFTY** — [GitHub](https://github.com/cruftyy)

> *"The stock market is a device for transferring money from the impatient to the patient."* — Warren Buffett

---
---

<a id="español"></a>

# Español

## Índice

1. [Descripción General](#es-descripcion)
2. [Módulos y Capacidades Principales](#es-capacidades)
   - [Cockpit Patrimonial y Valuación Multimoneda](#es-cockpit)
   - [Auditoría Cuantitativa y Salud del Portafolio](#es-auditoria)
   - [Simulación Macro y Herramientas de Ejecución](#es-sandbox)
3. [Motor del Mercado Argentino y Global](#es-motor-mercado)
4. [Arquitectura del Sistema](#es-arquitectura)
5. [Fuentes de Datos y Cascada de Respaldo](#es-fuentes)
6. [Seguridad, Precisión y Rendimiento](#es-ingenieria)
7. [Stack Tecnológico](#es-stack)
8. [Código Fuente, Auditoría y Modificaciones](#es-codigo-modificaciones)
9. [Documentación Técnica](#es-docs)
10. [Autor](#es-autor)

---

<a id="es-descripcion"></a>

## 1. Descripción General

**PRAGMA.investments** es una plataforma de gobernanza patrimonial y análisis cuantitativo de portafolios diseñada para inversores que operan simultáneamente con acciones internacionales, criptomonedas y el mercado de capitales argentino (CEDEARs, bonos soberanos y múltiples tipos de cambio).

Más allá del seguimiento pasivo de saldos, PRAGMA integra contabilidad financiera determinista con auditoría conductual. Cada posición puede asociarse a una tesis de inversión explícita, evaluarse mediante indicadores cuantitativos de riesgo y someterse a pruebas de estrés ante shocks macroeconómicos.

La plataforma en producción opera de forma oficial en **[https://pragma.investments](https://pragma.investments)**. Este repositorio mantiene abierto el código fuente con fines de transparencia, verificación independiente de fórmulas financieras, revisión arquitectónica y recepción de observaciones técnicas.

---

<a id="es-capacidades"></a>

## 2. Módulos y Capacidades Principales

<a id="es-cockpit"></a>

### Cockpit Patrimonial y Valuación Multimoneda

El panel principal consolida portafolios y clases de activos (acciones, CEDEARs, bonos soberanos, criptomonedas y liquidez fiat) bajo un único modelo de valuación en tiempo real.

- **Consolidación multi-portafolio:** Permite administrar cuentas, estrategias o custodios por separado o consolidarlos en una métrica global de patrimonio neto.
- **Conversión nativa USD / ARS:** Valuación dinámica con soporte para los cinco tipos de cambio locales (`Oficial`, `Blue`, `MEP`, `CCL` y `Cripto`) junto con divisas internacionales.
- **Posiciones activas e históricas:** Vistas dedicadas para monitorear precio promedio de entrada, PnL realizado y no realizado, ROI y cierre rápido de operaciones preservando el historial completo.
- **Exposición y mapa de calor geográfico:** Desglose por clase de activo, sector y geografía para identificar concentraciones de riesgo.
- **Modo Privacidad global:** Ofuscación instantánea de montos y cantidades en toda la interfaz (gráficos, tablas y tarjetas) sin alterar los cálculos subyacentes.

<a id="es-auditoria"></a>

### Auditoría Cuantitativa y Salud del Portafolio

El conjunto analítico evalúa la calidad del retorno y el equilibrio estructural del portafolio, más allá de la variación nominal.

- **Bitácora de Tesis (`dashboard/audit`):** Vincula cada operación a una justificación escrita, facilitando auditorías retrospectivas para diferenciar decisiones disciplinadas de sesgos especulativos.
- **Motor de Riesgo Cuantitativo (`src/lib/risk.ts`, `src/lib/benchmark.ts`):** Calcula Sharpe Ratio, Alpha, Beta, Volatilidad anualizada y Maximum Drawdown frente a índices de referencia como `SPY`.
- **Radar de Salud Patrimonial:** Evalúa la estructura del portafolio en una escala de `0` a `100` sobre cinco ejes: Liquidez, Diversificación, Control de Riesgo, Motor de Crecimiento y Rentabilidad. El puntaje global aplica una penalización por cuello de botella (`weakPenaltyFactor`) cuando alguna dimensión cae por debajo de 50, evitando que cuatro ejes fuertes oculten una falla estructural.
- **Leak Finder (`dashboard/leak-finder`):** Registra gastos recurrentes y proyecta su costo de oportunidad compuesto a largo plazo.
- **Calendario de Dividendos (`src/lib/dividend-calendar.ts`):** Estima flujos de caja futuros de activos que distribuyen dividendos.

<a id="es-sandbox"></a>

### Simulación Macro y Herramientas de Ejecución

Los módulos de ejecución permiten modelar escenarios adversos y exportar diagnósticos estructurados antes de reasignar capital.

- **Simulador de Escenarios Macroeconómicos (`src/lib/simulation-engine.ts`):** Ejecuta pruebas de estrés combinadas entre movimientos del tipo de cambio y caídas de activos de riesgo para estimar la sensibilidad del portafolio.
- **Importación CSV desde Brokers (`src/lib/csv-parsers.ts`):** Procesa exportaciones de brokers y exchanges externos para normalizarlas en el libro de transacciones.
- **Reportes Ejecutivos (`src/lib/pdf-generator.ts`, `api/export-diagnostic`):** Genera informes de diagnóstico patrimonial en PDF y planillas estructuradas (`exceljs`).
- **Alertas de Precio Automatizadas (`api/alerts`, `api/cron/check-alerts`):** Monitoreo programado del lado del servidor con envío de notificaciones por correo electrónico vía SMTP al alcanzar precios objetivo.

---

<a id="es-motor-mercado"></a>

## 3. Motor del Mercado Argentino y Global

La mayoría de los rastreadores internacionales no modelan correctamente las particularidades del mercado argentino. PRAGMA encapsula esta lógica en módulos puros dentro de `src/lib/`:

| Módulo | Ruta | Responsabilidad |
| :--- | :--- | :--- |
| Núcleo Financiero | `src/lib/finance.ts` | Cálculos deterministas de PnL, ROI, costo base y rendimientos con `decimal.js`. |
| Riesgo y Benchmarking | `src/lib/risk.ts`, `src/lib/benchmark.ts` | Sharpe, Alpha, Beta, Volatilidad, Drawdown y normalización contra benchmarks. |
| Bonos Soberanos | `src/lib/bonds.ts`, `src/lib/bonds_data.ts` | Base de datos de bonos argentinos (`AL30`, `GD30`, etc.), cronogramas de amortización, cupones y TIR (YTM). |
| Motor de CEDEARs | `src/lib/cedears.ts` | Ratios de conversión BYMA, paridad implícita y mapeo contra el activo subyacente. |
| Conversión Cambiaria | `src/lib/exchange.ts` | Conversión multimoneda entre `ARS`, `USD` y divisas globales en las cinco cotizaciones locales. |
| Exposición y Simulación | `src/lib/exposure.ts`, `src/lib/simulation-engine.ts` | Distribución por clase de activo y modelado multivariable de shocks macroeconómicos. |

---

<a id="es-arquitectura"></a>

## 4. Arquitectura del Sistema

PRAGMA está construido sobre Next.js 16 (App Router) con separación explícita entre interfaz, estado de mercado desacoplado, lógica financiera pura y manejadores de servidor.

```mermaid
flowchart LR
    UI["Interfaz Cliente<br/>Next.js 16 · React 19"]
    CTX["Contextos Segmentados<br/>LivePrices · Rates · Settings"]
    API["Route Handlers (Servidor)<br/>Mercado · Analytics · Alertas · Exportación"]
    ENG["Motor Financiero (src/lib)<br/>decimal.js · Riesgo · Bonos · CEDEARs"]
    DB[("PostgreSQL (Supabase)<br/>Prisma 7 · Row-Level Security")]
    EXT["Proveedores Externos<br/>Bonistas · Yahoo Finance · Finnhub · DolarAPI"]

    UI <--> CTX
    UI <--> API
    API <--> ENG
    API <--> DB
    API --> EXT
```

### Estructura del Repositorio

```text
├── assets/                 # Mockups, archivo de capturas (captures/archive/) y datos de muestra
├── docs/                   # Documentación ordenada (PRD, PRODUCT, métricas, agents/, guides/, audits/, history/)
├── e2e/                    # Pruebas E2E, presupuesto de rendimiento y accesibilidad en Playwright
├── prisma/                 # Esquema de base de datos y configuración Prisma
├── public/                 # Activos estáticos, imágenes editoriales y SVG de marca
├── scripts/                # Scripts de soporte, utilidades SQL (sql/) y diagnósticos (diagnostics/)
└── src/
    ├── app/
    │   ├── page.tsx        # Portada Obsidian Editorial en producción (mercado argentino vivo + PushDownDrawer)
    │   ├── (marketing)/    # Rutas MarketingShell: simulador, pricing, blog, FAQ, comparativas, herramientas, legales
    │   ├── auth/           # Flujos de autenticación (Supabase Auth + Google OAuth)
    │   ├── dashboard/      # Espacio protegido Obsidian Editorial: posiciones, auditoría, bonos, exposición y noticias
    │   ├── dashmock/       # Demo interactiva v2 (DashMockV2) con dólar en vivo y 13 subrutas
    │   ├── preview-v2/     # Redirecciones heredadas a / y /dashmock
    │   ├── admin/          # Panel operativo interno (planes, usuarios, pagos)
    │   └── api/            # Route handlers: mercado, analytics, búsqueda, alertas, exportación y cron
    ├── components/         # Primitivos de UI, gráficos Recharts, widgets, dashboard y suite editorial
    ├── context/            # Contextos de precios (LivePrices, Rates, Settings) y simulación
    ├── hooks/              # Hooks de métricas y estado de portafolio
    ├── lib/                # Motor financiero puro, caché vivo de portada, datos de blog/comparativas, parsers y Zod
    └── types/              # Definiciones TypeScript compartidas
```

---

<a id="es-fuentes"></a>

## 5. Fuentes de Datos y Cascada de Respaldo

La ingesta de cotizaciones (`src/lib/market.ts`) implementa una cascada priorizada multifuente con caché en memoria para tolerar límites de tasa y caídas de proveedores externos sin bloquear la aplicación.

| Dominio | Fuente Primaria | Respaldo / Secundaria | Política de Caché |
| :--- | :--- | :--- | :--- |
| Activos Argentinos (`.BA`) | Bonistas.com | Yahoo Finance (`v8/chart`) | 5 min en memoria / 60s revalidación |
| Acciones Globales y Cripto | Yahoo Finance (`query2`) | Yahoo Finance (`query1`) → Finnhub | Lote en vivo / 60s respaldo Finnhub |
| Tipos de Cambio ARS | DolarAPI (`blue`, `bolsa`, `ccl`, `cripto`, `oficial`) | Respaldo interno de contingencia | 5 min en memoria |
| Tasas Globales (No-ARS) | `open.er-api.com` (base USD) | ExchangeRate-API (opcional) | 1 hora en memoria |
| Series Macro Argentinas | ArgentinaDatos (`blue`, `oficial`, `bolsa`, `UVA`) | — | Series diarias normalizadas a Base 100 |

---

<a id="es-ingenieria"></a>

## 6. Seguridad, Precisión y Rendimiento

- **Aritmética de precisión arbitraria:** No se utiliza aritmética nativa de punto flotante IEEE 754 para valores monetarios ni métricas de portafolio. Todo cálculo financiero se ejecuta con `decimal.js`.
- **Estado de cliente segmentado:** `src/context/price-context.tsx` divide el estado global en tres contextos independientes (`LivePricesContext`, `RatesContext` y `SettingsContext`) para aislar las actualizaciones frecuentes de precios y evitar re-renders innecesarios.
- **Rendimiento adaptativo por hardware:** Una sonda ejecutada antes del primer paint en `src/app/layout.tsx` evalúa capacidades WebGL (detectando renderizado por software como SwiftShader/llvmpipe), núcleos de CPU, memoria y `prefers-reduced-motion` para activar automáticamente `data-perf="full"` o `data-perf="lite"`. El presupuesto de rendimiento y accesibilidad se verifica mediante Playwright (`e2e/perf.spec.ts`) y `@axe-core/playwright`.
- **Seguridad en capas:** Autenticación gestionada con Supabase Auth (Email y Google OAuth) y políticas de Row-Level Security (RLS) en PostgreSQL. Los payloads se validan con Zod v4, los endpoints de mercado cuentan con limitación de tasa (`src/lib/rate-limit.ts`) y las tareas programadas exigen verificación por secreto (`CRON_SECRET`).

---

<a id="es-stack"></a>

## 7. Stack Tecnológico

| Capa | Tecnologías |
| :--- | :--- |
| Framework y Lenguaje | Next.js 16.1 (App Router, Turbopack), React 19, TypeScript 5 |
| Base de Datos y Validación | PostgreSQL (Supabase con RLS), Prisma 7 (`@prisma/adapter-pg`), Zod 4 |
| Cálculo Financiero | `decimal.js`, motores propios de riesgo, bonos, CEDEARs y simulación |
| Interfaz y Visualización | Tailwind CSS 4, Radix UI, Recharts 3, Framer Motion 12, GSAP, `@number-flow/react`, `@paper-design/shaders-react` |
| Reportes e Importación | `jsPDF`, `html-to-image`, `exceljs`, `papaparse` |
| Integraciones Externas | Yahoo Finance 2, Finnhub, DolarAPI, ArgentinaDatos, Mercado Pago SDK v2, Nodemailer, Vercel Analytics |
| Pruebas y Verificación | Playwright E2E, `@axe-core/playwright`, ESLint 9 |

---

<a id="es-codigo-modificaciones"></a>

## 8. Código Fuente, Auditoría y Modificaciones

El código fuente de PRAGMA.investments se publica bajo modalidad **Source-Available propietario (Todos los Derechos Reservados — no es software open source)** para que usuarios, desarrolladores y auditores puedan verificar cómo se calculan las métricas financieras, cómo se normalizan las cotizaciones y cómo se resguarda el aislamiento de datos. Queda estrictamente prohibida toda copia, copy-paste, distribución (con o sin fines de lucro), réplica o uso comercial fuera de la plataforma oficial; consultá [LICENSE](./LICENSE).

Este repositorio funciona exclusivamente como referencia pública de solo lectura y canal de reporte oficial, y no está autorizado para despliegues autogestionados ni uso comercial por terceros. Para utilizar la aplicación con infraestructura administrada, cotizaciones en vivo y alertas programadas, accedé directamente a **[https://pragma.investments](https://pragma.investments)**.

### Reporte de Problemas y Propuestas de Modificación

Se reciben auditorías de fórmulas, reportes de errores y propuestas de modificación mediante GitHub Issues y Pull Requests bajo los términos de [CONTRIBUTING.md](./CONTRIBUTING.md) y el [Código de Conducta](./CODE_OF_CONDUCT.md). Toda modificación sobre el código fuente debe respetar las siguientes reglas técnicas:

- **Precisión financiera:** Cualquier cambio que involucre montos, PnL, flujos de bonos, paridad de CEDEARs o conversiones de divisas debe implementarse con `decimal.js`.
- **Acceso a datos y seguridad:** Las consultas deben respetar las políticas de RLS de Supabase, validar entradas con Zod y canalizar toda consulta a proveedores externos a través de Route Handlers del servidor.
- **Interfaz y privacidad:** Los componentes que muestran valores monetarios deben respetar `privacyMode` de `SettingsContext` y cumplir las reglas de rendimiento sin aceleración por hardware.

Ante inconsistencias en cálculos o errores de comportamiento, abrí un Issue indicando el archivo correspondiente en `src/lib/` junto con el resultado esperado y el observado.

---

<a id="es-docs"></a>

## 9. Documentación Técnica

- [Índice de Documentación](./docs/README.md)
- [Product Requirements Document (PRD)](./docs/PRD.md)
- [Definición de Producto](./docs/PRODUCT.md)
- [Guía de Métricas Financieras](./docs/METRICS_GUIDE.md)
- [Fuentes de Datos y Frecuencia de Actualización](./docs/fuentes_de_datos.md)
- [Roadmap del Proyecto](./docs/ROADMAP.md)
- [Changelog](./CHANGELOG.md)
- [Licencia Propietaria (Todos los Derechos Reservados)](./LICENSE)
- [Guía de Contribución](./CONTRIBUTING.md)
- [Código de Conducta](./CODE_OF_CONDUCT.md)

---

<a id="es-autor"></a>

## 10. Autor

**Elías Mateo · CRUFTY** — [GitHub](https://github.com/cruftyy)

> *"El mercado es un mecanismo para transferir dinero del impaciente al paciente."* — Warren Buffett
