# Plan de cumplimiento legal, privacidad y accesibilidad de PRAGMA.investments

Fecha de elaboración: 2026-09-30
Estado: PLAN. No se modificó ningún archivo de código al elaborarlo.

## 0. Advertencias que condicionan todo el plan

1. Este plan no es asesoramiento legal. No dispongo de una fuente verificada para confirmar el texto vigente de cada norma citada; las menciones a leyes se basan en mi conocimiento general y hay que verificarlas con un abogado matriculado en Argentina antes de publicar cualquier texto legal. Ninguna redacción legal producida a partir de este plan debe publicarse sin esa revisión.
2. Mi conocimiento puede estar desactualizado respecto de reglamentaciones recientes (AAIP, CNV, Defensa del Consumidor). Es necesario verificar la vigencia de cada norma citada.
3. No puedo garantizar "cero riesgo de demanda". Este plan reduce el riesgo; no lo elimina.
4. Regla inquebrantable del repositorio (`AGENTS.md`, `.claude/rules/database.md`): no se borra ni altera dato existente de usuarios. Todo cambio de base de datos de este plan es aditivo (tablas o columnas nuevas). Ver decisión D5.
5. Supuesto de jurisdicción: por el contenido del código (Ley 25.326, Mercado Pago, CEDEARs, `es_AR`) asumo Argentina. Es un supuesto, no un dato confirmado (ver D2).

## 1. Hallazgos verificados en el código (base del plan)

