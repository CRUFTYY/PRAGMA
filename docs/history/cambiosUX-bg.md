# Cambios de Experiencia de Usuario — PRAGMA.investments
**Fecha:** 05 de Mayo de 2026  
**Contexto:** Auditoría y corrección de fricción UX en toda la plataforma. Fases 0, 1 y 2.

---

## Resumen rápido

Se corrigieron 21 problemas visuales y de interacción distribuidos en 8 pantallas distintas. Ningún cambio afecta los datos ni la lógica de cálculo — todo es sobre cómo se ve y cómo se usa la app.

---

## Por pantalla

---

### Análisis de Activo (`/dashboard/analytics`)

**Qué cambió:**  
Las etiquetas de las 4 cards de métricas (Tenencia Total, Costo Promedio, Resultado Flotante, Posición 52W) ahora son más grandes y legibles. Los badges de SHORT y Leverage (2×, 5×) también crecieron.

**Cómo se veía antes:**  
Las etiquetas eran tan pequeñas (8–10px) que en la mayoría de pantallas era imposible leerlas sin acercar el dispositivo. Los badges "SHORT" y "2×" prácticamente desaparecían.

**Cómo se ve ahora:**  
Las etiquetas tienen el tamaño mínimo recomendado para texto financiero. Los badges son visibles de un vistazo. Los valores extremos del rango de 52 semanas (el precio más bajo y más alto del año) ahora tienen más contraste y se leen mejor contra el fondo oscuro.

---

### Radar de Coherencia (aparece en `/dashboard/exposure` y en el dashboard principal)

**Qué cambió — 5 cosas:**

1. **El gráfico ya no se corta.** Había un error silencioso donde el contenedor era más chico que el gráfico, haciendo que las etiquetas de la parte inferior del radar se ocultaran. Ahora el radar se muestra completo.

2. **El color del radar refleja la salud real.** Antes el radar siempre era azul a menos que hubiera demasiado cripto. Ahora: verde si el portafolio está sano, amarillo si es moderado, rojo si está desbalanceado — igual que el score numérico.

3. **El punto más débil se muestra en celular.** Antes el chip que dice cuál es la dimensión más débil del portafolio (ej. "↓ Diversificación") se ocultaba en pantallas chicas. Ahora aparece siempre, abajo del score.

4. **Los tooltips se pueden leer.** Al pasar el mouse por cada eje del radar, el número que aparece ahora es legible (antes estaba en 10px).

5. **Si no hay datos, aparece un mensaje claro.** Si el usuario tiene muy pocas posiciones y el sistema no puede calcular la coherencia, ya no muestra un radar vacío con "0/100 — Desbalanceado" (que suena a alarma pero no significa nada). Ahora muestra una pantalla explicativa con un botón para agregar transacciones.

---

### Mapa de Calor (`/dashboard/heatmap`)

**Qué cambió — 4 cosas:**

1. **Los datos se pueden ver tocando en celular.** Antes el cuadro de detalle (Valor de mercado, Peso, Rendimiento) solo aparecía al pasar el mouse. En teléfonos, el "hover" no existe, así que esos datos eran inaccesibles. Ahora se abre tocando la celda, y se cierra tocándola de nuevo.

2. **El porcentaje de rendimiento es legible.** El número que muestra si cada activo ganó o perdió (ej. "+12.4%") era minúsculo. Ahora tiene el tamaño mínimo correcto.

3. **La leyenda inferior es legible.** Los textos "Pérdida", "Ganancia" y la explicación de cómo leer el gráfico eran casi invisibles. Ahora son legibles.

4. **Los valores en el cuadro de detalle respetan el modo privacidad.** Si el usuario activó el modo de privacidad para ocultar números, los valores del tooltip del heatmap también se ocultan. Antes se mostraban igual.

---

### Lista de Transacciones (`/dashboard/transactions`)

**Qué cambió — 6 cosas:**

1. **Campo "Total" visible en celular.** Antes la vista mobile mostraba Cantidad y Precio pero no el Total de la operación. El usuario tenía que multiplicar mentalmente. Ahora hay una tercera columna con el total ya calculado.

2. **La cantidad de unidades respeta el modo privacidad.** El precio y el total ya estaban cubiertos, pero la cantidad no. Si tenés privacidad activada, ahora todos los números se ocultan.

3. **Pantalla vacía con guía de acción.** Cuando no hay transacciones registradas, antes aparecía solo el texto gris "No se encontraron transacciones." Ahora aparece una pantalla con un ícono, una descripción y un botón "Nueva Transacción" que lleva directamente al formulario. Vale tanto para escritorio como para celular.

4. **Los badges SHORT y leverage son legibles.** Los badges que identifican posiciones cortas o apalancadas estaban en 9px. Ahora son visibles.

5. **El tipo de activo (STOCK/CRYPTO) es visible.** Debajo del nombre del activo había un texto muy chico y muy claro. Ahora tiene buen tamaño y contraste.

