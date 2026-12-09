# Análisis de Diseño, Confianza y Comodidad: `/preview-v2` y `/preview-v2/dashmock`

> **Método:** `dual-agent (A: 1fb0dc3e-0fdd-4322-b321-c2c6934d858b · B: c09c24d5-2b50-4920-90a8-44fe4b9acc49)`  
> **Alcance analizado:** `src/app/preview-v2/*` (`layout.tsx`, `preview-v2.css`, `page.tsx`, `dashmock/page.tsx`) y `src/components/preview-v2/*` (`landing-v2.tsx`, `dashmock-v2.tsx`, `anime-blueprint-stage.tsx`, `artcraft-ruler-rail.tsx`), contrastado contra `docs/PRODUCT.md` y `.claude/rules/performance.md`.  
> **Evidencia automática (`impeccable detect` en vivo sobre `localhost:3000`):** `33` hallazgos en `/preview-v2` y `42` hallazgos en `/preview-v2/dashmock` (`75` hallazgos totales).

---

## 1. Resumen Ejecutivo

`/preview-v2` y `/preview-v2/dashmock` tienen una base técnica valiosa —conectan lógica real del motor financiero (`decimal.js`, bonos soberanos argentinos `AL30`/`GD30`, paridad, TIR, gráficos reales)—, pero **visual, narrativa y ergonómicamente fracasan en su objetivo principal**: hacer que un inversor argentino escéptico confíe en PRAGMA y se sienta cómodo administrando su patrimonio real.

El problema no es "falta de esfuerzo" ni "falta de efectos". Es exactamente lo opuesto: **sobreproducción estética tomada de referencias ajenas al producto** (`Fey.com × Linear × GetArtCraft × Anime.js`, confesado en la línea 4 de `preview-v2.css`). El resultado se percibe como **AI slop** (una plantilla oscura genérica de startup cripto/dev-tool con trucos de moda pegados encima) y genera **ansiedad de terminal de trading** en lugar de la **calma sobria y auditable** que exige una herramienta de Gobernanza de Capital.

---

## 2. Por qué parecen "AI Slop" (Anatomía exacta del problema)

Cuando un usuario con criterio mira `/preview-v2` o `/preview-v2/dashmock` y en dos segundos piensa *"esto lo escupió una IA"*, no es una sensación mágica: es la suma de patrones sobreexplotados que hoy funcionan como huella digital de interfaces generadas automáticamente.

### 2.1. Collage de referencias sin identidad propia ("Franken-template")
- En `src/app/preview-v2/preview-v2.css` (línea 4) aparece el origen del problema: `Inspiración: Fey.com × Linear × GetArtCraft × Anime.js`.
- Ninguna de esas 4 referencias resuelve el problema de un inversor argentino que quiere ordenar CEDEARs, AL30 y liquidez USD/ARS sin autoengañarse:
  - **Linear** es una herramienta de issues para ingenieros.
  - **GetArtCraft** es un estudio/portfolio de diseño interactivo (donde ocultar la scrollbar nativa para poner una regla cinemática es una pieza de arte, no ergonomía).
  - **Anime.js** es una librería de motion showcase.
  - **Fey** es una terminal de trading de acciones de EE. UU. orientada a *traders* intradía.
- Pegar trucos de las cuatro juntas produce un **disfraz estético** que podría vender un SaaS de observabilidad, una wallet cripto o un editor de shaders sin cambiar una sola clase CSS.

### 2.2. La tríada cliché del dark mode generado por IA
El detector automático confirmó exactamente los antipatrones clásicos de slop:
1. **Fondo negro vacío + aura radial verde neón (`dark-glow` ×5, `radial-spotlight-glow` ×1):**
   - `--pv2-bg: #050706` y `--pv2-bg-sunken: #030504` (`preview-v2.css:9-10`) combinados con `.pv2-horizon` (`rgba(16,185,129,0.18)` desde arriba, `preview-v2.css:120-124`), `.pv2-pro-surface` (aura radial + sombra verde de `90px`, `preview-v2.css:179-199`) y `.pv2-btn-primary` (bisel glossy + glow esmeralda de `38px`, `preview-v2.css:202-224`).
   - En 2025–2026, "negro absoluto + glow esmeralda/violeta + borde especular 1px arriba" es el equivalente visual de las plantillas Bootstrap azules de 2014.
2. **Mouse-tracking rim spotlight en absolutamente todas las cards:**
   - `RimCard` (`landing-v2.tsx:160-171`) y `SurfacePanel` (`dashmock-v2.tsx:182-193`) escuchan `onMouseMove` para pintar un aro luminoso de `420px` (`.pv2-rim::before`, `preview-v2.css:150-176`) sobre tarjetas de privacidad, precios y tablas de tenencias financieras.
   - Una tabla donde revisás cuánto tenés en bonos soberanos no debería iluminarse al pasar el mouse como un teclado gamer RGB.
