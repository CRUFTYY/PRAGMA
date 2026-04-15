# Guía de Métricas de PRAGMA.investments

Esta guía detalla la metodología y las fórmulas matemáticas utilizadas en **PRAGMA** para evaluar el desempeño, la salud estructural y el riesgo de tu portafolio. Toda la lógica de cálculo vive en `src/lib/risk.ts`, `src/lib/finance.ts` y `src/lib/benchmark.ts`.

---

## 1. Radar de Salud Patrimonial

El Radar evalúa la estructura de tu portafolio a través de **5 dimensiones fundamentales**, otorgando un puntaje estricto de **0 a 100** para cada eje. Para lograr un portafolio de "Excelente Salud", es necesario mantener un balance institucional en todas sus áreas.

El dashboard muestra el resultado como un gráfico de araña (radar chart) junto con un indicador de salud general.

---

### 1.1. Liquidez (Cushion & Drag)
Mide la eficiencia en la gestión del dinero en efectivo (FIAT).

- **Objetivo:** Mantener "pólvora seca" para emergencias o caídas de mercado, sin incurrir en pérdida de valor adquisitivo por inflación (*cash drag*).
- **Regla Matemática:**
  - **100 pts (Perfecto):** La liquidez representa entre el **5% y el 20%** del patrimonio total.
  - **Penalización por Iliquidez:** Cae agresivamente a 0 si la liquidez baja del 5% — riesgo inminente de ruina ante imprevistos.
  - **Penalización por Exceso:** Cae gradualmente a partir del 20%, y más agresivamente a partir del 30%, castigando el costo inflacionario de mantener demasiado efectivo.

---

### 1.2. Diversificación (Riesgo Idiosincrático)
Penaliza la falta de distribución entre activos (excluyendo el efectivo), evitando portafolios hiper-concentrados.

- **Objetivo:** Evitar que el colapso de un solo activo, sector o empresa destruya el patrimonio.
- **Regla Matemática:**
  - **Tope por Conteo:** Es matemáticamente imposible obtener 100/100 con menos de 10 posiciones. Con 1 o 2 activos en cartera, la diversificación no superará los 40 puntos.
  - **Penalizador por Concentración:** Se evalúa el activo con mayor peso sobre el total invertido. Cada punto porcentual que supere el **15%** de las inversiones resta gravemente el puntaje, visibilizando la concentración extrema.

---

### 1.3. Control de Riesgo (Volatilidad y Estabilidad)
Mide la exposición de la cartera frente a clases de activos volátiles sin refugios estructurales.

- **Objetivo:** Garantizar que el portafolio pueda aguantar "Bear Markets" o recesiones macroeconómicas.
- **Regla Matemática:**
  - Parte de un puntaje ideal (100) y se restan puntos frente a exposiciones de alto riesgo.
  - **Penalización Cripto:** Cada punto porcentual que el total en Criptomonedas supere el **5%** del patrimonio total resta fuertemente.
  - **Penalización Agresiva:** Todo portafolio con más del **60%** en Renta Variable pierde puntos al carecer de refugio en Renta Fija o reservas.

---

### 1.4. Motor de Crecimiento (Acciones / Cripto)
Verifica que el portafolio tenga suficiente tracción a largo plazo para producir el efecto de interés compuesto.

- **Objetivo:** Confirmar que no estás invertido exclusivamente en activos letárgicos incapaces de vencer la devaluación real del dinero.
- **Regla Matemática:**
  - **100 pts (Perfecto):** Al menos el **60%** del portafolio está en Renta Variable (acciones + cripto).
  - Toda asignación inferior al 60% reduce el puntaje progresivamente, indicando un motor demasiado conservador a largo plazo.

---

### 1.5. Rentabilidad (Eficiencia Global Estricta)
Calcula la eficiencia histórica total del portafolio ponderando el historial completo de P&L contra el costo de adquisición.

- **Objetivo:** Evaluar si las rentabilidades obtenidas compensan el riesgo asumido.
- **Regla Matemática:**
  - **ROI = 0%** → Puntaje base: `50/100` (el portafolio se mantiene sin perder capital nominal).
  - **Escala positiva:** Crece linealmente hasta 100 al alcanzar un **+40% de ROI global**.
  - **Escala negativa:** Cae linealmente hasta 0 en caso de destruirse valor histórico (-40% ROI).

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