| # | Hallazgo | Ubicación | Gravedad |
|---|----------|-----------|----------|
| H1 | Google Tag Manager se carga siempre, sin mirar el consentimiento. La clave `pragma_cookie_consent` no se lee en ningún otro lugar del código: el banner no controla nada. | `src/app/layout.tsx` (script GTM y iframe noscript), `src/components/cookie-banner.tsx` | Alta |
| H2 | Vercel Analytics se carga en producción sin consentimiento. | `src/app/layout.tsx` (`<Analytics />`) | Media/Alta (verificar qué datos trata) |
| H3 | La Política de Cookies afirma que no hay trackers de terceros y describe "analítica de primera parte", pero se usa Google Tag Manager (tercero). Afirmación contradictoria con el código. | `src/app/(marketing)/cookies/page.tsx` (secciones 2 y 3) | Alta |
| H4 | La Política de Privacidad dice que las APIs de mercado se consultan "exclusivamente desde nuestros servidores". Hay componentes cliente que mencionan APIs de terceros (gap-history-chart, inflation-vs-dollar-chart, news-widget) y el CSP habilita conexión directa desde el navegador a Finnhub, CoinGecko, Yahoo, etc. Hay que confirmar cuáles se llaman realmente desde el navegador. | `privacy/page.tsx` sección 4, `next.config.ts` CSP | Alta (a confirmar) |
| H5 | Reseña falsa/no representativa: `aggregateRating` con `ratingValue 5` y `reviewCount 1` en datos estructurados de precios. | `src/app/(marketing)/pricing/page.tsx` (~líneas 69-74) | Alta |
| H6 | Cláusula "no se emitirán reembolsos parciales ni totales" absoluta. Posible choque con el derecho de revocación en contratos a distancia (Ley 24.240 art. 34, a verificar) y con la regla de cláusulas abusivas (art. 37, a verificar). | `terms/page.tsx` sección 4 | Alta |
| H7 | Cláusulas probablemente abusivas o inaplicables frente a un consumidor: exención total de responsabilidad, modificación unilateral "inapelable", prórroga de jurisdicción "irrenunciable" a tribunales de CABA. A verificar con abogado. | `terms/page.tsx` secciones 2 y 6; `legal-notice/page.tsx` sección 4 | Alta |
| H8 | No hay política de reembolsos ni de baja como documento propio, ni botón de arrepentimiento/baja visibles (verificar exigencia vigente). | ausente | Alta |
| H9 | Datos del titular incompletos: solo "CRUFTY (Desarrollador Independiente)" y un Gmail. Faltan nombre completo o razón social, CUIT, domicilio y enlace a Defensa del Consumidor (verificar exigencias). | `legal-notice/page.tsx` sección 1 | Alta |
| H10 | Afirmaciones sin sustento visible: "el 90% de los inversores pierde" (título de artículo y tarjetas), "SLA garantizado", "cotizaciones en tiempo real (3s)", "valorizados al segundo", "La Mejor Alternativa a Delta App", "No rastreamos tus movimientos" (contradicho por GTM). | `landing-page.tsx`, `manifiesto/page.tsx`, `pricing-section.tsx`, `comparativas/[slug]/page.tsx` | Alta |
| H11 | `api/news/article` extrae y muestra el contenido completo de artículos de terceros (article-extractor) y existe una ruta de traducción. Riesgo de derechos de autor. | `src/app/api/news/article/route.ts`, `api/news/translate/route.ts`, `dashboard/news/[uuid]` | Alta |
| H12 | Logos de empresas desde Parqet, IEX y Clearbit; imágenes de noticias cargadas directo desde dominios de editores (envía la IP del usuario a terceros; derechos de imagen). | `api/asset-logo/route.ts`, `news-widget.tsx` | Media |
| H13 | Cookie `pragma_ref` creada por JavaScript sin `Secure`/`SameSite` y ausente del inventario. También `pragma_portfolio_id`, `pragma_asset_class`, `pragma_hidden_classes` sin inventariar. | `referral-tracker.tsx`, `src/app/actions.ts` | Media |
| H14 | `telemetry_enabled` tiene default `true` (opt-out, no opt-in). | `prisma/schema.prisma`, modelo `profiles` | Media |
| H15 | Banner de cookies: rótulo "Privacidad (GDPR)" inexacto para Argentina; la X rechaza sin aviso; el checkbox opcional es un `div` clickeable; no hay "Rechazar todo" en la primera capa; no se pueden reabrir las preferencias; sin `role="dialog"` ni gestión de foco. | `cookie-banner.tsx` | Media |
| H16 | Consentimiento en el registro por texto "al continuar aceptás" con enlaces; no se registra versión ni fecha de aceptación. | `src/app/auth/page.tsx` | Media |
| H17 | Accesibilidad: aproximadamente 197 usos de `outline-none` frente a 84 de `focus-visible`/`focus:ring`; unas 704 apariciones de `text-zinc-500/600` sobre fondo casi negro (probablemente bajo 4.5:1; medir); 7 `<img>` crudos; posibles `label` sin `htmlFor` en contacto (verificar). | varios | Media/Alta |
| H18 | Correo de administrador hardcodeado en el middleware (riesgo de seguridad/continuidad, no legal). | `src/middleware.ts` | Baja/Media |
| H19 | Archivos públicos dudosos: `public/design_concepts.html`, `public/animá_a_mi_logo.gif` (nombre no ASCII). | `public/` | Baja |

Ya está bien y se conserva: páginas de privacidad, términos, cookies y aviso legal (base a mejorar, no a rehacer); casilla de consentimiento en el formulario de contacto; descargo de "no asesoramiento financiero" en calculadoras; borrado de cuenta existente en `settings-modal.tsx`; `html lang="es"`; `prefers-reduced-motion` en `globals.css`; cabeceras de seguridad (HSTS, CSP).

## 2. Decisiones que necesito del titular antes de escribir textos (Fase 0)

Sin estas respuestas no corresponde redactar textos legales; los rellenaría con suposiciones.

- D1. Identidad legal: nombre completo o razón social, condición fiscal (monotributo, autónomo, sociedad), CUIT, domicilio legal, teléfono opcional.
- D2. Mercado: ¿solo Argentina o también residentes de la UE, Uruguay, España u otros? Con usuarios de la UE aplican el RGPD y las reglas de cookies de la UE.
- D3. Política de reembolso que el titular está dispuesto a ofrecer (por ejemplo, ventana de X días desde la primera contratación; qué pasa en renovaciones).
- D4. Analítica: ¿mantener Google Tag Manager/Analytics o reemplazar por analítica sin cookies (solo Vercel Analytics)? Recomiendo lo segundo por menor riesgo y menor fricción. No puedo ver desde el código qué etiquetas hay dentro del contenedor GTM-T5HJCDT5; hay que revisarlo en la consola de GTM.
- D5. Derechos de supresión y la regla de no borrar datos: el borrado de cuenta ya existe y lo inicia el propio usuario. Confirmar que ninguna tarea de este plan agrega borrados nuevos y que la depuración por plazos de retención la ejecuta el titular manualmente. Yo solo agregaría registros aditivos.
- D6. Proveedores que reciben datos de usuarios: no encontré llamadas a proveedores de IA en `src/`; hay que confirmarlo. El formulario de contacto envía por Gmail (Google).
- D7. Revisión final por un abogado (recomendación más importante de este plan).

