# Cambios de rendimiento: PRAGMA.investments

**Fecha:** 26 de octubre de 2026 · **Versión:** 1.1.0

Este documento explica, en lenguaje simple, qué se hizo para que la página vaya rápida y fluida aunque la computadora tenga la aceleración por hardware apagada. Está ordenado por zona de la página.

---

## El problema

Con la aceleración por hardware apagada, el navegador dibuja todo con el procesador en vez de con la placa de video. Los efectos que con placa de video no cuestan nada pasan a costar mucho: desenfoques, sombras grandes, brillos difuminados, fundidos de pantalla completa y animaciones de tarjetas. La página se sentía trabada, sobre todo en el dashboard y al cambiar de sección.

Las mediciones se hicieron así, para simular el peor caso: Chromium con la aceleración apagada y el procesador frenado 4 veces.

## La idea general

- **Nada se rediseñó.** Cada efecto caro se cambió por uno barato que se ve casi igual.
- **Modo de efectos automático.** Si el navegador no tiene aceleración (o el equipo es lento, o la persona pidió "reducir movimiento" en su sistema), la página pasa sola a **efectos reducidos**: quita desenfoques, achica sombras y deja solo fundidos cortos. Con aceleración, todo se ve como siempre.
- **Ajuste manual.** En **Configuración → Efectos visuales** se puede elegir Automático, Completos o Reducidos. Se aplica al instante y queda guardado en ese navegador. También está en la sección Configuración de la demo.

---

## Al entrar a cualquier página

- **Antes:** cada página aparecía con un fundido de casi un segundo, y el título arrancaba invisible.
- **Ahora:** la primera página se ve completa desde el primer instante. Al pasar de una sección a otra hay un fundido muy corto (0,15 s), y ninguno en modo reducido.
- **Resultado:** el contenido principal de la portada aparece en **0,4 s en vez de 2,2 s**.

## Portada

- El título grande ya no aparece con animación: se ve de entrada. El texto, los botones y la vista previa entran rápido y escalonados.
- Las imágenes de producto aparecen una vez al llegar a ellas, con un movimiento corto.
- Las secciones de más abajo no se dibujan hasta que la persona se acerca a ellas.
- El código de inicio de sesión de Google y el de los avisos emergentes se descargan recién cuando hacen falta. El código que baja la portada al abrirse pasó de 269 KB a **224 KB**.

## Valuación, Bitácora, Simulador y Manifiesto

- Los encabezados se ven desde el primer instante.
- Las tarjetas repetidas ya no aparecen una por una al bajar. Solo los bloques destacados (avisos y llamados a la acción) tienen una aparición corta.

## Precios

- El título sigue con su efecto de palabras que suben, pero en la mitad de tiempo.
- El resto aparece una sola vez. Antes se volvía a animar cada vez que salía y entraba de la pantalla.
- **Resultado:** mientras se anima, la página pasó de 50 a 56 cuadros por segundo, y el dibujado de cada cuadro bajó un 84 %.

## Dashboard (y demo)

- **Ya no salta al cargar.** El pie de página aparecía arriba y bajaba de golpe cuando terminaban de cargar los gráficos. Ahora tiene su lugar reservado. El indicador de saltos bajó de **0,28 a 0**.
- **Cambiar de sección es 3,5 veces más rápido:** de 1,3 s a **0,36 s**.
- **Desplazarse es fluido:** de 37 a **55 cuadros por segundo**. El peor momento pasó de 6 a 28, y los cuadros perdidos bajaron de 89 a 17.
- El widget **Análisis** tiene 7 pestañas, y antes cargaba los gráficos de todas aunque solo se viera una. Ahora cada pestaña se carga la primera vez que se abre.
- Los brillos detrás del patrimonio total y de cada tarjeta de posición eran manchas desenfocadas. Ahora son degradados que se ven igual y no cuestan nada.
- Las tarjetas de posición ya no aparecen con una animación cada una, y al pasar el mouse cambian el borde y suben un pixel en vez de agrandar la sombra.
- Las barras de progreso (metas, asignación de liquidez y fondos) se llenan con un movimiento que no obliga a recalcular la página.
- Las ventanas, pestañas y pasos ya no esperan a que termine de irse lo anterior para mostrar lo nuevo.

## Contacto

- Al enviar un mensaje, la confirmación aparece en 0,1 s en vez de 1,2 s. El avión de papel sigue volando, pero más rápido.

---

## Para que no vuelva a pasar

- `.claude/rules/performance.md` resume las reglas: qué se puede animar, cuánto puede durar y qué efectos están prohibidos, con su reemplazo.
- El revisor de código (`npm run lint`) frena tres errores comunes: usar la forma pesada de las animaciones, usar `transition-all` y la espera entre pantallas.
- Una prueba automática (`e2e/perf.spec.ts`) falla si:
  - vuelve a aparecer un desenfoque en modo reducido;
  - una lista usa animaciones de reacomodo;
  - un título arranca invisible.
- `npm run perf` repite las mediciones de este documento.

## Lo que no se pudo mejorar más

- **El código inicial de la portada sigue en 224 KB**, por encima de la meta de 170 KB. Unos 100 KB son React y Next.js, que toda página necesita. Bajar más implicaría rehacer partes del sitio.
- **El dashboard tarda en terminar de cargar en equipos lentos.** Los gráficos usan una librería pesada (recharts) que el procesador tiene que preparar. Bajó de 607 a 483 ms de bloqueo, pero sigue por encima de la meta de 200 ms. Para bajarlo habría que cambiar de librería de gráficos o cargar cada gráfico recién al llegar a él.
- **El movimiento de entrada de la portada** sigue con una caída breve mientras la página termina de prepararse (sube de 12 a 20 cuadros por segundo en el peor momento). Es el tiempo de arranque de React, no una animación.
- **No se hizo la prueba de Lighthouse en celular** como número oficial. Las mediciones propias cubren LCP, CLS, TBT e INP.
- **La versión con aceleración** se midió solo después de los cambios: el modo completo funciona y conserva los efectos, pero no hay una medición del antes para compararla.
