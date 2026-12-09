# Cambios de diseño y rendimiento — PRAGMA.investments

**Fecha:** 10 de octubre de 2026

En este documento explico, en lenguaje simple, qué cambió en la página y en el dashboard y por qué. Está ordenado por zona de la página, tal como la ve un usuario.

---

## La idea general

Se corrigieron cuatro cosas en toda la página:

1. **Que todo se lea bien.** Había mucho texto diminuto y en gris muy oscuro sobre fondo negro, difícil de leer incluso con buena vista.
2. **Que todo se pueda usar con el dedo, con el teclado y con lector de pantalla.** Había botones demasiado chicos para tocar en el celular, ventanas que no se cerraban con Escape y botones sin nombre para personas ciegas.
3. **Que todo funcione fluido aunque la computadora no tenga aceleración por hardware.** Había efectos 3D y animaciones que se procesaban todo el tiempo y ponían lenta la máquina.
4. **Que todo se vea como una sola marca.** Había colores violeta, índigo y dorado fuera de la identidad de PRAGMA, textos con degradé y frases mezcladas en inglés.

---

## En toda la página

### Tipografía (la letra)
- **Antes:** se usaba "Inter", la fuente más repetida de internet, que hace que la página se parezca a cualquier otra.
- **Ahora:** los textos usan **Hanken Grotesk**, una letra firme y con personalidad. Los números, cotizaciones y cifras usan **IBM Plex Mono**, que alinea los dígitos en columnas como en una planilla financiera.
- La página interna de marca (`/admin/brand`) también se actualizó para reflejar esto.

### Tamaño mínimo de texto
- **Antes:** había 574 textos de 8, 9, 10 y 11 píxeles, muchos ilegibles.
- **Ahora:** ningún texto baja de **11 píxeles**, que es el mínimo que recomienda Apple. Además, ese tamaño ahora **respeta la configuración de letra grande** del navegador del usuario. Antes la ignoraba.

### Contraste (que el texto gris se lea)
- **Antes:** más de 260 textos usaban un gris tan oscuro que casi no se distinguía del fondo. Y el gris "secundario" de toda la app tampoco llegaba al mínimo de legibilidad.
- **Ahora:** todos los textos secundarios pasan el estándar internacional de legibilidad (WCAG AA). El cambio es sutil a la vista, pero se lee claramente mejor.

### Movimiento reducido
- **Antes:** si el usuario tenía activado "Reducir movimiento" en su teléfono o computadora (lo usan personas que se marean con animaciones), la mayoría de las animaciones lo ignoraban.
- **Ahora:** toda la página lo respeta. Lo que se desliza o rebota se queda quieto, pero los cambios de color y los fundidos siguen funcionando, para que el usuario note igual cuando algo cambia.

### Modo liviano automático (computadoras sin aceleración por hardware)
- **Ahora**, al abrir la página, se detecta en una fracción de segundo si el equipo dibuja sin placa de video. Por ejemplo: aceleración por hardware apagada en Chrome, computadoras viejas, modo ahorro de datos o procesadores muy chicos.
- En ese caso, la página cambia sola los efectos pesados por versiones estáticas que se ven prácticamente igual:
  - Los fondos animados en 3D pasan a ser un degradé quieto.
  - Las partículas brillantes de la sección de precios no se cargan.
  - Los vidrios esmerilados (desenfoque) de las barras fijas pasan a ser un fondo oscuro sólido.
  - Los resplandores decorativos gigantes se ocultan.
- **Resultado:** la página se mueve fluida con o sin aceleración por hardware.

### Teclado y foco
- **Antes:** en 55 lugares el indicador de "dónde estoy" al navegar con Tab estaba borrado, y en otros 14 estaba roto (no se veía).
- **Ahora:** todo lo que se puede tocar muestra un anillo verde de marca al recorrerlo con el teclado.

### iPhone con notch / Dynamic Island
- **Antes:** si alguien instalaba PRAGMA como app en el iPhone, el encabezado quedaba tapado por el notch o la isla.
- **Ahora:** la página respeta las "zonas seguras" de la pantalla: arriba (notch), abajo (barra de inicio) y a los costados en horizontal.

### Animaciones de las ventanas
- **Antes:** las ventanas emergentes tenían programada una animación de apertura que nunca funcionaba: faltaba una pieza en el proyecto.
- **Ahora:** las ventanas aparecen y desaparecen con un fundido suave.

