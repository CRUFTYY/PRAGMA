# Auditoria UI/UX integral de PRAGMA.investments

Fecha: 2026-04-30  
Repo auditado: `D:\Github\PRAGMA`  
Metodo: revision de rutas App Router, componentes, layouts, estados de error/carga, documentacion de producto y pruebas locales parciales via HTTP.

## Resumen ejecutivo

PRAGMA.investments tiene una propuesta de producto fuerte: no es solo un tracker financiero, sino un sistema de gobernanza de capital con tres modos claros de experiencia: inmersiva/publica, operativa/transaccional y analitica/diagnostica. El problema principal no es falta de ambicion visual, sino exceso de superficies inconexas: hay varias calidades de UI conviviendo, rutas antiguas junto a rutas nuevas, componentes del design system mezclados con estilos hardcodeados, y flujos criticos que todavia dependen de `alert()`, estados vacios minimos o formularios sin suficiente recuperacion.

La capa publica tiene una identidad potente, pero usa patrones de landing muy expresivos que no siempre ayudan a entender rapido el valor funcional. La capa dashboard/admin, en cambio, necesita mas rigor operativo: jerarquia mas densa, mejores estados de carga/error/vacio, tablas y formularios mas accesibles, consistencia de componentes, y rutas laterales que hoy parecen prototipos o herramientas no integradas.

Resultado esperado del rediseño: reducir friccion cognitiva, hacer que cada pantalla comunique "que miro, que significa y que puedo hacer ahora", y consolidar una interfaz financiera mas confiable sin perder el caracter premium del producto.

## Alcance

Se revisaron las rutas/pantallas definidas por `src/app`:

- Publicas/marketing: `/`, `/pricing`, `/herramientas`, calculadoras, `/blog`, `/blog/[slug]`, `/comparativas`, `/comparativas/[slug]`, `/contact`, `/faq`, `/simulador`, `/valuacion`, `/bitacora`, `/manifiesto`, legales y autor.
- Autenticacion: `/auth`, callbacks y error de auth.
- Dashboard protegido: `/dashboard`, `/dashboard/positions`, `/dashboard/transactions`, `/dashboard/transactions/add`, `/dashboard/analytics`, `/dashboard/analysis`, `/dashboard/audit`, `/dashboard/bonds`, `/dashboard/diagnostic`, `/dashboard/exposure`, `/dashboard/heatmap`, `/dashboard/leak-finder`, `/dashboard/portfolios/new`, `/dashboard/news/[uuid]`, `/dashboard/add`.
- Admin protegido: `/admin`, `/admin/users`, `/admin/payments`, `/admin/pricing`, `/admin/brand`.
- Mock/shared: `/dashmock`, `/dashmock/analysis`, `/dashmock/transactions`, `/dashmock/transactions/add`, `/shared/position`.
- Endpoints API relevantes para UX: alertas, checkout, exportaciones, market, news, notifications, portfolio, search, webhook y cron.

Limitacion de verificacion visual: pude levantar el servidor local y obtener `200` para `/` por HTTP. El navegador integrado no completo `goto()` contra `localhost:3000`, y una ronda posterior de rutas publicas devolvio timeouts/404 en varias rutas. `npm run build` quedo bloqueado por lock de `.next` tras un build previo que excedio timeout. Por eso esta auditoria combina lectura render-aware del codigo con validacion local parcial, y marca como riesgo las rutas que no pudieron verificarse visualmente end-to-end.

## Criterios de severidad

- **S1 Critico:** bloquea una tarea clave, rompe confianza financiera, impide acceso/recuperacion o puede inducir decisiones incorrectas.
- **S2 Alto:** genera friccion fuerte en flujos principales, baja accesibilidad importante, inconsistencia visual amplia o estados incompletos en pantallas criticas.
- **S3 Medio:** afecta claridad, eficiencia, consistencia o percepcion de calidad, pero no bloquea el flujo.
- **S4 Bajo:** pulido, copy, microinteraccion o mejora incremental.

## Hallazgos transversales