3. **Monospace cosplay (`overused-font` ×2) + estética HUD/CAD de ciencia ficción:**
   - El detector midió que **`Geist Mono` representa el 58% del texto visible en `/preview-v2` y el 48% en `/preview-v2/dashmock`**. La tipografía monoespaciada sirve para alinear números en columnas (`tabular-nums`), no para convertir toda la interfaz en una consola de nave espacial.
   - `.pv2-hud` (`preview-v2.css:83-90`: 11px uppercase con `letter-spacing: 0.12em`), cruces de registro `.pv2-tick` (`preview-v2.css:93-117`), `PRAGMA.SCHEMATIC // CAPITAL_GOVERNANCE_CORE`, `ESCALA 1:1 · DECIMAL_128`, `COORD // AR-BYMA · NYSE · CRYPTO_SPOT`, `REV 4.0`, `FRAME 0000 / 0400` y un sello giratorio `AUDIT` (`anime-blueprint-stage.tsx:347-660`). Todo eso es utilería decorativa que no comunica nada útil al inversor.

### 2.3. Otros marcadores automáticos de slop detectados
- **Marquee infinito "en vivo" (`marquee` ×1):** `TICKER_FEED` (`landing-v2.tsx:43-53, 280-311`) gira sin parar con cotizaciones hardcodeadas (`DÓLAR MEP $1.185,00`, `BTC US$ 95.000`).
- **Tarjetas dentro de tarjetas (`nested-cards` ×7):** bloques `rounded-xl bg-black/40` metidos dentro de `RimCard` y `SurfacePanel` (`landing-v2.tsx:581, 661, 671`; `dashmock-v2.tsx:983`), agregando cajas y bordes sin mejorar la jerarquía.
- **Etiquetas numeradas decorativas (`numbered-section-labels` ×3):** `"01"`, `"02"`, `"03"` al lado de `"Bóveda propia"`, `"Acceso cero"`, `"Modo privacidad"` (`landing-v2.tsx:715`).
- **Scroll-reveal con `filter: blur(6px)` (`preview-v2.css:263-276`):** difuminar texto financiero durante `620ms` mientras el usuario scrollea es un truco de landing generada por IA que hace sentir la página pesada y poco seria.
- **Ruido analógico SVG sobre todo el viewport (`layout.tsx:40-49`):** un `<feTurbulence numOctaves="4">` fijo con `mix-blend-mode: overlay` ensuciando tablas de números y consumiendo GPU/CPU.
- **Copy genérico y buzzwords:** el H1 `"Todos tus brokers, en un solo lugar."` (`landing-v2.tsx:365-368`) borra el diferencial real de PRAGMA (tesis obligatoria + auditoría de sesgos) y suena a cualquier agregador genérico. En pricing aparece `"Telemetría institucional"` (`landing-v2.tsx:858`), jerga vacía que no le dice nada a un inversor minorista.

---

## 3. Por qué NO genera Confianza ni Comodidad

Un inversor argentino que llega desde Google a una app financiera viene **a la defensiva** (corralitos, cepo, estafas cripto, brecha cambiaria, apps que piden claves de comitente, cobros ocultos en dólar tarjeta). Para que confíe y se sienta cómodo, la interfaz tiene que transmitir **honestidad verificable, calma, claridad numérica y pertenencia real al mercado local**. Hoy `/preview-v2` y `/preview-v2/dashmock` rompen esa confianza en 6 frentes:

### 3.1. Cifras fabricadas y humo (violación directa de `docs/PRODUCT.md`)
`docs/PRODUCT.md` establece explícitamente: *"Evidence on Hand: Ninguna. Ningún trabajo futuro debe inventar cifras, usuarios, rendimientos ni testimonios"* y *"Tono: directo, sin humo y sin promesas de rentabilidad"*. Sin embargo:
1. **Badge `"MÁS POPULAR"` en el plan Pro (`landing-v2.tsx:832`):** prueba social inventada sin base real.
2. **Curva hero sintética con `+61.88% vs. costo` (`landing-v2.tsx:57-77, 406`):** generada con `Math.sin`/`Math.cos`, batiendo cómodamente al S&P 500, con barras de `flow` inventadas (`"ops"`).
3. **`+42.5% Alpha vs SPY` y `Sharpe 1.64` en `dashmock-v2.tsx:969, 978-982`:** retornos dignos de Renaissance Technologies puestos como si fueran una cartera normal. Un inversor con experiencia ve `+42.5% Alpha` y automáticamente desconfía del producto.
4. **4 de 4 tesis ganadoras en la Bitácora (`landing-v2.tsx:79-124`):** todas en verde (`+12.5%`, `+21.4%`, `+35.2%`, `+16.6%`). Contradice el principio central de PRAGMA (*"la transparencia enfrenta el autoengaño: el sistema muestra lo que el inversor preferiría no ver"*). Mostrar una sola tesis invalidada en rojo (`-14% · Comprado por FOMO sin esperar soporte`) generaría 10× más credibilidad que cuatro casos de éxito perfectos.
5. **Cinta `"en vivo"` congelada (`landing-v2.tsx:280`):** valores estáticos sin fecha ni aviso de que son datos de ejemplo.

