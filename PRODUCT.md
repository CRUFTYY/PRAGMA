# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Inversor argentino con cartera mixta: ya opera CEDEARs, bonos soberanos, cripto y liquidez en USD/ARS, y hoy lleva el control en planillas o apps sueltas. Llega a `/manifiesto` desde Google, así que muchas veces es su primer contacto con PRAGMA y todavía no sabe si confiar en la herramienta.

## Product Purpose
PRAGMA.investments es un sistema de Gobernanza de Capital: consolida el patrimonio y obliga a justificar cada decisión antes de ejecutarla, para que el inversor pueda auditar después si actuó con tesis o con sesgo. El éxito es que el visitante se reconozca en el problema (invertir sin método), entienda el sistema completo y se registre.

## Positioning
Gobernanza completa: tesis, riesgo, ejecución y auditoría en un mismo flujo, no como módulos sueltos. Una planilla puede calcular un retorno; PRAGMA exige escribir la razón de cada operación y después te muestra si esa razón se cumplió.

## Operating Context
- Uso personal, recurrente, desde el navegador (escritorio y celular).
- Ingreso de datos manual o por importación CSV de brokers y exchanges.
- Mercado argentino: CEDEARs (con ratio y paridad), bonos soberanos (AL30, GD30) y tipos de cambio USD/ARS (Blue, MEP, CCL, Oficial).

## Capabilities and Constraints
- Net Worth consolidado en tiempo real, con multimoneda USD/ARS.
- Bitácora de Tesis: cada operación exige justificación.
- Motor de riesgo: Sharpe, Alpha, Beta, volatilidad, drawdown.
- Radar de Salud Patrimonial: liquidez, diversificación, riesgo, crecimiento y rentabilidad.
- Leak Finder, calendario de dividendos, simulador de escenarios, alertas de precio por email, reportes PDF.
- Monetización Pro vía Mercado Pago (suscripciones mensuales y trimestrales).
- Aritmética financiera con `decimal.js`.
- Stack ya definido por el repo: Next.js 16 (App Router), React 19, Supabase, Prisma. No es greenfield.

## Brand Commitments
- Nombre: PRAGMA.investments. Logo en `public/logo.svg`.
- Idioma: español rioplatense (voseo) en toda la copia.
- Tono: directo, sin humo y sin promesas de rentabilidad.

## Evidence on Hand
Ninguna. No hay casos, métricas de uso ni testimonios autorizados para citar. Ningún trabajo futuro debe inventar cifras, usuarios, rendimientos ni testimonios. Lo que sí existe es el producto mismo (funcionalidades descritas arriba) y los artículos del blog en `/blog`.

## Product Principles
- Invertir es decidir, no apostar: la tesis viene antes que la operación.
- La transparencia enfrenta el autoengaño: el sistema muestra lo que el inversor preferiría no ver.
- Los datos son del usuario: no se conectan cuentas bancarias ni se vende información.
- La disciplina pesa más que el talento: la gobernanza regula los impulsos.

## Accessibility & Inclusion
Debe funcionar en celular y con movimiento reducido. La app ya tiene un modo de rendimiento sin aceleración por hardware (ver `.claude/rules/performance.md`): la página no puede depender de animaciones costosas.