### Textos
- Se tradujeron al español los textos que estaban en inglés: "LIVE" → "EN VIVO", "15MIN DELAY" → "15 MIN DE DEMORA", "Trust, but verify" → "Confiá, pero verificá", "Initializing System…" → "Cargando vista previa…", "Analytics" → "Analítica", "Trading Journal" → "Diario de trading", etc.
- Los "..." de "Cargando...", "Guardando..." y similares pasaron a ser puntos suspensivos tipográficos (…), en 61 lugares.

---

## Página de inicio (landing)

### Portada (lo primero que se ve)
- **Antes:** había tres animaciones 3D en simultáneo (dos fondos y un círculo pulsante), un texto girando sin parar, filtros de "vidrio" y un título con degradé animado. En una computadora sin placa de video esto podía trabar todo el navegador.
- **Ahora:**
  - Un solo fondo animado, que **se detiene cuando bajás** y deja de verse.
  - En equipos sin aceleración, ese fondo se reemplaza por una versión quieta con los mismos verdes de marca.
  - El título "Todos tus brokers / **En un solo lugar.**" mantiene el mensaje, con la segunda línea en verde sólido de marca en vez de degradé.
  - Se quitaron la etiqueta "PRAGMA V3.0 LIVE" de arriba del título y el círculo con texto giratorio de la esquina. Eran decoración que competía con el mensaje.
  - La vista previa del dashboard entra con un movimiento suave, sin el giro 3D.

### Botón "Entrar con Google"
- **Antes:** se agrandaba con un efecto elástico y cargaba una librería entera de animación (GSAP) solo para el efecto "imán" que sigue al mouse. Su anillo de foco del teclado estaba roto.
- **Ahora:** el efecto imán sigue estando, pero es liviano y sin rebote. Se desactiva solo en pantallas táctiles y para quien pide menos movimiento. Muestra "Conectando…" mientras carga y tiene un anillo de foco visible.

### Secciones (Valuación, Bitácora, Simulador, Privacidad)
- **Antes:** cada sección entraba con la misma animación al hacer scroll, y había resplandores muy borrosos (pesados de dibujar).
- **Ahora:**
  - El texto aparece al instante.
  - Solo las imágenes de producto hacen una entrada suave.
  - Los resplandores son degradados livianos.
  - Se quitaron las etiquetas pequeñas que había arriba de cada título ("Stress Testing", "Auditoría Lógica", etc.). Ahora el título habla solo y lleva una palabra en el color de su tema.
  - Se corrigió un texto que mostraba asteriscos literales (`*por qué*`). Ahora sale en cursiva.

### Enlaces de recursos del blog
- **Antes:** eran píldoras chiquitas, difíciles de tocar en el celular.
- **Ahora:** tienen tamaño cómodo para el dedo.

### Barra de navegación superior (pública)
- Respeta el notch del iPhone.
- El menú del celular se cierra con Escape y anuncia si está abierto o cerrado.
- Los enlaces del menú del celular son más altos, fáciles de tocar.
- El logo quedó igual al del dashboard: "PRAGMA" grande y ".investments" chico (antes estaba al revés).
- Botones en español ("Abrir menú", "Ir al dashboard").

### Sección de precios
- **Antes:** 600 partículas animadas sin parar, más un desenfoque animado en las tarjetas.
- **Ahora:**
  - 180 partículas, que solo se cargan en equipos capaces y se pausan si la sección no está a la vista o la pestaña está oculta.
  - El selector "Mensual / Trimestral" es más alto en el celular e indica cuál está elegido.
  - Las preguntas frecuentes anuncian si están abiertas o cerradas.

### Pie de página
- **Antes:** enlaces diminutos en gris oscuro, imposibles de tocar con precisión.
- **Ahora:** enlaces legibles con área táctil completa. Se agregó el "© 2026 PRAGMA.investments" que antes solo aparecía en la portada. Respeta la barra inferior del iPhone.

### Banner de cookies
- **Antes:** la "X" era diminuta y no decía qué hacía. Las opciones se elegían tocando un recuadro que no era un control real. Los botones tenían texto de 10px.
- **Ahora:**
  - La X dice claramente "Cerrar y rechazar cookies opcionales" y tiene buen tamaño.
  - Las casillas son controles reales (se pueden usar con teclado y lector de pantalla).
  - Los botones tienen texto legible ("Aceptar todas", "Elegir", "Guardar").
  - No queda tapado por la barra inferior del iPhone.