### 1. Tres experiencias mezcladas sin contrato visual claro

La experiencia inmersiva de marketing usa grandes heroes, shaders, fondos ambientales y copy narrativo. La experiencia operativa del dashboard necesita escaneo rapido, densidad controlada y menos teatralidad. La experiencia analitica necesita explicabilidad de metricas, confianza de datos y comparabilidad. Hoy esas tres capas comparten dark mode y acentos, pero no comparten una gramatica clara de componentes, jerarquia, feedback y estados.

Recomendacion: definir tres sub-sistemas dentro del mismo design system:

- **Inmersiva:** landing, manifiesto, simulador publico, valuacion, bitacora publica. Puede usar motion y narrativa, pero debe cerrar siempre con un proximo paso concreto.
- **Operativa:** dashboard, transacciones, posiciones, portfolios, settings, alertas. Debe priorizar velocidad, forms robustos, confirmaciones, errores recuperables y tablas/listas densas.
- **Analitica:** analytics, exposure, heatmap, bonds, diagnostic, analysis. Debe priorizar lectura comparativa, leyendas, metodologia, rangos temporales, freshness de datos y disclaimers contextuales.

### 2. El design system existe, pero se saltea en pantallas clave

Hay componentes `ui` (`Button`, `Card`, `Input`, `Select`, `Dialog`, `Empty`, `Skeleton`) y tokens en `globals.css`, pero muchas pantallas usan clases hardcodeadas: `bg-stone-900`, `rounded-3xl`, `rounded-[40px]`, botones sueltos, inputs nativos y `alert()`. Esto crea una app visualmente cara pero operacionalmente irregular.

Recomendacion: migrar formularios y cards criticas a primitives compartidas: `Field`, `FormSection`, `PageHeader`, `EmptyState`, `DataTable`, `MetricCard`, `StatusBadge`, `InlineError`, `ConfirmDialog`.

### 3. Estados vacios, loading y error son insuficientes para un producto financiero

Algunas pantallas tienen skeletons o errores globales, pero varias rutas muestran mensajes como "No hay datos suficientes" sin explicar causa, proximo paso, CTA ni ejemplo. En finanzas, un estado vacio debe responder: que falta, por que importa, como cargarlo y que vera despues.

Recomendacion: estados vacios por dominio:

- Sin portfolio: crear portfolio / importar CSV / cargar operacion.
- Sin posiciones: cargar primera compra / ver demo / importar.
- Sin datos analiticos: explicar metrica no calculable y minimo de datos requerido.
- Error de proveedor externo: mostrar freshness, fallback y accion de reintento.

### 4. Navegacion amplia pero no siempre completa

El dashboard nav agrupa Portafolio, Analisis, Herramientas y Sistema, pero rutas como `/dashboard/leak-finder`, `/dashboard/transactions/add`, `/dashboard/portfolios/new`, `/dashboard/news/[uuid]`, `/dashboard/add` y mocks no quedan claramente representadas. En marketing, la nav omite Blog, Herramientas, FAQ y Contacto, aunque existen y tienen valor SEO/producto.

Recomendacion: separar navegacion primaria, secundaria y contextual. En dashboard, agregar acciones globales visibles: "Nueva operacion", "Importar", "Crear portfolio", "Buscar activo". En marketing, incluir recursos/herramientas en un menu desplegable o footer estructurado.

### 5. Accesibilidad: buen intento puntual, cobertura incompleta

Hay `aria-label` en algunos botones de menu/sidebar y alt text en logos, pero se detectan muchos botones icon-only o acciones sin nombre accesible uniforme, inputs sin `id/htmlFor` directo y custom toggles sin roles/estado `aria-checked`. El producto depende de informacion financiera densa: accesibilidad no es solo cumplimiento, es reduccion de errores.

Recomendacion: auditoria WCAG por componentes base, no pantalla por pantalla. Cada input debe tener label programatico, error asociado, helper text y foco visible. Cada chart necesita resumen textual. Cada icon button requiere nombre accesible y tooltip.

### 6. Performance percibida y robustez local son riesgos de UX

