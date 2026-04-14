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
> - [Instrucciones para Claude Code](./docs/CLAUDE.md)

---

## Pilares de Valor (The System)

### 1. Visibilidad (The Cockpit)
- **Net Worth Global**: Consolidación total de patrimonio en tiempo real.
- **Soporte Multimoneda**: Gestión nativa de **USD/ARS** con tipos de cambio (Blue, MEP, Crypto) actualizados dinámicamente.
- **Mercado Argentino**: Seguimiento especializado de **Cedears** (ratios y paridad) y **Bonos Soberanos** (AL30, GD30, etc.).
- **Mapa de Calor & Exposición**: Visualización geográfica y por clase de activo de la distribución de riqueza.

### 2. Análisis (The Audit)
- **Bitácora de Tesis**: Cada operación exige una justificación. Audita si tus decisiones fueron inversiones racionales o sesgos especulativos.
- **Motor de Riesgo**: Medición de **Sharpe Ratio, Alpha, Beta y Volatilidad** para entender la calidad de tu retorno.
- **Leak Finder**: Identificación de "fugas de riqueza" (gastos recurrentes) y cálculo de su costo de oportunidad proyectado.
- **Calendario de Dividendos**: Tracking automático de flujos de caja futuros y proyectados.

### 3. Ejecución (The Sandbox)
- **Simulador de Escenarios**: Stress tests macroeconómicos. ¿Qué pasa si el dólar sube 50% y el Nasdaq cae 20%?
- **Sintetizador de Fondos**: Creación de fondos de inversión propios e índices personalizados para benchmark interno.
- **Reportes Profesionales**: Generación de informes en PDF con estética premium para revisiones periódicas.
- **Monetización Pro**: Integración con **Mercado Pago** para acceso a funcionalidades avanzadas de gobernanza.

---

## Stack Tecnológico

Construido sobre una infraestructura de vanguardia para garantizar alta precisión y performance:

- **Frontend**: [Next.js 16](https://nextjs.org/) (App Router, React 19, Server Components).
- **Cálculo Preciso**: `decimal.js` para evitar errores de punto flotante en finanzas.
- **Gráficos & Visualización**: `recharts` y `framer-motion` para una interfaz viva y densa en datos.
- **Base de Datos & ORM**: [Supabase](https://supabase.com/) (PostgreSQL) + [Prisma](https://www.prisma.io/) (RLS habilitado).
- **Diseño**: Tailwind CSS 4 + Sileo + Lucide Icons.
- **Integraciones**: Yahoo Finance 2 API y Mercado Pago SDK.

---

## Estructura del Proyecto

```bash
PRAGMA.investments/
├── prisma/                 # Esquema y migraciones de DB
├── public/                 # Assets estáticos y logos
├── src/
│   ├── app/                # Next.js App Router (Rutas y Lógica Server)
│   │   ├── api/            # Endpoints: Checkout, Cron, Market, News, Alerts
│   │   ├── dashboard/      # Rutas Core: Analytics, Bonds, Exposure, Heatmap, Leak-Finder
│   │   └── (marketing)/    # Landing Page
│   ├── components/         # UI & Widgets Premium
│   │   ├── dashboard/      # Widgets: Radar de Coherencia, Hero, Simulations, Import
│   │   └── ui/             # Design System tokens
│   ├── context/            # Global State: PriceContext, SimulationContext
│   ├── lib/                # Engine Financiero
│   │   ├── risk.ts         # Cálculo de Alpha, Beta, Sharpe
│   │   ├── finance.ts      # PnL & ROI Logic
│   │   ├── bonds_data.ts   # Lógica de Amortización de Bonos
│   │   └── exchange.ts     # Tipos de Cambio Multimoneda
│   └── types/              # Tipos TypeScript Estrictos
└── package.json            # Ciclo de vida y dependencias
```

---

## Comenzando

### Prerrequisitos
- Node.js 20+
- Gestión de paquetes: `npm` o `pnpm`
- Instancia de PostgreSQL (Supabase recomendado)

### Instalación Rápida
1. **Instalar dependencias:** `npm install`
2. **Configurar .env.local:** Seguir el ejemplo de credenciales de Supabase y Mercado Pago.
3. **Sincronizar Esquema:** `npx prisma db push`
4. **Lanzar Entorno:** `npm run dev`

---

## Roadmap

- [ ] **Calculadora de Arbitraje** (En desarrollo)
- [ ] Conectividad automática con APIs de Brokers Locales
- [ ] Alertas avanzadas vía Telegram/Discord
- [ ] Optimización de Tax Loss Harvesting

---

## Autor
**Elías Mateo · CRUFTY** - [GitHub](https://github.com/cruftyy)

---

> *"El mercado es un mecanismo para transferir dinero del impaciente al paciente."* - Warren Buffett
