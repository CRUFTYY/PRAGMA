# Cambios de UI — Auditoría Visual (Mayo 2026)

## Qué se hizo y por qué

---

### 1. Color verde unificado en toda la app

**Antes:** distintas partes de la app usaban verdes diferentes (`#22c55e`, `#1db954`, `#00ffa3`, `#A3E635`). Visualmente inconsistente.

**Después:** un solo verde en toda la app (`emerald-400`, `#34d399`). Botones, gráficos, badges, indicadores positivos: mismo verde.

---

### 2. Color rojo unificado

**Antes:** se usaba `rose` (rosado) y `red` mezclados para indicar pérdidas, alertas y ventas.

**Después:** solo `red-400` para todo lo negativo. Consistente en P&L, badges de SELL, botones de eliminar, alertas.

---

### 3. Texto más legible

**Antes:** el texto secundario y terciario tenía bajo contraste contra el fondo oscuro (no pasaba estándares WCAG de accesibilidad).

**Después:** se aclaró levemente el gris del texto secundario para que sea legible sin esfuerzo, especialmente en pantallas con brillo bajo.

---

### 4. Fondo de la app más oscuro

**Antes:** el fondo base era `#09090b`.

**Después:** `#050505`. Más profundo, mejor contraste con los widgets blancos/grises encima.

---

### 5. Modo privacidad global

**Antes:** en la vista de posiciones, el ojo (modo privacidad) era independiente del resto de la app — tenías que activarlo por separado en cada lugar.

**Después:** el modo privacidad está conectado al estado global. Si lo activás en un lugar, se aplica en toda la app.

---

### 6. Páginas de marketing sin fondo duplicado

**Antes:** cada página del sitio público (Manifiesto, Blog, Legal, etc.) definía su propio fondo negro individualmente.

**Después:** el fondo lo maneja un solo lugar (el layout padre). Menos código, mismo resultado visual.

---

### 7. Selección de texto con color de marca

**Antes:** al seleccionar texto en la app, el navegador usaba el azul estándar del sistema.

**Después:** la selección aparece en verde esmeralda translúcido, coherente con la identidad visual de PRAGMA.

---

### 8. Modo oscuro nativo del navegador

**Antes:** el navegador no sabía que la app era dark-mode — podía mostrar fondos blancos en scrollbars, inputs nativos, o al cargar.

**Después:** la app le indica explícitamente al navegador que es dark-mode. Scrollbars, inputs de fecha, tooltips del sistema: todo oscuro por defecto.

---

### 9. Botón "Comprar" en el panel de posición funcional

**Antes:** el botón "Comprar" en el panel lateral de posiciones estaba verde lima (`#A3E635`) y no hacía nada al hacer clic.

**Después:** color corregido a verde PRAGMA, y al hacer clic redirige directamente al formulario de nueva transacción pre-completando el activo.

---

### 10. Colores del gráfico principal estandarizados

**Antes:** el gráfico de portfolio usaba un verde eléctrico (`#00ffa3`) y un rosado (`#f43f5e`) que no coincidían con el resto de la app.

**Después:** verde y rojo del sistema de diseño. El gráfico ahora se ve parte de la misma app.

---

### 11. Calculadora de Arbitraje sin cambios de estilo necesarios

La calculadora ya usaba los tokens correctos. Sin modificaciones.

---

### 12. Notificaciones corregidas

**Antes:** las notificaciones internas del módulo Diagnóstico (mensajes de éxito, error, carga) usaban una librería diferente a la del resto de la app y fallaban silenciosamente o rompían el build.

**Después:** todas las notificaciones usan la misma librería (`sileo`) con el mismo formato. Los mensajes de "generando reporte", "CSV exportado", "error al guardar", etc. aparecen correctamente.

---

## Archivos más afectados

| Área | Qué cambió |
|------|-----------|
| Estilos globales | Verde, rojo, fondo, selección de texto, modo oscuro del browser |
| Módulo Diagnóstico | Notificaciones corregidas |
| Panel de Posiciones | Modo privacidad global, botón Comprar funcional, colores |
| Gráfico principal | Colores del sistema |
| Páginas de marketing | Fondo centralizado, selección de texto |
| Widget liquidez, Leak Finder, Analytics | Verde unificado |

---

## Lo que NO se tocó

- Lógica de negocio, cálculos, datos
- Estructura de rutas o páginas
- Base de datos o queries
- Funcionalidades existentes
