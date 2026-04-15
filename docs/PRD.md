# Product Requirements Document (PRD): PRAGMA.investments

> **Versión:** 2.0
> **Estado:** En Producción / Evolución Continua
> **Autor:** Elías Mateo · CRUFTY

---

## 1. Introducción y Visión

**PRAGMA.investments** es un sistema de gobernanza de capital diseñado para inversores que buscan alinear su ejecución financiera con una tesis lógica y estructurada. Más que un simple tracker de portafolio, actúa como un **filtro de racionalidad** en un mercado saturado de ruido.

### La Filosofía
*"Inteligencia Narrativa sobre tu Dinero."*

El mercado financiero moderno empuja a la acción constante y emocional. PRAGMA fuerza la pausa y la reflexión:
- **Centraliza** la visión (dónde estoy parado).
- **Audita** la decisión (por qué hice esto).
- **Proyecta** el futuro (qué pasa si...).

---

## 2. El Problema

1. **Fragmentación:** Los activos están dispersos en múltiples exchanges, brokers locales, wallets frías y cuentas bancarias. Es difícil ver el "Net Worth" real en tiempo real.
2. **Inversión Emocional:** Las decisiones de compra/venta suelen ser impulsivas. No hay un registro de *por qué* se compró algo en su momento, lo que impide aprender de errores pasados.
3. **Opacidad en Rendimiento Real:** En economías inflacionarias o bimonetarias (como Argentina), es difícil saber si se está ganando dinero en términos reales (poder adquisitivo) o solo nominales.
4. **Riesgo de Privacidad:** Las apps tradicionales de trackeo requieren conectar cuentas bancarias, exponiendo datos sensibles. PRAGMA adopta un modelo *privacy-first*.

---

## 3. La Solución

Una aplicación web "privacy-first" que permite:
- **Carga Manual de Activos + Precios Automáticos:** El usuario dice *cuánto* tiene, el sistema dice *cuánto vale* usando APIs de mercado en tiempo real.
- **Bitácora de Tesis:** Cada transacción puede tener una "tesis" asociada. No solo se registra "Compré Bitcoin", sino "Compré Bitcoin porque espero un ETF spot en 3 meses".
- **Simulación de Escenarios:** Un sandbox para estresar el portafolio ante devaluaciones, subas de tasa o caídas de mercado.
- **Monetización Justa:** Plan gratuito funcional + Plan PRO para inversores serios (cobro en ARS al tipo de cambio cripto vía Mercado Pago, sin necesitar tarjeta internacional).

---

## 4. Perfil de Usuario (User Personas)

### "El Inversor Estructurado"
- **Perfil:** Tiene cuenta en PPI/Balanz, Binance, y algo de efectivo físico.
- **Dolor:** Usa un Excel gigante que siempre está desactualizado.
- **Meta:** Ver su patrimonio consolidado en USD y ARS al instante, con métricas de riesgo reales.

### "El Holder Cripto"
- **Perfil:** Mayoría de patrimonio en cold wallets. Paranoico con la privacidad.
- **Dolor:** No quiere dar sus llaves API ni conectar sus wallets a trackers online.
- **Meta:** Un lugar seguro donde volcar sus saldos manualmente y ver la valuación global.

### "El Inversor de Mercado Local"
- **Perfil:** Invierte en CEDEARs, bonos soberanos (AL30, GD30) y acciones del MERVAL.
- **Dolor:** Las herramientas globales no contemplan ratios de CEDEARs, el dólar MEP/CCL ni la amortización de bonos locales.
- **Meta:** Una plataforma que entienda el mercado argentino de forma nativa.

---

## 5. Requerimientos Funcionales

### 5.1. Autenticación y Seguridad
- [x] Login con Email/Password (Supabase Auth).
- [x] Login con Google OAuth.
- [x] Protección de rutas vía Middleware.
- [x] RLS (Row Level Security) en base de datos: un usuario **jamás** puede leer los registros de otro.
- [x] Privacy Mode: modo de ocultamiento de montos vía blur, activable con un clic.

### 5.2. Dashboard Principal (The Cockpit)
- [x] Net Worth Global en USD y ARS.
- [x] Tipos de cambio en tiempo real (Blue, MEP, CCL, Cripto, Oficial).
- [x] Distribución de activos por clase (Cripto, Acciones, Bonos, FIAT).
- [x] Radar de Salud Patrimonial (5 ejes: Liquidez, Diversificación, Riesgo, Crecimiento, Rentabilidad).
- [x] Feed de noticias financieras integrado.

### 5.3. Gestión de Portafolios y Activos
- [x] CRUD de portafolios (ej. "Bolsa Local", "Binance", "Caja de Seguridad").
- [x] Tipos de activos: Criptomonedas, FIAT (Cash), Acciones/CEDEARs, Bonos Soberanos.
- [x] Importación de transacciones vía CSV (compatible con exportaciones de brokers).
- [x] Búsqueda de activos en tiempo real (stocks, bonos .BA, cripto Binance).

### 5.4. Registro de Transacciones y Bitácora de Tesis
- [x] Tipos de operación: Compra, Venta, Depósito, Retiro, Dividendo.
- [x] Campo opcional "Tesis" para justificar cada operación.
- [x] Historial de transacciones filtrable y exportable.
- [x] Módulo de Auditoría de Tesis (bitácora con revisión de coherencia).

