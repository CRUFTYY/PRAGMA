# CLAUDE.md

This file provides guidance to Claude Code, Antigravity, or any AI coding assistant working with this repository.

## Project Overview

**PRAGMA.investments** es una aplicación web de gestión patrimonial y análisis de inversiones enfocada en el mercado argentino (CEDEARs, bonos soberanos, acciones). Incluye motor financiero cuantitativo, análisis de riesgo (Alpha, Sharpe, Drawdown, Volatilidad), radar de salud patrimonial, simulación de escenarios macroeconómicos, alertas de precio por email, importación CSV, exportación PDF, y monetización vía Mercado Pago.

## Common Commands

```bash
# Desarrollo local
npm run dev          # Next.js dev server con 8GB heap (Turbopack)

# Build y producción
npm run build
npm run start

# Linting
npm run lint         # ESLint

# Base de datos (Prisma)
npm run db:push      # Sync schema sin migraciones (dev rápido)
npm run db:migrate   # Migraciones formales con historial
npm run db:generate  # Regenerar cliente Prisma tras cambios al schema
```

No hay test runner configurado actualmente.

## Architecture

### Stack
- **Framework**: Next.js 16.1 con App Router, React 19, TypeScript 5, Turbopack
- **Base de datos**: PostgreSQL via Supabase + Prisma ORM 5 (con Row-Level Security habilitado)
- **Estilos**: Tailwind CSS 4 + Radix UI primitivos + `sileo`
- **Precisión financiera**: `decimal.js` — usar **siempre** para cálculos monetarios, nunca aritmética nativa de JS con valores financieros
- **Visualización**: Recharts, Framer Motion, GSAP, `@paper-design/shaders-react`
- **Animaciones de número**: `@number-flow/react`

### Directory Structure

```
src/
├── app/
│   ├── (marketing)/    # Páginas públicas: landing, pricing, blog, faq, simulador,
│   │                   # bitacora, comparativas, herramientas, manifiesto, valuacion, etc.
│   ├── auth/           # Flujo de autenticación (email/password + Google OAuth)
│   ├── admin/          # Panel administrativo (pricing, usuarios, brand, pagos, revenue)
│   ├── dashmock/       # Versión mock del dashboard para demos públicas
│   ├── dashboard/      # Rutas protegidas — core de la app
│   │   ├── analysis/   # Backtesting: Alpha, Sharpe, Volatilidad, Max Drawdown
│   │   ├── analytics/  # Radar de Salud Patrimonial y métricas del portafolio
│   │   ├── audit/      # Bitácora de Tesis — journaling de decisiones de inversión
│   │   ├── bonds/      # Módulo de Bonos Soberanos argentinos (AL30, GD30, etc.)
│   │   ├── diagnostic/ # Diagnóstico exportable en PDF/Excel
│   │   ├── exposure/   # Mapa de exposición geográfica y por clase de activo
│   │   ├── heatmap/    # Mapa de calor de rendimientos
│   │   ├── leak-finder/# Detector de fugas de riqueza y costo de oportunidad
│   │   ├── news/       # Feed de noticias financieras filtrado
│   │   ├── portfolios/ # CRUD de portafolios
│   │   ├── positions/  # Posiciones activas e históricas con PnL y tarjetas compartibles
│   │   └── transactions/ # Historial y carga de operaciones
│   ├── api/            # Route Handlers (backend)
│   │   ├── alerts/            # CRUD de alertas de precio
│   │   ├── analytics/         # Cálculos y benchmarking server-side
│   │   ├── checkout/          # Inicio de sesión de pago con Mercado Pago
│   │   ├── cron/
│   │   │   ├── check-alerts/  # Cron job: verifica precios y envía emails de alerta
│   │   │   └── backup/        # Cron job: backup periódico de datos
│   │   ├── export-diagnostic/ # Exportación de diagnóstico (libre)
│   │   ├── export-diagnostic-premium/ # Exportación premium (requiere plan PRO)
│   │   ├── landing-data/      # Datos para la landing: pricing dinámico y cripto rate
│   │   ├── market/            # Precios y tasas de cambio en tiempo real
│   │   ├── news/              # Noticias financieras externas
│   │   ├── notifications/     # Sistema de notificaciones in-app
│   │   ├── search/            # Búsqueda de activos (acciones, bonos, cripto)
│   │   └── webhook/           # Webhook de Mercado Pago para confirmar pagos
│   └── shared/         # Páginas compartidas (legales, etc.)
├── components/
│   ├── admin/          # Componentes del panel de administración (brand, formularios)
│   ├── dashboard/      # Widgets del dashboard (charts, forms, modals, CSV importer)
│   ├── landing/        # Componentes específicos de la landing page
│   ├── layout/         # Layouts compartidos (navbar, sidebar)
│   └── ui/             # Design system (botones, inputs, cards, sparkles, etc.)
├── context/
│   ├── price-context.tsx      # Estado global de precios — dividido en 3 sub-contextos
│   └── simulation-context.tsx # Estado de simulaciones de escenarios
├── hooks/              # React hooks custom
├── lib/                # Motor financiero — lógica de negocio pura
│   ├── finance.ts             # PnL, ROI, rendimientos
│   ├── risk.ts                # Sharpe Ratio, Alpha, Beta, Volatilidad
│   ├── benchmark.ts           # Comparación contra benchmarks (SPY y otros)
│   ├── bonds.ts               # Amortización, YTM, lógica de bonos locales
│   ├── bonds_data.ts          # Base de datos estática de bonos argentinos
│   ├── cedears.ts             # Lógica de CEDEARs: ratios, paridad BYMA
│   ├── exchange.ts            # Conversión USD/ARS (Blue, MEP, CCL, Cripto, Oficial)
│   ├── market.ts              # Cotizaciones: Bonistas → Yahoo Finance → Finnhub
│   ├── prices.ts              # Gestión y caché de cotizaciones del usuario
│   ├── pricing.ts             # Configuración dinámica de precios de suscripción (DB)
│   ├── exposure.ts            # Cálculo de exposición por clase de activo
│   ├── simulation-engine.ts   # Simulador de escenarios macroeconómicos
│   ├── dividend-calendar.ts   # Calendario y proyección de dividendos
│   ├── leak_utils.ts          # Lógica de detección de fugas de riqueza
│   ├── email-alert.ts         # Envío de alertas de precio vía Nodemailer/Gmail SMTP
│   ├── pdf-generator.ts       # Exportación a PDF (jsPDF + html-to-image)
│   ├── csv-parsers.ts         # Parsers de CSV para importar desde brokers/exchanges
│   ├── data-management.ts     # Utilidades de gestión y exportación de datos de usuario
│   ├── prisma.ts              # Cliente Prisma singleton
│   ├── rate-limit.ts          # Rate limiting (LRU cache) para endpoints de precios
│   ├── supabase.ts            # Cliente Supabase (browser)
│   ├── supabase-server.ts     # Cliente Supabase (server-side con cookies)
│   └── validations/           # Esquemas Zod para validación de inputs
└── types/              # Tipos TypeScript globales
```