---

## Dashboard

### Barra lateral (menú de la izquierda)
- **Antes:**
  - Al contraerla, los íconos quedaban **sin nombre** para lectores de pantalla.
  - Los nombres solo aparecían con el mouse, no con el teclado.
  - Las filas medían unos 28 píxeles (muy chicas para tocar).
  - El panel entero se "re-armaba" cada vez que algo cambiaba.
- **Ahora:**
  - Cada ícono tiene nombre, y el nombre aparece también al recorrer con Tab.
  - La sección actual queda marcada para lectores de pantalla.
  - Las filas miden 36 px en computadora y 44 px en el celular (el mínimo de Apple).
  - Ya no se re-arma: es más rápida y no pierde el foco.
  - Contraer y expandir es instantáneo, en vez de recalcular todo el dashboard cuadro por cuadro (lo que trababa en equipos lentos).
  - La sección también queda resaltada en subpáginas (por ejemplo, "Historial" sigue marcado dentro de "Agregar operación").
  - La etiqueta "PREMIUM" pasó de dorado brillante con resplandor a ámbar sobrio.
  - El banner "Upgrade a PRO" ahora dice "Pasar a PRO".
  - "Reiniciar" pasó a "Tutorial".

### Menú del celular (hamburguesa)
- **Antes:** se abría, pero el foco del teclado se escapaba hacia atrás, no se cerraba con Escape y no se anunciaba como ventana.
- **Ahora:** funciona como un panel lateral nativo:
  - Atrapa el foco.
  - Se cierra con Escape o tocando afuera.
  - Devuelve el foco al botón que lo abrió.
  - Bloquea el scroll de atrás.
  - Respeta el notch y la barra inferior del iPhone.

### Encabezado del dashboard (arriba)
- **Antes:** la barra de íconos (ojo, campana, descargar, engranaje) tenía de fondo **una animación 3D (Three.js)** que se descargaba de internet (unos 500 KB) y corría sin parar en **todas** las páginas del dashboard. Los íconos no tenían nombre.
- **Ahora:**
  - Se eliminó esa animación. El dashboard carga más rápido y la computadora trabaja menos todo el tiempo.
  - Cada ícono tiene nombre ("Ocultar montos", "Notificaciones (3 sin leer)", "Exportar datos", "Configuración").
  - Los menús desplegables se cierran con Escape y anuncian si están abiertos.
  - El botón "+ Operación" se llama "Nueva operación" para lectores de pantalla, incluso cuando en el celular solo se ve el "+".
  - Los interruptores de "Visibilidad de clases" dicen qué controlan.
  - Los títulos de los menús dejaron de estar EN MAYÚSCULAS ESCRITAS ("Seleccionar portafolio", "Exportar datos", "Datos estructurados").

### Tarjeta de "Patrimonio neto total"
- **Antes:** el título principal de la página era el número del patrimonio, y había resplandores que seguían al mouse midiendo la pantalla en cada movimiento.
- **Ahora:**
  - El título de la página es "Patrimonio neto total" (lo correcto para lectores de pantalla). El número sigue igual de grande.
  - Los resplandores miden la tarjeta una sola vez y no se activan en equipos lentos, en pantallas táctiles ni con movimiento reducido.
  - El botón del ojo indica si los montos están ocultos.

### Ventanas emergentes (todas)
Se revisaron las 10 ventanas hechas a mano:
- Nueva operación
- Configuración
- Editar portafolio
- Editar operación
- Importar historial
- Detalle de posición
- Compartir posición
- Confirmación de borrado
- Menú del celular
- Lector de noticias

- **Antes:** ninguna se cerraba con Escape. El foco del teclado se escapaba hacia la página de atrás. Al cerrarlas, el foco se perdía. Los lectores de pantalla no sabían que eran ventanas.
- **Ahora:** todas se comportan como ventanas nativas. Se cierran con Escape, mantienen el foco adentro, lo devuelven al botón que las abrió, bloquean el scroll de atrás y se anuncian con su nombre. En particular:
  - **Confirmación de borrado:** al abrirse, el foco queda en "Cancelar" y nunca en "Sí, eliminar", para evitar borrados accidentales con Enter. Si el borrado falla, ya no queda trabada en "Eliminando…".
  - **Compartir posición:** ahora se cierra tocando afuera de la tarjeta. Antes no se podía.
  - **Detalle de posición:** se desliza con un movimiento suave, sin rebote, y respeta el notch.
  - "Nva. Operación" → "Nueva operación".

