# Guía de Métricas de PRAGMA.investments

Esta guía detalla la metodología y las fórmulas matemáticas utilizadas en **PRAGMA** para evaluar el desempeño, la salud estructural y el riesgo de tu portafolio. Toda la lógica de cálculo vive en `src/lib/risk.ts`, `src/lib/finance.ts` y `src/lib/benchmark.ts`.

---

## 1. Radar de Salud Patrimonial

El Radar evalúa la estructura del portafolio a través de **5 dimensiones fundamentales**, otorgando un puntaje de **0 a 100** para cada eje. El resultado se visualiza como un gráfico de araña (radar chart) con un indicador de salud general.

**Archivos clave:** `src/hooks/use-portfolio-metrics.ts` (cálculo de scores), `src/components/dashboard/coherence-radar.tsx` (visualización y score global).

---

### Score Global (Bottleneck Penalty)

El score general **no es un promedio aritmético simple**. Usa una fórmula de penalización por cuello de botella:

```
scores = [Liquidez, Diversificación, Control Riesgo, Motor Crecimiento, Rentabilidad]
media = promedio(scores)
worstScore = mínimo(scores)
weakPenaltyFactor = max(0, (50 - worstScore) / 50) × 0.5
score_global = media × (1 - weakPenaltyFactor)
```

**Razón:** Un promedio aritmético puro permitiría que 4 dimensiones de 100 enmascaren una falla crítica (Diversificación=0 → score 80 "Excelente"). Con esta fórmula, si la dimensión más débil está bajo 50, aplica un descuento de hasta el 50% sobre la media — haciendo imposible alcanzar "Excelente" con fallas estructurales.

**Umbrales:**
- `≥ 75` → **Excelente Salud** (verde) — requiere que todas las dimensiones sean sólidas
- `≥ 50` → **Salud Moderada** (ámbar)
- `< 50` → **Desbalanceado** (rojo)

---

### 1.1. Liquidez (Cushion & Drag)
Mide la eficiencia en la gestión del dinero en efectivo (FIAT).

- **Objetivo:** Mantener "pólvora seca" para emergencias sin incurrir en pérdida adquisitiva por inflación (*cash drag*).
- **Rango óptimo:** 5% – 20% del patrimonio total = 100 pts.
- **Por debajo del 5%:** Cae agresivamente a 0 (riesgo de ruina ante imprevistos).
- **Por encima del 20%:** Cae gradualmente hasta el 30%, y más agresivamente más allá, castigando el *cash drag* inflacionario.

---

### 1.2. Diversificación (Riesgo Idiosincrático) — v3

Evalúa tres dimensiones independientes que capturan riesgos distintos:

#### Componente A — Diversidad de Tipos de Activo (0–35 pts)
STOCK, BOND y CRYPTO son clases de riesgo **descorrelacionadas**. Un portafolio 100% en acciones se mueve bajo los mismos drivers macro que otro portafolio 100% en acciones — independientemente de cuántas empresas tenga.

| Tipos presentes (sin dust) | Puntos |
|---|---|
| 1 tipo (ej: solo STOCK) | 8 |
| 2 tipos (ej: STOCK + BOND o CRYPTO) | 22 |
| 3 tipos (STOCK + BOND + CRYPTO) | 35 |
| Bonus adicional por tener BOND | +8 (hasta max 35) |

#### Componente B — Cantidad de Posiciones Significativas (0–35 pts)
Solo se cuentan posiciones **meaningfulAssets**: aquellas que representan ≥ 0.5% del total no-FIAT. Las posiciones "dust" (ej: $1 residual en AAPL) se excluyen del conteo para no inflar el score artificialmente.

| Posiciones reales | Puntos |
|---|---|
| 1 | 4 |
| 2 | 8 |
| 3 | 12 |
| 4 | 17 |
| 5 | 22 |
| 6 | 26 |
| 7 | 29 |
| 8 | 32 |
| 9 | 34 |
| ≥ 10 | 35 |

