# Guía de Contribución · PRAGMA.investments

¡Gracias por tu interés en auditar fórmulas, reportar errores o proponer mejoras para **PRAGMA.investments**!

> **IMPORTANTE SOBRE LA LICENCIA:**
> Este repositorio es **Source-Available con Todos los Derechos Reservados** ([ver LICENSE](./LICENSE)). **No es software open source**. Podés leer el código para verificar fórmulas o seguridad y enviar Pull Requests / Issues al repositorio oficial, pero **no tenés permiso para copiar, pegar, clonar para proyectos propios, redistribuir ni usar comercialmente** ninguna parte del código fuera de PRAGMA.investments.

---

## Cómo podés participar

1. **Reportar bugs o regresiones visuales** usando la plantilla [Bug Report](.github/ISSUE_TEMPLATE/bug_report.yml).
2. **Auditar fórmulas financieras o cotizaciones** en `src/lib/` usando la plantilla [Auditoría de Fórmulas](.github/ISSUE_TEMPLATE/formula_audit.yml).
3. **Proponer mejoras concretas de UX o capacidades** usando [Sugerencia / Mejora](.github/ISSUE_TEMPLATE/feature_request.yml).
4. **Enviar correcciones mediante Pull Request**, siguiendo la [plantilla de PR](.github/PULL_REQUEST_TEMPLATE.md).

### Seguridad y datos sensibles

**No abras un Issue público** para reportar vulnerabilidades de seguridad, fugas de datos o fallas de aislamiento (RLS). Reportalas en forma privada mediante:
- Formulario dedicado: **[https://pragma.investments/legal/seguridad](https://pragma.investments/legal/seguridad)**
- Correo: **[help.pragma@gmail.com](mailto:help.pragma@gmail.com)**

---

## Reglas técnicas obligatorias para Pull Requests

Todo cambio propuesto sobre el código debe respetar las garantías de producción de PRAGMA:

1. **Precisión financiera (`decimal.js`):** Todo cálculo monetario, de PnL, ROI, paridad/TIR de bonos, arbitraje de CEDEARs o conversión USD/ARS debe usar `decimal.js`, nunca aritmética nativa de punto flotante de JavaScript.
2. **Aislamiento y validación:**
   - Cero exposición de secretos, credenciales o llamadas directas desde el navegador a APIs externas con rate limits o claves privadas.
   - Toda entrada externa o de formulario debe validarse con Zod y respetar las políticas de Row-Level Security (RLS) de Supabase.
   - **Jamás** incluir migraciones o scripts que borren o pisen datos de usuarios existentes.
3. **Interfaz, privacidad y accesibilidad:**
   - Respetar el sistema visual **Obsidian Editorial** y el modo privacidad (`privacyMode` de `SettingsContext` / clases `.pv2-sensitive`).
   - Toda navegación que salga de la ruta actual debe respetar `PageTransitionProvider` (sin duplicar providers en layouts hijos).
   - No usar `transition-all` ni animaciones costosas bajo `data-perf="lite"` / sin aceleración por hardware. Usar `m.` dentro de `LazyMotion`.
4. **Flujo de trabajo antes de abrir un PR:**
   - Hacé tus cambios en una rama clara (`fix/...` o `feat/...`) con commits concisos.
   - Verificá localmente antes de enviar:
     ```bash
     npm run lint
     npm run typecheck
     npm run build
     ```
   - Completá todos los apartados de `.github/PULL_REQUEST_TEMPLATE.md`.

---

## Cesión de derechos sobre contribuciones (CLA)

Al enviar un Pull Request, parche o sugerencia implementable a `https://github.com/CRUFTYY/PRAGMA`, declarás que tu aporte es original y otorgás a **Elías Mateo (CRUFTY)** una licencia perpetua, irrevocable, mundial, exclusiva para explotación comercial y libre de regalías para usar, modificar, integrar y comercializar dicha contribución dentro de **PRAGMA.investments**, sin que ello te confiera licencia ni derecho de copia o redistribución sobre el resto del Software.

También aceptás cumplir el [Código de Conducta](./CODE_OF_CONDUCT.md) y los términos de [LICENSE](./LICENSE).