La home respondio por HTTP, pero el navegador integrado no pudo completar navegacion y varias rutas tuvieron timeouts/404 en una corrida local. Ademas, hay rutas server-side con multiples llamadas externas o DB antes de pintar. Para un producto financiero, "no carga" se interpreta como "no confio".

Recomendacion: usar loading shells consistentes por ruta, cache/fallback visible, timeout UX por proveedor, y dividir pantallas analiticas en shell inmediato + widgets que cargan independientemente.

### 7. Tono verbal potente, pero a veces compite con la tarea

El tono "gobernanza", "sistema", "inyeccion", "fugas", "apostador" diferencia al producto. En flujos operativos, sin embargo, puede sumar carga cognitiva. Ejemplo: "Inyeccion de Activos" y "Registrando en Blockchain..." pueden confundir si no hay blockchain real.

Recomendacion: mantener tono distintivo en marketing y momentos de insight, pero usar copy literal en acciones operativas: "Agregar activo", "Guardar transaccion", "Crear portfolio", "Exportar diagnostico".

## Auditoria por endpoint/pantalla

### Publicas / experiencia inmersiva

#### `/`

Fortalezas: identidad visual diferenciada, narrativa clara de privacy-first, buenos bloques de valor y recursos. La landing comunica ambicion premium.

Problemas: mucha ornamentacion, gradientes/orbes y motion pueden competir con el entendimiento rapido. El hero depende de shader/mock dinamico; si tarda, la primera impresion queda en skeleton. El contenido mezcla "tracker", "gobernanza", "simulador", "bitacora", "valuation engine" sin una progresion funcional clara para usuario nuevo.

Recomendacion: primer viewport con promesa + prueba visual concreta + CTA primario + CTA secundario. Debajo, tres caminos: "Valuar patrimonio", "Auditar decisiones", "Simular escenarios".

#### `/pricing`

Fortalezas: pricing dinamico, schema SEO y distincion Free/PRO.

Problemas: el pricing depende de Supabase y tasas para render; si falla o demora, afecta conversion. Falta una matriz breve de limites Free vs PRO orientada a tareas, no solo features.

Recomendacion: renderizar estructura y precios fallback inmediatamente; mostrar conversion ARS/cripto como dato auxiliar con timestamp. Agregar "Para quien es" por plan.

#### `/herramientas` y calculadoras

Fortalezas: buen valor top-of-funnel; calculadoras gratuitas alinean SEO con utilidad real.

Problemas: el index usa paleta naranja propia y cards separadas de la gramatica del producto. Las calculadoras necesitan mas explicacion de inputs, unidades, supuestos y limites de interpretacion. En mobile, formularios de calculadora pueden volverse largos sin resumen sticky.

Recomendacion: convertir cada calculadora en layout de tres zonas: inputs, resultado principal, supuestos/metodologia. Agregar ejemplo precargado y boton "limpiar/restaurar ejemplo".

#### `/blog`, `/blog/[slug]`, `/comparativas`, `/comparativas/[slug]`

Fortalezas: buen SEO y autoridad conceptual. Las listas son simples y escaneables.

Problemas: cards muy similares entre blog/comparativas/herramientas; poco sistema de filtros, categorias o lectura progresiva. Falta CTA contextual al final de articulos: probar calculadora, crear cuenta, ver comparativa relacionada.

Recomendacion: usar templates editoriales consistentes: header con categoria, fecha, tiempo de lectura, tabla de contenidos, callout de producto y recursos relacionados.

#### `/contact`

Fortalezas: formulario completo, consentimiento, feedback con toast y estado de exito.

Problemas: grid de nombre/email en dos columnas puede apretar mobile si no se confirma breakpoint. Los labels son visuales pero no siempre programaticamente asociados con inputs. La animacion de exito es atractiva, pero el boton "Enviar otro mensaje" recarga toda la pagina.

Recomendacion: asociar `htmlFor/id`, conservar datos si falla, reemplazar reload por reset de action state, y agregar expectativa de respuesta.