### Tablas (Historial, Bonos, Trading, Diagnóstico, Activos, etc.)
- **Antes:** en el celular las tablas anchas se cortaban sin ningún aviso de que se podían deslizar hacia el costado.
- **Ahora:** el borde que todavía esconde contenido se desvanece suavemente, y desaparece al llegar al final. Si la tabla entra completa, no aparece nada. Funciona sin código extra ni consumo de batería.
- La fila de "Liquidez" (que se expande) ahora también se abre con el teclado.
- Los números de todas las tablas quedan alineados en columnas.

### Botones chicos de ícono (borrar, quitar, cerrar, flechas)
- **Antes:** 31 botones medían entre 16 y 28 píxeles, difíciles de acertar con el dedo, y 23 no tenían nombre ("botón" a secas para un lector de pantalla). Varios botones de borrar **solo aparecían al pasar el mouse**, así que en el celular eran invisibles.
- **Ahora:**
  - Todos tienen un área táctil invisible de 44×44 px, sin cambiar cómo se ven.
  - Todos tienen nombre ("Eliminar alerta", "Quitar lote", "Página siguiente", etc.).
  - Los que aparecían con el mouse ahora se ven siempre en pantallas táctiles y al recorrer con el teclado.

### Sección PRO (PRO Hub, ventana de suscripción, candados "Solo PRO", objetivos, escenarios What-If)
- **Antes:** usaba degradados violeta/índigo con resplandores, colores que no son de PRAGMA, y la etiqueta "-20%" rebotaba sin parar.
- **Ahora:**
  - PRO usa el verde esmeralda de la marca, con detalles ámbar "premium".
  - El botón "Suscribirme ahora" es verde sólido con texto oscuro (mejor contraste).
  - La etiqueta "-20%" está quieta.
  - En las barras de progreso de objetivos, "en progreso" ya no se confunde con "logrado".

### Otros detalles del dashboard
- El botón flotante del simulador ya no queda tapado por la barra inferior del iPhone, y su panel ya no se sale de la pantalla en celulares chicos.
- Se quitaron los textos con degradé en Configuración, Diagnóstico y la página pública de posición compartida. Ahora son blancos sólidos y se leen mejor.
- Colores sueltos (verdes, negros y grises escritos a mano en 143 lugares) se unificaron con los colores oficiales del sistema.
- Las animaciones de 266 elementos ya no recalculan el tamaño de la página en cada cuadro, solo cambian colores y posiciones (mucho más livianas).

---

## Seguridad (detalle técnico menor)
- El correo del administrador estaba escrito en 6 lugares distintos. Ahora está en un solo lugar. El navegador del usuario ya no lo recibe; solo recibe "es admin: sí/no". El acceso al panel admin sigue protegido igual que antes.

---

## Cómo se verificó

- **Detector de diseño de Impeccable:** pasó de **22 problemas a 0**.
- **Verificación de tipos (TypeScript):** sin errores nuevos. Los únicos errores que quedan ya existían: vienen de que el cliente de la base de datos (Prisma) no se puede generar sin las credenciales, que no están en el repositorio.
- **Compilación real del CSS:** todas las clases nuevas se generan correctamente.
- **ESLint:** sin errores de hooks ni de sintaxis en lo modificado.
- **Base de datos:** **no se tocó en absoluto.** Ningún cambio lee, escribe ni borra datos.

## Lo que no se pudo hacer, y por qué

- **Probar la página funcionando en el navegador:** el proyecto necesita las claves de Supabase (`.env`), que no están en el repositorio. Recomiendo levantarla con `npm run dev` y recorrer la portada y el dashboard, en el celular y en la computadora.
- **Actualizar la copia global de Impeccable** (la de tu usuario, fuera del proyecto): el sistema de permisos lo bloqueó. La copia del proyecto sí quedó en la versión 4.5.2.
- **Quedan unos 115 avisos de estilo de código** ("tipo `any`") que ya existían. No afectan al diseño, al rendimiento ni al usuario, y el proyecto tiene el linter desactivado a propósito.

---

## Archivos nuevos
- `src/hooks/use-perf-lite.ts`: detecta si el equipo está en modo liviano.
- `src/hooks/use-dialog-a11y.ts`: hace que cualquier ventana se comporte como ventana nativa.
- `src/lib/admin.ts`: único lugar donde está el correo de administrador.