### 3.2. Contradicciones internas en la misma página
- **Privacidad vs. Enterprise:** en `landing-v2.tsx:704` se promete *"PRAGMA nunca entra a tu banco ni a tu comitente"*, pero 190 líneas más abajo, en el plan Enterprise (`landing-v2.tsx:896`), se vende `"Integración con brokers AR"` y `"SLA garantizado"` (cuando PRAGMA es una herramienta personal según `docs/PRODUCT.md`).
- **Latencia de cotizaciones inconsistente:** en Gratis dice `"delay 60s"` (`landing-v2.tsx:809`), en Pro dice `"tiempo real (3s)"` (`landing-v2.tsx:856`) y en otras partes implica actualización al segundo.
- **Precios en `US$` sin calma cambiaria a la vista:** mostrar precios en dólares (`US$`) y esconder la aclaración de que se paga en pesos por Mercado Pago sin tarjeta internacional dentro de un FAQ colapsado (`landing-v2.tsx:132-134`) dispara ansiedad inmediata por dólar tarjeta / percepciones.

### 3.3. Desconexión con la realidad del inversor argentino
- **Cartera demo de "ballena cripto" de US$ 420.000+:** el hero (`landing-v2.tsx:265-270`) muestra `BTC US$ 237.500`, `SPY US$ 67.200`, `NVDA US$ 63.000`, `ETH US$ 52.500` y **cero bonos soberanos argentinos** y **cero mención explícita de CEDEARs**. Un inversor minorista argentino con USD 15.000–50.000 en CEDEARs + AL30/GD30 + algo de BTC siente *"esto no está hecho para mí"*.
- **Simulador sin variables argentinas:** aunque `anime-blueprint-stage.tsx:37` promete *"simulá una caída o una devaluación"*, el simulador (`landing-v2.tsx:625-657`, `dashmock-v2.tsx:616-671`) solo tiene `Shock Cripto` y `Shock Acciones`. No existe palanca de **devaluación / brecha cambiaria** ni **paridad de bonos soberanos**, y los bonos ni siquiera entran bien en el cálculo de `landing-v2.tsx:185-203`.
- **Spanglish e inglés corporativo en `dashmock-v2.tsx`:** `CAPITAL GOVERNANCE` (`:422`), `Leak Finder` (`:98`), `Stress Test` (`:97`), `PnL latente` (`:723`), `ROI global` (`:734`), `Max Drawdown` (`:981`), `Reset` (`:668`), `Stocks` (`:1114`), `investor@pragma.dev` (`:537`). Rompe el voseo rioplatense y sube la barrera cognitiva.

### 3.4. Fallas graves de credibilidad en el `dashmock`
- **El Modo Privacidad filtra montos reales (P0):** una función vendida como pilar de confianza (`landing-v2.tsx:712`) deja montos en dólares completamente visibles cuando está activada en al menos 8 lugares de `dashmock-v2.tsx`: precio unitario (`:885`), proyección (`:999, 1010, 1083`), Leak Finder (`:1130, 1137, 1140, 1487`), Proyector Liquidez (`:1203`), Posiciones (`:1268-1269`), Historial (`:1319, 1322`), Metas (`:1474`) y `AllocationChart` (`:826`).
- **Errores visuales y matemáticos en finanzas:**
  - Bug de doble signo en `dashmock-v2.tsx:704`: `` `+${portfolio.globalRoiPct}%` `` imprime `+-12.3%` cuando el stress test vuelve negativo el ROI.
  - Métricas congeladas en verde (`24H +1.42%`, `7D +3.85%`, `30D +8.14%`, `Alpha +42.5%`, `Sharpe 1.64`) incluso mientras el simulador hunde la cartera `-40%`.
  - Barra de peso distorsionada (`pos.weightPct * 2` en `:894`, hace que 50% se vea como 100%).
  - `Mapa de Calor` (`:1384-1414`) afirma `"Tamaño proporcional al peso en cartera"`, pero son cajas de tamaño uniforme.
  - Aritmética nativa de JS en `:1319` y `:1363-1364` en lugar de `Decimal.js`.
  - Formato inconsistente: `MEP $1185 · CCL $1.212` (`:562`, falta el punto de miles en `1185`).

