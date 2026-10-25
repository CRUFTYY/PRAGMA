---
title: Política de Cookies
updated: 2026-10-25
version: 1.0
---

> **Resumen en lenguaje claro**
>
> - Usamos cookies y almacenamiento local esenciales para mantener tu sesión y recordar cómo dejaste la pantalla. Esas no se pueden desactivar.
> - La analítica (Google Tag Manager y Vercel Analytics) **solo se carga si la aceptás**. Si la rechazás, tu navegador no se conecta a esos servicios.
> - No usamos cookies de publicidad.
> - Podés cambiar tu elección cuando quieras desde "Preferencias de cookies", al pie de cada página.

## 1. Qué son y cómo las usamos

Las cookies son pequeños archivos que un sitio guarda en tu navegador. El almacenamiento local (localStorage y sessionStorage) cumple una función parecida, pero sus datos nunca se envían a nuestros servidores: se quedan en tu dispositivo.

PRAGMA.investments (en adelante, "la Plataforma") usa dos categorías:

- **Esenciales.** Necesarias para que funcione lo que pediste: iniciar sesión, mantenerla segura, recordar el portafolio o los filtros que elegiste y tu decisión sobre las cookies. Están siempre activas, porque sin ellas la Plataforma no puede prestarte el servicio.
- **Analítica.** Nos permiten medir visitas, tiempos de carga y el uso de las páginas para mejorarlas. Están **desactivadas por defecto** y solo se activan si las aceptás.

---

## 2. Cookies

| Nombre | Proveedor | Finalidad | Duración | Categoría |
| --- | --- | --- | --- | --- |
| `sb-…-auth-token` (puede dividirse en `.0`, `.1`) | Supabase (la Plataforma) | Mantener tu sesión iniciada de forma segura | Mientras dure la sesión, con renovación automática | Esencial |
| `pragma_portfolio_id` | La Plataforma | Recordar el portafolio seleccionado | Hasta un (1) año | Esencial |
| `pragma_asset_class` | La Plataforma | Recordar la clase de activo seleccionada | Treinta (30) días | Esencial |
| `pragma_hidden_classes` | La Plataforma | Recordar qué clases de activo ocultaste | Treinta (30) días | Esencial |
| `pragma_ref` | La Plataforma | Recordar el código de referido con el que llegaste, para aplicarlo al crear tu cuenta | Veinticuatro (24) horas | Esencial |
| `_ga`, `_ga_*` | Google (vía Google Tag Manager) | Distinguir visitas para la medición de uso | Hasta dos (2) años | Analítica |

Vercel Analytics no usa cookies: mide visitas de forma agregada. Aun así, lo tratamos como analítica y solo se carga con tu consentimiento.

---

## 3. Almacenamiento local

| Clave | Finalidad | Duración | Categoría |
| --- | --- | --- | --- |
| `pragma_cookie_consent` | Guardar tu elección sobre cookies (versión, fecha y categorías) | Hasta que la cambies o borres los datos del navegador | Esencial |
| `pragma_dashboard_layout_v3` | Orden y disposición de los paneles del dashboard | Hasta que la borres | Esencial |
| `pragma_sidebar_collapsed` | Si la barra lateral está contraída | Hasta que la borres | Esencial |
| `pragma:lastPortfolioId` | Último portafolio abierto | Hasta que la borres | Esencial |
| `pragma_preferred_fx` | Tipo de cambio preferido | Hasta que la borres | Esencial |
| `pragma_refresh_interval` | Frecuencia de actualización de precios | Hasta que la borres | Esencial |
| `pragma_notif_last_viewed` | Fecha de la última notificación vista | Hasta que la borres | Esencial |
| `pragma_tour_seen`, `pragma_force_tour_restart`, `diagnostic_tour_seen` | Si ya viste los recorridos guiados | Hasta que la borres | Esencial |
| `pragma_upgrade_banner_dismissed` | Si cerraste el aviso del Plan PRO | Hasta que la borres | Esencial |
| `pragma_export_history` | Historial de tus exportaciones de datos, solo en tu dispositivo | Hasta que la borres | Esencial |
| `pragma-perf` y `pragma-perf-probe` (sessionStorage) | Elegir efectos visuales livianos si tu dispositivo no tiene aceleración gráfica | Hasta que la borres; la de sessionStorage, hasta cerrar la pestaña | Esencial |

---

## 4. Cómo cambiar tu elección

La primera vez que entrás te mostramos un aviso con tres opciones del mismo peso: "Aceptar todo", "Rechazar todo" y "Configurar". Podés cambiar tu elección en cualquier momento con el enlace **Preferencias de cookies** al pie de cada página.

Si retirás el consentimiento de analítica, borramos las cookies de Google Analytics de este sitio y recargamos la página para que esos servicios dejen de ejecutarse. Si cambiamos esta política de forma que afecte a las categorías, te volveremos a preguntar.

---

## 5. Cómo borrarlas desde el navegador

Podés borrar las cookies y el almacenamiento local desde la configuración de tu navegador (en Chrome, Edge, Firefox y Safari, en la sección de privacidad o de datos de sitios). Si borrás las cookies esenciales, se cerrará tu sesión y se perderán tus preferencias de pantalla, pero no los datos de tu cuenta, que están guardados en nuestros servidores.

Más información sobre el tratamiento de tus datos en la [Política de Privacidad](/legal/privacidad).