## 3. Fases

Cada fase tiene tareas, archivos, criterio de terminado y dependencias. Esfuerzo: S (menos de 2 h), M (2-8 h), L (más de 1 día). Un commit por fase, en la rama de trabajo, sin merge sin revisión.

### Fase 1. Detener lo falso o riesgoso (prioridad inmediata)
Depende de: nada. Esfuerzo: M.

1.1 Condicionar GTM y Analytics al consentimiento (H1, H2): cargar GTM solo si `pragma_cookie_consent.analytics === true`. Si D4 decide eliminarlo, quitar el script, el `<noscript><iframe>` y los orígenes de Google del CSP en `next.config.ts`.
1.2 Eliminar el `aggregateRating` de `pricing/page.tsx` (H5). Criterio: ningún dato estructurado de valoración sin reseñas reales, verificables y visibles.
1.3 Corregir la Política de Cookies (H3) para que refleje exactamente lo que se instala.
1.4 Retirar o reformular provisoriamente las afirmaciones de H10 hasta la Fase 6.
1.5 `telemetry_enabled` opt-in para usuarios nuevos (H14) mediante migración aditiva que solo cambia el default; no se actualizan filas existentes.

Terminado cuando: con el navegador limpio y sin aceptar cookies, Network no muestra requests a `googletagmanager.com`, `google-analytics.com` ni (según D4) `va.vercel-scripts.com`.

### Fase 2. Consentimiento de cookies y almacenamiento local
Depende de: Fase 1, D2, D4. Esfuerzo: M.

2.1 Inventario real de cookies y almacenamiento: cookies de Supabase (sesión), `pragma_portfolio_id`, `pragma_asset_class`, `pragma_hidden_classes`, `pragma_ref`, `pragma_cookie_consent` y claves de `localStorage`/`sessionStorage` (buscar con grep). Registrar nombre, finalidad, duración, tipo y proveedor.
2.2 Análisis de necesidad de consentimiento (lectura preliminar, a confirmar con abogado):
   - Cookies estrictamente necesarias (sesión, preferencias pedidas por el usuario): no requieren consentimiento previo.
   - Analítica y cookies de terceros no esenciales: requieren consentimiento previo si hay usuarios de la UE (ePrivacy/RGPD). Para Argentina no tengo información concluyente sobre una norma específica de consentimiento de cookies; la Ley 25.326 exige consentimiento informado para tratar datos personales. Es necesario verificar esto.
   - `pragma_ref`: decidir si es necesaria (aplicar el descuento solicitado) o no esencial.
2.3 Rehacer `cookie-banner.tsx`: "Aceptar todo", "Rechazar todo" y "Configurar" con igual jerarquía; switch real operable por teclado; `role="dialog"`, `aria-labelledby`, foco y Escape; rótulo "Cookies y privacidad" en lugar de "GDPR"; enlace permanente "Preferencias de cookies" en el footer; guardar versión de política y fecha; expiración del consentimiento (por ejemplo 12 meses).
2.4 `pragma_ref` con `SameSite=Lax; Secure` y documentada.
2.5 Si se mantiene GTM: usar el modo de consentimiento de Google con estado denegado por defecto. Consultar la documentación oficial vigente de Google para los parámetros exactos; no los incluyo para no inventar nombres de API.

Terminado cuando: prueba manual con y sin consentimiento; el estado persiste; revocar detiene la carga; todo operable con teclado.

### Fase 3. Documentos legales
Depende de: D1, D2, D3, D7 y del inventario de la Fase 2. Esfuerzo: L (incluye revisión legal externa).

