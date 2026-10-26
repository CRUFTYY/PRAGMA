# PRAGMA.investments

### Gobernanza de Capital Sistémica
**Inteligencia Narrativa sobre tu Dinero.**

<div align="center">
  <img src="public/logo.svg" alt="PRAGMA.investments Logo" width="200" />
</div>

---

## Introducción

**PRAGMA.investments** no es solo un tracker de portafolios. Es un sistema integral de **Gobernanza de Capital** diseñado para inversores que buscan alinear su ejecución financiera con una tesis lógica y estructurada.

En un mercado saturado de ruido y volatilidad, PRAGMA actúa como un **filtro de racionalidad**, permitiéndote consolidar activos (Cripto, Acciones, Bonos, Liquidez) y auditar cada movimiento bajo el lente de una "Bitácora de Tesis".

> [!TIP]
> **Documentación Adicional:**
> - [Product Requirements Document (PRD)](./docs/PRD.md)
> - [Fuentes de Datos](./docs/fuentes_de_datos.md)
> - [Guía de Métricas Financieras](./docs/METRICS_GUIDE.md)
> - [Roadmap del Proyecto](./docs/ROADMAP.md)
> - [Instrucciones para Claude Code / Antigravity](./docs/CLAUDE.md)

---

## Pilares de Valor (The System)

### 1. Visibilidad (The Cockpit)
- **Net Worth Global**: Consolidación total de patrimonio en tiempo real.
- **Soporte Multimoneda**: Gestión nativa de **USD/ARS** con tipos de cambio (Blue, MEP, CCL, Cripto, Oficial) actualizados dinámicamente.
- **Mercado Argentino**: Seguimiento especializado de **CEDEARs** (ratios y paridad) y **Bonos Soberanos** (AL30, GD30, etc.) con precios en tiempo real.
- **Mapa de Calor & Exposición**: Visualización geográfica y por clase de activo de la distribución de riqueza.
- **Dashboard de Análisis**: Radar de Salud Patrimonial, backtesting técnico (Alpha, Sharpe, Drawdown) y telemetría institucional.

### 2. Análisis (The Audit)
- **Bitácora de Tesis**: Cada operación exige una justificación. Audita si tus decisiones fueron inversiones racionales o sesgos especulativos.
- **Motor de Riesgo**: Medición de **Sharpe Ratio, Alpha, Beta y Volatilidad** para entender la calidad del retorno.
- **Radar de Salud Patrimonial**: Evaluación multidimensional del portafolio (Liquidez, Diversificación, Riesgo, Crecimiento, Rentabilidad).
- **Leak Finder**: Identificación de "fugas de riqueza" (gastos recurrentes) y cálculo de su costo de oportunidad proyectado.
- **Calendario de Dividendos**: Tracking automático de flujos de caja futuros y proyectados.
- **Posiciones Activas e Históricas**: Tarjetas de posición con PnL, cierre rápido y modo privacidad.

### 3. Ejecución (The Sandbox)
- **Simulador de Escenarios**: Stress tests macroeconómicos. ¿Qué pasa si el dólar sube 50% y el Nasdaq cae 20%?
- **Importación CSV**: Compatibilidad con exportaciones de brokers y exchanges.
- **Reportes Profesionales**: Generación de informes en PDF con estética premium (`jsPDF` + `html-to-image`).
- **Alertas de Precio**: Notificaciones automáticas por email cuando un activo alcanza el precio objetivo (cron job independiente).
- **Monetización Pro**: Integración con **Mercado Pago** (suscripciones mensuales y trimestrales) para acceso a funcionalidades avanzadas.

---

## Stack Tecnológico

Construido sobre una infraestructura de vanguardia para garantizar alta precisión y performance:

- **Framework**: [Next.js 16.1](https://nextjs.org/) — App Router, React 19, TypeScript 5, turbopack.
- **Base de Datos & ORM**: [Supabase](https://supabase.com/) (PostgreSQL) + [Prisma 5](https://www.prisma.io/) (RLS habilitado).
- **Cálculo Preciso**: `decimal.js` — obligatorio para toda aritmética financiera.
- **Gráficos & Visualización**: `recharts`, `framer-motion`, `GSAP` y `@paper-design/shaders-react`.
- **Diseño**: Tailwind CSS 4 + Radix UI + `sileo` + Lucide Icons + `@number-flow/react`.
- **Integraciones de Datos**: Yahoo Finance 2, Finnhub, DolarAPI, ArgentinaDatos, open.er-api.com.
- **Integraciones de Producto**: Mercado Pago SDK v2, Nodemailer (Gmail SMTP), Vercel Analytics.

---

## Estructura del Proyecto

```
PRAGMA.investments/
├── docs/                   # Documentación técnica y de producto
├── prisma/                 # Esquema Prisma y migraciones de DB
├── public/                 # Assets estáticos y logos
├── scripts/                # Scripts utilitarios
├── src/
│   ├── app/                # Next.js App Router
│   │   ├── (marketing)/    # Páginas públicas: landing, pricing, blog, faq, simulador, etc.
│   │   ├── admin/          # Panel administrativo (pricing, usuarios, brand, pagos)
│   │   ├── auth/           # Flujo de autenticación (Supabase Auth + Google OAuth)
│   │   ├── dashboard/      # Rutas protegidas — core de la app
│   │   │   ├── analysis/   # Backtesting: Alpha, Sharpe, Volatilidad, Drawdown
│   │   │   ├── analytics/  # Métricas y Radar de Salud Patrimonial
│   │   │   ├── audit/      # Bitácora de Tesis
│   │   │   ├── bonds/      # Módulo de Bonos Soberanos
│   │   │   ├── diagnostic/ # Reportes y exportación de diagnóstico
│   │   │   ├── exposure/   # Mapa de exposición por clase de activo
│   │   │   ├── heatmap/    # Mapa de calor geográfico
│   │   │   ├── leak-finder/# Detector de fugas de riqueza
│   │   │   ├── news/       # Feed de noticias financieras
│   │   │   ├── portfolios/ # CRUD de portafolios
│   │   │   ├── positions/  # Posiciones activas e históricas
│   │   │   └── transactions/ # Historial de operaciones
│   │   ├── api/            # Route Handlers (backend)
│   │   │   ├── alerts/     # CRUD de alertas de precio
│   │   │   ├── analytics/  # Cálculos y benchmarking
│   │   │   ├── checkout/   # Inicio de pago con Mercado Pago
│   │   │   ├── cron/       # Jobs programados (check-alerts, backup)
│   │   │   ├── export-diagnostic/ # Exportación PDF/Excel diagnóstico
│   │   │   ├── landing-data/      # Datos para la landing (pricing, cripto rate)
│   │   │   ├── market/     # Precios y tasas de cambio
│   │   │   ├── news/       # Feed de noticias externas
│   │   │   ├── notifications/     # Sistema de notificaciones
│   │   │   ├── search/     # Búsqueda de activos (acciones, bonos, cripto)
│   │   │   └── webhook/    # Webhook de Mercado Pago
│   │   └── shared/         # Páginas compartidas (legales, etc.)
│   ├── components/
│   │   ├── admin/          # Componentes del panel de administración
│   │   ├── dashboard/      # Widgets del dashboard (charts, forms, modals)
│   │   ├── landing/        # Componentes de marketing
│   │   ├── layout/         # Layouts compartidos
│   │   └── ui/             # Design system (botones, inputs, cards, etc.)
│   ├── context/
│   │   ├── price-context.tsx      # Estado global de precios (LivePrices, Rates, Settings)
│   │   └── simulation-context.tsx # Estado de simulaciones de escenarios
│   ├── hooks/              # React hooks custom
│   ├── lib/                # Motor financiero — lógica de negocio pura
│   │   ├── finance.ts      # PnL, ROI, rendimientos
│   │   ├── risk.ts         # Sharpe Ratio, Alpha, Beta, Volatilidad
│   │   ├── benchmark.ts    # Comparación contra benchmarks (SPY, etc.)
│   │   ├── bonds.ts        # Amortización, YTM, bonos locales
│   │   ├── bonds_data.ts   # Base de datos de bonos argentinos (AL30, GD30, etc.)
│   │   ├── cedears.ts      # Lógica específica de CEDEARs y ratios BYMA
│   │   ├── exchange.ts     # Conversión USD/ARS (Blue, MEP, CCL, Cripto, Oficial)
│   │   ├── market.ts       # Cotizaciones: Yahoo Finance, Finnhub, Bonistas
│   │   ├── prices.ts       # Gestión y caché de cotizaciones
│   │   ├── pricing.ts      # Configuración de precios de suscripción
│   │   ├── exposure.ts     # Cálculo de exposición por clase de activo
│   │   ├── simulation-engine.ts   # Simulador de escenarios macroeconómicos
│   │   ├── dividend-calendar.ts   # Calendario de dividendos
│   │   ├── leak_utils.ts   # Detector de fugas de riqueza
│   │   ├── email-alert.ts  # Envío de alertas de precio por email
│   │   ├── pdf-generator.ts       # Exportación a PDF (jsPDF + html-to-image)
│   │   ├── csv-parsers.ts  # Import desde brokers/exchanges
│   │   ├── data-management.ts     # Utilidades de gestión de datos de usuario
│   │   ├── prisma.ts       # Cliente Prisma singleton
│   │   ├── rate-limit.ts   # Rate limiting para endpoints de precios
│   │   ├── supabase.ts     # Cliente Supabase (browser)
│   │   ├── supabase-server.ts     # Cliente Supabase (server-side)
│   │   └── validations/    # Esquemas Zod para validación
│   └── types/              # Tipos TypeScript globales
└── package.json            # Ciclo de vida y dependencias
```

---

## Comenzando

### Prerrequisitos
- Node.js 20+
- `npm` o `pnpm`
- Instancia PostgreSQL (Supabase recomendado)

### Instalación Rápida

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env.local
# Editar .env.local con tus credenciales

# 3. Sincronizar esquema de base de datos
npm run db:push

# 4. Lanzar entorno de desarrollo
npm run dev
```

### Variables de Entorno Requeridas

```env
# Supabase
DATABASE_URL                    # Conexión pooled (PgBouncer) para Prisma
DIRECT_URL                      # Conexión directa para migraciones
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY

# Seguridad
CRON_SECRET                     # Token para autenticar cron jobs
```

Variables opcionales para funcionalidad completa: `MERCADOPAGO_*`, `FINNHUB_API_KEY`, `FMP_API_KEY`, `EXCHANGE_API_KEY`, `EMAIL_USER`, `EMAIL_PASS`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.

### Scripts de Desarrollo

```bash
npm run dev          # Next.js dev server con 8GB heap (Turbopack)
npm run build        # Build de producción
npm run lint         # ESLint
npm run db:push      # Sync schema sin migraciones (dev rápido)
npm run db:migrate   # Migraciones formales con historial
npm run db:generate  # Regenerar cliente Prisma tras cambios al schema
npm run test:e2e     # Pruebas end-to-end, accesibilidad y reglas de rendimiento (requiere build)
npm run perf         # Medición sin GPU + CPU 4x contra `next start -p 3100`
```

### Rendimiento

La app tiene que ir fluida con la aceleración por hardware desactivada. Las reglas (propiedades que se pueden animar, presets de Motion, efectos prohibidos y sus sustitutos, modo ligero) están en [`.claude/rules/performance.md`](./.claude/rules/performance.md). ESLint y `e2e/perf.spec.ts` las hacen cumplir.

### Versiones

El proyecto usa [Versionado Semántico](https://semver.org/lang/es/) y registra cada cambio en [`CHANGELOG.md`](./CHANGELOG.md):

- **PATCH** (`1.1.1`): correcciones.
- **MINOR** (`1.2.0`): funcionalidades o mejoras que no rompen nada.
- **MAJOR** (`2.0.0`): cambios que rompen algo para el usuario o los datos.

Para publicar una versión:

```bash
# 1. Pasar lo de "## [Sin publicar]" de CHANGELOG.md a una sección "## [X.Y.Z] - AAAA-MM-DD"
#    y actualizar los enlaces de comparación del final del archivo.
# 2. Subir la versión (crea el commit y el tag vX.Y.Z):
npm version minor -m "release: v%s"     # o patch / major
# 3. Publicar:
git push --follow-tags
```

Al recibir el tag, el workflow `.github/workflows/release.yml` verifica que coincida con `package.json` y publica el GitHub Release con las notas de esa sección del changelog.

---

## Roadmap

Ver [`docs/ROADMAP.md`](./docs/ROADMAP.md) para el backlog completo.

**En progreso / próximos:**
- [ ] Calculadora de Arbitraje CEDEARs (Frontera Eficiente / Markowitz)
- [ ] Conectividad automática con APIs de Brokers Locales
- [ ] Alertas avanzadas vía Telegram/Discord
- [ ] Mejoras al módulo de noticias (filtros por sector y tipo de activo)
- [ ] Optimización de velocidad de carga local (compilación y endpoints)

---

## Autor
**Elías Mateo · CRUFTY** - [GitHub](https://github.com/cruftyy)

---

> *"El mercado es un mecanismo para transferir dinero del impaciente al paciente."* — Warren Buffett
