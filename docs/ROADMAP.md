# Roadmap de PRAGMA.investments

Este documento es el backlog oficial de mejoras y funcionalidades pendientes. Los módulos completamente implementados están marcados y sirven como registro histórico del avance.

> [!NOTE]
> La prioridad de cada módulo pendiente es definida dinámicamente durante el desarrollo. Este archivo se actualiza a medida que los ítems se implementan.

---

## ✅ Implementado

Los siguientes módulos están en producción y funcionando:

- **Dashboard principal:** Net Worth, tipos de cambio en vivo (Blue, MEP, CCL, Cripto, Oficial), radar de salud patrimonial.
- **Portafolios y activos:** CRUD completo, soporte para Cripto, Acciones, CEDEARs, Bonos y FIAT.
- **Módulo de Bonos Soberanos:** AL30, GD30, AL35, GD35 y más, con precios en tiempo real (Bonistas → Yahoo Finance).
- **Análisis de Riesgo:** Alpha (vs SPY), Sharpe Ratio, Volatilidad Anualizada, Max Drawdown.
- **Radar de Salud Patrimonial:** 5 dimensiones (Liquidez, Diversificación, Riesgo, Crecimiento, Rentabilidad).
- **Simulador de Escenarios:** Stress testing macroeconómico client-side, instantáneo.
- **Bitácora de Tesis y Auditoría:** Journaling de decisiones de inversión con revisión de coherencia.
- **Importación CSV:** Compatibilidad con exportaciones de brokers y exchanges.
- **Exportación PDF/Excel:** Diagnóstico descargable en ambos formatos (libre y premium).
- **Alertas de Precio:** Notificaciones por email vía cron job con `CRON_SECRET`.
- **Posiciones Activas e Históricas:** Tarjetas de PnL, cierre rápido de posición.
- **Calendario de Dividendos:** Proyección de flujos de caja e ingreso pasivo estimado.
- **Leak Finder:** Detector de fugas de riqueza con costo de oportunidad proyectado.
- **Mapa de Calor:** Heatmap de rendimientos.
- **Exposición de Activos:** Desglose geográfico y por clase de activo.
- **Feed de Noticias:** Noticias financieras externas integradas en el dashboard.
- **Privacy Mode:** Ofuscación global de montos con un clic (blur).
- **Plan PRO con Mercado Pago:** Suscripción mensual y trimestral. Cobro en ARS al tipo de cambio cripto.
- **Panel de Administración:** Control de pricing dinámico, usuarios, pagos y brand identity.
- **Elección de intervalo de actualización de cotizaciones:** Configurable (3s, 5s, 10s, 15s, 30s, 60s) para usuarios PRO.

---

## 🔄 Pendiente / En Progreso

### 1. Mejoras al Módulo de Noticias

El módulo de noticias actual muestra noticias generales. Se busca:
- **Filtros por empresa:** Mostrar solo noticias de activos que el usuario posee en su portafolio.
- **Filtros por sector:** Tecnología, Energía, Salud, Finanzas, etc.
- **Filtros por tipo de activo:** Noticias de acciones, bonos, criptomonedas, etc.
- **Mejoras de UI/UX:** Rediseño del layout de noticias para mayor densidad de información y legibilidad.

---

### 2. Calculadora de Arbitraje / Análisis Cuantitativo Avanzado

- **Frontera Eficiente (Markowitz):** Análisis de riesgo-retorno basado en volatilidad histórica de los activos actuales. Sugiere la asignación óptima para maximizar Sharpe Ratio.
- **Calculadora de Rebalanceo:** Definir un "Portfolio Objetivo" (ej. 60/40) y calcular automáticamente qué comprar o vender para volver al equilibrio.

---

### 3. Integración con Brokers Locales

- Conectividad automática (sin exponer credenciales) con APIs de brokers argentinos (PPI, Balanz, etc.).
- Importación automática de transacciones y saldos.

---

### 4. Alertas Avanzadas (Canales Adicionales)

- Alertas vía **Telegram** o **Discord** además de email.
- Alertas por condiciones múltiples (ej. "Notificar si BTC cae 10% Y el dólar blue sube 5%").

---

### 5. Optimización de Velocidad de Carga

Áreas identificadas con margen de mejora:
- **Compilación local:** La compilación de Turbopack en desarrollo tarda demasiado. Investigar opciones de caché persistente y configuración de `NODE_OPTIONS`.
- **Endpoints locales:** Los endpoints de market data y analytics tienen alta latencia en desarrollo local. Analizar mocking local de APIs externas.
- **Panel de Configuración:** Demora ~1s en cargar. Optimizar con Suspense boundaries + skeleton loaders.
- **Toggle de "Telemetría Anónima":** El switch tiene ~2s de latencia perceptible, lo que hace parecer la app lenta. Implementar optimistic update inmediato en la UI.

---

### 6. Módulo de Posiciones — Mejoras

- **Tarjetas Compartibles:** Generar imagen de la posición (logo PRAGMA, % PnL, nombre del activo) lista para compartir en redes. Opción de modo privado (solo precio de entrada/salida y estado abierta/cerrada).
- **Cierre de Posición con Precio de Mercado:** El botón "Cerrar Posición" debe poder usar el precio actual de la API en el momento del cierre, no solo el precio manual.

---

### 7. Mejoras al Módulo de Operaciones (Transactions)

- **Display de símbolos cripto:** Actualmente muestra `BINANCE:BTCUSDT` en lugar de `BTC/USDT`. Usar `sanitizeSymbolForYahoo()` o un formateador dedicado en la UI.
- **Contraste en formularios:** Revisar legibilidad del botón de confirmación y el selector "Tipo Operación" (texto ilegible por bajo contraste).
- **Crear portafolio inline:** En el campo "Portafolio Destino", agregar opción al final del dropdown para crear un nuevo portafolio sin salir del formulario.

---

### 8. Dividendos — Integración con Portafolio

- Los dividendos registrados como operación no se reflejan en el balance del portafolio ni en el desglose de activos.
- Implementar acumulación de dividendos como ingreso sobre el activo correspondiente (aumenta la base de cálculo de ROI).

---

### 9. Planificación y Objetivos (Planning)

- **Metas de Patrimonio:** Tracker visual con metas específicas ("Freedom Fund", "Reserva de Emergencia") y barras de progreso vinculadas al valor real del portafolio.

---

## Descartado / Sin Prioridad Inmediata

- Optimización de Tax Loss Harvesting (requiere integración con AFIP, alta complejidad regulatoria).