## Archivos eliminados
- `src/components/ui/shader-lines.tsx`: la animación 3D del encabezado del dashboard.

## Dependencia agregada
- `tw-animate-css`: la pieza que faltaba para que las animaciones de apertura de ventanas funcionen.

---

## Segunda pasada: prueba real en el navegador (10/10/2026)

Esta vez se levantó la app y se recorrió página por página en Chrome, en computadora y en celular, sin conectarse a la base de datos real.

### Lo que se encontró y se arregló

**Páginas públicas (en el celular)**
- En Privacidad, Aviso Legal, Contacto y dos calculadoras, una mancha de color decorativa hacía la página más ancha que la pantalla. **El botón del menú quedaba fuera de la pantalla y no se podía abrir el menú.** Ahora la página siempre entra justa.
- La página de Precios no tenía título principal para Google ni para lectores de pantalla. Ahora lo tiene.

**Dashboard**
- El botón "Desbloquear con PRO" seguía en violeta. Ahora es verde, como el resto de PRO.
- Los números grandes (patrimonio, invertido, ROI) se leían dígito por dígito con lector de pantalla ("cinco, ocho, cero..."). Ahora se leen como un número entero.
- La leyenda del gráfico de distribución se anunciaba como "[object Object]". Ahora dice el nombre del activo.
- Los controles del Simulador no decían a qué activo correspondían. Ahora dicen, por ejemplo, "Variación de precio de BTC". El precio objetivo de BTC ya no se ve cortado.
- La fila de Liquidez se abría con un truco que confundía a los lectores de pantalla. Ahora tiene un botón propio (la flechita).
- Las pestañas sin seleccionar (Todo, Cripto, Acciones...) eran muy tenues. Se subió el contraste para que se lean bien.
- El cambio de precio fuera de horario (pre/post mercado) también era muy tenue. Ahora se lee bien.
- Los títulos de cada tarjeta quedaron en el orden correcto para lectores de pantalla.

### Puntajes de Lighthouse (herramienta de Google)
- **Portada (celular):** 100 en accesibilidad, buenas prácticas y SEO.
- **Privacidad (celular):** 100 en todo.
- **Dashboard de demostración:** accesibilidad de 90 a 100.

**Dashboard de demostración (`/dashmock`)**
- 8 enlaces del menú (Posiciones, Analítica, Exposición, Mapa de calor, Bonos, Diagnóstico, Bitácora, Diario de trading) llevaban a una página de error. Ahora cada uno muestra qué hace esa sección y un botón para crear la cuenta.
- El botón Configuración no hacía nada. Ahora lleva a su propia página dentro de la demo.
- Los botones "crear cuenta" de la demo llevaban a la portada; ahora llevan directo al registro.

### Lo que se vio pero NO se tocó
- El botón flotante del Simulador sigue en azul a propósito: todo el simulador usa azul como su color propio.
- El dashboard real (con tu cuenta) no se pudo probar porque necesita las claves de Supabase.

---

## Tercera tanda: mejoras propuestas (10/10/2026)

### Lo que ve el usuario
- **Portada:** nuevo botón **"Ver demo"** al lado de "Entrar con Google". Lleva al dashboard de demostración sin registrarse.
- **Demo:** arriba aparece "Estás viendo una demo con datos de ejemplo · Crear cuenta gratis". **Mapa de calor** y **Exposición** ahora muestran datos de ejemplo de verdad, en vez de un candado.
- **Menú del celular:** ahora tiene **"Entrar"** para quien ya tiene cuenta (antes solo estaba "Comenzar").
- **Aviso de cookies:** pasó de ser una tarjeta grande a una barra fina abajo. Ya no tapa los precios ni otros contenidos.
- **Botón flotante del simulador:** el dashboard deja espacio abajo para que no tape lo último de la página.
- **Página 404:** estaba en inglés ("Go Home") y en celular el texto se salía de la pantalla. Ahora está en español y entra bien.
- **Configuración → Suscripción PRO:** estaba en azul; ahora es verde, como PRO en todo el producto.
- **Colores:** las luces de fondo de las páginas públicas (había azules, violetas, naranjas) ahora son todas verdes de la marca, salvo las de riesgo, que son rojas. Además son más livianas para el navegador.
- **Blog y comparativas:** los enlaces dentro de los artículos tenían estilos que nunca se aplicaban. Ahora se ven como corresponde.
- **Calculadora de riesgo:** los controles deslizantes ahora dicen a qué corresponden, y los enlaces del texto están subrayados.
- **Contraste:** se arreglaron textos poco legibles en el mapa de calor, la etiqueta "Más popular" de Precios y el resultado del ROI.

