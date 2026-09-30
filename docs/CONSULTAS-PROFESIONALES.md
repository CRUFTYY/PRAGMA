# Consultas pendientes para un profesional (Fase 8)

Estado: el titular decidió no contratar abogado. Esta lista existe para que, si en algún momento surge un reclamo o se decide consultar, se lleve un temario concreto. Ninguna respuesta de este documento es asesoramiento legal, y no dispongo de una fuente verificada para confirmar el texto vigente de cada norma mencionada; hay que verificarlas.

## A. Consumo y contratación a distancia
1. ¿Una cláusula de "no reembolsos" con las excepciones de `/refunds` es válida frente a consumidores en Argentina (Ley 24.240, revocación y cláusulas abusivas) y en otros países donde haya usuarios (por ejemplo, la Unión Europea, donde el derecho de desistimiento en contenido digital exige consentimiento expreso y reconocimiento de su pérdida)?
2. ¿La casilla del checkout ("acceso inmediato" y renovación automática) alcanza como consentimiento, o se requiere otro mecanismo?
3. ¿Deben mostrarse un botón de arrepentimiento y un botón de baja, y con qué características, según la normativa argentina vigente?
4. ¿Qué datos del proveedor exige la normativa de comercio electrónico en el sitio (nombre completo, CUIT, domicilio, enlace a Defensa del Consumidor)? Hoy el aviso legal no los incluye por decisión del titular.
5. ¿La cláusula de jurisdicción y ley aplicable de los Términos es adecuada para un servicio global?

## B. Datos personales
6. ¿Corresponde inscribir la base de datos ante la autoridad argentina de protección de datos, y con qué actualización de la normativa?
7. Transferencia internacional a Supabase, Vercel, Google y Mercado Pago: ¿qué garantías o cláusulas se requieren?
8. Usuarios de la UE o Reino Unido: ¿se necesita representante, registro de actividades de tratamiento, evaluación de impacto o acuerdos de encargado de tratamiento con cada proveedor?
9. Plazos de conservación: definir cuánto tiempo se guardan pagos, correos de contacto, copias de seguridad por email y registros de aceptación (`legal_acceptances`).
10. Procedimiento y plazos de respuesta a solicitudes de acceso, rectificación y supresión. Recordatorio: la eliminación de cuenta existe en Configuración; las tareas de este plan no agregan borrados nuevos.

## C. Mercado de capitales
11. ¿Alguna función (métricas, alertas, "tesis", diagnóstico, simulador) puede considerarse asesoramiento o recomendación personalizada de inversión que requiera registro ante la CNV u otro regulador, en Argentina o en otros países?
12. ¿Bastan los descargos actuales ("no constituye asesoramiento financiero", rendimiento pasado) o hay leyendas obligatorias?

## D. Propiedad intelectual y contenido de terceros
13. Marca "PRAGMA": búsqueda de anterioridades y registro ante el organismo de marcas argentino y en otros mercados.
14. Uso nominativo de "Delta App", "Portfolio Performance", "Excel" y de nombres de brokers en contenido comparativo.
15. Términos comerciales de los proveedores de datos de mercado (Yahoo Finance, Finnhub, CoinGecko, CoinCap, DolarApi, ArgentinaDatos) y de la fuente de noticias.
16. Logos de empresas: ¿es aceptable el uso identificativo, o solo las iniciales del ticker?

## E. Fiscal y societario (contador)
17. Facturación de la suscripción a clientes del exterior y locales, IVA, retenciones y percepciones según la condición fiscal del titular.
18. Conveniencia de operar como persona humana o mediante una sociedad, y de contratar seguro de responsabilidad civil.

## F. Seguridad
19. Política de respuesta a incidentes y plazos de notificación de brechas a usuarios y autoridades.
20. Backups por email con datos de cartera (`backup_enabled`): ¿qué medidas y consentimiento específico se requieren?

## Verificaciones que puede hacer el propio titular sin abogado
- Revisar en la consola de Google Tag Manager (contenedor GTM-T5HJCDT5) qué etiquetas se disparan, y que ninguna cargue publicidad o remarketing.
- Consultar en los sitios oficiales de cada proveedor de datos sus condiciones de uso comercial y anotar el resultado en `docs/licencias-assets.md`.
- Confirmar el origen y la autoría de logo, GIF y capturas de `assets/`.
- Aplicar la migración `supabase/migrations/07_legal_acceptances_and_telemetry_default.sql` después de leerla.