### 3.5. Incomodidad física, fatiga visual y secuestro del control
1. **Ocultamiento de la scrollbar nativa (`preview-v2.css:60-67`):** `html:has(.pv2-has-ruler) { scrollbar-width: none; }` le saca al usuario el control estándar de su navegador y roba `180px` fijos a la derecha (`landing-v2.tsx:276`, `page.tsx:11`) para un riel (`ArtcraftRulerRail`) con 101 rayitas que se mueven y un odómetro de `9px`.
2. **Trampa de scroll de `320vh` (`anime-blueprint-stage.tsx:245`):** obliga al usuario a scrollear más de tres pantallas enteras moviendo un diagrama isométrico de diamante solo para leer 4 frases cortas. Además:
   - Se superpone `8px` debajo del header (`top-12` vs `h-14`, línea 250).
   - Recorta contenido en mobile (`h-[calc(100svh-3rem)] overflow-hidden`).
   - **Se rompe con `prefers-reduced-motion: reduce`** (`anime-blueprint-stage.tsx:68-69`): retorna antes de animar, dejando las 4 capas apiladas y los callouts 2–4 atascados en `opacity: 0.2` con `320vh` de scroll muerto.
3. **Contraste insuficiente y micro-tipografía (25 fallas `low-contrast` + 13 `undersized-ui-text`):**
   - `--pv2-faint: #64756d` **falla WCAG AA (4.5:1) sobre absolutamente todas las superficies**: `4.14:1` sobre `#050706`, `4.19:1` sobre `#030504`, `3.96:1` sobre `#0a0f0d` y `3.74:1` sobre `#0f1714`.
   - Botones y controles funcionales en `10px` (`Crash 2020`, `7D/30D/90D/1A`, `−20%`) y etiquetas en `8.5px–9px` en la regla lateral.
4. **Sobrecarga cognitiva en `dashmock-v2.tsx`:**
   - **9** rutas en sidebar + **7** sub-tabs horizontales dentro de `Análisis Multifactorial` + **5** cotizaciones y 3 toggles en el header.
   - Duplicación masiva: `BenchmarkChart`, `Leak Finder`, `Stress Test` y `Exposición` aparecen repetidos en 2 o 3 vistas distintas.
   - Falta el botón más importante de todo PRAGMA: **`+ Registrar operación / Nueva tesis`** y **`Importar CSV`**.
   - `dashmock-v2.tsx` en su vista inicial (`Resumen`) **ni siquiera tiene un `<h1>`** (`flat-type-hierarchy`: `h2` 15.7px, `body` 16px).
5. **Violaciones de rendimiento (`.claude/rules/performance.md`):**
   - El `h1` del hero arranca en `opacity: 0` con stagger de `740ms` (`landing-v2.tsx:229-235, 365`), penalizando LCP.
   - `<feTurbulence>` + `mix-blend-mode: overlay` (`preview-v2.css:50-53`) y `.pv2-ruler-backdrop` (`backdrop-filter: blur(10px)`) **evaden** `[data-perf="lite"]` de `globals.css`.
   - Animación de `box-shadow`, `filter: blur(6px)`, `filter: brightness()`, `transition-[width]` en sidebar y `style={{ left }}` en cada frame de scroll.
   - `onMouseMove` llamando `getBoundingClientRect()` sin guard de `usePerfLite()`.
   - `setState` en cada evento `scroll` en `ArtcraftRulerRail` y `AnimeBlueprintStage`, más stagger de `420ms` al cambiar de pestaña en `dashmock-v2.tsx:216-230`.

---

## 4. Evaluación Estructurada (Impeccable Critique)

### 4.1. Veredicto de Especificidad de Diseño
**Genérico / Franken-Template (Desaprobado).** Combina 4 lenguajes prestados (`Fey × Linear × GetArtCraft × Anime.js`) con 75 hallazgos automáticos en vivo (incluyendo `dark-glow`, `radial-spotlight-glow`, `marquee`, `nested-cards`, `numbered-section-labels`, `overused-font` y `flat-type-hierarchy`). No se siente concebido para la gobernanza patrimonial personal en Argentina.

### 4.2. Puntaje de Heurísticas de Nielsen

| # | Heurística | Puntaje | Problema principal |
|---|------------|---------|--------------------|
| 1 | Visibilidad del estado del sistema | **2/4** | Ticker hardcodeado marcado `"en vivo"`; `24H/7D/30D` y métricas de riesgo quedan congeladas en verde durante un crash simulado de `-50%`; tasas sin timestamp. |
| 2 | Correspondencia sistema / mundo real | **1/4** | Spanglish técnico (`PnL latente`, `Leak Finder`, `Max Drawdown`, `Telemetría institucional`) y jerga CAD falsa (`DECIMAL_128`, `FRAME 0000/0400`). |
| 3 | Control y libertad del usuario | **1/4** | Oculta la scrollbar nativa del SO; trampa de scroll de `320vh` en `AnimeBlueprintStage`; barras demo fijas arriba sin salida limpia. |
| 4 | Consistencia y estándares | **2/4** | Contradicción `"nunca entra a tu comitente"` vs `"Integración con brokers AR"`; latencias contradictorias (`60s`/`3s`); `MEP $1185` vs `CCL $1.212`. |
| 5 | Prevención de errores | **2/4** | Modo Privacidad filtra montos en 8+ vistas/tablas; bug de doble signo `+-X%` en `dashmock-v2.tsx:704`. |
| 6 | Reconocimiento antes que recuerdo | **2/4** | 9 rutas + 7 sub-tabs con features duplicadas; tooltips del sidebar colapsado solo en hover sin `role="tooltip"`. |
| 7 | Flexibilidad y eficiencia | **2/4** | Stagger de `420ms` en cada cambio de vista; sin atajos, sin ordenamiento/filtros en tablas, sin acción rápida para cargar operación/tesis. |
| 8 | Diseño estético y minimalista | **1/4** | Ruido visual extremo: grano SVG, rim spotlights, cruces CAD, sello giratorio, regla de 101 ticks, ticker móvil y glows verdes. |
| 9 | Diagnóstico y recuperación de errores | **n/a** | Superficies de marketing y demo de solo lectura sin formularios reales ni acciones destructivas. |
| 10 | Ayuda y documentación | **2/4** | `TIR`, `Paridad`, `Sharpe`, `Alpha`, `Beta` y `Drawdown` sin tooltips explicativos en lenguaje llano; aclaración clave de pago en ARS escondida en FAQ cerrado. |
| **Total** | | **15/36** | **Pobre (41.7% — requiere rediseño estructural)** |