#### `/faq`, `/manifiesto`, `/valuacion`, `/bitacora`, `/simulador`, legales

Fortalezas: amplian la narrativa del producto y cubren decision-making.

Problemas: riesgo de que cada pagina sea una landing aislada con patrones visuales propios. Si el usuario navega varias, la app parece una coleccion de micrositios.

Recomendacion: consolidar un layout publico con breadcrumb, CTA secundaria y footer de rutas relacionadas. Distinguir paginas conceptuales de herramientas accionables.

### Autenticacion

#### `/auth`

Fortalezas: pantalla simple, foco claro en Google login, buena continuidad de marca.

Problemas: el copy dice "continuar con tu suscripcion PRO", lo que puede sonar incorrecto para usuarios Free o nuevos. No hay alternativa visible de soporte si falla OAuth, ni estado de error contextual salvo ruta separada.

Recomendacion: copy neutral: "Accede a tu cuenta o crea una nueva". Agregar enlace de ayuda y explicar que no se conectan cuentas financieras.

### Dashboard / experiencia operativa

#### Layout `/dashboard/*`

Fortalezas: sidebar agrupada, top header, modo privacidad, alertas, onboarding, upgrade y provider de precios.

Problemas: demasiadas capas globales compiten por atencion: top header, upgrade banner, onboarding, alert manager, offline banner, footer. En pantallas densas, el contenido real puede quedar desplazado. Sidebar mobile existe, pero las acciones principales viven repartidas.

Recomendacion: reducir banners persistentes; usar centro de notificaciones y upgrade contextual. Hacer que "Nueva operacion" e "Importar" sean acciones globales persistentes.

#### `/dashboard`

Fortalezas: cockpit central con posiciones, simulador y datos live.

Problemas: si no hay transacciones o precios, el valor de la pantalla depende mucho de widgets. Falta una narrativa de onboarding operativo: "1. crea portfolio, 2. carga/importa operaciones, 3. interpreta metricas".

Recomendacion: dashboard vacio por etapas, con preview de demo y CTA. Para usuarios con datos, priorizar net worth, cambio diario, allocation y alertas accionables.

#### `/dashboard/positions`

Fortalezas: separa posiciones activas, historicas e historial; incluye filtros y sharing.

Problemas: estado vacio minimalista; cards de posicion pueden ser demasiadas para comparacion; acciones de cerrar/compartir/ver detalle deben ser consistentes. El filtro por portfolio puede quedar como bloque suelto.

Recomendacion: agregar toolbar superior con portfolio, clase de activo, ordenar, buscar y vista card/table. Estado vacio con "cargar operacion" e "importar CSV".

#### `/dashboard/transactions`

Fortalezas: historial completo y portfolios cargados.

Problemas: historiales financieros necesitan filtros persistentes, busqueda, exportacion, estados de importacion, bulk actions y edicion segura. Si la lista esta vacia, debe guiar la primera carga.

Recomendacion: convertirlo en tabla operacional con filtros por portfolio, tipo, activo, fecha, moneda; summary row; export visible; empty state accionable.

#### `/dashboard/transactions/add`

Fortalezas: tab entre nueva operacion y transferencia, iconografia clara.

Problemas: tabs custom sin semantica ARIA. El flujo puede mezclar demasiados tipos financieros sin ayuda contextual. Falta confirmacion previa cuando una transaccion afecta metricas globales.

Recomendacion: tabs Radix/ARIA, stepper ligero para operaciones complejas, resumen antes de guardar y validacion inline por campo.

#### `/dashboard/add`

Problemas: parece ruta legacy. Inserta en tabla `assets`, usa `alert()`, textos como "Inyeccion de Activos" y "Registrando en Blockchain...", inputs hardcodeados, sin relacion clara con transacciones actuales.

Impacto: alta confusion; puede duplicar modelo mental entre "asset" y "transaction".

Recomendacion: retirar, redirigir a `/dashboard/transactions/add` o rehacer como flujo moderno si todavia cumple una funcion distinta.

#### `/dashboard/portfolios/new`

