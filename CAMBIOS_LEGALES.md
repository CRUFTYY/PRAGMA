# Cambios del sistema legal — PRAGMA.investments

**Fecha:** 25 de octubre de 2026

Este documento explica, en lenguaje simple, qué cambió en la parte legal de la página y por qué. Está ordenado por zona de la página, tal como la ve un usuario.

> **Aviso importante:** los textos legales los redactó una IA a partir de cómo funciona realmente la plataforma. Son una buena base, pero **no reemplazan a un abogado**. Al final está la lista de lo que conviene revisar con uno.

---

## La idea general

Antes había cuatro páginas legales escritas a mano que prometían cosas que la plataforma no cumplía:

- decían que las cookies de analítica eran opcionales, pero se cargaban igual aunque el usuario dijera que no;
- decían "no hay reembolsos", algo que la ley argentina no permite en compras por internet;
- no mencionaban a Google, a Mercado Pago ni a varios servicios que sí reciben datos;
- prometían que borrar la cuenta borraba todo, cuando en realidad quedaban datos guardados.

Ahora hay un **sistema legal completo y honesto**: 11 documentos que describen lo que la plataforma hace de verdad, y la plataforma se corrigió para cumplir lo que dicen.

---

## Aviso de cookies (el cartel de abajo)

- **Antes:** tenía "Aceptar" grande y blanco, y "rechazar" como una pequeña X. Y rechazar no servía: Google Tag Manager y la analítica de Vercel se cargaban siempre.
- **Ahora:** tiene tres botones iguales: **Aceptar todo**, **Rechazar todo** y **Configurar**. Si el usuario rechaza, la página **no se conecta** a Google Tag Manager ni a Vercel Analytics. Hay una prueba automática que lo verifica.
- Si el usuario cambia de opinión y retira el permiso, se borran las cookies de Google y la página se recarga para dejar de medir.
- Se abre de nuevo desde el enlace **"Preferencias de cookies"** del pie de página.
- Se puede usar con teclado y lo anuncian los lectores de pantalla.

---

## Pie de página (footer)

- **Antes:** una fila de enlaces sueltos.
- **Ahora:** columnas ordenadas: el sitio, los documentos generales, tus datos y tu cuenta, y el Plan PRO.
- Se agregaron los accesos que pide la ley de defensa del consumidor: **Botón de arrepentimiento** y **Botón de baja**.
- Abajo, una línea clara: PRAGMA no da asesoramiento financiero. Y el © con el titular y "Todos los derechos reservados".

---

## Nueva sección: Documentos legales (/legal)

- Una página índice con todos los documentos agrupados por tema, cada uno con una frase que explica de qué trata.
- Los documentos están escritos en lenguaje jurídico formal, como los redactaría un abogado: en tercera persona ("el Usuario", "el Titular"), con definiciones al principio, cláusulas numeradas (1.1, 1.2, incisos (a), (b)…) y las limitaciones de responsabilidad en MAYÚSCULAS para que se destaquen, como exige la ley. Un test verifica que no tengan resúmenes, tuteo ni texto incompleto.
- Al pie de cada documento figuran el lugar, la fecha y la versión.
- Arriba de cada documento se ven la fecha de la última actualización y la versión.
- Los documentos largos tienen un índice para saltar a cada sección.
- Las direcciones viejas (/privacy, /terms, /cookies, /legal-notice) redirigen solas a las nuevas.

Los 11 documentos son: Términos y Condiciones, Política de Privacidad, Política de Cookies, Aviso Legal, Declaración de Accesibilidad, Licencias de Terceros, Ejercicio de Derechos, Eliminación de la Cuenta, Seguridad y Divulgación Responsable, Condiciones de Contratación del Plan PRO, y Arrepentimiento y Reembolsos.

---

## Formularios legales

Algunos documentos tienen su propio formulario al final: pedidos sobre datos personales, botón de arrepentimiento, reportes de contenido, reportes de seguridad y barreras de accesibilidad.

- Cada envío genera un **número de caso** (por ejemplo, PRG-261025-7F3A) que le llega por email a la persona y a help.pragma@gmail.com.
- Los errores se muestran debajo de cada campo, en el momento, sin ventanas emergentes.
- Tienen protección contra robots y contra envíos masivos.

