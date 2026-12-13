# Contributing Guidelines · Guía de Contribución — PRAGMA.investments

**[English](#english)** | **[Español](#español)**

---

<a id="english"></a>

# English

Thank you for your interest in auditing formulas, reporting bugs, or proposing improvements for **PRAGMA.investments**.

> **IMPORTANT LICENSE NOTICE:**
> This repository is **Source-Available Proprietary Software — All Rights Reserved** ([see LICENSE](./LICENSE)). It is **NOT open source**. You may read the source code to audit formulas or security architecture and submit bug reports or Pull Requests back to the official repository, but you are **strictly prohibited from copying, copy-pasting, cloning for external projects, redistributing, self-hosting, or commercially using** any part of the codebase outside PRAGMA.investments.

## How You Can Participate

1. **Report bugs or visual regressions** using the [Bug Report template](.github/ISSUE_TEMPLATE/bug_report.md).
2. **Audit financial formulas or market feeds** in `src/lib/` using [Financial Formula / Quote Audit](.github/ISSUE_TEMPLATE/formula_audit.md).
3. **Propose UX or capability enhancements** using [Feature Request / Improvement](.github/ISSUE_TEMPLATE/feature_request.md).
4. **Submit fixes via Pull Request**, following our [Pull Request Template](.github/PULL_REQUEST_TEMPLATE.md).

### Security & Sensitive Data

**Never open a public Issue** for security vulnerabilities, data leaks, or Supabase RLS isolation bypasses. Report them privately via:
- Dedicated form: **[https://pragma.investments/legal/seguridad](https://pragma.investments/legal/seguridad)**
- Email: **[help.pragma@gmail.com](mailto:help.pragma@gmail.com)**

## Mandatory Engineering Standards for Pull Requests

Any code change must preserve PRAGMA's production guarantees:

1. **Financial precision (`decimal.js`):** All monetary calculations, PnL, ROI, bond parity/YTM, CEDEAR arbitrage, and USD/ARS conversions must use `decimal.js`—never native JavaScript floating-point math.
2. **Isolation & validation:**
   - Never expose secrets or credentials, and never call protected or rate-limited external APIs directly from client components.
   - Validate all external inputs with Zod and strictly respect Supabase Row-Level Security (RLS) policies.
   - **Never** add migrations or scripts that delete, truncate, or overwrite existing user data.
3. **UI, privacy & performance:**
   - Follow the **Obsidian Editorial** design system and respect `privacyMode` (`SettingsContext` / `.pv2-sensitive`).
   - Route transitions leaving the current page must go through `PageTransitionProvider` without duplicating providers in nested layouts.
   - Never use `transition-all` or heavy GPU/filter effects that fail software-rendered mode (`data-perf="lite"`). Always use `m.` inside `LazyMotion`.
4. **Local verification before opening a PR:**
   - Work on a focused branch (`fix/...` or `feat/...`) with clear commit messages.
   - Verify locally:
     ```bash
     npm run lint
     npm run typecheck
     npm run build
     ```
   - Complete the full checklist in `.github/PULL_REQUEST_TEMPLATE.md`.

## Contributor License Agreement (IP Grant)

By submitting any Pull Request, patch, or implementable suggestion to `https://github.com/CRUFTYY/PRAGMA`, you represent that your contribution is original and grant **Elías Mateo (CRUFTY)** a perpetual, irrevocable, worldwide, royalty-free right—including exclusive commercial rights—to use, modify, integrate, distribute, and monetize the contribution within **PRAGMA.investments**, without granting you any license, copying right, or redistribution right over the Software.

By contributing, you also agree to abide by our [Code of Conduct](./CODE_OF_CONDUCT.md) and [LICENSE](./LICENSE).

---

<a id="español"></a>

# Español

¡Gracias por tu interés en auditar fórmulas, reportar errores o proponer mejoras para **PRAGMA.investments**!

> **IMPORTANTE SOBRE LA LICENCIA:**
> Este repositorio es **Source-Available con Todos los Derechos Reservados** ([ver LICENSE](./LICENSE)). **No es software open source**. Podés leer el código para verificar fórmulas o seguridad y enviar Pull Requests / Issues al repositorio oficial, pero **no tenés permiso para copiar, pegar, clonar para proyectos propios, redistribuir ni usar comercialmente** ninguna parte del código fuera de PRAGMA.investments.

## Cómo podés participar

1. **Reportar bugs o regresiones visuales** usando la plantilla [Reporte de error / Bug Report](.github/ISSUE_TEMPLATE/bug_report.md).
2. **Auditar fórmulas financieras o cotizaciones** en `src/lib/` usando [Auditoría de Fórmulas](.github/ISSUE_TEMPLATE/formula_audit.md).
3. **Proponer mejoras concretas de UX o capacidades** usando [Sugerencia / Mejora](.github/ISSUE_TEMPLATE/feature_request.md).
4. **Enviar correcciones mediante Pull Request**, siguiendo la [plantilla de PR](.github/PULL_REQUEST_TEMPLATE.md).

### Seguridad y datos sensibles

**No abras un Issue público** para reportar vulnerabilidades de seguridad, fugas de datos o fallas de aislamiento (RLS). Reportalas en forma privada mediante:
- Formulario dedicado: **[https://pragma.investments/legal/seguridad](https://pragma.investments/legal/seguridad)**
- Correo: **[help.pragma@gmail.com](mailto:help.pragma@gmail.com)**

## Reglas técnicas obligatorias para Pull Requests

Todo cambio propuesto sobre el código debe respetar las garantías de producción de PRAGMA:

1. **Precisión financiera (`decimal.js`):** Todo cálculo monetario, de PnL, ROI, paridad/TIR de bonos, arbitraje de CEDEARs o conversión USD/ARS debe usar `decimal.js`, nunca aritmética nativa de punto flotante de JavaScript.
2. **Aislamiento y validación:**
   - Cero exposición de secretos, credenciales o llamadas directas desde el navegador a APIs externas con rate limits o claves privadas.
   - Toda entrada externa o de formulario debe validarse con Zod y respetar las políticas de Row-Level Security (RLS) de Supabase.
   - **Jamás** incluir migraciones o scripts que borren o pisen datos de usuarios existentes.
3. **Interfaz, privacidad y rendimiento:**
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

## Cesión de derechos sobre contribuciones (CLA)

Al enviar un Pull Request, parche o sugerencia implementable a `https://github.com/CRUFTYY/PRAGMA`, declarás que tu aporte es original y otorgás a **Elías Mateo (CRUFTY)** una licencia perpetua, irrevocable, mundial, exclusiva para explotación comercial y libre de regalías para usar, modificar, integrar y comercializar dicha contribución dentro de **PRAGMA.investments**, sin que ello te confiera licencia ni derecho de copia o redistribución sobre el resto del Software.

También aceptás cumplir el [Código de Conducta](./CODE_OF_CONDUCT.md) y los términos de [LICENSE](./LICENSE).