### Lo que no se ve pero importa
- **Google:** se quitó una calificación de "5 estrellas con 1 reseña" en Precios que Google podía considerar spam.
- **Precios:** la página ya no pide el precio varias veces por visita, y la respuesta se guarda 60 segundos. El cobro sigue usando siempre el precio actual.
- **Bug de cálculo:** el patrimonio no se recalculaba si cambiaba solo el tipo de cambio. Arreglado.
- **Red de seguridad:**
  - El build ahora **falla si hay errores de tipos** (antes los ignoraba).
  - El revisor de código (lint) está activo: 0 errores. Quedan 558 avisos de deuda vieja para ir bajando.
  - Hay **87 pruebas automáticas**: todas las páginas públicas y de la demo, en computadora y celular, más accesibilidad y los recorridos principales. Corren solas en GitHub en cada cambio.
  - Las pruebas del **dashboard con cuenta** ya están escritas. Se activan cuando se carguen las credenciales de un proyecto Supabase **de prueba** en GitHub (ver abajo).

### Para activar las pruebas con cuenta
Crear un proyecto Supabase aparte (no el de producción), un usuario con contraseña, y cargar en GitHub → Settings → Secrets:
`E2E_SUPABASE_URL`, `E2E_SUPABASE_ANON_KEY`, `E2E_USER_EMAIL`, `E2E_USER_PASSWORD` y, si hace falta base, `E2E_DATABASE_URL`.

### Pendiente
- Quedan colores azules y violetas con significado propio (por ejemplo "Dólar Blue" o el tipo de operación). Se pueden pasar a tokens semánticos de a poco, como se hizo con `info` y `sim`.
- Los 558 avisos del revisor de código (sobre todo tipos `any`).

---

## Backtesting "Sin datos" (10/10/2026)

**Qué pasaba:** el panel Análisis → Rendimiento mostraba "Sin datos" y cuatro cajas vacías.

**Por qué:**
- La fuente de precios históricos (Yahoo) **bloquea los pedidos que no se identifican como navegador**, y el servidor no se identificaba. Casi siempre fallaba.
- Cuando fallaba, el sistema **inventaba una serie de precios** y la mostraba como si fuera el rendimiento real. Eso afectaba al backtesting y a la "Variación" del patrimonio de los usuarios PRO.
- En la demo, además, la consulta exigía estar logueado, así que siempre fallaba.
- El panel no distinguía un error de un resultado vacío, y por eso mostraba cajas en blanco.

**Qué se cambió:**
- El servidor ahora se identifica correctamente ante Yahoo y usa el símbolo correcto para cripto (por ejemplo ETH → ETH-USD).
- **Nunca más se inventan precios.** Si no hay datos, no se muestran números falsos.
- Si el proveedor no responde, el panel dice "No pudimos cargar el historial de precios" y ofrece **Reintentar**.
- La demo muestra el backtesting real (con un límite de consultas por visitante).
- Una prueba automática verifica que este panel nunca vuelva a quedar vacío.

---

## Noticias "Sin noticias recientes" (10/10/2026)

**Qué pasaba:** la pestaña "Mercado Global" del panel de noticias **nunca mostraba nada, a ningún usuario**. Las pestañas de cripto (BTC, ETH, SOL) también quedaban vacías.

**Por qué:**
- "Mercado Global" le pedía a Yahoo una sola búsqueda con todo junto ("^MERV AAPL BTC ETH MSFT"). Yahoo no entiende eso y devuelve cero resultados.
- Yahoo no tiene noticias para el Merval (^MERV) ni para tickers cripto como "BTC". Sí las tiene buscando "bitcoin".

**Qué se cambió:**
- Ahora se hace una búsqueda por cada activo, en paralelo, y después se juntan, se quitan las repetidas y se ordenan de la más nueva a la más vieja.
- "Mercado Global" muestra noticias generales de mercado más las de tus activos (hasta 30).
- Las cripto se buscan por su nombre (bitcoin, ethereum, solana…). Los CEDEARs (AAPL.BA) se buscan por el ticker original.
- Si fallan algunas búsquedas, se muestran las que sí funcionaron, en lugar de no mostrar nada.