Fortalezas: simple y validado con Zod.

Problemas: usa `alert()`, UI basica, sin explicacion de moneda base, sin estado loading, sin cancel/back, sin ejemplo.

Recomendacion: modal o pagina con `FormSection`, error inline, loading, "Cancelar", helper text para moneda base y post-create next step.

#### `/dashboard/audit`

Fortalezas: concepto central de bitacora/tesis.

Problemas: implementacion usa `assets` client-side y estado vacio minimo. No parece conectada al flujo moderno de transacciones/tesis. No hay filtros, evaluacion, scoring, revision periodica ni CTA para completar tesis.

Recomendacion: rehacer como "Bitacora de tesis" vinculada a transacciones: pendientes de tesis, tesis activas, tesis vencidas, review prompts y aprendizaje historico.

#### `/dashboard/leak-finder`

Fortalezas: herramienta clara, interactiva y con resultado motivador.

Problemas: es una isla visual con `min-h-screen`, padding propio, rounded extremos y datos mock iniciales ("Netflix", "Gym"). No usa persistencia ni se integra con diagnostico/transacciones. Boton de borrar aparece solo hover, mal para touch.

Recomendacion: integrarlo como herramienta operativa/diagnostica dentro del shell, sin `min-h-screen`, con datos vacios reales, persistencia opcional, delete visible en mobile y supuestos de rendimiento editables.

### Dashboard / experiencia analitica

#### `/dashboard/analytics`

Fortalezas: composicion fuerte: navegador de posiciones, header, stats, chart, historial y toolbar sticky.

Problemas: en desktop aprovecha bien layout, pero en mobile el aside se oculta y puede faltar selector de activo equivalente. Altura `h-[calc(100vh-64px)]` y margenes negativos pueden pelear con banners globales. Requiere explicabilidad de metricas y freshness de precio.

Recomendacion: selector de activo mobile sticky, timestamp de cotizacion, estados de chart vacio/error, y modo "comparar contra benchmark".

#### `/dashboard/analysis`

Fortalezas: foco local argentino, arbitraje, dividendos, dolar/inflacion.

Problemas: label PRO pero no se ve gating UX completo. El nombre "Deep Argentina" es distintivo pero poco descriptivo para usuarios nuevos. Si no hay stocks, dividend card puede quedar pobre.

Recomendacion: renombrar o subtitular funcionalmente: "Mercado argentino y arbitraje". Mostrar bloque de capacidades PRO y estado si no hay datos.

#### `/dashboard/exposure`

Fortalezas: objetivo claro: divisas y sectores.

Problemas: depende de precios server-side y fallback a average cost; esto debe comunicarse porque afecta interpretacion. Falta estado "datos incompletos" por activo.

Recomendacion: badges por fuente de precio: live, delayed, estimated, cost fallback. Agregar notas metodologicas visibles.

#### `/dashboard/heatmap`

Fortalezas: visualizacion adecuada para concentracion.

Problemas: si no hay user retorna `null`, lo que puede generar pantalla en blanco. Sin posiciones, necesita empty state. Heatmaps requieren leyenda de color/tamano y modo mobile alternativo.

Recomendacion: estado auth/empty, leyenda fija, tabla fallback debajo para accesibilidad.

#### `/dashboard/bonds`

Fortalezas: valor diferencial para mercado argentino; tabla con TIR, paridad y pagos.

Problemas: llamadas de precio en paralelo antes de render; si una fuente demora, demora toda la pantalla. Cards superiores usan fallback hardcodeado que puede parecer dato real. Tabla es horizontal; mobile depende de scroll.

Recomendacion: shell inmediato, carga por filas, marcar datos fallback, sticky first column en mobile y tooltip/metodologia por TIR/paridad.

#### `/dashboard/diagnostic`

Fortalezas: parece ser una superficie importante para productos, wallets y expenses.

Problemas: mezcla Prisma y Supabase, con riesgo de latencia/fallo antes del render. Necesita estados muy fuertes: sync, privacidad, exportacion, productos vacios, expenses vacios.