### 4.3. Red Flags por Persona
- **Jordan (Primer visitante desde Google):** Lee `"Todos tus brokers, en un solo lugar"` y cree que hay que conectar claves de broker; se pierde con `PRAGMA.SCHEMATIC // DECIMAL_128`; ve `BTC US$ 237.500` y piensa *"esto es para millonarios cripto, no para mí"*.
- **Riley (Inversor argentino escéptico):** Detecta al instante `"MÁS POPULAR"` sin respaldo, la contradicción de `"Integración con brokers AR"`, el `+42.5% Alpha` inflado y las 4/4 tesis en verde. Activa `Privacidad` en `dashmock` y ve que `Historial` y `Proyección` siguen mostrando plata: cierra la pestaña.
- **Alex (Usuario avanzado en `dashmock`):** Le molesta esperar `420ms` en cada cambio de tab, ver `Benchmark` y `Leak Finder` duplicados, no poder ordenar `Posiciones`, ver barras de peso mentirosas (`* 2`) y un `Mapa de Calor` que no es proporcional.
- **Casey (Mobile):** Choca con contenido recortado en `AnimeBlueprintStage`, navega una barra horizontal de 9 ítems sin scrollbar visible (`dashmock-v2.tsx:445`) y sufre consumo/lag por `<feTurbulence>` + `backdrop-blur-xl` + listeners de scroll.

---

## 5. Qué Cambios Hacer: Nivel General (Arquitectura y Sistema)

Estos son los cambios estructurales que transforman `/preview-v2` de "plantilla oscura de IA" en una **herramienta patrimonial creíble, serena y argentina**:

### 5.1. Cambiar el universo visual: de "Terminal Cyberpunk" a "Estudio Patrimonial / Libro Mayor Editorial"
- **Paleta y luminosidad:**
  - Considerar **modo claro cálido como default** (papel/piedra `#f7f6f2`, tarjetas `#ffffff`, tinta grafito `#161a18`, líneas sutiles `#e5e3dc`) y ofrecer un **modo oscuro sereno** en grafito/pizarra (`#111514` / `#171c1a`, nunca `#030504` negro pozo). El modo claro editorial en finanzas personales (estilo Stripe, Mercury, Coparticipación / informes de banca privada) comunica **transparencia, orden y tranquilidad** de inmediato; el negro absoluto con neón verde comunica **casino cripto**.
  - **Usar el verde esmeralda con extrema sobriedad:** reservar el esmeralda PRAGMA para 1 CTA principal por vista y variaciones positivas de datos; nunca para glows ambientales, sombras de `90px`, ni bordes que siguen al mouse.
- **Eliminar el 100% de la decoración sin función:**
  - Fuera `.pv2-grain-overlay`, `.pv2-rim`, `.pv2-tick`, `.pv2-horizon`, `.pv2-pro-surface` glow, `.pv2-scroll-reveal` blur y `ArtcraftRulerRail`.
  - Reemplazar sombras de colores por bordes nítidos de `1px` y diferencias reales de elevación de superficie.

### 5.2. Tipografía disciplinada y legible (comodidad real de lectura)
- **Separar roles tipográficos:**
  - **Display / Títulos:** sans editorial sobria (ej. `Geist` o `Newsreader`/`Instrument Serif` para acento editorial en títulos de landing + `Geist` limpio para UI). Eliminar `Archivo` estirada al `112%` (`preview-v2.css:73`), que remite a branding deportivo/gaming.
  - **Cuerpo y etiquetas UI:** `Geist` (sans), nunca monospace en párrafos, navegación o badges.
  - **Números financieros solamente:** `Geist Mono` con `tabular-nums`, para que los números se alineen y se lean como un balance real.