### Key Patterns

**Estado global de precios** (`src/context/price-context.tsx`): Dividido en tres sub-contextos para evitar re-renders:
- `LivePricesContext` — cotizaciones de activos del portafolio del usuario
- `RatesContext` — tasas de cambio (Blue, MEP, CCL, Cripto, Oficial) actualizadas cada ~5 min
- `SettingsContext` — `privacyMode` (ofuscación de montos), estado de conexión

**Autenticación**: Supabase Auth con email/password y Google OAuth. Las rutas `/dashboard/*` y `/admin/*` son protegidas vía middleware. El RLS en PostgreSQL es la segunda capa de seguridad — un usuario **jamás** puede leer los registros de otro.

**API Routes** (`src/app/api/`):
- `/api/market/*` — precios y tasas desde Yahoo Finance, DolarAPI, ArgentinaDatos
- `/api/analytics/*` — cálculos de riesgo y benchmarking server-side
- `/api/cron/check-alerts` — verifica alertas y envía emails; requiere header `CRON_SECRET`
- `/api/cron/backup` — backup periódico de datos de usuario
- `/api/checkout` + `/api/webhook/mp` — integración Mercado Pago (suscripciones)
- `/api/landing-data` — provee pricing dinámico y cripto rate para la landing page
- `/api/search` — búsqueda de activos vía Finnhub (stocks/cripto) + Yahoo Finance (bonos)
- `/api/news/translate` — traducción server-side de artículos al español via Google Translate público (sin API key). Usa `LRUCache` (100 entradas, 24h TTL) y timeout de 10s con `AbortController`. Batch de fragmentos separados por `|||` para preservar estructura HTML.

**Cotizaciones en tiempo real** (`src/lib/market.ts`): Cascada de fuentes para máxima resiliencia:
1. **Bonistas.com** (scraping del `__NEXT_DATA__`) — máxima prioridad para activos `.BA`
2. **Yahoo Finance** — fallback para `.BA` y fuente primaria para batches de acciones/cripto
3. **Finnhub** — fallback final para stocks internacionales y búsqueda de cripto (Binance)

**Multimoneda**: Todo el motor financiero maneja ARS y USD. Usar `exchange.ts` para conversiones. Tipos de cambio disponibles: Oficial, Blue, MEP/Bolsa, CCL/Contado con Liqui, Cripto. Las tasas globales (non-ARS) se obtienen de `open.er-api.com` con caché de 1 hora.

**Pricing dinámico**: Los precios de suscripción no son constantes en el código — se leen de la tabla `system_settings` de la DB mediante `src/lib/pricing.ts`. Siempre usar `getPublicPricingSettings()` en vez de hardcodear valores.

### Database Schema (Prisma)