Recomendacion: wizard diagnostico + dashboard de resultados. Cada modulo debe decir "sincronizado/no sincronizado", fuente y fecha.

#### `/dashboard/news/[uuid]`

Riesgo: noticias financieras pueden inducir decisiones; la UX debe diferenciar resumen, fuente, fecha, traduccion y acciones. Botones de traduccion/lectura necesitan estados loading/error y declaracion de fuente.

Recomendacion: metadata editorial arriba, freshness, fuente original, disclaimer y links a activos relacionados.

### Admin / experiencia operativa interna

#### `/admin`

Fortalezas: panel ejecutivo con metricas, charts y acceso al manual de marca.

Problemas: visual premium pero sin estado de periodo/filtro; "Live" en cards puede ser impreciso si datos no son streaming. Mobile header usa solo iconos sin labels visibles.

Recomendacion: selector de rango temporal, timestamp de actualizacion, labels accesibles en mobile nav.

#### `/admin/users`

Fortalezas: busqueda, sorting, estados Free/PRO, accion directa.

Problemas: "Hacer PRO/Revocar PRO" es accion sensible y aparece como boton directo en tabla. Falta confirmacion, feedback optimista/error y razon/auditoria de cambio. Tabla mobile probablemente depende solo de scroll horizontal.

Recomendacion: confirm dialog con resumen de usuario, toast de resultado, audit log y vista card mobile.

#### `/admin/payments`

Riesgo: pagos necesitan filtros, estados, conciliacion y errores claros. Si es tabla simple, priorizar busqueda por email, estado MP, moneda y periodo.

Recomendacion: tabla con filtros, badges de estado, detalle expandible y exportacion.

#### `/admin/pricing`

Fortalezas: formulario + explicacion de conversion + template de email.

Problemas: cambiar precio y editar template son tareas sensibles; requieren preview, confirmacion y "last updated". La previsualizacion de email como texto parcial no alcanza para validar tono.

Recomendacion: preview renderizada del email, envio de prueba, historial de cambios y confirmacion antes de publicar.

#### `/admin/brand`

Fortalezas: valioso como manual interno copiable.

Problemas: los tokens documentados no coinciden totalmente con `globals.css` y componentes reales. Puede convertirse en una fuente paralela de verdad. Usa muchos radios grandes que contradicen la necesidad operativa de UI densa.

Recomendacion: generar el brand manual desde tokens reales o declarar claramente "marketing tokens" vs "app tokens".

### Mocks y rutas compartidas

#### `/dashmock/*`

Riesgo: pueden ser utiles para demo, pero si conviven sin etiqueta clara, confunden QA, analytics y navegacion.

Recomendacion: marcar como demo/dev, ocultar de nav publica y decidir si alimentan una demo real o se eliminan.

#### `/shared/position`

Riesgo: ruta compartible requiere diseño independiente del dashboard: branding minimo, privacidad, fecha de generacion, disclaimers y estados de link invalido/expirado.

Recomendacion: template publico especifico para shared cards con CTA suave y datos no sensibles por defecto.

### API endpoints con impacto UX

Los endpoints no tienen UI propia, pero sostienen experiencias visibles:

- Market/search/news/rates: deben exponer freshness, fallbacks y errores traducibles.
- Checkout/webhook: deben tener estados de pago pendientes, exitosos, fallidos y recuperables.
- Export diagnostic: debe comunicar progreso, formato, errores y limites PRO.
- Alerts/notifications: deben diferenciar permiso, entrega, frecuencia y estado activo.

Recomendacion transversal: normalizar respuestas de error para que la UI pueda mostrar `title`, `message`, `actionLabel`, `retryable`, `source` y `timestamp`.

## Tabla de hallazgos accionables