- **Pisos estrictos de legibilidad:**
  - Prohibir texto funcional menor a `12px` (`text-xs` real o `13px–14px` en tablas/controles).
  - Elevar `--pv2-faint` para garantizar **mínimo 4.5:1** en todas las superficies (por ejemplo, sobre oscuro `#0f1412`, subir `#64756d` a `#85968e` ≈ `5.8:1`).
  - Garantizar un `<h1>` real y jerarquía clara (`≥1.25×` entre niveles) en cada vista del dashboard.

### 5.3. Narrativa honesta centrada en el diferencial real de PRAGMA
- **Dejar de vender "agregador de brokers" y vender "Gobernanza de Capital":**
  - El problema que duele no es ver el saldo junto; es **comprar por impulso, mezclar pesos/dólares/CEDEARs/bonos sin saber cuánto arriesgás de verdad y nunca auditar si tu tesis se cumplió**.
- **Honestidad radical como ventaja competitiva (cero humo):**
  - Mostrar al menos una **tesis perdedora o invalidada** en la landing y en el `dashmock`. Nada genera más confianza en finanzas que una herramienta que muestra errores con frialdad clínica.
  - Reemplazar la cartera demo de US$ 420k en BTC por una **cartera argentina realista** (ej. US$ 28.500: 40% CEDEARs `SPY`/`KO`/`NVDA`, 25% Bonos soberanos `AL30`/`GD30`, 15% Cripto `BTC`/`USDT`, 20% Liquidez `USD MEP` + `ARS`).
  - Etiquetar con total transparencia los datos de demostración (`"Cartera de ejemplo · Valores ilustrativos"`).
- **Construir confianza concreta (no slogans):**
  - Explicar **cómo** se protegen los datos (carga manual o importación CSV de brokers locales, cero claves bancarias, aislamiento por usuario en base de datos, exportación y borrado total en 1 clic).
  - Mostrar el precio en **pesos argentinos (ARS) vía Mercado Pago** con la misma claridad que la referencia en USD, directamente en la tarjeta Pro, sin esconderlo en un FAQ.

### 5.4. Ergonomía, calma y respeto por el navegador
- **Respetar siempre la scrollbar nativa del sistema operativo.**
- **Cero scroll-jacking:** cada scroll tiene que mover la página a velocidad 1:1.
- **Transiciones instantáneas en el dashboard (`0ms` o `<150ms` solo `opacity`/`transform`):** en una app operativa, cambiar de pestaña tiene que sentirse instantáneo como una planilla bien hecha, nunca como una presentación con `420ms` de stagger.
- **Cumplir `.claude/rules/performance.md` y `prefers-reduced-motion` al 100%:** cero `opacity: 0` en LCP, cero `filter: blur`, cero `box-shadow` animado, cero `mix-blend-mode` global.

---

## 6. Qué Cambios Hacer: Nivel Específico / Quirúrgico (Archivo por Archivo)

### 6.1. `src/app/preview-v2/layout.tsx` y `src/app/preview-v2/preview-v2.css`
1. **Eliminar el SVG de grano (`layout.tsx:40-49`)** y `.pv2-grain-overlay` (`preview-v2.css:50-53`).
2. **Eliminar el bloqueo de scrollbar (`preview-v2.css:60-67`)** (`html:has(.pv2-has-ruler)`).
3. **Eliminar `.pv2-rim`, `.pv2-tick`, `.pv2-horizon`, `.pv2-ticker-track` y el `filter: blur(6px)` de `.pv2-scroll-reveal`.**
4. **Corregir `--pv2-faint` (`preview-v2.css:19`)** de `#64756d` a un valor con contraste `≥ 4.5:1` sobre todas las superficies, y eliminar `font-stretch: 112%` en `.pv2-display` (`:73`).
5. **Agregar `:focus-visible`** a `.pv2-range` (`:304` hoy tiene `outline: none` sin alternativa) y a todos los botones interactivos.
6. **Eliminar animaciones prohibidas por `performance.md`:** quitar `box-shadow` y `filter: brightness()` de las transiciones en `.pv2-surface`, `.pv2-pro-surface` y `.pv2-btn-primary`.

### 6.2. `src/components/preview-v2/artcraft-ruler-rail.tsx` y `src/app/preview-v2/page.tsx`
1. **Eliminar `ArtcraftRulerRail` por completo** (archivo completo) y quitar `lg:pr-[180px]` en `landing-v2.tsx:276` y `page.tsx:11`. Recuperás `180px` de ancho útil, centrás el layout y devolvés la scrollbar nativa.

### 6.3. `src/components/preview-v2/anime-blueprint-stage.tsx`
1. **Reemplazar el bloque de `320vh` scroll-jacked por un blueprint arquitectónico mínimo y limpio** (estilo plano técnico sobrio, sin el exceso sci-fi): mostrar 4 pasos reales (`1. Consolidá sin claves` → `2. Escribí tu tesis antes de operar` → `3. Medí riesgo y shocks locales` → `4. Auditá si acertaste por método o por suerte`), con aparición progresiva al scrollear (`opacity` + `translateY` corto, `≤300ms`, sin `filter: blur`, sin `320vh` de scroll atrapado y respetando `prefers-reduced-motion`).
2. Esto elimina simultáneamente: el bug de superposición `top-12` vs `h-14` (`:250`), el recorte mobile, el fallo bajo `prefers-reduced-motion` (`:68-69`), la jerga CAD recargada (`DECIMAL_128`, `FRAME 0000/0400`) y el thrashing de `left` + `getBoundingClientRect()` en scroll.