6. **Las notas de tesis largas se pueden expandir en celular.** Si la nota de tesis de una operación es larga, antes se cortaba sin poder verla completa. Ahora aparece un botón "ver más / ver menos" para expandirla.

---

### Exposición por Divisa (`/dashboard/exposure`)

**Qué cambió:**  
En pantallas chicas (celular), la leyenda del gráfico de torta (que muestra USD, ARS, etc. con sus porcentajes) se posicionaba a la derecha del gráfico y aplastaba el pie hasta hacerlo casi invisible. Ahora en celular la leyenda se mueve debajo del gráfico, y el pie tiene todo el espacio para verse bien.

---

### Panel de Administración (`/admin`)

**Qué cambió — 3 cosas:**

1. **El menú muestra qué sección estás viendo.** Antes todos los ítems del menú se veían iguales sin importar en cuál estuvieras. Ahora el ítem activo tiene fondo y borde propios, y el ícono se ilumina en índigo. En cualquier momento sabés exactamente dónde estás.

2. **El menú mobile tiene etiquetas.** En celular el menú solo mostraba íconos sin texto. Ahora cada ícono tiene el nombre de la sección debajo (Métricas, Usuarios, Pagos, etc.).

3. **Los errores de acceso no exponen datos.** Si alguien intenta entrar al panel admin sin permiso, el mensaje de error interno ya no incluye el email del usuario. Es un detalle de seguridad: los logs del servidor quedaban con información personal de quien intentó acceder.

---

### Error de Autenticación (`/auth/auth-code-error`)

**Qué cambió — 2 cosas:**

1. **El ícono es coherente con el resto de la app.** Había un emoji ⚠️ que se veía diferente según el sistema operativo (en iPhone se veía distinto que en Android o Windows). Ahora es un ícono del sistema de diseño de la app, que siempre se ve igual en todos lados.

2. **Hay un tercer escape si el problema persiste.** Si el usuario pide un nuevo link y sigue fallando (problema del servidor, email que no llega, etc.), antes no había salida. Ahora hay un link discreto "¿Problemas persistentes? Contactar soporte" que lleva al formulario de contacto.

---

## Qué no cambió

- Todos los cálculos financieros son exactamente los mismos.
- Los datos, portafolios y transacciones no se tocaron.
- El diseño visual general (colores, tipografía principal, estilo oscuro) es el mismo.
- Las funcionalidades PRO no se alteraron.

---

---

## Fase 3 — Pulido Premium

---

### Sistema de carga animada (Skeletons)

**Qué cambió:**  
Cuando los datos de análisis están cargando, ya no aparece una pantalla en blanco ni un "—". Aparecen formas animadas que ocupan exactamente el espacio donde van a aparecer los datos reales.

**Cómo se ve:**  
Una línea de luz fina viaja de izquierda a derecha sobre cada caja oscura — como un terminal escaneando datos. Las 4 cards de métricas de Analytics se cargan en secuencia (primero la izquierda, luego la derecha), como un Bloomberg actualizando posiciones una por columna. Para el Radar de Coherencia, aparecen tres anillos concéntricos animados que imitan la forma real del gráfico. Para el gráfico de torta de divisas, aparece un donut animado con stubs de leyenda.

**Por qué importa:**  
La diferencia entre "el sistema está cargando" y "el sistema está roto" es todo en una app financiera. Ahora siempre queda claro que hay datos en camino.

---

### Pantallas vacías con color y dos opciones

**Qué cambió:**  
El componente de "sin datos" ahora comunica urgencia según el contexto. Antes el ícono siempre era gris neutro — ahora:
- **Azul**: cuando simplemente no hay datos todavía (informativo, sin alarma).
- **Ámbar**: cuando hay un problema de configuración que vale la pena atender.
- **Rojo**: cuando hay una alerta crítica (riesgo estructural, etc.).
- **Verde**: cuando algo se completó exitosamente.

Además, ahora pueden tener **dos botones de acción**: uno primario (blanco, principal) y uno secundario (transparente, alternativa). Por ejemplo:
- Pantalla vacía de Transacciones → "Nueva Transacción" (primario) + "Importar CSV" (secundario).
- Pantalla vacía del Radar de Coherencia → "Agregar Transacción" (primario) + "Ver Tutorial" (secundario).

El borde del contenedor también cambia sutilmente de color según la variante, reforzando la señal pre-atentiva.

---

### Agrupación de divisas pequeñas en el gráfico de exposición

**Qué cambió:**  
Si el portafolio tiene varias divisas pero algunas representan menos del 2% del total, antes aparecían como astillas invisibles en el gráfico de torta (el `paddingAngle` consumía todo el espacio del segmento). Ahora esas divisas minoritarias se agrupan automáticamente en una categoría "Otras" de color zinc.

**Ejemplo concreto:**  
Portafolio con 85% USD, 10% ARS, 3% EUR, 1% BRL, 1% GBP → antes el gráfico tenía 5 segmentos, 2 de ellos invisibles. Ahora tiene 4: USD, ARS, EUR, Otras (2%).

El gráfico se vuelve legible e informativo en lugar de confuso.
