# Fuentes de Datos y Frecuencia de Actualización

Este documento detalla el origen, la jerarquía de fuentes y la frecuencia de actualización de los datos utilizados en los diferentes componentes y módulos de PRAGMA.investments.

---

## 1. Cotizaciones de Activos (Live Quotes)

El sistema implementa una **cascada multifuente** para garantizar resiliencia. La lógica vive en `src/lib/market.ts`.

### 1.1. Activos del Mercado Argentino (`.BA`)
Orden de prioridad para activos con sufijo `.BA` (acciones, bonos, CEDEARs en BYMA):

| Prioridad | Fuente | Método | TTL |
|---|---|---|---|
| 1ª | **Bonistas.com** | Scraping del campo `__NEXT_DATA__` | 5 min (in-memory) |
| 2ª | **Yahoo Finance** (`query1.finance.yahoo.com`) | API `v8/finance/chart` individual | 60s (`revalidate`) |

### 1.2. Acciones y Cripto (Batch Requests)
Para lotes de símbolos (dashboard completo), se ejecutan en paralelo:

| Prioridad | Fuente | Endpoint | TTL |
|---|---|---|---|
| 1ª | **Yahoo Finance** (`query2`) | `v7/finance/quote?symbols=...` | Sin caché (`no-store`) |
| 2ª | **Yahoo Finance** (`query1`) | Fallback si query2 falla | Sin caché |
| 3ª | **Finnhub** | `v1/quote?symbol=...` | 60s (`revalidate`) |

Los símbolos se sanitizan antes de enviar a Yahoo: `BINANCE:BTCUSDT` → `BTC-USD`, usando `sanitizeSymbolForYahoo()` en `market.ts`.

### 1.3. Búsqueda de Activos (Asset Search)
- **Acciones (stocks):** Finnhub `v1/search?q=...`
- **Cripto:** Lista completa de Binance vía Finnhub `v1/crypto/symbol?exchange=binance` — caché de 1 hora en memoria.
- **Bonos argentinos:** Búsqueda contra `ARGENTINE_SOVEREIGN_BONDS` (base de datos interna en `bonds_data.ts`) + validación dinámica contra Yahoo Finance Charts.

---

## 2. Tipos de Cambio ARS