### 6.4. `src/components/preview-v2/landing-v2.tsx`
1. **Top chrome (`:280-354`):** eliminar la cinta marquee hardcodeada (`TICKER_FEED`) y consolidar las 3 barras superiores en un único header limpio de 1 fila con 1 CTA principal (`Crear cuenta gratis`) y 1 secundario (`Probar demo`).
2. **Hero (`:365-520`):**
   - Reescribir H1 para posicionar Gobernanza de Capital (ej.: *"Dejá de invertir de memoria. Escribí tu tesis, medí tu riesgo y auditá cada decisión."*).
   - Quitar `opacity: 0` y el stagger de `740ms` del `h1` (`:229-235, 365`) para LCP inmediato.
   - Reemplazar la cartera demo de `BTC US$ 237.500` (`:265-270`) y el `+61.88%` sintético (`:57-77, 406`) por una cartera argentina realista (CEDEARs + AL30/GD30 + USD/ARS) acompañada de una tarjeta real de **Tesis activa vs. resultado**.
   - Quitar las barras ficticias `flow` (`"ops"`, `:485`).
3. **Bitácora de Tesis (`:546-596`):**
   - Cambiar 1 o 2 de las 4 tesis (`REAL_THESES`, `:79-124`) a estado **Invalidada / En revisión con retorno negativo** (ej.: `AL30 · -8.4% · Tesis en revisión` o `NVDA · -12.1% · Entrada por impulso fuera de plan`) para demostrar la filosofía anti-autoengaño.
   - Quitar el nested card `<p className="... bg-black/35 border rounded-xl">` (`:581`) y usar tipografía editorial con una línea lateral sutil.
4. **Simulador de Escenarios (`:599-689`):**
   - Agregar palancas relevantes para Argentina: **Devaluación / Brecha MEP (%)** y **Shock Bonos Soberanos (%)**, e incorporar bonos en el cálculo base (`:185-203`).
   - Subir el tamaño de los botones preset (`Crash 2020`, `Invierno cripto`, `Base`, `:616`) de `10px` a `12px–13px`.
   - Quitar las cajas anidadas `bg-black/40` (`:661, 671`) en favor de una fila limpia de métricas con divisores `1px`.
5. **Sección Privacidad (`:697-724`):**
   - Quitar los números decorativos `01 / 02 / 03` (`:715`).
   - Hacer promesas verificables: carga manual o CSV (mencionando formatos compatibles como IOL / Balanz / PPI / Binance), aislamiento por usuario, sin permisos de broker, exportación total.
6. **Pricing (`:729-910`):**
   - **Eliminar el badge `"MÁS POPULAR"` (`:832`)** — cero evidencia.
   - **Eliminar el tercer plan `"Enterprise"` (`:876-909`)** (que contradice `"no se conectan brokers"` con `"Integración con brokers AR"`). Dejar **2 planes honestos y claros: `Gratis` y `Pro`**.
   - Reemplazar `"Telemetría institucional"` (`:858`) por prestaciones concretas (`Motor de riesgo: Sharpe, Beta, Drawdown y Radar Patrimonial`).
   - Unificar la latencia de cotizaciones con la realidad técnica del producto.
   - Mostrar visiblemente debajo del precio Pro: *"Pagás en pesos argentinos por Mercado Pago. Sin tarjeta internacional ni dólar tarjeta."*
7. **Logo (`:149-158`):** usar `public/logo.svg` (`docs/PRODUCT.md:34`) en lugar de duplicar el SVG inline.

### 6.5. `src/components/preview-v2/dashmock-v2.tsx`
1. **Colapsar la Arquitectura de Información (de 9 rutas + 7 sub-tabs a 5 vistas claras):**
   - `Resumen` (Patrimonio neto, evolución, distribución y 1 bloque de alertas/estado — sin volcar 6 secciones enteras).
   - `Cartera y Bonos` (Posiciones con orden/filtro + link directo a su tesis + módulo de Bonos AR con paridad y TIR).
   - `Bitácora de Tesis` (Tesis activas, cumplidas e invalidadas + botón `+ Nueva tesis`).
   - `Riesgo y Simulador` (Métricas de riesgo con tooltips en castellano + Stress Test con variables argentinas + Benchmark).
   - `Diagnóstico` (Fugas de capital, Liquidez y Metas, sin duplicar nada de `Resumen`).
2. **Hacer visible el flujo estrella de PRAGMA:**
   - Agregar en el header del dashboard un botón primario **`+ Registrar operación`** (que abra un modal/drawer mostrando el campo obligatorio *"¿Por qué comprás/vendés?"*) y un botón secundario **`Importar CSV`**.