| ID | Severidad | Area | Hallazgo | Impacto UX | Recomendacion |
|---|---:|---|---|---|---|
| UX-001 | S1 | Performance/routing | Verificacion local parcial: home responde, pero navegador integrado no navego y varias rutas dieron timeout/404; build quedo bloqueado por `.next/lock`. | Riesgo de pantallas inaccesibles o inestables; erosiona confianza. | Estabilizar dev/build, revisar rutas, locks y logs; agregar smoke tests de rutas publicas/protegidas. |
| UX-002 | S1 | Dashboard operativo | `/dashboard/add` parece legacy y usa modelo `assets` distinto al flujo de transacciones. | Confunde carga de activos vs operaciones; puede registrar datos en superficie equivocada. | Deprecar/redirigir o rehacer con el mismo modelo de `/transactions/add`. |
| UX-003 | S1 | Finanzas/datos | Analiticas usan fallbacks de precio/costo sin comunicarlo claramente. | Usuario puede interpretar estimaciones como datos live. | Mostrar fuente, timestamp y estado por dato: live, delayed, fallback, error. |
| UX-004 | S2 | Design system | Componentes compartidos existen pero muchas pantallas usan estilos hardcodeados. | Inconsistencia visual, mayor mantenimiento, menor confianza. | Migrar a primitives compartidas y tokens reales. |
| UX-005 | S2 | Accesibilidad | Muchos inputs/botones custom no garantizan labels programaticos ni nombres accesibles. | Usuarios de teclado/lector y mobile cometen mas errores. | Componentizar `Field`, `IconButton`, `Tabs`, `Switch` con ARIA incluido. |
| UX-006 | S2 | Estados vacios | Varios vacios solo dicen "No hay datos" sin CTA ni requisitos. | El usuario no sabe que hacer para activar valor. | Empty states por dominio con CTA, ejemplo y proximo paso. |
| UX-007 | S2 | Formularios | Uso de `alert()` en flujos como crear portfolio, agregar asset y borrar transaccion. | Feedback brusco, no persistente ni accesible. | Reemplazar por errores inline, toasts y confirm dialogs. |
| UX-008 | S2 | Navegacion | Rutas utiles no aparecen claramente en nav: leak finder, crear portfolio, nueva operacion, herramientas/blog. | Descubrimiento bajo y caminos indirectos. | Crear acciones globales y menu de recursos/herramientas. |
| UX-009 | S2 | Mobile | Tablas/heatmaps/admin dependen de scroll horizontal; acciones hover no sirven en touch. | Tareas moviles lentas o imposibles. | Vistas card mobile, acciones siempre visibles, sticky controls. |
| UX-010 | S2 | Admin | Acciones sensibles como PRO/pricing carecen de confirmacion/audit UX visible. | Riesgo operativo y errores administrativos. | Confirmaciones, audit log, preview y feedback de resultado. |
| UX-011 | S3 | Marketing | Landing muy expresiva pero con demasiados conceptos simultaneos. | Usuario nuevo puede no entender primer paso. | Reordenar por tres caminos: valuar, auditar, simular. |
| UX-012 | S3 | Copy operativo | Tono narrativo en acciones concretas ("Blockchain", "Inyeccion"). | Ambiguedad y menor confianza en operaciones. | Usar copy literal en flujos transaccionales. |
| UX-013 | S3 | Analytics | `/dashboard/analytics` oculta navigator desktop en mobile sin equivalente evidente. | Dificulta cambiar activo en mobile. | Agregar selector sticky mobile. |
| UX-014 | S3 | Bonds | Fallbacks hardcodeados en cards pueden parecer resultados reales. | Decision financiera basada en dato no verificado. | Etiquetar fallback o mostrar estado no disponible. |
| UX-015 | S3 | Contacto | Form success recarga para enviar otro mensaje. | Interaccion innecesariamente pesada. | Resetear estado sin reload. |
| UX-016 | S3 | Blog/SEO | Articulos y comparativas no tienen suficientes CTAs contextuales. | Menor conversion desde contenido. | Agregar recursos relacionados y CTA segun tema. |
| UX-017 | S3 | Admin brand | Manual de marca puede divergir de tokens reales. | Diseños futuros inconsistentes. | Unificar fuente de verdad o separar tokens marketing/app. |
| UX-018 | S3 | Dashboard shell | Banners globales y overlays compiten por espacio. | Menor foco en tareas principales. | Hacer banners contextuales y dismissibles. |
| UX-019 | S3 | Shared position | Ruta compartida requiere estados de link invalido/privacidad. | Riesgo reputacional y confusion externa. | Template publico robusto con privacidad por defecto. |
| UX-020 | S4 | Microcopy | Labels mixtos ingles/español: "LIVE", "Capital Governance", "Deep Argentina". | Menor claridad para usuarios no tecnicos. | Definir regla de bilingüismo por contexto. |
| UX-021 | S4 | Motion | Mucha animacion hover/entry en interfaces operativas. | Puede distraer y bajar performance percibida. | Reservar motion expresiva para marketing; operativa sutil. |
| UX-022 | S4 | Legales/footer | Rutas legales existen, pero deberian estar mas integradas a confianza/checkout. | Menor tranquilidad antes de pagar. | Links contextuales en pricing/auth/checkout. |

