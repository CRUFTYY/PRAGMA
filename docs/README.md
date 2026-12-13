# Documentación técnica de PRAGMA.investments

Índice ordenado de especificaciones, guías operativas, auditorías UI/UX y bitácora histórica de cambios del proyecto.

## Especificación principal

| Documento | Contenido |
| :--- | :--- |
| [PRD.md](./PRD.md) | Requisitos de producto, alcance funcional y arquitectura general |
| [PRODUCT.md](./PRODUCT.md) | Identidad de producto, posicionamiento, principios y alcance operativo |
| [METRICS_GUIDE.md](./METRICS_GUIDE.md) | Fórmulas cuantitativas (PnL, ROI, Sharpe, Alpha, Beta, Radar de Salud) |
| [fuentes_de_datos.md](./fuentes_de_datos.md) | Fuentes de mercado, cascada de respaldo y políticas de caché |
| [ROADMAP.md](./ROADMAP.md) | Hoja de ruta técnica y evolución de módulos |

## Subcarpetas

- **[agents/](./agents/)** — Guías e instrucciones para asistentes y agentes de desarrollo (`AGENTS.md`, `GEMINI.md`, `CLAUDE.md`).
- **[guides/](./guides/)** — Guías específicas de implementación y flujo (`INVITATIONS_QUICK_START.md`, `PRO-upgrade.md`, `PROMPT_OPTIMIZACION_ULTRALIGERA.md`).
- **[audits/](./audits/)** — Auditorías UI/UX y revisiones (`UI_UX_AUDIT.md`, `UX_AUDIT_PRAGMA.md`, `analisis-preview-v2.md`, `tryfix-UI.md`, `tryfix-UX.md`, `tryfix-UX-root.md`).
- **[history/](./history/)** — Registro histórico de iteraciones visuales, de rendimiento y cumplimiento legal (`CAMBIOS_DE_DISENO.md`, `CAMBIOS_DE_RENDIMIENTO.md`, `CAMBIOS_LEGALES.md`, `cambiosUI-bg.md`, `cambiosUX-bg.md`).

## Estructura relacionada en el repositorio

- `assets/captures/` — Capturas visuales y archivo de verificaciones (`assets/captures/archive/`).
- `scripts/` — Scripts de mantenimiento, SQL de soporte (`scripts/sql/`) y utilidades diagnósticas (`scripts/diagnostics/`).