Páginas bajo `src/app/(marketing)/`, enlazadas en `footer.tsx`, con versión y fecha visibles y `sitemap.ts` actualizado.

3.1 `/privacy` (reescribir): responsable con identidad completa; datos recolectados (tabla real, ver Fase 4); finalidad y base; destinatarios reales (Supabase, Vercel, Mercado Pago, Google por contacto/OAuth, y proveedores de mercado si el navegador se conecta directo, corrigiendo H4); transferencia internacional (verificar la situación vigente de Estados Unidos ante la AAIP); plazos de conservación concretos; derechos de acceso, rectificación, actualización y supresión con procedimiento y plazos; autoridad de control (AAIP); registro de la base de datos (Fase 8). Con usuarios de la UE, agregar RGPD.
3.2 `/terms` (reescribir): quitar exenciones absolutas; limitar responsabilidad "en la medida permitida por la ley"; eliminar el "irrenunciable" del fuero y reconocer el domicilio del consumidor; cambios unilaterales con aviso previo y derecho a cancelar; descripción del servicio, precio final, moneda de cobro, renovación automática y cómo cancelar; propiedad intelectual; uso permitido; no asesoramiento financiero; mayores de 18 años; versión y fecha.
3.3 `/cookies` (reescribir): tabla del inventario con nombre, finalidad, duración, proveedor y categoría, y enlace para cambiar preferencias.
3.4 `/refunds` (nueva): reembolsos, arrepentimiento, cancelación y baja, plazos y medio de devolución (Mercado Pago), cómo solicitarlo. Sujeta a D3 y a verificar Ley 24.240 art. 34 y la normativa vigente sobre botones de arrepentimiento y de baja.
3.5 `/legal-notice` (completar): datos de H9, enlace al organismo local de Defensa del Consumidor, canal de reclamos; quitar "derecho absoluto e inapelable".
3.6 Registro de aceptación: tabla aditiva nueva `legal_acceptances` (user_id, documento, versión, fecha, origen), creada con migración aditiva sin DROP ni TRUNCATE, sin tocar tablas existentes.

Terminado cuando: cada documento tiene versión, fecha y contacto; todos los enlaces (footer, registro, checkout) funcionan; un abogado aprobó los textos.

### Fase 4. Formularios y minimización de datos
Depende de: Fase 3 y D6. Esfuerzo: M.

4.1 Mapa de datos: para cada tabla y campo de `schema.prisma` anotar si es necesario. Campos a cuestionar en `profiles`: `full_name`, `avatar_url`, `website`, `username`, `last_seen`, `referred_by_code`, `backup_timezone`. Regla cero: no se elimina ningún campo ni dato existente; los innecesarios solo dejan de solicitarse y de escribirse en registros nuevos.
4.2 Login con Google (`auth-button.tsx`, Supabase): verificar los scopes y pedir solo lo necesario.
4.3 Contacto (`contact/page.tsx`, `contact/actions.ts`): validar el consentimiento también en servidor (el esquema Zod actual no lo incluye); evaluar reducir campos (por ejemplo "Asunto" como selector); quitar el `setTimeout` simulado de 1500 ms; agregar protección anti-spam; información básica (quién, para qué, cuánto se conserva) junto al checkbox.
4.4 Registro (`auth/page.tsx`): texto claro "Al crear tu cuenta aceptás los Términos y la Política de Privacidad", botón con acción real ("Continuar con Google") y registro de aceptación (3.6).
4.5 Checkout (`pricing-section.tsx`, `upgrade-modal.tsx`, `api/checkout`): mostrar precio final, moneda de cobro, periodicidad, renovación automática, enlaces a Términos y Reembolsos y aceptación antes de pagar. Confirmar tratamiento de IVA según D1.
4.6 Retención: definir y documentar plazos (backups por email, logs, pagos); depuración manual por el titular (D5).
4.7 Derechos ARCO: contacto, plazo de respuesta y procedimiento; opcionalmente tabla aditiva `privacy_requests`.

Terminado cuando: cada campo recolectado tiene finalidad documentada y el servidor rechaza envíos sin consentimiento.