3. **Corregir el Modo Privacidad en el 100% de las vistas (P0):**
   - Centralizar el formateo en un helper que respete `privacyMode` y aplicarlo a: `Precio` (`:885`), `Proyección` (`:999, 1010, 1083`), `Leak Finder` (`:1130, 1137, 1140, 1487`), `Proyector Liquidez` (`:1203`), `Posiciones` (`:1268-1269`), `Historial` (`:1319, 1322`), `Metas` (`:1474`) y `AllocationChart` (`:826`).
4. **Corregir bugs financieros y de datos:**
   - Arreglar el doble signo `+-X%` en `:704`.
   - Hacer que `24H/7D/30D` (`:700-703`) y las tarjetas de riesgo (`:977-982`) o bien reaccionen al simulador o se etiqueten explícitamente como *"Histórico (sin shock)"*, y bajar `+42.5% Alpha` a un rango realista (ej. `+2.4%` o `-1.8%`).
   - Migrar los cálculos en `:1319` y `:1363-1364` a `Decimal.js`.
   - Corregir `MEP $1185` → `MEP $1.185` (`:562`) y agregar fecha/etiqueta `"Referencia demo"`.
   - Corregir la barra de peso (`pos.weightPct * 2` en `:894` → `pos.weightPct` real) y corregir el subtítulo o la geometría de `Mapa de Calor` (`:1384-1414`).
5. **Corregir jerarquía, accesibilidad, idioma y rendimiento:**
   - Agregar un `<h1>` real a la vista `Resumen` (ej. `text-2xl` / `24px`) para resolver `flat-type-hierarchy`.
   - Traducir todo el inglés/Spanglish a español rioplatense claro (`Gobernanza de Capital`, `Detector de Fugas`, `Simulador de Estrés`, `Ganancia no realizada`, `Rendimiento total`, `Caída máxima`, `Restablecer`, `Acciones`, `usuario@ejemplo.com`) y agregar tooltips breves en `TIR`, `Paridad`, `Sharpe`, `Beta`, `Drawdown`.
   - Subir todos los controles `10px` (`7D/30D/90D/1A`, `PRO`, timestamps) a `≥12px`.
   - Eliminar `pv2-rim` de `SurfacePanel` (`:182-193`), eliminar `transition-[width]` del sidebar (`:402`), y quitar el stagger de `420ms` al cambiar de ruta (`:216-230`).
   - En mobile (`:443-466`), reemplazar la tira horizontal de 9 ítems sin scrollbar por una barra inferior de 5 destinos principales (o un drawer claro).

---

## 7. Prioridad de Ejecución Recomendada

| Orden | Prioridad | Qué atacar | Comando sugerido |
|-------|-----------|------------|------------------|
| 1 | **P0** | Eliminar humo/contradicciones (`MÁS POPULAR`, Enterprise broker integration, `+42.5% Alpha`, 4/4 tesis verdes, cartera US$ 420k BTC) y alinear todo con `docs/PRODUCT.md`. | `/impeccable clarify` |
| 2 | **P0** | Cerrar fugas de `privacyMode` en `dashmock-v2.tsx`, corregir `+-X%`, `Decimal.js`, barra `* 2` y métricas congeladas durante shock. | `/impeccable harden` |
| 3 | **P1** | Borrar `ArtcraftRulerRail`, `pv2-grain-overlay`, scrollbar-hiding y reemplazar `AnimeBlueprintStage` (`320vh`) por un flujo liviano y accesible que cumpla `performance.md`. | `/impeccable optimize` + `/impeccable distill` |
| 4 | **P1** | Rediseñar el sistema visual (paleta editorial sobria, sin glows ni rim spotlights, contraste `≥4.5:1`, tipografía `≥12px` y mono solo en números). | `/impeccable polish` + `/impeccable colorize` |
| 5 | **P2** | Simplificar la IA de `dashmock-v2.tsx` (de 9 rutas + 7 tabs a 5 vistas) y sumar `+ Registrar operación` / `Importar CSV`. | `/impeccable distill` |

---

## 8. Decisiones y Restricciones Confirmadas por el Usuario

- **Estado actual:** Solo documentación; **no modificar código todavía**.
- **Alcance de rediseño:** Ninguna sección es intocable; se puede rehacer todo lo necesario para mejorar confianza y comodidad.
- **Motivo visual obligatorio (a conservar de forma mínima):** Usar un **blueprint mínimo estilo plano técnico** (sin caer en utilería sci-fi recargada ni en la trampa de `320vh`).
- **Comportamiento al scrollear:** Mantener un **efecto progresivo al bajar donde van apareciendo secciones/elementos**, implementado de forma liviana y conforme a `.claude/rules/performance.md` y `prefers-reduced-motion` (transiciones rápidas en `opacity` + `transform`, sin `filter: blur`, sin ocultar el `h1` del LCP).
