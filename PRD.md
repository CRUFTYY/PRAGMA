# Product Requirements Document (PRD): PRAGMA.investments

> **Versión:** 1.0
> **Estado:** Draft / En Desarrollo
> **Autor:** Elías Mateo · CRUFTY

---

## 1. Introducción y Visión

**PRAGMA.investments** es un sistema de gobernanza de capital diseñado para inversores que buscan alinear su ejecución financiera con una tesis lógica y estructurada. Más que un simple tracker de portafolio, actúa como un **filtro de racionalidad** en un mercado saturado de ruido.

### La Filosofía
"Inteligencia Narrativa sobre tu Dinero."
El mercado financiero moderno empuja a la acción constante y emocional. PRAGMA.investments fuerza la pausa y la reflexión:
- **Centraliza** la visión (dónde estoy parado).
- **Audita** la decisión (por qué hice esto).
- **Proyecta** el futuro (qué pasa si...).

---

## 2. El Problema

1.  **Fragmentación:** Los activos están dispersos en múltiples exchanges, brokers locales, wallets frías y cuentas bancarias. Es difícil ver el "Net Worth" real en tiempo real.
2.  **Inversión Emocional:** Las decisiones de compra/venta suelen ser impulsivas. No hay un registro de *por qué* se compró algo en su momento, lo que impide aprender de errores pasados.
3.  **Opacidad en Rendimiento Real:** En economías inflacionarias o bimonetarias (como Argentina), es difícil saber si se está ganando dinero en términos reales (poder adquisitivo) o solo nominales.
4.  **Riesgo de Privacidad:** Las apps tradicionales de trackeo (Mint, etc.) requieren conectar cuentas bancarias, exponiendo datos sensibles.

---

## 3. La Solución

Una aplicación web progresiva (PWA) minimalista y "privacy-first" que permite:
- **Carga Manual de Activos + Precios Automáticos:** El usuario dice *cuánto* tiene, el sistema dice *cuánto vale* usando APIs de mercado en tiempo real.
- **Bitácora de Tesis:** Cada transacción puede tener una "tesis" asociada. No solo se registra "Compré Bitcoin", sino "Compré Bitcoin porque espero un ETF spot en 3 meses".
- **Simulación de Escenarios:** Un sandbox para estresar el portafolio ante devaluaciones o crisis.

---

## 4. Perfil de Usuario (User Personas)

### "El Inversor Estructurado"
- **Perfil:** Tiene cuenta en PPI/Balanz, Binance, y algo de efectivo físico.
- **Dolor:** Usa un Excel gigante que siempre está desactualizado.
- **Meta:** Quiere ver su patrimonio en USD y ARS al instante sin mantener su Excel manualmente cada día.

### "El Holder Cripto"
- **Perfil:** Mayoría de patrimonio en cold wallets. Paranoico con la privacidad.
- **Dolor:** No quiere dar sus llaves API ni conectar sus wallets a trackers online.
- **Meta:** Un lugar seguro donde volcar sus saldos manualmente y ver la valuación global.

---

## 5. Requerimientos Funcionales

### 5.1. Autenticación y Seguridad
- Login con Email/Password o Magic Link (Supabase Auth).
- Protección de rutas (Middleware).
- RLS (Row Level Security) en base de datos: un usuario *jamás* puede leer los registros de otro.

### 5.2. Dashboard Principal (The Cockpit)
- **Net Worth Global:** Valor total en moneda base (configurable USD/ARS).
- **Variación 24h:** Cambio porcentual y nominal.
- **Distribución de Activos:** Gráfico de torta (Cripto vs Fiat vs Acciones).
- **Feeds de Precios:** Ticker tape con cotizaciones clave (Dolar Blue, BTC, ETH, SPY).

### 5.3. Gestión de Portafolios
- CRUD de Portafolios (ej: "Bolsa Local", "Binance", "Caja de Seguridad").
- Asignación de activos a portafolios específicos.

### 5.4. Gestión de Activos y Precios
- **Tipos de Activos:** Criptomonedas, FIAT (Cash), Acciones/CEDEARs, Bonos.
- **Integración de Precios:**
    - CoinGecko/Binance API para Cripto.
    - APIs locales (DolarSi o similares) para Dólar Blue/MEP/CCL.
    - Yahoo Finance (opcional) para acciones internacionales.

### 5.5. Registro de Transacciones y Tesis
- Formulario de `Nueva Transacción` (Compra / Venta / Transferencia).
- **Campo Obligatorio "Tesis":** Texto breve justificando la operación.
- Historial de transacciones filtrable.

### 5.6. Simulador / Proyecciones
- Sliders interactivos para modificar variables macro:
    - *¿Qué pasa si el dólar sube 20%?*
    - *¿Qué pasa si BTC cae 50%?*
- Recálculo inmediato del Net Worth estimado bajo esas condiciones.

---

## 6. Requerimientos No Funcionales

- **Privacidad:** "Zero Knowledge" idealmente en el futuro. Por ahora, arquitectura segura donde el servidor solo procesa lo necesario.
- **Performance:** Carga inicial < 1.5s. Optimización de imágenes y code-splitting.
- **Diseño (UI/UX):**
    - "Dark Mode" por defecto (estética hacker/terminal sofisticada).
    - Interfaces limpias, sin distracciones.
    - Feedback háptico o visual en interacciones (micro-animaciones).
- **Disponibilidad:** 99.9% uptime (Vercel Edge).

---

## 7. Stack Tecnológico

| Capa | Tecnología | Justificación |
| :--- | :--- | :--- |
| **Frontend** | **Next.js 16 (App Router)** | Renderizado híbrido, velocidad, SEO. |
| **Lenguaje** | **TypeScript** | Robustez y mantenibilidad a largo plazo. |
| **Base de Datos** | **Supabase (PostgreSQL)** | Relacional, potente, con Auth y APIs listas. |
| **ORM** | **Prisma** | La mejor DX para interactuar con SQL. |
| **Estilos** | **Tailwind CSS v4** | Velocidad de desarrollo y consistencia. |
| **UI Kit** | **Radix UI** | Accesibilidad y componentes headless. |
| **Estado** | **React Context + Hooks** | Gestión de estado simple y nativa. |

---

## 8. Roadmap

### Fase 1: MVP (Estado Actual)
- [x] Landing Page.
- [x] Auth básico.
- [ ] CRUD de Activos manual.
- [ ] Dashboard estático.

### Fase 2: Conectividad
- [ ] Integración real de APIs de precios (Live market data).
- [ ] Cálculo de PnL automático.

### Fase 3: Intelligence
- [ ] Módulo de Tesis y Journaling.
- [ ] Simulador de escenarios macroeconómicos.
- [ ] Alertas de precio vía Email/Telegram.

---

## 9. Métricas de Éxito (KPIs)
- **Engagement:** Frecuencia de actualización de portafolio por usuario.
- **Retention:** Usuarios activos a 30 días.
- **Thesis Completion:** % de transacciones que tienen una justificación escrita completada.