### Fase 5. Contenido de terceros y derechos de autor
Depende de: nada (paralelo a Fase 3). Esfuerzo: M/L.

5.1 Inventario de imágenes (`public/`, `assets/`, `src`): origen, autor, licencia y prueba. No dispongo de información sobre el origen de `animá_a_mi_logo.gif`, `noise.svg` ni las capturas en `assets/captures`; hay que confirmarlo con el titular. Los íconos `file.svg`, `globe.svg` y `window.svg` parecen ser de la plantilla de Next.js; es necesario verificar su licencia. Revisar la licencia vigente de `lucide-react`.
5.2 Fuentes: `next/font/google` se autoaloja en build; revisar si el CSP realmente necesita `fonts.googleapis.com` y `fonts.gstatic.com`, y quitarlos si no.
5.3 Logos de empresas (H12): son marcas de terceros. Opciones: (a) ticker o iniciales sin logo; (b) API con licencia clara; (c) mantener con aviso de marcas de sus titulares (uso identificativo), sujeto a criterio legal. Recomiendo (a) por defecto y (c) solo con aval legal. Revisar términos vigentes de Clearbit, IEX y Parqet.
5.4 Noticias (H11): dejar de extraer y mostrar el cuerpo completo de artículos de terceros. Mostrar título, fuente, fecha, enlace al original y, como mucho, un extracto permitido por el proveedor de la API. Limitar la traducción a títulos o eliminarla. Imágenes de editores solo si los términos de la fuente lo permiten. No dispongo de una fuente verificada para confirmar que los términos de Yahoo Finance permitan el uso comercial; verificar.
5.5 Datos de mercado (Yahoo Finance, Finnhub, CoinGecko, DolarApi, argentinadatos): revisar términos para uso comercial y atribución obligatoria.
5.6 Comparativas: uso nominativo de marcas ("Delta", "Blockfolio"), sin logos, con hechos verificables (Fase 6).
5.7 `public/`: retirar `design_concepts.html` si no debe ser público y renombrar el GIF a ASCII, con confirmación del titular.

Terminado cuando: la hoja de licencias no tiene filas "desconocida".

### Fase 6. Afirmaciones, reseñas y textos de botones
Depende de: nada (paralelo). Esfuerzo: M.

6.1 Auditoría de afirmaciones (H10) con estado por cada una: probada, reformular o quitar. Regla: sin evidencia guardada, se quita o se reformula como descripción de función. Ejemplos: "90% pierde" sin fuente se elimina; "SLA garantizado" solo si existe un SLA escrito; "tiempo real (3s)" solo si se mide y con aclaración "sujeto a la fuente de datos"; "valorizados al segundo" pasa a "actualizados periódicamente"; "No rastreamos tus movimientos" solo si es cierto tras la Fase 2.
6.2 Comparativas: cada celda sobre competidores respaldada por una fuente pública guardada con fecha; si no, se quita. Reemplazar "La Mejor Alternativa" por un título descriptivo.
6.3 Reseñas y testimonios: el único elemento falso hallado es `aggregateRating` (Fase 1.2). Revisar manualmente la landing y las capturas para descartar cifras de usuarios o "confían en nosotros" no comprobables; la búsqueda por texto no es concluyente.
6.4 Botones: textos de acción concreta ("Enviar mensaje", "Pagar con Mercado Pago", "Cancelar suscripción"); los botones solo con ícono llevan `aria-label` (banner y modales incluidos).
6.5 Avisos de riesgo visibles en pantallas con métricas y simulaciones ("no es asesoramiento ni recomendación; el rendimiento pasado no garantiza resultados futuros").

Terminado cuando: existe `docs/claims-evidence.md` con cada afirmación de marketing y su evidencia o su baja.

### Fase 7. Accesibilidad (objetivo WCAG 2.1 AA)
Depende de: nada (el banner ya se cubre en Fase 2). Esfuerzo: L.