---

## Al entrar por primera vez

- **Antes:** un texto chico decía "al ingresar aceptás los términos", sin que el usuario marcara nada.
- **Ahora:** después de entrar con Google aparece una pantalla con dos casillas: "Acepto los Términos y la Política de Privacidad" y "Tengo 18 años o más". Queda guardada la versión aceptada y la fecha.
- **Esto también aparece a los usuarios que ya tenían cuenta**, la próxima vez que entren al dashboard, porque los términos cambiaron. Si en el futuro cambian de nuevo de forma importante, se vuelve a pedir.

---

## Al pagar el Plan PRO

En los tres lugares donde se puede contratar (página de Precios, ventana de mejora y Configuración) ahora aparece un texto corto que explica: que el precio está en dólares y se cobra en pesos, que Mercado Pago muestra el monto final antes de pagar, que se renueva solo hasta cancelarlo, que hay diez días para arrepentirse, y enlaces a las condiciones.

Además se quitó el programa de Mercado Pago que se cargaba en todas las páginas, incluso en la de inicio, sin usarse: el pago se hace directamente en el sitio de Mercado Pago.

---

## Eliminar la cuenta (Configuración → Zona de Peligro)

- **Antes:** borraba solo una parte de los datos (quedaban órdenes, sesiones de trading, metas, alertas de cartera y otros). El usuario seguía existiendo en el sistema de acceso. Si la persona había pagado alguna vez, el borrado probablemente fallaba. Y no cancelaba la suscripción de Mercado Pago, que podía seguir cobrando.
- **Ahora:**
  1. Primero cancela la suscripción en Mercado Pago. Si no puede, no borra nada y avisa.
  2. Borra **todos** los datos de la persona, en un solo paso: si algo falla, no se borra nada.
  3. Guarda el registro contable de los pagos **sin nombre ni email**, porque la ley lo exige.
  4. Borra al usuario del sistema de acceso.
- El texto de la pantalla ahora explica qué se borra y qué se conserva, con un enlace al documento.

---

## Otros

- Se publicó el archivo `/.well-known/security.txt`, el estándar para que investigadores de seguridad sepan cómo avisar de una falla.
- El documento de licencias se genera solo con un script (`node scripts/generate-licenses.mjs`). Hay que correrlo de nuevo cada vez que se agregue una librería.
- Una prueba automática verifica que el registro, los documentos, el pie de página y el mapa del sitio estén sincronizados, que haya un solo email legal y que los enlaces entre documentos funcionen.
- La prueba de accesibilidad fallaba al azar en celular porque medía mientras la página todavía aparecía con su fundido de entrada. Ahora espera a que termine.

---

## Qué tenés que hacer vos

1. **Aplicar la migración de base de datos** `prisma/migrations/20261025120000_add_payments_archive`. Solo **agrega** una tabla nueva y no toca datos existentes. Sin ella, la eliminación de cuentas que alguna vez pagaron falla de forma segura (no se borra nada y el usuario ve un aviso).
2. **Verificar que `SUPABASE_SERVICE_ROLE_KEY` esté configurada en Vercel.** Sin ella, al eliminar una cuenta se borran los datos pero el usuario de acceso queda.
3. **Revisar qué etiquetas tiene el contenedor de Google Tag Manager** (GTM-T5HJCDT5). Si tiene publicidad (Google Ads, Meta), hay que agregar una categoría "marketing" al aviso de cookies.
4. **Borrar a mano los emails de casos cerrados** con más de dos años en la casilla help.pragma@gmail.com, como promete la Política de Privacidad.

---

## Qué no se pudo hacer o queda pendiente

- **Datos del titular:** el Aviso Legal dice "CRUFTY, desarrollador independiente, República Argentina". La ley pide identificar al prestador: falta el nombre legal, el CUIT y el domicilio.
- **Modo claro:** los documentos siguen el diseño del sitio, que es solo oscuro.
- **El interruptor de "telemetría"** de Configuración no hace nada hoy. Los documentos lo dicen, pero conviene quitarlo o darle una función.
- **Las pruebas con cuenta real** no se corrieron porque no hay credenciales de prueba en esta máquina. Están preparadas para aceptar los términos solas con el usuario de prueba.
