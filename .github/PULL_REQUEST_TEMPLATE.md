## Resumen del cambio

<!-- Explicá qué resuelve o incorpora este Pull Request y por qué es necesario. -->

- **Issue relacionado:** #<!-- número de issue, si aplica -->

## Tipo de cambio

- [ ] Corrección de bug (`fix`)
- [ ] Mejora / nueva funcionalidad (`feat`)
- [ ] Auditoría o ajuste en motor financiero / fórmulas (`src/lib/`)
- [ ] Accesibilidad / rendimiento / UI Obsidian Editorial
- [ ] Documentación o pruebas (`docs` / `e2e`)

## Verificación técnica obligatoria

- [ ] **Precisión monetaria:** Todo cálculo financiero involucrado utiliza `decimal.js` (sin aritmética flotante nativa).
- [ ] **Seguridad y privacidad:** Respeta políticas RLS de Supabase, valida entradas con Zod, no expone claves ni llama APIs externas con secretos desde el cliente, y honra `privacyMode` (`pv2-sensitive`).
- [ ] **Rendimiento y transiciones:** No introduce `transition-all`, usa `m.` bajo `LazyMotion` y respeta `PageTransitionProvider`.
- [ ] **Checks locales:** Ejecuté `npm run lint`, `npm run typecheck` y `npm run build` sin errores.
- [ ] **Licencia y contribución:** Leí y acepto los términos propietarios de [LICENSE](../LICENSE) y la cesión de derechos para el proyecto en [CONTRIBUTING.md](../CONTRIBUTING.md).

## Capturas o evidencia (si modifica UI)

<!-- Adjuntá capturas en desktop y móvil si corresponde. -->
