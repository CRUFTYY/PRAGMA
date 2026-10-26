---
title: Política de Cookies
updated: 2026-10-25
version: 1.0
---

## 1. Objeto y Ámbito de Aplicación

**1.1** La presente Política de Cookies regula la utilización de cookies, almacenamiento local y tecnologías similares en la Plataforma, así como la obtención, registro, modificación y revocación del consentimiento del Usuario para las categorías que lo requieren.

**1.2** La Política de Cookies obliga al Titular respecto de toda tecnología de almacenamiento o acceso a información en el dispositivo del Usuario que la Plataforma utilice, y rige desde la fecha de su última actualización consignada al pie del presente documento.

**1.3** Los términos con mayúscula inicial no definidos en el presente documento tendrán el significado que se les atribuye en los [Términos y Condiciones](/legal/terminos) y en la [Política de Privacidad](/legal/privacidad). En materia de cookies y almacenamiento local, la Política de Cookies prevalece sobre los demás Documentos Legales. El Tratamiento de los Datos Personales obtenidos mediante estas tecnologías se rige por la Política de Privacidad.

---

## 2. Definiciones y Categorías

**2.1** A los efectos de la Política de Cookies:

(a) **"Almacenamiento Local"**: los mecanismos de almacenamiento del navegador denominados localStorage y sessionStorage, cuyos datos permanecen en el dispositivo del Usuario y no se transmiten automáticamente a los servidores del Titular;

(b) **"Cookie"**: el archivo de datos que la Plataforma o un Tercero almacena en el navegador del Usuario y que el navegador remite con las solicitudes posteriores al dominio que lo emitió;

(c) **"Categoría Esencial"**: el conjunto de Cookies y claves de Almacenamiento Local estrictamente necesarias para prestar el Servicio expresamente solicitado por el Usuario, incluidas la autenticación, la seguridad de la sesión, la conservación de las preferencias de visualización elegidas por el Usuario y el registro de su decisión sobre el consentimiento;

(d) **"Categoría Analítica"**: el conjunto de Cookies y tecnologías cuya finalidad es medir el uso y el rendimiento de la Plataforma.

**2.2** La Plataforma no utiliza Cookies ni tecnologías con fines publicitarios, de seguimiento entre sitios ni de elaboración de perfiles comerciales.

---

## 3. Inventario de Cookies

**3.1** La Plataforma utiliza las siguientes Cookies:

| Nombre | Emisor | Finalidad | Duración | Categoría |
| --- | --- | --- | --- | --- |
| `sb-…-auth-token`, que podrá fraccionarse en `.0` y `.1` | Plataforma (Supabase Inc.) | Autenticación y mantenimiento seguro de la sesión | Duración de la sesión, con renovación automática | Esencial |
| `pragma_portfolio_id` | Plataforma | Conservación del portafolio seleccionado | Hasta un (1) año | Esencial |
| `pragma_asset_class` | Plataforma | Conservación de la clase de activo seleccionada | Treinta (30) días corridos | Esencial |
| `pragma_hidden_classes` | Plataforma | Conservación de las clases de activo ocultadas | Treinta (30) días corridos | Esencial |
| `pragma_ref` | Plataforma | Conservación del Código de Referido con el que se accedió, para su aplicación al crear la Cuenta | Veinticuatro (24) horas | Esencial |
| `_ga` y `_ga_*` | Google LLC, mediante Google Tag Manager | Distinción de visitas para la medición de uso | Hasta dos (2) años | Analítica |

**3.2** Vercel Analytics no emplea Cookies y realiza una medición agregada. No obstante, el Titular lo somete al régimen de la Categoría Analítica y únicamente lo carga con el consentimiento del Usuario.

---

## 4. Inventario de Almacenamiento Local

**4.1** La Plataforma utiliza las siguientes claves de Almacenamiento Local, todas de la Categoría Esencial:

| Clave | Finalidad | Duración |
| --- | --- | --- |
| `pragma_cookie_consent` | Registro de la decisión del Usuario sobre el consentimiento, con versión, fecha y categorías | Hasta su modificación por el Usuario o la eliminación de los datos del navegador |
| `pragma_dashboard_layout_v3` | Disposición de los paneles del tablero | Hasta su eliminación |
| `pragma_sidebar_collapsed` | Estado de la barra lateral | Hasta su eliminación |
| `pragma:lastPortfolioId` | Último portafolio abierto | Hasta su eliminación |
| `pragma_preferred_fx` | Tipo de cambio preferido | Hasta su eliminación |
| `pragma_refresh_interval` | Frecuencia de actualización de Datos de Mercado | Hasta su eliminación |
| `pragma_notif_last_viewed` | Fecha de la última notificación visualizada | Hasta su eliminación |
| `pragma_tour_seen`, `pragma_force_tour_restart` y `diagnostic_tour_seen` | Registro de la visualización de los recorridos guiados | Hasta su eliminación |
| `pragma_upgrade_banner_dismissed` | Registro del cierre del aviso del Plan PRO | Hasta su eliminación |
| `pragma_export_history` | Historial de exportaciones del Contenido del Usuario, conservado únicamente en el dispositivo | Hasta su eliminación |
| `pragma-perf` | Selección del modo de efectos visuales | Hasta su eliminación |
| `pragma-perf-probe` (sessionStorage) | Resultado de la detección de aceleración gráfica del dispositivo | Hasta el cierre de la pestaña del navegador |

---

## 5. Consentimiento

**5.1** Las Cookies y claves de la Categoría Esencial no requieren consentimiento, por ser estrictamente necesarias para la prestación del Servicio solicitado por el Usuario. Su utilización se informa en la presente Política de Cookies.

**5.2** Las tecnologías de la Categoría Analítica únicamente se cargan con el consentimiento previo del Usuario, otorgado de forma libre, específica, informada e inequívoca. Con carácter previo a dicho consentimiento, la Plataforma no realiza solicitud alguna a los servidores de Google Tag Manager ni de Vercel Analytics.

**5.3** En el primer acceso, la Plataforma presenta al Usuario un aviso con tres opciones de idéntica jerarquía visual: aceptar todas las categorías, rechazar todas las categorías no esenciales y configurar la elección por categoría. La Categoría Analítica se presenta desactivada por defecto.

**5.4** La decisión del Usuario se registra en la clave `pragma_cookie_consent` con indicación de la versión de la Política de Cookies, la fecha y hora de la decisión y las categorías aceptadas. Cuando el Titular modifique la Política de Cookies de forma que afecte a las categorías o a las tecnologías empleadas, la Plataforma deberá requerir nuevamente la decisión del Usuario.

**5.5** Si el navegador del Usuario impide el Almacenamiento Local, la decisión solo surtirá efecto durante la visita en curso y la Plataforma requerirá nuevamente la decisión en el acceso siguiente.

---

## 6. Modificación y Revocación del Consentimiento

**6.1** El Usuario podrá modificar o revocar su consentimiento en cualquier momento, sin costo y con la misma facilidad con que lo otorgó, mediante el enlace "Preferencias de cookies" incluido en el pie de todas las páginas de la Plataforma.

**6.2** La revocación del consentimiento para la Categoría Analítica produce los siguientes efectos inmediatos: (a) la eliminación de las Cookies `_ga` y `_ga_*` del dominio de la Plataforma; (b) la recarga de la página, con el fin de detener la ejecución de las tecnologías de la Categoría Analítica; y (c) la abstención de cargar dichas tecnologías en los accesos posteriores. La revocación no afecta la licitud del Tratamiento realizado con anterioridad.

---

## 7. Eliminación desde el Navegador

**7.1** El Usuario podrá eliminar las Cookies y el Almacenamiento Local desde la configuración de privacidad o de datos de sitios de su navegador.

**7.2** La eliminación de las Cookies y claves de la Categoría Esencial produce el cierre de la sesión y la pérdida de las preferencias de visualización, sin afectar el Contenido del Usuario, que se conserva en la Base de Datos conforme a la Política de Privacidad.

---

## 8. Fallas de Terceros

**8.1** Si un Tercero emisor de tecnologías de la Categoría Analítica modificara sus Cookies, su duración o su finalidad, el Titular deberá actualizar la Política de Cookies conforme a la cláusula 9 y, cuando la modificación afecte las categorías, requerir nuevamente la decisión del Usuario conforme a la cláusula 5.4.

**8.2** Si se incorporaran a Google Tag Manager etiquetas con finalidades distintas de la medición de uso, el Titular deberá, con carácter previo a su activación, crear la categoría correspondiente, desactivada por defecto, y requerir nuevamente la decisión del Usuario.

---

## 9. Modificaciones

**9.1** La modificación de la Política de Cookies se rige por la cláusula 21 de los [Términos y Condiciones](/legal/terminos), sin perjuicio de lo previsto en la cláusula 5.4.