Entidades principales: `profiles`, `portfolios`, `transactions`, `investment_theses`, `price_alerts`, `expenses`, `payments`, `system_settings`. El schema completo está en `prisma/schema.prisma`.

Las migraciones de producción van a Supabase via `DIRECT_URL`. Usar `db:push` para cambios en desarrollo local y `db:migrate` para cambios que necesitan historial formal.

## External APIs & Integrations

| Integración | Uso | TTL de caché |
|---|---|---|
| Yahoo Finance (query1/query2) | Cotizaciones batch de acciones, CEDEARs y cripto | 30s (quote) |
| Finnhub | Búsqueda de assets, cotizaciones fallback, dividendos | 60s (quote), 24h (fundamentals) |
| Bonistas.com (scraping) | Precios de bonos argentinos `.BA` en tiempo real | 5 min |
| DolarAPI | Tipos de cambio ARS (Blue, MEP, CCL, Cripto, Oficial) | 5 min |
| open.er-api.com | Tasas de cambio globales (EUR, BRL, etc.) | 1 hora |
| ArgentinaDatos | Datos históricos: UVA, inflación, brecha cambiaria | Diario |
| Mercado Pago SDK v2 | Suscripciones y cobros (mensual / trimestral) | — |
| Nodemailer (Gmail SMTP) | Alertas de precio por email | — |
| Vercel Analytics | Analytics de uso de la plataforma | — |

## Environment Variables

Mínimas requeridas para desarrollo:
```env
DATABASE_URL                        # Supabase con PgBouncer (pooled) — para Prisma runtime
DIRECT_URL                          # Conexión directa — para migraciones Prisma
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
CRON_SECRET                         # Token para autenticar cron jobs (check-alerts, backup)
```

Opcionales para funcionalidad completa:
```env
MERCADOPAGO_ACCESS_TOKEN
MERCADOPAGO_PUBLIC_KEY
FINNHUB_API_KEY
FMP_API_KEY                         # Financial Modeling Prep (no activo por defecto)
EXCHANGE_API_KEY                    # exchangerate-api.com (se usa open.er-api.com como gratuita)
EMAIL_USER                          # Gmail para alertas (sender)
EMAIL_PASS                          # App password de Gmail
GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET
```

## Git Workflow

- **Siempre commitear directamente a `main`**. Nunca crear ramas nuevas.
- Al terminar cambios: `git add`, `git commit`, `git push origin main`. Sin PRs, sin ramas feature.

## Important Notes

- **Precisión financiera**: Usar **siempre** `decimal.js` para operaciones monetarias y de portafolio. Los errores de punto flotante en datos financieros son inaceptables.
- **Rate limiting**: `src/lib/rate-limit.ts` protege los endpoints de precios con LRU cache — no hacer llamadas directas a APIs externas desde el cliente.
- **Privacy Mode**: `SettingsContext` expone `privacyMode`. Todo componente que muestre montos debe respetarlo ofuscando valores con blur cuando esté activo.
- **Bonos argentinos**: La lógica de bonos soberanos (AL30, GD30, etc.) en `bonds.ts` + `bonds_data.ts` tiene reglas de amortización y cupones que difieren de bonos estándar. Los precios se obtienen vía Bonistas como fuente primaria.
- **Planes de suscripción**: Free, PRO (mensual/trimestral) y Enterprise. Los precios son dinámicos: se configuran desde el panel de `/admin/pricing` y se leen de `system_settings`. El checkout dispara `/api/checkout` → Mercado Pago → `/api/webhook/mp` confirma el pago y actualiza el perfil.
- **Cripto symbols**: Finnhub usa el formato `BINANCE:BTCUSDT`. La función `sanitizeSymbolForYahoo()` en `market.ts` convierte este formato a `BTC-USD` para Yahoo Finance. Ten en cuenta este mapeo al mostrar símbolos en la UI.
- **Cron jobs**: Los endpoints `/api/cron/*` deben recibir el header `Authorization: Bearer <CRON_SECRET>`. Configurar en Vercel Cron o similar.
- **Radar de Salud Patrimonial**: El score global en `coherence-radar.tsx` usa una fórmula de *bottleneck penalty* — NO es un promedio aritmético simple. Modificar sin entender la lógica romperá la calibración. Ver `docs/METRICS_GUIDE.md` §1 para el detalle completo. Los scores individuales se calculan en `src/hooks/use-portfolio-metrics.ts` en la sección `// Radar Data (Coherence & Balance)`. Las posiciones dust (< 0.5% del total non-FIAT) se excluyen del conteo de diversificación.
- **Traducción de artículos**: `src/app/api/news/translate/route.ts` usa el endpoint público de Google Translate (sin API key). Si en producción se detectan rate limits, considerar reemplazar con DeepL o OpenAI. El componente de noticia (`article-reader.tsx` y `article-page-client.tsx`) cachea localmente el resultado para no re-llamar al endpoint al volver a togglear.
