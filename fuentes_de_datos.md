# Fuentes de Datos y Frecuencia de Actualización

Este documento detalla el origen y la frecuencia de actualización de los datos utilizados en los diferentes componentes y módulos de la plataforma PRAGMA.investments.

## 1. Dólar vs Inflación
- **Fuente de Datos:** API pública de [ArgentinaDatos](https://api.argentinadatos.com).
  - **Inflación:** Se utiliza el índice diario UVA (`/v1/finanzas/indices/uva/`) como una proxy aproximada de la inflación oficial de alta frecuencia que permite una comparación diaria contra el tipo de cambio.
  - **Dólares:** Cotizaciones históricas del dólar Oficial y dólar Blue.
- **Frecuencia de Actualización:** Diaria. El gráfico cruza y normaliza dinámicamente (`Base 100`) las cotizaciones históricas al momento en el que el usuario carga el componente.

## 2. Historia de la Brecha
- **Fuente de Datos:** API pública de [ArgentinaDatos](https://api.argentinadatos.com).
  - Endpoints: Cotizaciones históricas del Dólar Oficial, Dólar Blue y Dólar MEP/Bolsa.
- **Frecuencia de Actualización:** Diaria. Los datos de la brecha se calculan al vuelo obteniendo las listas históricas en tiempo real al renderizar el dashboard.

## 3. Calculadora de Arbitraje (CEDEARs)
- **Fuente de Datos (Dólares Múltiples de Referencia):** [DolarAPI](https://dolarapi.com/v1/dolares), tomando el Dólar CCL y el Dólar MEP como referentes para determinar un "sobreprecio" o una oportunidad.
- **Fuente de Datos (Ratios):** Una base de datos estática e interna de la plataforma sobre las empresas habilitadas en BYMA (`src/lib/cedears.ts`).
- **Frecuencia de Actualización:** 
  - Los tipos de cambio CCL y MEP se solicitan cada 5 minutos (Caché `revalidate: 300`). 
  - El precio en pesos/dólares se introduce de manera interactiva o proveniente de Finnhub.

## 4. Ingreso Pasivo Estimado (Dividendos)
- **Fuente de Datos:** API Financiera global de [Finnhub](https://finnhub.io/api/v1/stock/metric?metric=all).
- **Extracción de la Métrica:** Se extrae el `dividendPerShareAnnual` declarado en la empresa.
- **Frecuencia de Actualización:** Los fundamentales y dividendos se actualizan mediante una persistencia de caché cada 24 horas (`revalidate: 86400`) para resguardar la cuota de la API.

## 5. Dólares Livianos (Blue, MEP, CCL, Cripto)
- **Fuente de Datos:** [DolarAPI](https://dolarapi.com/v1/dolares).
- **Valores Estrictos:** El Dólar Cripto se obtiene de la respuesta `casa: 'cripto'`, el MEP de `casa: 'bolsa'`, CCL de `casa: 'contadoconliqui'` y el Blue de `casa: 'blue'`.
- **Frecuencia de Actualización:** Cada 5 minutos (`revalidate: 300` en `getServerSideProps/Next.JS cache`). En caso de error, el componente provee retornos base inyectando prevención de fallas.

## 6. Backtesting / Simulador de Escenarios ("What If")
- **Fuente de Datos (Valores Base del Portafolio):** Finnhub API (para acciones tradicionales y criptomonedas de Binance) y valores nominales del portafolio del propio usuario.
- **Fuente de Datos (Valores Macro):** Ajustes y shocks (Devaluación, Inflación, Variación de Activos) son proporcionados de manera algorítmica y controlados vía UI Interfaz por el usuario usando rangos dinámicos.
- **Frecuencia de Actualización:** Ultra interactiva - "On the fly". Los cálculos matemáticos del simulador impactan en el navegador de manera local e instantánea (sin solicitudes de red a APIs externas en el momento de simular un escenario).

## 7. Precio Mercado (Live Quote)
- **Fuente de Datos (Acciones):** API de [Finnhub](https://finnhub.io/) (`/v1/quote`).
- **Fuente de Datos (Criptomonedas):** API de [Finnhub](https://finnhub.io/api/v1/crypto/symbol) consumiendo los flujos provenientes del exchange **Binance**.
- **Frecuencia de Actualización:** Datos muy dinámicos bajo una caché persistente y veloz de **60 Segundos** (`revalidate: 60`). Proporciona una balanza entre coste de peticiones límite y precios fidedignos para analizar el mercado actual.