## Backlog recomendado por fases

### Fase 0: Estabilizacion verificable

1. Arreglar entorno local/build: liberar lock, capturar logs de Next, validar rutas publicas con smoke test.
2. Crear checklist automatizado de rutas: status esperado, redirect esperado, render basico.
3. Normalizar errores API para UI.
4. Marcar fuentes de datos y timestamps en widgets financieros.

### Fase 1: Fundaciones UX operativas

1. Crear primitives: `PageHeader`, `Field`, `FormSection`, `EmptyState`, `InlineError`, `IconButton`, `StatusBadge`, `DataTable`.
2. Migrar `/dashboard/transactions/add`, `/dashboard/portfolios/new`, `/dashboard/add` o retirar legacy.
3. Reemplazar `alert()` por feedback accesible.
4. Definir patrones de estado vacio/carga/error para portfolio, posiciones, transacciones, precios y exportaciones.

### Fase 2: Rediseño dashboard y navegacion

1. Reorganizar dashboard nav con acciones globales: nueva operacion, importar, crear portfolio, buscar activo.
2. Rediseñar `/dashboard` como cockpit con onboarding progresivo.
3. Convertir posiciones/transacciones en superficies comparables con filtros persistentes.
4. Ajustar mobile: drawer, toolbars sticky y vistas card para tablas.

### Fase 3: Analitica confiable

1. Agregar freshness/fuente/fallback en analytics, exposure, heatmap, bonds y diagnostic.
2. Mejorar explicabilidad: metodologia, leyendas, definiciones, rangos temporales.
3. Cargar widgets independientemente para evitar pantallas bloqueadas.
4. Agregar resumen textual accesible para charts.

### Fase 4: Experiencia inmersiva y conversion

1. Simplificar home por tres caminos de valor.
2. Unificar templates de blog/comparativas/herramientas.
3. Mejorar pricing con matriz de tareas Free/PRO, fallback de precios y confianza legal.
4. Integrar CTAs contextuales desde contenido hacia herramientas o signup.

### Fase 5: Admin y gobernanza interna

1. Confirmaciones y audit log para cambios PRO, pricing y templates.
2. Filtros/rangos/timestamps en panel ejecutivo.
3. Vista mobile/card para usuarios y pagos.
4. Unificar manual de marca con tokens reales.

## Conclusion / resultado esperado

PRAGMA ya tiene una identidad fuerte y un set de capacidades poco comun para inversores argentinos. La prioridad del rediseño no deberia ser "hacerlo mas lindo", sino hacerlo mas confiable, legible y operacionalmente coherente.

El rediseño recomendado deberia producir:

- Menos rutas ambiguas o legacy.
- Primer uso mas guiado.
- Formularios financieros mas seguros y recuperables.
- Analiticas con fuente, fecha y significado claros.
- Mobile usable para tareas reales.
- Marketing mas claro sin perder personalidad.
- Admin con controles acordes al impacto de sus acciones.

La direccion de producto es buena. La oportunidad esta en convertir la energia visual y narrativa en un sistema de interaccion estable, consistente y auditable.