#### Componente C — Concentración del Activo Dominante (0–30 pts)
Evalúa el % del activo más pesado sobre el total no-FIAT. Tolerancia libre hasta el 20%; penalización de 0.75 pts por cada % de exceso.

```
concentrationScore = max(0, 30 - max(0, maxAllocationPct - 20) × 0.75)
```

**Ejemplo:** MSFT al 65% del portafolio no-FIAT → max(0, 30 - 45×0.75) = 0 pts.

**Score total:**
```
divScore = min(100, componente_A + componente_B + componente_C)
```

> **Referencia práctica:**
> - MSFT + MELI solamente (todo STOCK, 2 posiciones, MSFT al 65%): **~16/100** ← concentrado
> - 5 stocks + bonos equilibrados (≤25% c/u): **~76/100** ← bien diversificado
> - 10 posiciones cross-asset: **~96/100** ← excelente

**Alertas:** Si divScore < 30, el widget muestra: *"ATENCIÓN — Diversificación insuficiente: pocas posiciones y/o todos los activos del mismo tipo."*

---

### 1.3. Control de Riesgo (Volatilidad Estructural) — v2

Parte de 100 y resta penalizaciones por exposición excesiva a clases de alto riesgo.

```
cryptoPenalty = crypto% > 10% → min(60, (crypto% - 10) × 2)
equityPenalty = stocks% > 80% → min(50, (stocks% - 80) × 2.5)
riskScore = max(0, 100 - cryptoPenalty - equityPenalty)
```

**Cambio clave respecto a v1:** El threshold de equities fue corregido de **60% → 80%**. La razón: 60% en acciones es el *objetivo óptimo* de Motor Crecimiento — penalizarlo en Control Riesgo creaba un conflicto matemático irresoluble donde era imposible maximizar ambos ejes simultáneamente. La penalización real aplica solo cuando la concentración en equities es extrema (>80%), dejando sin colchón de bonos o activos defensivos.

**Cripto:** La tolerancia libre subió de 5% → 10%. Una posición táctica de hasta el 10% es razonable; por encima empieza la penalización.

**Alerta:** Si riskScore < 60, el widget muestra: *"ALERTA — Exceso de riesgo estructural."*

---

### 1.4. Motor de Crecimiento (Acciones + Cripto) — v2

Verifica que el portafolio tenga suficiente tracción a largo plazo para producir interés compuesto real.

```
growthPct = stocks% + crypto% × 0.5
growthScore = growthPct >= 60% ? 100 : (growthPct / 60) × 100
```

**Cambio v2:** Crypto ahora cuenta al 50% como activo de crecimiento. Un portafolio con 40% stocks + 40% crypto = growthPct 60% → score 100. Antes, el crypto era ignorado completamente en esta métrica.

---

### 1.5. Rentabilidad (Eficiencia Global) — v2

Evalúa si el ROI histórico global del portafolio (incluyendo posiciones cerradas) es competitivo.

```
perfScore = max(0, min(100, 50 + (gROI / 25) × 50))
```

| ROI global | Score |
|---|---|
| -25% | 0 |
| 0% | 50 (neutral) |
| +10% | 70 (bueno) |
| +25% | 100 (excelente) |

**Cambio v2:** El rango se redujo de ±40% a **±25%**. Esto hace el score más sensible a retornos típicos de mercado: un ROI del +10% (retorno anual sólido) ahora puntúa 70 en lugar de 62.5. Un inversor con +25% tiene un portafolio excelente; el rango anterior requería +40% para 100 pts, lo cual es irreal para un portafolio diversificado.

---

## 2. Métricas de Backtesting Técnico

Estas métricas se calculan en el módulo de Análisis (`/dashboard/analysis`) utilizando datos históricos de precios obtenidos de Yahoo Finance.

---

### 2.1. Alpha (vs SPY)
El **Alpha** mide el rendimiento excedente del portafolio en comparación con el benchmark de referencia (S&P 500 / SPY).