7.1 Línea base automática con axe o Lighthouse vía Playwright (Chromium disponible) sobre `/`, `/pricing`, `/contact`, `/auth`, `/privacy`, `/terms`, `/cookies`, `/faq` y pantallas clave del dashboard. Guardar el reporte.
7.2 Textos alternativos: revisar cada `alt`; decorativos con `alt=""`; logos de activos con el nombre del activo; gráficos de `recharts` con resumen textual o tabla alternativa.
7.3 Contraste: medir contra 4.5:1 (texto normal) y 3:1 (texto grande y componentes). Mi cálculo aproximado indica que `text-zinc-600` sobre fondo casi negro queda bajo 3:1 y `text-zinc-500` bajo 4.5:1; es necesario medirlo con herramienta. Propuesta: mínimo `zinc-400` para texto secundario, definido como tokens en `globals.css`.
7.4 Teclado: foco visible global con `:focus-visible`; revisar los `outline-none` sin reemplazo; convertir `div`/`span` con `onClick` en `button`; enlace "Saltar al contenido"; verificar foco en modales.
7.5 Formularios: `label` con `htmlFor`/`id`; errores con `aria-live` y `aria-describedby`; `autocomplete` adecuado; no depender solo del color.
7.6 Movimiento: respetar `prefers-reduced-motion` también en framer-motion, gsap y shaders.
7.7 Prueba manual con lector de pantalla (NVDA o VoiceOver) de registro, contacto y checkout.

Terminado cuando: axe sin errores críticos ni serios en las páginas listadas y flujos completos operables solo con teclado.

### Fase 8. Leyes locales y otros riesgos
Depende de: D1, D2, D7. Esfuerzo: M (consultas con profesionales).

Puntos a verificar con abogado y contador; no afirmo que todos apliquen:
- Ley 25.326 de Protección de Datos Personales y decreto reglamentario: registro de la base de datos ante la AAIP, transferencia internacional a proveedores en Estados Unidos, seguridad y confidencialidad. Verificar la situación vigente y si hubo reformas posteriores a mi fecha de conocimiento.
- Ley 24.240 de Defensa del Consumidor y Código Civil y Comercial: información clara, precio final, contratos por adhesión, cláusulas abusivas, revocación, baja, atención de reclamos.
- Normativa de comercio electrónico y datos del proveedor en el sitio (Secretaría de Comercio, Mercosur): verificar cuáles están vigentes.
- Mercado de capitales (Ley 26.831 y normas de la CNV): PRAGMA muestra métricas, alertas y "tesis"; si alguna función se acerca a una recomendación personalizada, podría rozar actividades reguladas. No dispongo de una fuente verificada para fijar el límite exacto; consultar con abogado del mercado de capitales.
- Fiscal: facturación de la suscripción, IVA y percepciones según la condición del titular (contador).
- Propiedad intelectual (Ley 11.723) y marcas: buscar y evaluar registrar "PRAGMA" ante el INPI verificando marcas previas.
- Pagos: cumplir los términos de Mercado Pago para comercios.
- Seguridad: correo de administrador hardcodeado (H18), `unsafe-eval`/`unsafe-inline` en el CSP, plan de respuesta a incidentes y notificación de brechas, backups por email con datos de cartera (confirmar consentimiento explícito de `backup_enabled`).
- Estructura: evaluar operar como persona humana o sociedad para limitar el riesgo patrimonial personal, y un seguro de responsabilidad civil profesional (opcional).

### Fase 9. Verificación final y mantenimiento
Esfuerzo: S/M.

9.1 Lista de control previa a publicar: Network sin trackers sin consentimiento; documentos enlazados; checkout con enlaces; axe limpio; hoja de licencias completa; evidencia de afirmaciones; aprobación legal por escrito.
9.2 Pruebas: `npm run lint` está definido como `exit 0` y no vi una suite de pruebas; agregar al menos pruebas E2E con Playwright para consentimiento, contacto y checkout.
9.3 Mantenimiento: revisión trimestral de documentos, versionado con historial visible y revisión de cada integración de terceros nueva contra el inventario de la Fase 2.

## 4. Orden de ejecución recomendado