### 5.5. Módulo de Bonos Soberanos
- [x] Seguimiento especializado de bonos argentinos (AL30, GD30, AL35, GD35, etc.).
- [x] Precios en tiempo real vía Bonistas.com (con fallback a Yahoo Finance).
- [x] Lógica de amortización y cupones específica para cada bono.
- [x] Vista de YTM (Yield to Maturity) y métricas de renta fija.

### 5.6. Análisis de Riesgo y Backtesting (The Analysis)
- [x] Backtesting técnico: Alpha (vs SPY), Sharpe Ratio, Volatilidad Anualizada, Max Drawdown.
- [x] Exposición geográfica y por clase de activo.
- [x] Mapa de calor de rendimientos.
- [x] Benchmark vs S&P 500.

### 5.7. Simulador de Escenarios (The Sandbox)
- [x] Sliders interactivos para variables macro: devaluación, inflación, variación de activos.
- [x] Recálculo instantáneo del Net Worth bajo condiciones simuladas (100% client-side).
- [x] Escenarios guardables (via SimulationContext).

### 5.8. Funcionalidades Adicionales
- [x] Calendario de Dividendos con proyección de flujos de caja futuros.
- [x] Leak Finder: detector de fugas de riqueza y cálculo de costo de oportunidad.
- [x] Alertas de Precio por email (cron job independiente).
- [x] Exportación de diagnóstico a PDF/Excel.
- [x] Posiciones activas e históricas con tarjetas de PnL.

### 5.9. Monetización (Plan PRO)
- [x] Plan Gratis: 1 portafolio, cotizaciones con delay, 3 alertas activas.
- [x] Plan PRO: portafolios ilimitados, cotizaciones en tiempo real, alertas ilimitadas, telemetría institucional, simulaciones sin límite.
- [x] Cobro vía Mercado Pago en ARS al tipo de cambio cripto. Períodos mensual y trimestral.
- [x] Panel de administración con control de pricing, usuarios y pagos.

---

## 6. Requerimientos No Funcionales

- **Privacidad:** Sin conexión a cuentas bancarias ni brokers. El usuario siempre tiene control total de sus datos. Privacy Mode con blur instantáneo.
- **Performance:** Turbopack en desarrollo. Caché en capas (globalThis, LRU cache, Next.js cache). Rate limiting en endpoints de precios.
- **Diseño (UI/UX):** Dark Mode elegante por defecto. Micro-animaciones con Framer Motion y GSAP. Componentes del design system en `src/components/ui/`.
- **Disponibilidad:** Deploy en Vercel con Vercel Analytics integrado.
- **Precisión Financiera:** `decimal.js` para toda aritmética monetaria. Prohibida la aritmética nativa de JS en cálculos financieros.

---

## 7. Stack Tecnológico

| Capa | Tecnología | Versión |
| :--- | :--- | :--- |
| **Framework** | Next.js (App Router) | 16.1.6 |
| **Lenguaje** | TypeScript | 5.x |
| **UI** | React | 19.x |
| **Base de Datos** | Supabase (PostgreSQL) | — |
| **ORM** | Prisma | 5.22 |
| **Estilos** | Tailwind CSS | 4.x |
| **UI Kit** | Radix UI + Sileo | — |
| **Estado** | React Context + Hooks | — |
| **Animaciones** | Framer Motion + GSAP | 12.x / 3.14 |
| **Gráficos** | Recharts | 3.x |
| **Pagos** | Mercado Pago SDK | 2.12 |
| **Email** | Nodemailer | 8.x |
| **Precisión** | decimal.js | 10.x |

---

## 8. Roadmap

### Implementado ✅
- [x] Landing page completa con pricing dinámico y FAQ.
- [x] Autenticación (email + Google OAuth).
- [x] Dashboard con Net Worth, tipos de cambio y radar de salud.
- [x] CRUD completo de portafolios, activos y transacciones.
- [x] Módulo de bonos soberanos argentinos.
- [x] Análisis de riesgo: Alpha, Sharpe, Volatilidad, Drawdown.
- [x] Simulador de escenarios macroeconómicos.
- [x] Alertas de precio por email (cron job).
- [x] Importación CSV.
- [x] Exportación PDF/Excel.
- [x] Posiciones activas e históricas.
- [x] Bitácora de Tesis y módulo de Auditoría.
- [x] Mapa de calor, exposición geográfica y Leak Finder.
- [x] Calendario de dividendos.
- [x] Plan PRO con Mercado Pago (mensual y trimestral).
- [x] Panel de administración (pricing, usuarios, pagos, brand).

### En Progreso / Próximos 🔄
- [ ] Mejoras al módulo de noticias (filtros por sector, empresa, tipo de activo).
- [ ] Calculadora de Arbitraje CEDEARs (Frontera Eficiente / Markowitz).
- [ ] Integración automática con APIs de Brokers Locales.
- [ ] Alertas avanzadas vía Telegram/Discord.
- [ ] Optimización de velocidad de carga local (compilación y endpoints).

---

## 9. Métricas de Éxito (KPIs)
- **Engagement:** Frecuencia de actualización de portafolio por usuario (objetivo: ≥3x/semana).
- **Retention:** Usuarios activos a 30 días (objetivo: ≥40%).
- **Conversion:** % de usuarios Free que activan PRO (objetivo: ≥15%).
- **Thesis Completion:** % de transacciones que tienen una justificación escrita (objetivo: ≥30%).
