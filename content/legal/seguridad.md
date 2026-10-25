---
title: Seguridad y Divulgación Responsable
updated: 2026-10-25
version: 1.0
---

> **Resumen en lenguaje claro**
>
> - Protegemos tus datos con conexiones cifradas, acceso restringido por usuario en la base de datos e inicio de sesión con Google, sin guardar contraseñas.
> - No tenemos certificaciones de seguridad y no prometemos que nada pueda fallar.
> - Si encontraste una vulnerabilidad, reportala con el formulario de abajo. Si actuás de buena fe, no vamos a iniciar acciones legales en tu contra.
> - No ofrecemos recompensas en dinero, pero sí te reconocemos públicamente si querés.

## 1. Cómo protegemos el servicio

PRAGMA.investments (en adelante, "la Plataforma") aplica estas medidas:

- Todo el tráfico viaja cifrado por HTTPS, con HSTS y una política de seguridad de contenido (CSP) que limita qué scripts y conexiones se permiten.
- La base de datos aplica políticas por usuario (Row-Level Security): cada cuenta solo puede leer y modificar sus propios datos.
- El acceso es mediante Google. La Plataforma no almacena contraseñas.
- Las acciones del servidor verifican la sesión antes de leer o modificar datos, y algunos servicios tienen límites de solicitudes contra abusos.
- Las claves de los servicios externos se guardan como variables de entorno, fuera del código.
- Los pagos se procesan en Mercado Pago: la Plataforma nunca ve los datos de tu tarjeta.

No contamos con certificaciones (como ISO 27001 o SOC 2) ni con auditorías externas periódicas.

---

## 2. Qué podés hacer vos

Mantené segura tu cuenta de Google y activá la verificación en dos pasos. No compartas tu sesión y cerrala en dispositivos que no sean tuyos. Recordá que cualquier persona que tenga un enlace de "compartir posición" puede ver los datos que contiene.

---

## 3. Reportar una vulnerabilidad

Si encontrás una falla de seguridad, reportala con el formulario de esta página o por email a [help.pragma@gmail.com](mailto:help.pragma@gmail.com) con el asunto "[SEGURIDAD]". También la publicamos en [/.well-known/security.txt](/.well-known/security.txt).

Incluí la URL o el componente afectado, el impacto y los pasos para reproducirla. Te enviamos un número de caso al instante y te damos una primera evaluación en un plazo de diez (10) días hábiles. Te avisamos cuando esté corregida.

### 3.1 Alcance

Está dentro del alcance el sitio pragma.investments y sus rutas. Quedan fuera los servicios de terceros (Google, Supabase, Vercel, Mercado Pago y los proveedores de datos), que tienen sus propios programas, así como los ataques de denegación de servicio, la ingeniería social, el spam y los reportes automáticos sin una prueba de impacto.

### 3.2 Reglas

Probá solo con tu propia cuenta o con cuentas que crees para la prueba. No accedas a datos de otras personas, no los modifiques ni los borres, y si te encontrás con alguno, dejá de avanzar y avisanos. No degrades el servicio. Mantené la vulnerabilidad en reserva hasta que la hayamos corregido, o hasta que pasen noventa (90) días corridos desde tu reporte, lo que ocurra primero.

### 3.3 Puerto seguro

Si respetás estas reglas y actuás de buena fe, consideramos tu investigación autorizada: no iniciaremos acciones legales ni presentaremos denuncias por ella, y si un tercero lo hace, aclararemos que actuaste con nuestra autorización.

---

## 4. Incidentes

Si un incidente de seguridad afecta tus datos personales, te avisaremos sin demoras indebidas por email, con lo que sabemos, lo que estamos haciendo y lo que podés hacer vos, e informaremos a la autoridad de control cuando corresponda. Ver también la [Política de Privacidad](/legal/privacidad).