```
Alpha = RetornoTotal(Portafolio) - RetornoTotal(Benchmark)
```

- **Positivo (> 0):** Has superado al mercado de referencia.
- **Negativo (< 0):** Has tenido un rendimiento inferior a simplemente mantener un ETF de índice.
- El benchmark por defecto es **SPY** (SPDR S&P 500 ETF). La lógica de comparación está en `src/lib/benchmark.ts`.

---

### 2.2. Sharpe Ratio
El **Sharpe Ratio** evalúa la eficiencia del portafolio en función del riesgo asumido. Indica cuánto retorno en exceso generás por cada unidad de volatilidad.

```
Sharpe = (RetornoAnualizado - TasaLibreDeRiesgo) / VolatilidadAnualizada
```

- **Tasa libre de riesgo utilizada:** 4% anual (referencia estándar en USD).
- **> 1.0:** Excelente — buenos retornos por poco estrés en precio.
- **0.5 – 1.0:** Aceptable.
- **< 0.5:** Ineficiente — las ganancias no compensan la volatilidad soportada.
- **< 0:** El portafolio pierde dinero en términos ajustados por riesgo.

---

### 2.3. Volatilidad Anualizada
La **Volatilidad** mide numéricamente si el portafolio es "tranquilo" o "nervioso".

```
Volatilidad = DesviaciónEstándar(RetornosDiarios) × √252 × 100
```

- Se multiplica por `√252` para anualizar (252 días de trading en un año).
- Sirve para calibrar si la desviación típica de los precios permitiría "dormir tranquilo".
- Una volatilidad < 15% suele considerarse baja; > 30% es alta para un portafolio diversificado.

---

### 2.4. Max. Drawdown
El **Drawdown Máximo** revela la pérdida más profunda que sufrió el portafolio desde un pico hasta un valle.

```
MaxDrawdown = max((PicoHistórico - VallePostPico) / PicoHistórico) × 100
```

- Es la métrica del "peor momento posible". Proyecta cuál fue la pérdida máxima si alguien compró justo en el pico y evaluó en el punto más bajo posterior.
- Funciona como límite psicológico: un drawdown del -30% significa que el portafolio llegó a valer 70% de lo que valía en su punto máximo.
- El módulo calcula el drawdown histórico basado en el precio de mercado de los activos actuales.

---

## 3. Métricas de Portafolio (Finance Engine)

Calculadas en tiempo real en `src/lib/finance.ts` usando `decimal.js` para precisión.

### 3.1. Profit & Loss (P&L)
```
PnL = (PrecioActual - PrecioPromedioCompra) × Cantidad
PnL% = PnL / CostoTotal × 100
```

### 3.2. ROI Global del Portafolio
```
ROI = (ValorActualTotal - CostoTotalAdquisición) / CostoTotalAdquisición × 100
```

### 3.3. Net Worth
```
NetWorth = Σ(CantidadActivo × PrecioActual) + LiquidezFIAT
```

Convertido a moneda base (USD o ARS) usando el tipo de cambio seleccionado por el usuario.

---

## 4. Métricas de Bonos (Fixed Income)

Calculadas en `src/lib/bonds.ts` con la base de datos de `bonds_data.ts`.

### 4.1. Yield to Maturity (YTM)
Rendimiento anualizado si el bono se mantiene hasta el vencimiento, considerando precio actual, cupones y amortizaciones.

### 4.2. Paridad
```
Paridad = PrecioMercadoARS / (ValorTécnicoUSD × TipoDeCambio) × 100
```

Una paridad < 100% indica que el bono cotiza con descuento. Los bonos argentinos tienen lógicas de amortización específicas (distintas de los bonos estándar internacionales) que el motor incorpora explícitamente.

---

> [!TIP]
> **Precisión financiera:** Todos los cálculos de PRAGMA utilizan `decimal.js` para evitar errores de punto flotante en aritmética de JavaScript estándar. Esto es especialmente crítico al calcular P&L de posiciones grandes o convertir entre currencies.