**Fuente:** [DolarAPI](https://dolarapi.com/v1/dolares)
**Frecuencia:** Cada 5 minutos (caché en `globalThis.__pragmaDolarCache`).

| Tipo de cambio | Campo en API | Clave interna |
|---|---|---|
| Dólar Blue | `casa: 'blue'` | `rates.blue` |
| Dólar MEP / Bolsa | `casa: 'bolsa'` | `rates.mep`, `rates.bolsa` |
| Dólar CCL | `casa: 'contadoconliqui'` | `rates.ccl`, `rates.contadoconliqui` |
| Dólar Cripto | `casa: 'cripto'` | `rates.cripto` |
| Dólar Oficial | `casa: 'oficial'` | `rates.oficial` |

En caso de error, el sistema retorna fallback: Blue ≈ 1200 ARS, MEP ≈ 1160 ARS.

---

## 3. Tasas de Cambio Globales (Non-ARS)

**Fuente:** [open.er-api.com](https://open.er-api.com/v6/latest/USD) — API gratuita, sin rate limits agresivos.
**Frecuencia:** Cada 1 hora (caché en `globalThis.__pragmaGlobalRatesCache`).

Se obtienen las tasas de todas las monedas mundiales (EUR, BRL, GBP, etc.) con base USD. El sistema invierte los valores para que sean multiplicadores de USD a moneda local.

> Opcionalmente se puede usar [exchangerate-api.com](https://v6.exchangerate-api.com) con `EXCHANGE_API_KEY`, pero `open.er-api.com` funciona sin clave.

---

## 4. Datos Históricos Macroeconómicos Argentinos

**Fuente:** [ArgentinaDatos](https://api.argentinadatos.com)
**Frecuencia:** Datos diarios, consumidos al renderizar los componentes (sin caché activo en CI/CD).

| Dato | Endpoint | Uso |
|---|---|---|
| Evolución Dólar Blue | `/v1/cotizaciones/dolares/blue/` | Gráfico histórico dólar Blue |
| Evolución Dólar Oficial | `/v1/cotizaciones/dolares/oficial/` | Gráfico histórico dólar Oficial |
| Índice UVA (proxy inflación) | `/v1/finanzas/indices/uva/` | Comparativa dólar vs inflación (Base 100) |
| Dólar MEP histórico | `/v1/cotizaciones/dolares/bolsa/` | Historia de la brecha cambiaria |

Los gráficos normalizan los valores a **Base 100** desde el punto de inicio seleccionado, permitiendo comparación visual entre series de distinta magnitud.

---

## 5. Dividendos y Fundamentales

**Fuente:** [Finnhub](https://finnhub.io)
**Endpoint:** `v1/stock/metric?symbol=<TICKER>&metric=all`
**Frecuencia:** Caché de **24 horas** (`revalidate: 86400`) para resguardar la cuota de la API gratuita.

Métrica principal extraída: `dividendPerShareAnnual`.

> El Calendario de Dividendos calcula el ingreso pasivo proyectado multiplicando el dividendo anual por la cantidad de acciones en posesión.

---

## 6. Calculadora de Arbitraje (CEDEARs)

- **Tipos de cambio de referencia (CCL y MEP):** DolarAPI — caché de 5 minutos.
- **Ratios de conversión BYMA:** Base de datos estática interna en `src/lib/cedears.ts`. Contiene más de 200 CEDEARs habilitados con su ratio y ticker subyacente en NYSE/NASDAQ.
- **Precio en pesos del CEDEAR:** Se introduce manualmente en la UI o se obtiene de Yahoo Finance (cotización `.BA`).

---

## 7. Simulador de Escenarios ("What If")

- **Valores base del portafolio:** Los precios de mercado en tiempo real del paso anterior (Live Quotes).
- **Ajustes macroeconómicos:** Definidos por el usuario mediante sliders en la UI (devaluación %, variación BTC %, variación acciones %, inflación %).
- **Procesamiento:** 100% client-side, instantáneo. No genera solicitudes de red durante la simulación. El motor matemático vive en `src/lib/simulation-engine.ts`.

---

## 8. Noticias Financieras

**Fuente:** APIs de noticias externas (configuradas en `src/app/api/news/`).
**Procesamiento:** Extracción de artículos vía `@extractus/article-extractor`.
**Frecuencia:** Bajo demanda al acceder al módulo de noticias del dashboard.

---

## 9. Precios de Suscripción (Pricing Dinámico)

**Fuente:** Tabla `system_settings` en PostgreSQL (Supabase).
**Claves relevantes:**
- `SUBSCRIPTION_PRICE_MONTHLY_USD` — precio mensual en USD (default: 12)
- `SUBSCRIPTION_QUARTERLY_DISCOUNT_PCT` — descuento trimestral en % (default: 20)

El endpoint `/api/landing-data` combina el precio dinámico con el tipo de cambio cripto actual para mostrar el equivalente en ARS en la landing page. La administración de precios se gestiona desde `/admin/pricing`.

---

## Resumen de TTLs y Fuentes

| Dato | Fuente Principal | Fallback | TTL |
|---|---|---|---|
| Activos `.BA` | Bonistas.com | Yahoo Finance | 5 min |
| Acciones/Cripto (batch) | Yahoo Finance query2 | Yahoo Finance query1 → Finnhub | Sin caché |
| Tipos de cambio ARS | DolarAPI | Valores hardcoded de emergencia | 5 min |
| Tasas globales (EUR, etc.) | open.er-api.com | — | 1 hora |
| Datos macro históricos | ArgentinaDatos | — | Diario |
| Dividendos/Fundamentales | Finnhub | — | 24 horas |
| Ratios CEDEARs | DB interna (`cedears.ts`) | — | Estático |
| Precios de suscripción | Supabase (`system_settings`) | Valores default en código | Por request |
