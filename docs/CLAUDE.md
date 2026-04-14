# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**PRAGMA.investments** es una aplicación web de gestión patrimonial y análisis de inversiones enfocada en el mercado argentino (CEDEARs, bonos soberanos, acciones). Incluye motor financiero cuantitativo, análisis de riesgo, simulación de escenarios y exportación de reportes.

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
npm run db:migrate   # Migraciones formales
npm run db:generate  # Regenerar cliente Prisma tras cambios al schema
```

No hay test runner configurado actualmente.

## Architecture

### Stack
- **Framework**: Next.js 16 con App Router, React 19, TypeScript 5
- **Base de datos**: PostgreSQL via Supabase + Prisma ORM (con Row-Level Security)
- **Estilos**: Tailwind CSS 4 + Radix UI primitivos
- **Precisión financiera**: `decimal.js` — usar siempre para cálculos monetarios, nunca aritmética nativa de JS con valores financieros
- **Visualización**: Recharts, Framer Motion, GSAP

### Directory Structure

```
src/
├── app/
│   ├── (marketing)/    # Landing page pública
│   ├── auth/           # Flujo de autenticación
│   ├── admin/          # Panel administrativo
│   ├── dashboard/      # Rutas protegidas — core de la app
│   └── api/            # Route Handlers (backend)
├── components/
│   ├── dashboard/      # Widgets del dashboard (charts, forms, modals)
│   ├── ui/             # Design system (botones, inputs, etc.)
│   ├── landing/        # Componentes de marketing
│   └── layout/         # Layouts compartidos
├── context/
│   ├── price-context.tsx      # Precios en vivo — dividido en 3 sub-contextos
│   └── simulation-context.tsx # Estado de simulaciones de escenarios
├── lib/                # Motor financiero — lógica de negocio pura
│   ├── finance.ts      # PnL, ROI, rendimientos
│   ├── risk.ts         # Sharpe Ratio, Alpha, Beta, Volatilidad
│   ├── bonds.ts        # Amortización, YTM, bonos locales
│   ├── bonds_data.ts   # Base de datos de bonos argentinos (AL30, GD30, etc.)
│   ├── cedears.ts      # Lógica específica de CEDEARs
│   ├── exchange.ts     # Conversión USD/ARS (Blue, MEP, Crypto)
│   ├── market.ts       # Integración Yahoo Finance 2
│   ├── prices.ts       # Caché y gestión de cotizaciones
│   ├── exposure.ts     # Cálculo de exposición por clase de activo
│   ├── simulation-engine.ts   # Simulador de escenarios macroeconómicos
│   ├── leak_utils.ts   # Detector de fugas de riqueza
│   ├── pdf-generator.ts       # Exportación a PDF (jsPDF + html-to-image)
│   ├── csv-parsers.ts  # Import desde brokers/exchanges
│   ├── prisma.ts       # Cliente Prisma singleton
│   └── validations/    # Esquemas Zod
├── hooks/              # React hooks custom
└── types/              # Tipos TypeScript globales
```

### Key Patterns

**Estado global de precios** (`src/context/price-context.tsx`): Dividido en tres sub-contextos para evitar re-renders:
- `LivePricesContext` — cotizaciones actualizadas cada ~1s via API
- `RatesContext` — tasas de cambio (Blue, MEP) actualizadas cada 30min
- `SettingsContext` — privacyMode (ofuscación de montos), estado de conexión

**Autenticación**: Supabase Auth con email/Google OAuth. Las rutas `/dashboard/*` son protegidas. El RLS en PostgreSQL es la segunda capa de seguridad.

**API Routes** (`src/app/api/`):
- `/api/market/*` — precios y tasas desde Yahoo Finance / dolarapi
- `/api/analytics/*` — cálculos y benchmarking
- `/api/cron/check-alerts` — job programado para price alerts (verificar `CRON_SECRET` en headers)
- `/api/checkout` + `/api/webhook/mp` — integración Mercado Pago

**Multimoneda**: Todo el motor financiero maneja ARS y USD. Usar `exchange.ts` para conversiones. Los tipos de cambio disponibles son: Oficial, Blue, MEP, CCL, Cripto.

### Database Schema (Prisma)

Entidades principales: `profiles`, `portfolios`, `transactions`, `investment_theses`, `price_alerts`, `expenses`, `payments`. El schema completo está en `prisma/schema.prisma`.

Las migraciones de producción van a Supabase. Usar `db:push` para cambios en desarrollo local y `db:migrate` para cambios que necesitan historial formal.

## External APIs & Integrations

| Integración | Uso |
|-------------|-----|
| Yahoo Finance 2 | Cotizaciones de acciones y CEDEARs |
| dolarapi / exchangerate-api | Tipos de cambio ARS |
| argentinadatos | Datos macroeconómicos argentinos |
| Finnhub / FMP | Datos financieros adicionales |
| Mercado Pago | Pagos y suscripciones |
| Nodemailer (Gmail SMTP) | Alertas de precio por email |

## Environment Variables

Mínimas requeridas para desarrollo:
```
DATABASE_URL          # Supabase con PgBouncer (pooled)
DIRECT_URL            # Conexión directa para migraciones Prisma
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
CRON_SECRET           # Token para autenticar cron jobs
```

Opcionales para funcionalidad completa: `MERCADOPAGO_*`, `FINNHUB_API_KEY`, `FMP_API_KEY`, `EMAIL_USER`, `EMAIL_PASS`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.

## Important Notes

- **Precisión financiera**: Usar siempre `decimal.js` para operaciones monetarias y de portafolio. Los errores de punto flotante en datos financieros son inaceptables.
- **Rate limiting**: `src/lib/rate-limit.ts` protege los endpoints de precios — no hacer llamadas directas a APIs externas desde el cliente.
- **Privacy Mode**: El componente `SettingsContext` expone `privacyMode`. Los componentes que muestran montos deben respetarlo ofuscando valores cuando está activo.
- **Bonos argentinos**: La lógica de bonos soberanos (AL30, GD30, etc.) está en `bonds.ts` + `bonds_data.ts` y tiene reglas específicas de amortización y cupones que difieren de bonos estándar.