1. Fase 0 (respuestas del titular) y en paralelo Fase 1 (urgente).
2. Fase 2, luego Fase 3 con revisión legal.
3. Fases 4, 5, 6 y 7 en paralelo, en ramas separadas.
4. Fase 8 como consulta externa desde el inicio, con cierre antes de publicar.
5. Fase 9 como compuerta final.

## 5. Lo que este plan NO hace

- No borra ni modifica datos de usuarios ni de producción.
- No reemplaza a un abogado ni a un contador.
- No promete que la web quede libre de reclamos.

## 6. Estado de ejecución (2026-09-30)

Decisiones del titular: no informa identidad legal (D1); mercado global (D2); sin reembolsos (D3); mantener Google Tag Manager con cumplimiento (D4); cambios de base de datos solo aditivos (D5); sin abogado (D7).

Hecho:
- Fase 1 completa salvo `telemetry_enabled` (requiere tocar la base de datos; pendiente).
- Fase 2 completa (consentimiento real, banner accesible, preferencias en el footer, cookie `pragma_ref` con `SameSite`/`Secure`).
- Fase 3: cookies, reembolsos, términos, privacidad y aviso legal reescritos; pendiente la tabla `legal_acceptances` y los datos de identidad del titular.
- Fase 4: consentimiento validado en servidor en contacto; casilla de aceptación en ambos checkouts validada en `/api/checkout`; texto del registro.
- Fase 5: noticias sin cuerpo completo ni imágenes de editores; traducción desactivada; logos de terceros desactivados por defecto (`NEXT_PUBLIC_ASSET_LOGOS_ENABLED`); se retiraron Clearbit, IEX y ui-avatars; CSP sin Google Fonts; archivos no públicos movidos a `docs/archivo-no-publico/`; inventario en `docs/licencias-assets.md`.
- Fase 6: comparativas sin columna de competidores con nombre propio y con aviso; afirmaciones retiradas o reformuladas; registro en `docs/claims-evidence.md`.
- Fase 7: contraste (texto gris 500/600 subido a 400), foco visible global, enlace "Saltar al contenido", `<main>` únicos, `MotionConfig` con `reducedMotion="user"`, fila expandible operable por teclado, etiquetas de contacto asociadas. axe-core (WCAG 2.0/2.1 A y AA): 0 violaciones en 16 páginas públicas; `/` y `/pricing` no se pudieron auditar en el entorno local por depender de la base de datos.

Pendiente:
- Auditar `/`, `/pricing` y el dashboard (requieren base de datos y sesión), lector de pantalla real, y `prefers-reduced-motion` en gsap y shaders.
- Fase 8 (leyes locales e internacionales): requiere consulta profesional. Incluye el correo de administrador escrito en 6 archivos (`middleware.ts`, `admin/layout.tsx`, `admin/queries.ts`, dos rutas de invitaciones y `dashboard-nav.tsx`).
- Verificar términos comerciales de los proveedores de datos de mercado.

Actualización posterior: se agregó la migración aditiva `supabase/migrations/07_legal_acceptances_and_telemetry_default.sql` (tabla `legal_acceptances` con RLS solo de lectura e inserción propias, y `telemetry_enabled` con default FALSE solo para perfiles nuevos). No se ejecutó contra ninguna base: debe aplicarla el titular. El código registra las aceptaciones (registro y checkout) y falla en silencio si la tabla aún no existe. La lista de consultas para profesionales está en `docs/CONSULTAS-PROFESIONALES.md`.

Actualización 3: se agregaron pruebas E2E (`npm run test:e2e`, Playwright + axe) para consentimiento, páginas legales, contacto, checkout sin sesión y accesibilidad; el panel de administrador ahora se configura con `ADMIN_EMAILS` (por defecto conserva el administrador original); el formulario de contacto tiene campo trampa y límite de 5 mensajes por hora por IP; `prefers-reduced-motion` se respeta también en gsap, partículas y shaders; se corrigieron hallazgos reales de axe (enlaces sin subrayado, sliders sin etiqueta, contraste, `aria-expanded` inválido); mapa de datos en `docs/mapa-de-datos.md`; la política de privacidad fija plazos (respuesta a solicitudes: 30 días como máximo; mensajes de contacto: 12 meses como máximo) que el titular debe confirmar que puede cumplir.

