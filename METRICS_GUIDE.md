# Guía de Métricas Financieras en PRAGMA.investments

Esta guía detalla la metodología y fórmulas utilizadas para calcular los indicadores de riesgo y rendimiento en el módulo de Backtesting de PRAGMA.investments.

---

## 1. Alpha (vs SPY)
El **Alpha** mide el rendimiento excedente de tu portafolio en comparación con un índice de referencia (en este caso, el SPY - S&P 500).

- **Fórmula:** `Alpha = Retorno Total Portafolio - Retorno Total Benchmark`
- **Interpretación:** 
    - **Positivo (>0):** Has superado al mercado.
    - **Negativo (<0):** Has tenido un rendimiento inferior al mercado.

---

## 2. Sharpe Ratio
El **Sharpe Ratio** evalúa el rendimiento ajustado por riesgo. Indica cuánto retorno estás obteniendo por cada unidad de volatilidad que asumes.

- **Fórmula:** `Sharpe = (Retorno Anualizado - Tasa Libre de Riesgo) / Volatilidad Anualizada`
- **Componentes:**
    - **Retorno Anualizado:** Proyección del retorno diario promedio (`meanDaily`) a un año: `(1 + meanDaily)^252 - 1`.
    - **Tasa Libre de Riesgo:** Por defecto se utiliza un **4% (0.04)**, representando el rendimiento base esperado de bonos del tesoro.
    - **Volatilidad Anualizada:** Desviación estándar de los retornos diarios multiplicada por la raíz cuadrada de 252 días hábiles.
- **Interpretación:** 
    - **> 1.0:** Excelente. Estás siendo eficiente con el riesgo.
    - **< 1.0:** El riesgo asumido podría no estar compensando suficientemente el retorno.

---

## 3. Volatilidad
La **Volatilidad** mide la dispersión de los retornos. Indica qué tan bruscos son los movimientos de precio diarios de tu portafolio.

- **Fórmula:** `Volatilidad = Desviación Estándar(Retornos Diarios) * √252 * 100`
- **Interpretación:** Un porcentaje más alto indica un portafolio más "nervioso" o agresivo, con mayores fluctuaciones potenciales de valor.

---

## 4. Max. Drawdown
El **Max. Drawdown** representa la caída máxima (de pico a valle) que ha sufrido el portafolio en el periodo analizado.

- **Fórmula:** `Max Drawdown = Max((Pico Histórico - Valor Actual) / Pico Histórico) * 100`
- **Interpretación:** Es la métrica del "peor escenario". Indica la pérdida máxima que habrías experimentado si hubieras comprado en el punto más alto y vendido en el punto más bajo.

---

## Notas Técnicas
- **Periodo de Análisis:** Por defecto, PRAGMA.investments calcula estas métricas sobre una ventana histórica de **1 año (252 días hábiles)**.
- **Ponderación:** El rendimiento del portafolio es un promedio ponderado por el costo total de tus posiciones activas (excluyendo liquidez fiat).
- **Frecuencia:** Los cálculos se basan en precios de cierre diarios.
