\# Directrices Core de Base de Datos y Persistencia



Este documento define el comportamiento estricto e innegociable que debe seguir el agente de Claude Code al interactuar con la capa de datos, modelos, migraciones y consultas.



\## 1. REGLA CERO: Inmutabilidad de Datos Existentes

\* \*\*PROHIBICIÓN ABSOLUTA:\*\* Bajo ninguna circunstancia el agente ejecutará comandos, escribirá scripts o diseñará funciones que eliminen datos de la base de datos o afecten los datos existentes. 

\* \*\*Migraciones Seguras:\*\* Cualquier cambio estructural en la base de datos debe ser estrictamente aditivo (ej. añadir nuevas columnas o tablas). Queda prohibido el uso de operaciones destructivas como `DROP`, `TRUNCATE` o la eliminación de columnas en uso.



\## 2. Arquitectura de Consultas y Rendimiento

\* \*\*Optimización para Dashboards:\*\* Toda consulta diseñada para alimentar paneles, tablas o métricas financieras debe incluir obligatoriamente estrategias de eficiencia: paginación, límites (`LIMIT`) o cursores. 

\* \*\*Transacciones ACID:\*\* Cualquier operación que involucre múltiples pasos o mutación de saldos/registros debe envolverse en transacciones seguras con su respectivo `ROLLBACK` en el bloque de manejo de errores.

\* \*\*Índices:\*\* Al realizar consultas recurrentes por fechas, IDs de usuario o estados, el código debe contemplar el uso de índices adecuados.



\## 3. Seguridad y Prevención de Riesgos

\* \*\*Cero Consultas Crudas (No Raw SQL):\*\* Priorizar siempre el uso del ORM configurado en el proyecto. Si es absolutamente necesario escribir SQL crudo, todos los parámetros deben ir estrictamente sanitizados. La concatenación directa de variables en cadenas SQL es una vulnerabilidad y está prohibida.

\* \*\*Protección de Credenciales:\*\* Nunca escribir, sugerir ni registrar mediante `console.log` cadenas de conexión, contraseñas o datos sensibles de la base de datos en los archivos del repositorio.

