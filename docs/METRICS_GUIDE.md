# Guía de Métricas de PRAGMA.investments

Esta guía detalla la metodología y las fórmulas matemáticas utilizadas en **PRAGMA** para evaluar evaluar el desempeño, la salud estructural y el riesgo de tu portafolio.

---

## 1. Radar de Salud Patrimonial (Dashboard)

El Radar evalúa la estructura de tu portafolio a través de 5 dimensiones fundamentales, otorgando un puntaje estricto de **0 a 100** para cada eje. Para lograr un portafolio de "Excelente Salud", es necesario mantener un balance institucional en todas sus áreas.

### 1.1. Liquidez (Cushion & Drag)
Mide la eficiencia en la gestión del dinero en efectivo (FIAT).
- **Objetivo:** Mantener "pólvora seca" para emergencias o caídas de mercado, sin incurrir en pérdida de valor adquisitivo por inflación (*cash drag*).
- **Regla Matemática:**
  - **100 Puntuación Perfecta:** Si la liquidez representa entre el **5% y el 20%** del patrimonio total.
  - **Penalización por Iliquidez:** Cae agresivamente a 0 si baja del 5% (Riesgo inminente de ruina ante imprevistos).
  - **Penalización por Exceso:** Cae gradualmente a medida que supera el 20% y el 30%, castigando el daño inflacionario.

### 1.2. Diversificación (Riesgo Idiosincrático)
Penaliza la falta de distribución en los activos activos (excluyendo el efectivo), evitando portafolios hiper-concentrados.
- **Objetivo:** Evitar que el colapso de un solo activo, sector o empresa destruya el patrimonio.
- **Regla Matemática (Basada en Conteo y Concentración):**
  - **Tope por Conteo:** Es matemáticamente imposible sacar 100/100 si no posees al menos 10 posiciones. Si solo tienes 1 o 2 activos en cartera, tu diversificación no superará jamás los 40 puntos de base.
  - **Penalizador por Asignación:** Se extrae el activo con mayor peso sobre el dinero invertido. Todo punto porcentual que este activo se exceda del **15%** de tus inversiones restará gravemente el puntaje base, visibilizando la concentración extrema.

### 1.3. Control de Riesgo (Volatilidad y Estabilidad)
Mide la exposición de la cartera frente a clases de activos puramente agresivos o volátiles sin refugios estructurales.
- **Objetivo:** Garantizar que el portafolio pueda aguantar "Bear Markets" o recesiones macroeconómicas.
- **Regla Matemática:**
  - Parte de un puntaje ideal (100) y se restan puntos frente a pesos inestables.
  - **Penalización Cripto:** Cada punto porcentual que el total en Criptomonedas supere el **5%** del patrimonio, restará fuertemente.
  - **Penalización Agresiva:** Todo portafolio que concentre más del **60%** en Renta Variable perderá puntos al carecer de refugio en Renta Fija o Reservas Amplias.

### 1.4. Motor de Crecimiento (Acciones / Cripto)
Verifica que el portafolio posea suficiente tracción a largo plazo para producir el efecto de interés compuesto.
- **Objetivo:** Confirmar que no estás invertido en activos demasiado letárgicos incapaces de vencer la devaluación real del dinero.
- **Regla Matemática:**
  - **100 Puntuación Perfecta:** El inversor mantiene al menos un **60%** en Renta Variable.
  - Toda asignación por debajo del 60% reducirá velozmente la escala indicando un motor demasiado débil y conservador a largo plazo.

### 1.5. Rentabilidad (Eficiencia Global Estricta)
Calcula la eficiencia histórica total de las inversiones ponderando todo el historial de pérdidas y ganancias contra el costo.
- **Objetivo:** Evaluar si las rentabilidades obtenidas compensan el riesgo.
- **Regla Matemática:**
  - **ROI = 0%**: Puntaje base de `50/100` (El portafolio se mantiene sin perder capital nominal).
  - Incremento hacia 100: El portafolio escala linealmente hacia la perfección a la hora de alcanzar un **+40%** de rentabilidad global.
  - Descenso hacia 0: En caso de destruirse valor histórico (-40%).

---

## 2. Métricas de Backtesting Técnico (Simuladores)

Este módulo proyecta simulaciones estadísticas sobre tu portafolio actual utilizando data histórica.

### 2.1. Alpha (vs SPY)
El **Alpha** mide el rendimiento excedente de tu portafolio en comparación con la referencia principal del mercado, el S&P 500 (SPY).
- **Fórmula:** `Alpha = Retorno Total Portafolio - Retorno Total Benchmark`
- **Interpretación:** 
  - **Positivo (>0):** Has superado al mercado referencial (Bates a Wall Street).
  - **Negativo (<0):** Has tenido un rendimiento inferior a simplemente comprar un ETF general y no hacer nada.

### 2.2. Sharpe Ratio
El **Sharpe Ratio** evalúa qué tan eficiente eres asumiendo el riesgo. Indica cuánto beneficio excedes por cada unidad de volatilidad que aguantan tus activos.
- **Fórmula:** `Sharpe = (Retorno Anual. - Tasa Libre de Riesgo 4%) / Volatilidad Anual.`
- **Interpretación:** 
  - **> 1.0:** Excelente. Recibes buenos retornos a cambio de poco estrés en precio.
  - **< 1.0:** Ineficiente. Tu portafolio sufre oscilaciones muy agresivas, pero las ganancias no acaban siendo proporcionales al estrés vivido.

### 2.3. Volatilidad Anualizada
La **Volatilidad** expone numéricamente si posees un portafolio "tranquilo" o "nervioso".
- **Fórmula:** `Desviación Estándar (Retornos Diarios) * √252 * 100`
- **Interpretación:** Sirve para calibrar si la desviación típica de tus precios te permitiría "dormir tranquilo" a lo largo de un año natural.

### 2.4. Max. Drawdown
El **Drawdown Máximo** revela el abismo más profundo en el que cayó el portafolio históricamente.
- **Fórmula:** `Max((Pico Histórico - Valle Más Bajo) / Pico Histórico) * 100`
- **Interpretación:** Es la métrica del "peor momento y la peor suerte" imaginable. Proyecta cuál fue la pérdida más sangrante que el portafolio aguantó si alguien compró justo a la alza y evaluó meses más tarde en la baja total. Funciona como un límite psicológico medular.
